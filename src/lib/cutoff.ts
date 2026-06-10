export const PREDICTION_CUTOFF_HOURS = 36

/**
 * Retorna true se o prazo para palpite já passou.
 * O prazo é 36 horas antes do início do jogo.
 */
export function isCutoffPassed(matchDate: string | Date): boolean {
  const kickoff = typeof matchDate === 'string' ? new Date(matchDate) : matchDate
  const cutoff = kickoff.getTime() - PREDICTION_CUTOFF_HOURS * 60 * 60 * 1000
  return Date.now() >= cutoff
}

/**
 * Retorna a data/hora do cutoff (36h antes do kickoff).
 */
export function getCutoffDate(matchDate: string | Date): Date {
  const kickoff = typeof matchDate === 'string' ? new Date(matchDate) : matchDate
  return new Date(kickoff.getTime() - PREDICTION_CUTOFF_HOURS * 60 * 60 * 1000)
}

/**
 * Formata o cutoff de forma legível.
 */
export function formatCutoff(matchDate: string | Date): string {
  const cutoff = getCutoffDate(matchDate)
  return cutoff.toLocaleString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}
