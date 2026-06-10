import type { BadgeType } from './types'

interface BadgeDefinition {
  type: BadgeType
  label: string
  emoji: string
  description: string
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  { type: 'exact_5', emoji: '🎯', label: 'Atirador', description: '5 ou mais placares exatos' },
  { type: 'exact_10', emoji: '🏹', label: 'Sniper', description: '10 ou mais placares exatos' },
  { type: 'penalty_prophet', emoji: '🔮', label: 'Profeta', description: 'Previu pênaltis corretamente em mata-mata' },
  { type: 'brazil_faithful', emoji: '🇧🇷', label: 'Fiel Verde-Amarelo', description: 'Acertou o vencedor de todos os jogos do Brasil' },
  { type: 'early_bird', emoji: '⏰', label: 'Preparado', description: 'Palpitou em todos os jogos da fase de grupos' },
  { type: 'hat_trick', emoji: '🎩', label: 'Hat-trick', description: '3 ou mais placares exatos em uma rodada' },
  { type: 'cold_foot', emoji: '🥶', label: 'Pé Frio', description: 'Zero pontos em uma rodada com 8+ jogos disputados' },
]

interface PredictionRow {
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
}

interface RoundMatchCount {
  [round: string]: { total: number; predicted: number }
}

export function calculateBadgesForUser(
  userId: string,
  predictions: PredictionRow[],
  allGroupMatchCounts: RoundMatchCount
): BadgeType[] {
  const finished = predictions.filter(
    (p) => p.points_earned !== null && p.match?.status === 'FINISHED'
  )

  const earned: BadgeType[] = []

  // exact_5 and exact_10
  const exactCount = finished.filter((p) => p.points_earned === 10 || p.points_earned === 20).length
  if (exactCount >= 5) earned.push('exact_5')
  if (exactCount >= 10) earned.push('exact_10')

  // penalty_prophet: correctly predicted penalties in knockout
  const penaltyProphet = finished.some(
    (p) =>
      p.match?.stage === 'KNOCKOUT' &&
      p.match?.penalties === true &&
      p.points_earned !== null &&
      p.points_earned > 0
  )
  if (penaltyProphet) earned.push('penalty_prophet')

  // brazil_faithful: all Brazil games predicted AND all winners correct (pts > 0)
  const brazilMatches = finished.filter((p) => p.match?.is_brazil_match)
  if (brazilMatches.length > 0 && brazilMatches.every((p) => (p.points_earned ?? 0) > 0)) {
    earned.push('brazil_faithful')
  }

  // early_bird: predicted all GROUP stage matches
  const groupRounds = ['GROUP_1', 'GROUP_2', 'GROUP_3']
  const allGroupFinished = groupRounds.every((round) => {
    const counts = allGroupMatchCounts[round]
    if (!counts || counts.total === 0) return true // round not played yet, skip
    const userPredicted = finished.filter((p) => p.match?.round === round).length
    return userPredicted >= counts.total
  })
  if (allGroupFinished && groupRounds.some((r) => (allGroupMatchCounts[r]?.total ?? 0) > 0)) {
    earned.push('early_bird')
  }

  // hat_trick: 3+ exact scores in one round
  const exactByRound: Record<string, number> = {}
  for (const p of finished) {
    if (!p.match) continue
    if (p.points_earned === 10 || p.points_earned === 20) {
      exactByRound[p.match.round] = (exactByRound[p.match.round] ?? 0) + 1
    }
  }
  if (Object.values(exactByRound).some((c) => c >= 3)) earned.push('hat_trick')

  // cold_foot: 0 points in a round where >= 8 matches are FINISHED and user predicted all of them
  const roundGroups: Record<string, { points: number; count: number }> = {}
  for (const p of finished) {
    if (!p.match) continue
    const r = p.match.round
    if (!roundGroups[r]) roundGroups[r] = { points: 0, count: 0 }
    roundGroups[r].points += p.points_earned ?? 0
    roundGroups[r].count += 1
  }
  const coldFoot = Object.entries(roundGroups).some(([round, { points, count }]) => {
    const totalInRound = allGroupMatchCounts[round]?.total ?? count
    return points === 0 && totalInRound >= 8 && count >= totalInRound
  })
  if (coldFoot) earned.push('cold_foot')

  return earned
}
