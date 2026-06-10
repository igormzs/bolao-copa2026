import { NextRequest, NextResponse } from 'next/server'
import { verifySession } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'

export async function GET(req: NextRequest) {
  const session = await verifySession()
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const a = searchParams.get('a')
  const b = searchParams.get('b')

  if (!a || !b) return NextResponse.json({ error: 'Parâmetros a e b são obrigatórios' }, { status: 400 })
  if (a !== session.userId) return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })

  const supabase = createServerClient()

  // Fetch both profiles
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, display_name, nickname, avatar_url')
    .in('id', [a, b])

  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]))
  const userA = profileMap.get(a)
  const userB = profileMap.get(b)

  if (!userA || !userB) return NextResponse.json({ error: 'Utilizador não encontrado' }, { status: 404 })

  // Get predictions for user A and user B in finished matches
  const [{ data: predsA }, { data: predsB }] = await Promise.all([
    supabase
      .from('predictions')
      .select('match_id, points_earned, match:matches(match_date, home_team, away_team, status)')
      .eq('user_id', a)
      .not('points_earned', 'is', null),
    supabase
      .from('predictions')
      .select('match_id, points_earned')
      .eq('user_id', b)
      .not('points_earned', 'is', null),
  ])

  // Build lookup for B predictions
  const bMap = new Map<string, number>(
    (predsB ?? []).map((p) => [p.match_id, p.points_earned ?? 0])
  )

  // Find common finished matches
  type PredA = {
    match_id: string
    points_earned: number | null
    match: { match_date: string; home_team: string; away_team: string; status: string } | null
  }

  const common = (predsA ?? [] as PredA[]).filter((p) => {
    const m = p.match as { status: string } | null
    return bMap.has(p.match_id) && m?.status === 'FINISHED'
  }) as PredA[]

  let aWins = 0
  let bWins = 0
  let ties = 0

  const matchDetails: Array<{
    match_date: string
    home_team: string
    away_team: string
    aPoints: number
    bPoints: number
  }> = []

  for (const p of common) {
    const aPoints = p.points_earned ?? 0
    const bPoints = bMap.get(p.match_id) ?? 0
    const match = p.match as { match_date: string; home_team: string; away_team: string; status: string } | null

    if (aPoints > bPoints) aWins++
    else if (bPoints > aPoints) bWins++
    else ties++

    matchDetails.push({
      match_date: match?.match_date ?? '',
      home_team: match?.home_team ?? '',
      away_team: match?.away_team ?? '',
      aPoints,
      bPoints,
    })
  }

  // Last 5 matches, sorted by date desc
  const recentMatches = matchDetails
    .sort((x, y) => y.match_date.localeCompare(x.match_date))
    .slice(0, 5)

  return NextResponse.json({
    userA: { display_name: userA.display_name, nickname: userA.nickname ?? null, avatar_url: userA.avatar_url ?? null },
    userB: { display_name: userB.display_name, nickname: userB.nickname ?? null, avatar_url: userB.avatar_url ?? null },
    total: common.length,
    aWins,
    bWins,
    ties,
    recentMatches,
  })
}
