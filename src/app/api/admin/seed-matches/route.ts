import { NextResponse } from 'next/server'
import { verifySession } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'
import { fetchAllMatches } from '@/lib/football-data'

// Determina a rodada do grupo (1, 2 ou 3) baseado na ordem cronológica dentro de cada grupo
function assignGroupRound(matchesByGroup: Map<string, { date: string; externalId: number }[]>): Map<number, string> {
  const roundByExtId = new Map<number, string>()
  for (const [, games] of matchesByGroup) {
    const sorted = [...games].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    sorted.forEach((g, idx) => {
      // Cada grupo tem 3 rodadas: os 2 primeiros jogos são rodada 1, os 2 seguintes rodada 2, etc.
      // Na Copa 2026 com 4 equipas por grupo: R1 = 1º par, R2 = 2º par, R3 = 3º par
      const rodada = idx < 2 ? 1 : idx < 4 ? 2 : 3
      roundByExtId.set(g.externalId, `GROUP_${rodada}`)
    })
  }
  return roundByExtId
}

export async function POST() {
  const session = await verifySession()
  if (!session?.isAdmin) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  try {
    const allMatches = await fetchAllMatches()
    const supabase = createServerClient()

    // Separar por grupo para calcular rodadas
    const matchesByGroup = new Map<string, { date: string; externalId: number }[]>()
    for (const m of allMatches) {
      if (m.stage === 'GROUP_STAGE' && m.groupName) {
        const key = m.groupName
        if (!matchesByGroup.has(key)) matchesByGroup.set(key, [])
        matchesByGroup.get(key)!.push({ date: m.matchDate, externalId: m.externalId })
      }
    }
    const roundByExtId = assignGroupRound(matchesByGroup)

    let inserted = 0
    let skipped = 0

    for (const m of allMatches) {
      // Verificar se já existe
      const { data: existing } = await supabase
        .from('matches')
        .select('id')
        .eq('external_id', m.externalId)
        .single()

      if (existing) {
        await supabase
          .from('matches')
          .update({ venue: m.venue })
          .eq('id', existing.id)
        skipped++
        continue
      }

      const isGroup = m.stage === 'GROUP_STAGE'
      const round = isGroup ? (roundByExtId.get(m.externalId) ?? 'GROUP_1') : m.round
      const stage = isGroup ? 'GROUP' : 'KNOCKOUT'

      const { error } = await supabase.from('matches').insert({
        external_id: m.externalId,
        round,
        group_name: m.groupName,
        stage,
        match_date: m.matchDate,
        home_team: m.homeTeam,
        away_team: m.awayTeam,
        home_team_code: m.homeTeamCode,
        away_team_code: m.awayTeamCode,
        is_brazil_match: m.isBrazilMatch,
        status: m.status,
        home_score: m.homeScore,
        away_score: m.awayScore,
        winner: m.winner,
        extra_time: m.extraTime,
        penalties: m.penalties,
        penalty_winner: m.penaltyWinner,
        venue: m.venue,
      })

      if (!error) inserted++
      else console.error('Seed insert error:', error)
    }

    return NextResponse.json({ inserted, skipped, total: allMatches.length })
  } catch (err) {
    console.error('Seed error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
