'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'
import { calculatePoints } from '@/lib/scoring'
import { createClient } from '@supabase/supabase-js'
import type { Winner, PredictedEnd } from '@/lib/types'
import { calculateBadgesForUser } from '@/lib/badges'

// ── Gestão de utilizadores ──────────────────────────────────────────────────────

export async function createUser(formData: FormData) {
  await requireAdmin()

  const email = formData.get('email') as string
  const displayName = formData.get('display_name') as string
  const groupType = formData.get('group_type') as string
  const isAdmin = formData.get('is_admin_check') === 'on'
  const password = formData.get('password') as string

  if (!email || !displayName || !groupType || !password) {
    return { error: 'Todos os campos são obrigatórios' }
  }

  // Usar o Admin API do Supabase Auth (necessita service role)
  const adminAuthClient = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  const { data, error } = await adminAuthClient.auth.admin.createUser({
    email,
    password,
    user_metadata: { display_name: displayName, group_type: groupType, is_admin: isAdmin },
    email_confirm: true,
  })

  if (error) return { error: `Erro ao criar utilizador: ${error.message}` }

  // Garantir entrada no leaderboard_cache com 0 pontos
  if (data.user?.id) {
    const supabase = createServerClient()
    await supabase.from('leaderboard_cache').upsert(
      { user_id: data.user.id, total_points: 0 },
      { onConflict: 'user_id' }
    )
  }

  revalidatePath('/admin/utilizadores')
  return { success: true, userId: data.user?.id }
}

export async function updateUser(formData: FormData) {
  await requireAdmin()
  const supabase = createServerClient()

  const userId = formData.get('user_id') as string
  const displayName = formData.get('display_name') as string
  const groupType = formData.get('group_type') as string
  const isAdmin = formData.get('is_admin_val') === 'on'
  const isActive = formData.get('is_active_val') === 'on'

  const { error } = await supabase
    .from('profiles')
    .update({ display_name: displayName, group_type: groupType, is_admin: isAdmin, is_active: isActive })
    .eq('id', userId)

  if (error) return { error: 'Erro ao atualizar utilizador' }

  revalidatePath('/admin/utilizadores')
  return { success: true }
}

// ── Resultados de jogos ─────────────────────────────────────────────────────────

export async function enterResult(formData: FormData) {
  await requireAdmin()
  const supabase = createServerClient()

  const matchId = formData.get('match_id') as string
  const homeScore = parseInt(formData.get('home_score') as string, 10)
  const awayScore = parseInt(formData.get('away_score') as string, 10)
  const extraTime = formData.get('extra_time') === 'true'
  const penalties = formData.get('penalties') === 'true'
  const penaltyWinner = (formData.get('penalty_winner') as 'HOME' | 'AWAY') || null

  if (!matchId || isNaN(homeScore) || isNaN(awayScore)) {
    return { error: 'Dados inválidos' }
  }

  let winner: Winner
  if (penalties && penaltyWinner) {
    winner = 'DRAW' // placar no tempo regulamentar
  } else if (homeScore > awayScore) {
    winner = 'HOME'
  } else if (awayScore > homeScore) {
    winner = 'AWAY'
  } else {
    winner = 'DRAW'
  }

  const { error: matchError } = await supabase
    .from('matches')
    .update({
      home_score: homeScore,
      away_score: awayScore,
      winner,
      extra_time: extraTime,
      penalties,
      penalty_winner: penaltyWinner,
      status: 'FINISHED',
      updated_at: new Date().toISOString(),
    })
    .eq('id', matchId)

  if (matchError) return { error: 'Erro ao salvar resultado' }

  // Recalcular pontos de todos os palpites deste jogo
  await recalculateMatchPoints(matchId)

  revalidatePath('/admin/sincronizar')
  revalidatePath('/jogos')
  revalidatePath('/classificacao')
  revalidatePath('/')
  return { success: true }
}

// ── Recálculo de pontos ─────────────────────────────────────────────────────────

async function recalculateMatchPoints(matchId: string, skipRebuild = false) {
  const supabase = createServerClient()

  const { data: match } = await supabase
    .from('matches')
    .select('*')
    .eq('id', matchId)
    .single()

  if (!match) return

  const { data: matchPredictions } = await supabase
    .from('predictions')
    .select('*')
    .eq('match_id', matchId)

  if (!matchPredictions?.length) return

  // Calcular e salvar pontos de cada palpite
  for (const prediction of matchPredictions) {
    const points = calculatePoints(prediction, match)
    await supabase
      .from('predictions')
      .update({ points_earned: points, updated_at: new Date().toISOString() })
      .eq('id', prediction.id)
  }

  // Reconstruir leaderboard_cache
  if (!skipRebuild) {
    await rebuildLeaderboard()
  }
}

export async function rebuildLeaderboard() {
  const supabase = createServerClient()

  // Buscar todos os perfis ativos + palpites com resultado em paralelo
  const [{ data: profiles }, { data: rows }] = await Promise.all([
    supabase.from('profiles').select('id').eq('is_active', true),
    supabase.from('predictions')
      .select('user_id, points_earned, match_id, matches(stage)')
      .not('points_earned', 'is', null),
  ])

  const totals: Record<string, {
    total: number; group: number; knockout: number; predicted: number; exact: number
  }> = {}

  // Inicializar todos os utilizadores ativos com 0 pontos
  for (const profile of profiles ?? []) {
    totals[profile.id] = { total: 0, group: 0, knockout: 0, predicted: 0, exact: 0 }
  }

  // Somar pontos dos palpites já calculados
  for (const row of rows ?? []) {
    if (!totals[row.user_id]) continue // ignorar utilizadores inativos
    const pts = row.points_earned ?? 0
    totals[row.user_id].total += pts
    totals[row.user_id].predicted += 1
    if ((row.matches as unknown as { stage: string } | null)?.stage === 'GROUP') {
      totals[row.user_id].group += pts
    } else {
      totals[row.user_id].knockout += pts
    }
    if (pts === 10 || pts === 20) totals[row.user_id].exact += 1
  }

  const upserts = Object.entries(totals).map(([userId, data]) => ({
    user_id: userId,
    total_points: data.total,
    group_points: data.group,
    knockout_points: data.knockout,
    matches_predicted: data.predicted,
    exact_scores: data.exact,
    updated_at: new Date().toISOString(),
  }))

  if (upserts.length > 0) {
    await supabase.from('leaderboard_cache').upsert(upserts, { onConflict: 'user_id' })
  }

  await rebuildBadges()
}

export async function rebuildBadges() {
  const supabase = createServerClient()

  const [{ data: profiles }, { data: allPredictions }, { data: allMatches }] = await Promise.all([
    supabase.from('profiles').select('id').eq('is_active', true),
    supabase
      .from('predictions')
      .select('user_id, points_earned, match:matches(id, stage, round, is_brazil_match, status, penalties, penalty_winner, winner)')
      .not('points_earned', 'is', null),
    supabase
      .from('matches')
      .select('round, status')
      .eq('status', 'FINISHED'),
  ])

  // Build round match counts
  const roundMatchCounts: Record<string, { total: number; predicted: number }> = {}
  for (const m of allMatches ?? []) {
    if (!roundMatchCounts[m.round]) roundMatchCounts[m.round] = { total: 0, predicted: 0 }
    roundMatchCounts[m.round].total += 1
  }

  for (const profile of profiles ?? []) {
    const userPredictions = ((allPredictions ?? []).filter((p) => p.user_id === profile.id) as unknown) as Array<{
      user_id: string
      points_earned: number | null
      match: {
        id: string
        stage: string
        round: string
        is_brazil_match: boolean
        status: string
        penalties: boolean
        penalty_winner: string | null
        winner: string | null
      } | null
    }>

    const earnedBadges = calculateBadgesForUser(profile.id, userPredictions, roundMatchCounts)

    // Upsert new badges (preserve awarded_at via ignoreDuplicates)
    if (earnedBadges.length > 0) {
      await supabase.from('user_badges').upsert(
        earnedBadges.map((badge_type) => ({
          user_id: profile.id,
          badge_type,
          awarded_at: new Date().toISOString(),
        })),
        { onConflict: 'user_id,badge_type', ignoreDuplicates: true }
      )
    }

    // Remove badges no longer earned
    const { data: existing } = await supabase
      .from('user_badges')
      .select('badge_type')
      .eq('user_id', profile.id)

    const toRemove = (existing ?? [])
      .map((b) => b.badge_type)
      .filter((bt) => !earnedBadges.includes(bt as typeof earnedBadges[number]))

    if (toRemove.length > 0) {
      await supabase
        .from('user_badges')
        .delete()
        .eq('user_id', profile.id)
        .in('badge_type', toRemove)
    }
  }
}

// ── Sync com football-data.org ──────────────────────────────────────────────────

export async function syncFromApi() {
  await requireAdmin()
  return triggerApiSync()
}

export async function triggerApiSync() {
  const supabase = createServerClient()

  const { fetchActiveMatches } = await import('@/lib/football-data')
  const apiMatches = await fetchActiveMatches()

  let updated = 0
  for (const m of apiMatches) {
    if (m.status !== 'FINISHED') continue

    // Verificar se já temos este jogo e se não está FINISHED
    const { data: existing } = await supabase
      .from('matches')
      .select('id, status')
      .eq('external_id', m.externalId)
      .single()

    if (!existing || existing.status === 'FINISHED') continue

    let winner: Winner
    if (m.penalties && m.penaltyWinner) {
      winner = 'DRAW'
    } else if ((m.homeScore ?? 0) > (m.awayScore ?? 0)) {
      winner = 'HOME'
    } else if ((m.awayScore ?? 0) > (m.homeScore ?? 0)) {
      winner = 'AWAY'
    } else {
      winner = 'DRAW'
    }

    await supabase
      .from('matches')
      .update({
        home_score: m.homeScore,
        away_score: m.awayScore,
        winner,
        extra_time: m.extraTime,
        penalties: m.penalties,
        penalty_winner: m.penaltyWinner,
        status: 'FINISHED',
        updated_at: new Date().toISOString(),
      })
      .eq('id', existing.id)

    await recalculateMatchPoints(existing.id, true)
    updated++
  }

  if (updated > 0) {
    await rebuildLeaderboard()
  }

  return { updated }
}
