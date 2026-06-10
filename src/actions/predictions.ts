'use server'

import { revalidatePath } from 'next/cache'
import { requireAuth } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'
import { isCutoffPassed, PREDICTION_CUTOFF_HOURS } from '@/lib/cutoff'
import type { PredictedEnd } from '@/lib/types'

export async function savePrediction(formData: FormData) {
  const session = await requireAuth()
  const supabase = createServerClient()

  const matchId = formData.get('match_id') as string
  const homeScore = parseInt(formData.get('home_score') as string, 10)
  const awayScore = parseInt(formData.get('away_score') as string, 10)
  const predictedEnd = (formData.get('predicted_end') as PredictedEnd) || null
  const predictedWinner = (formData.get('predicted_winner') as 'HOME' | 'AWAY') || null

  if (!matchId || isNaN(homeScore) || isNaN(awayScore)) {
    return { error: 'Dados inválidos' }
  }

  // Verificar se o prazo (36h antes) ainda não passou — verificação server-side
  const { data: match } = await supabase
    .from('matches')
    .select('match_date, stage')
    .eq('id', matchId)
    .single()

  if (!match) return { error: 'Jogo não encontrado' }

  if (isCutoffPassed(match.match_date)) {
    return {
      error: `Prazo encerrado. Palpites fecham ${PREDICTION_CUTOFF_HOURS}h antes do jogo.`,
    }
  }

  const prediction = {
    user_id: session.userId,
    match_id: matchId,
    home_score: homeScore,
    away_score: awayScore,
    predicted_end: match.stage === 'KNOCKOUT' ? predictedEnd : null,
    predicted_winner: predictedEnd === 'PENALTIES' ? predictedWinner : null,
    updated_at: new Date().toISOString(),
  }

  const { error } = await supabase
    .from('predictions')
    .upsert(prediction, { onConflict: 'user_id,match_id' })

  if (error) return { error: 'Erro ao salvar palpite' }

  revalidatePath('/palpites')
  revalidatePath('/jogos')
  revalidatePath('/')
  return { success: true }
}
