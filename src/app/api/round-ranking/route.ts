import { NextRequest, NextResponse } from 'next/server'
import { verifySession } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'

export async function GET(req: NextRequest) {
  const session = await verifySession()
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const round = searchParams.get('round')
  if (!round) return NextResponse.json({ error: 'Parâmetro round obrigatório' }, { status: 400 })

  const supabase = createServerClient()

  // Get finished matches for this round
  const { data: matches, error: matchError } = await supabase
    .from('matches')
    .select('id')
    .eq('round', round)
    .eq('status', 'FINISHED')

  if (matchError) return NextResponse.json({ error: 'Erro ao buscar jogos' }, { status: 500 })
  if (!matches?.length) return NextResponse.json({ rows: [] })

  const matchIds = matches.map((m) => m.id)

  // Get all predictions for those matches with points
  const { data: predictions, error: predError } = await supabase
    .from('predictions')
    .select('user_id, points_earned')
    .in('match_id', matchIds)
    .not('points_earned', 'is', null)

  if (predError) return NextResponse.json({ error: 'Erro ao buscar palpites' }, { status: 500 })

  // Group by user, sum points
  const totals: Record<string, number> = {}
  for (const p of predictions ?? []) {
    totals[p.user_id] = (totals[p.user_id] ?? 0) + (p.points_earned ?? 0)
  }

  if (!Object.keys(totals).length) return NextResponse.json({ rows: [] })

  // Fetch profiles
  const { data: profiles, error: profileError } = await supabase
    .from('profiles')
    .select('id, display_name, nickname, avatar_url, is_active')
    .in('id', Object.keys(totals))

  if (profileError) return NextResponse.json({ error: 'Erro ao buscar perfis' }, { status: 500 })

  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]))

  const rows = Object.entries(totals)
    .filter(([userId]) => profileMap.get(userId)?.is_active)
    .map(([userId, points]) => {
      const profile = profileMap.get(userId)!
      return {
        user_id: userId,
        points,
        display_name: profile.display_name,
        nickname: profile.nickname ?? null,
        avatar_url: profile.avatar_url ?? null,
      }
    })
    .sort((a, b) => b.points - a.points)

  return NextResponse.json({ rows })
}
