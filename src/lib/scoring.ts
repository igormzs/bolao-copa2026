import type { Match, Prediction, MatchStage } from './types'

const ADVANCEMENT_BONUS: Record<string, number> = {
  R32: 2,
  R16: 3,
  QF: 5,
  SF: 7,
  THIRD: 7,
  FINAL: 10,
}

type MatchWinner = 'HOME' | 'AWAY' | 'DRAW'

function getPredictedWinner(homeScore: number, awayScore: number): MatchWinner {
  if (homeScore > awayScore) return 'HOME'
  if (awayScore > homeScore) return 'AWAY'
  return 'DRAW'
}

function calculateGroupPoints(prediction: Prediction, match: Match): number {
  if (match.home_score === null || match.away_score === null || !match.winner) return 0

  const predWinner = getPredictedWinner(prediction.home_score, prediction.away_score)
  const actualWinner = match.winner

  // Placar exato
  if (prediction.home_score === match.home_score && prediction.away_score === match.away_score) {
    return 10
  }

  if (predWinner !== actualWinner) return 0

  // Vencedor certo — bônus de 7 pts se placar de um time ou diferença de gols coincide
  const predDiff = prediction.home_score - prediction.away_score
  const actualDiff = match.home_score - match.away_score

  if (
    prediction.home_score === match.home_score ||
    prediction.away_score === match.away_score ||
    predDiff === actualDiff
  ) {
    return 7
  }

  // Empate certo mas placar diferente
  if (actualWinner === 'DRAW') return 6

  // Só vencedor certo
  return 5
}

function calculateKnockoutPoints(prediction: Prediction, match: Match): number {
  if (match.home_score === null || match.away_score === null || !match.winner) return 0

  const basePoints = calculateGroupPoints(prediction, match)
  let bonus = 0

  // +1 se acertou o tipo de desfecho (normal / prorrogação / pênaltis)
  const actualEnd = match.penalties ? 'PENALTIES' : match.extra_time ? 'EXTRA_TIME' : 'NORMAL'
  if (prediction.predicted_end && prediction.predicted_end === actualEnd) {
    bonus += 1
  }

  // Bônus de avanço
  // Em pênaltis: winner = DRAW (placar regular), penalty_winner = quem realmente avançou
  const wentToPenalties = match.penalties

  if (wentToPenalties) {
    // Só ganha bônus se previu pênaltis E acertou quem vence nos pênaltis
    if (
      prediction.predicted_end === 'PENALTIES' &&
      prediction.predicted_winner != null &&
      prediction.predicted_winner === match.penalty_winner
    ) {
      bonus += ADVANCEMENT_BONUS[match.round] ?? 0
    }
    // Se previu qualquer outra coisa, sem bônus de avanço (não especificou o vencedor)
  } else {
    // Normal ou prorrogação: bônus de avanço se acertou o resultado (basePoints > 0 garante vencedor correto)
    const actualAdvancing = match.winner // HOME ou AWAY (nunca DRAW em mata-mata não-pênaltis)
    if (actualAdvancing !== 'DRAW' && basePoints > 0) {
      bonus += ADVANCEMENT_BONUS[match.round] ?? 0
    }
  }

  return basePoints + bonus
}

export function calculatePoints(prediction: Prediction, match: Match): number {
  if (match.status !== 'FINISHED') return 0

  const stage: MatchStage = match.stage
  const raw =
    stage === 'GROUP'
      ? calculateGroupPoints(prediction, match)
      : calculateKnockoutPoints(prediction, match)

  return match.is_brazil_match ? raw * 2 : raw
}
