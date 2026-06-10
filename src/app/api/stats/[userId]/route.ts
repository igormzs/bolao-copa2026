import { NextRequest, NextResponse } from 'next/server'
import { verifySession } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'
import { ROUND_LABELS } from '@/lib/types'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const session = await verifySession()
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const { userId } = await params
  const supabase = createServerClient()

  const { data: predictions, error } = await supabase
    .from('predictions')
    .select('points_earned, match:matches(stage, round, is_brazil_match, status, penalties, penalty_winner)')
    .eq('user_id', userId)

  if (error) return NextResponse.json({ error: 'Erro ao buscar stats' }, { status: 500 })

  const finished = (predictions ?? []).filter(
    (p) =>
      p.points_earned !== null &&
      (p.match as unknown as { status: string } | null)?.status === 'FINISHED'
  )

  let predictedCount = finished.length
  let exactCount = 0
  let winnerCount = 0
  let groupPoints = 0
  let knockoutPoints = 0
  let brazilTotal = 0
  let brazilWinnerCount = 0

  const byRound: Record<string, number> = {}

  for (const p of finished) {
    const pts = p.points_earned ?? 0
    const match = p.match as unknown as {
      stage: string
      round: string
      is_brazil_match: boolean
      status: string
      penalties: boolean
      penalty_winner: string | null
    } | null

    if (!match) continue

    if (pts === 10 || pts === 20) exactCount++
    if (pts > 0) winnerCount++

    if (match.stage === 'GROUP') {
      groupPoints += pts
    } else {
      knockoutPoints += pts
    }

    if (match.is_brazil_match) {
      brazilTotal += pts
      if (pts > 0) brazilWinnerCount++
    }

    byRound[match.round] = (byRound[match.round] ?? 0) + pts
  }

  const totalPoints = groupPoints + knockoutPoints

  let bestRound = ''
  let bestRoundPoints = 0
  for (const [round, pts] of Object.entries(byRound)) {
    if (pts > bestRoundPoints) {
      bestRoundPoints = pts
      bestRound = round
    }
  }

  const pointsByRound = Object.entries(byRound)
    .map(([round, points]) => ({
      round,
      label: ROUND_LABELS[round] ?? round,
      points,
    }))
    .sort((a, b) => {
      const order = Object.keys(ROUND_LABELS)
      return order.indexOf(a.round) - order.indexOf(b.round)
    })

  const exactAccuracy = predictedCount > 0 ? exactCount / predictedCount : 0
  const winnerAccuracy = predictedCount > 0 ? winnerCount / predictedCount : 0

  return NextResponse.json({
    predictedCount,
    exactCount,
    winnerCount,
    exactAccuracy,
    winnerAccuracy,
    totalPoints,
    groupPoints,
    knockoutPoints,
    brazilTotal,
    brazilWinnerCount,
    bestRound,
    bestRoundPoints,
    pointsByRound,
  })
}
