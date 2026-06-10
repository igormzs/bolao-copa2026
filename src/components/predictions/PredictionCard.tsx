'use client'

import { useState, useTransition } from 'react'
import { Flag } from '@/components/ui/Flag'
import { ScoreInput } from './ScoreInput'
import { savePrediction } from '@/actions/predictions'
import { isCutoffPassed, getCutoffDate } from '@/lib/cutoff'
import { ROUND_LABELS } from '@/lib/types'
import type { Match, Prediction } from '@/lib/types'

interface PredictionCardProps {
  match: Match
  existing?: Prediction | null
}

function formatLocalDate(date: Date) {
  return date.toLocaleString('pt-BR', {
    weekday: 'short', day: '2-digit', month: '2-digit',
    hour: '2-digit', minute: '2-digit',
  })
}

function TimeUntilCutoff({ matchDate }: { matchDate: string }) {
  const cutoff = getCutoffDate(matchDate)
  const diff = cutoff.getTime() - Date.now()
  if (diff <= 0) return null

  const hours = Math.floor(diff / 3600000)
  const minutes = Math.floor((diff % 3600000) / 60000)
  const isUrgent = hours < 6

  return (
    <span className={`text-[10px] font-bold flex items-center gap-1.5 ${isUrgent ? 'text-[var(--color-error)]' : 'text-[var(--color-on-surface-variant)]'}`}>
      {isUrgent ? '⚠️' : '⏰'} Fecha em {hours}h {minutes}m
    </span>
  )
}

export function PredictionCard({ match, existing }: PredictionCardProps) {
  const cutoffPassed = isCutoffPassed(match.match_date)
  const isFinished = match.status === 'FINISHED'
  const isLive = match.status === 'LIVE'
  const cutoffDate = getCutoffDate(match.match_date)

  const [homeScore, setHomeScore] = useState(existing?.home_score ?? 0)
  const [awayScore, setAwayScore] = useState(existing?.away_score ?? 0)
  const [predictedEnd, setPredictedEnd] = useState<string>(existing?.predicted_end ?? 'NORMAL')
  const [predictedWinner, setPredictedWinner] = useState<string>(existing?.predicted_winner ?? '')
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null)

  const hasPrediction = existing != null

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    startTransition(async () => {
      const result = await savePrediction(formData)
      if (result?.error) {
        setFeedback({ ok: false, msg: result.error })
      } else {
        setFeedback({ ok: true, msg: '✓ Palpite guardado!' })
        setTimeout(() => setFeedback(null), 2500)
      }
    })
  }

  const kickoffDate = new Date(match.match_date)
  const kickoffStr = kickoffDate.toLocaleString('pt-BR', {
    weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
  })

  return (
    <div className={`relative rounded-[24px] p-5 border ${match.is_brazil_match ? 'border-[var(--color-primary)] shadow-[0_0_15px_rgba(154,217,17,0.15)]' : 'border-[var(--color-outline-variant)]/30'} bg-[var(--color-surface-container-low)]/60 backdrop-blur-md overflow-hidden group active:scale-[0.98] transition-transform`}>
      {isLive && <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-[#ffb4ab]/10 rounded-full blur-[40px] pointer-events-none"></div>}

      {/* Cabeçalho */}
      <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-4">
        <span>{ROUND_LABELS[match.round] ?? match.round}</span>
        {match.is_brazil_match && (
          <span className="bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/30 px-2 py-0.5 rounded-full font-black text-[8px] tracking-wider">🇧🇷 2x Points</span>
        )}
      </div>

      {!cutoffPassed && !isFinished && !isLive ? (
        /* ─── MODO ABERTO PARA PALPITE ─── */
        <div className="flex flex-col gap-4">
          <div className="flex justify-center items-center gap-3">
            <span suppressHydrationWarning className="px-2.5 py-1 rounded-xl border text-[8px] font-black tracking-wider uppercase text-center whitespace-nowrap bg-[var(--color-surface-container)] text-[var(--color-primary)] border-[var(--color-primary)]/20">
              {kickoffStr}
            </span>
            {match.venue ? (
              <span className="px-2.5 py-1 rounded-xl border text-[8px] font-black tracking-wider text-center whitespace-nowrap bg-[var(--color-surface-container-highest)] text-[var(--color-on-surface-variant)] border-[var(--color-outline-variant)]/50">
                {match.venue}
              </span>
            ) : (
              <span className="opacity-0 select-none text-[8px] py-1">placeholder</span>
            )}
          </div>

          <div className="flex justify-between items-center px-2 mt-2">
            <div className="flex flex-col items-center gap-2 w-[42%]">
              <div className="w-14 h-14 bg-[var(--color-surface-container-highest)] rounded-xl shadow-inner flex items-center justify-center">
                <Flag code={match.home_team_code} size={40} />
              </div>
              <span className="text-[12px] font-bold text-center uppercase tracking-widest leading-[1.2] text-[var(--color-on-surface)]">{match.home_team}</span>
            </div>

            <span className="text-xl font-black text-[var(--color-outline)]/40 tracking-wider uppercase select-none">VS</span>

            <div className="flex flex-col items-center gap-2 w-[42%]">
              <div className="w-14 h-14 bg-[var(--color-surface-container-highest)] rounded-xl shadow-inner flex items-center justify-center">
                <Flag code={match.away_team_code} size={40} />
              </div>
              <span className="text-[12px] font-bold text-center uppercase tracking-widest leading-[1.2] text-[var(--color-on-surface)]">{match.away_team}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col items-center gap-4 w-full mt-2">
            <input type="hidden" name="match_id" value={match.id} />
            
            <div className="flex items-center justify-center gap-4 bg-[var(--color-surface-container)]/50 border border-[var(--color-outline-variant)]/30 p-3.5 rounded-2xl w-full max-w-[280px] shadow-inner">
              <ScoreInput name="home_score" value={homeScore} onChange={setHomeScore} />
              <span className="text-[var(--color-outline)] font-black text-xl">:</span>
              <ScoreInput name="away_score" value={awayScore} onChange={setAwayScore} />
            </div>

            {match.stage === 'KNOCKOUT' && (
              <div className="w-full max-w-[280px] space-y-2">
                <select
                  name="predicted_end"
                  value={predictedEnd}
                  onChange={(e) => setPredictedEnd(e.target.value)}
                  className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-[10px] font-bold text-[var(--color-on-surface)] py-1.5 px-2.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                >
                  <option value="NORMAL">Tempo normal</option>
                  <option value="EXTRA_TIME">Prorrogação</option>
                  <option value="PENALTIES">Pênaltis</option>
                </select>
                {predictedEnd === 'PENALTIES' && (
                  <select
                    name="predicted_winner"
                    value={predictedWinner}
                    onChange={(e) => setPredictedWinner(e.target.value)}
                    className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-[10px] font-bold text-[var(--color-on-surface)] py-1.5 px-2.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                    required
                  >
                    <option value="">Quem vence nos pênaltis?</option>
                    <option value="HOME">{match.home_team}</option>
                    <option value="AWAY">{match.away_team}</option>
                  </select>
                )}
              </div>
            )}

            <button
              type="submit"
              className="w-full max-w-[280px] py-2 px-4 bg-[var(--color-primary)] text-[var(--color-on-primary)] rounded-full text-[11px] font-extrabold uppercase tracking-wider shadow-[0_0_12px_rgba(154,217,17,0.25)] transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none"
              disabled={isPending}
            >
              {isPending ? '...' : hasPrediction ? 'Atualizar' : 'Guardar palpite'}
            </button>
          </form>
        </div>
      ) : (
        /* ─── MODO ENCERRADO / EM JOGO / FECHADO ─── */
        <div className="flex justify-between items-center px-1">
          <div className="flex flex-col items-center gap-2 w-1/3">
            <div className="w-14 h-14 bg-[var(--color-surface-container-highest)] rounded-xl shadow-inner flex items-center justify-center">
              <Flag code={match.home_team_code} size={40} />
            </div>
            <span className="text-[12px] font-bold text-center uppercase tracking-widest leading-[1] text-[var(--color-on-surface)]">{match.home_team}</span>
          </div>

          <div className="flex flex-col items-center justify-center w-1/3 gap-5">
            <span suppressHydrationWarning className={`px-2.5 py-1 rounded-xl border text-[8px] font-black tracking-wider uppercase text-center whitespace-nowrap ${
              isLive 
                ? 'bg-[#3b1116] text-[#ffb4ab] border-[#a40217]/30 animate-pulse' 
                : isFinished 
                  ? 'bg-[var(--color-surface-container-highest)] text-[var(--color-on-surface-variant)] border-[var(--color-outline-variant)]/50' 
                  : 'bg-[var(--color-surface-container)] text-[var(--color-primary)] border-[var(--color-primary)]/20'
            }`}>
              {isLive ? '● AO VIVO' : isFinished ? 'Encerrado' : <span suppressHydrationWarning>{kickoffStr}</span>}
            </span>

            {isFinished ? (
              <div className="flex items-center justify-center gap-1.5">
                <span className="font-[family-name:var(--font-geist)] font-black text-3xl tracking-wider select-none">
                  {match.home_score} <span className="text-[var(--color-primary)] mx-0.5">:</span> {match.away_score}
                </span>
              </div>
            ) : isLive ? (
              <span className="font-[family-name:var(--font-geist)] font-black text-sm text-[#4ade80] tracking-wider animate-pulse uppercase select-none">Em Jogo</span>
            ) : (
              <div className="text-center bg-[var(--color-surface-container)] px-3 py-1.5 rounded-xl border border-[var(--color-outline-variant)]/50">
                <div className="text-[9px] font-bold text-[#ff6b75] uppercase tracking-wider">Encerrado</div>
              </div>
            )}

            {match.venue ? (
              <span className={`px-2.5 py-1 rounded-xl border text-[8px] font-black tracking-wider text-center whitespace-nowrap bg-[var(--color-surface-container-highest)] text-[var(--color-on-surface-variant)] border-[var(--color-outline-variant)]/50`}>
                {match.venue}
              </span>
            ) : (
              <span className="opacity-0 select-none text-[8px] py-1">placeholder</span>
            )}
          </div>

          <div className="flex flex-col items-center gap-2 w-1/3">
            <div className="w-14 h-14 bg-[var(--color-surface-container-highest)] rounded-xl shadow-inner flex items-center justify-center">
              <Flag code={match.away_team_code} size={40} />
            </div>
            <span className="text-[12px] font-bold text-center uppercase tracking-widest leading-[1] text-[var(--color-on-surface)]">{match.away_team}</span>
          </div>
        </div>
      )}

      {/* Prazo + estado do palpite (quando ainda aberto) */}
      {!cutoffPassed && !isFinished && !isLive && (
        <div className="mt-4 pt-3 border-t border-[var(--color-outline-variant)]/50 flex justify-between items-center text-[10px] font-semibold text-[var(--color-on-surface-variant)]">
          <TimeUntilCutoff matchDate={match.match_date} />
          <span suppressHydrationWarning>
            Limite: {formatLocalDate(cutoffDate)}
          </span>
        </div>
      )}

      {/* Meu palpite (após cutoff ou encerrado) */}
      {(cutoffPassed || isFinished) && existing && (
        <div className="mt-4 pt-3 border-t border-[var(--color-outline-variant)]/50 flex justify-between items-center text-[10px] font-bold">
          <span className="text-[var(--color-on-surface-variant)] uppercase tracking-wider">Seu palpite:</span>
          <div className="flex items-center gap-3">
            <div className="px-3 py-1 rounded-full bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 text-[var(--color-primary)]">
              {existing.home_score} : {existing.away_score}
            </div>
            {existing.points_earned != null ? (
              <div className={`px-2 py-1 rounded-md ${existing.points_earned > 0 ? 'bg-[#1e2f00] text-[var(--color-primary)] border border-[var(--color-primary)]/30' : 'bg-[#3b1116] text-[#ffb4ab] border border-[#a40217]/30'}`}>
                {existing.points_earned} pts
              </div>
            ) : (
              <span className="text-[8px] text-[var(--color-on-surface-variant)] uppercase">AGUARDANDO</span>
            )}
          </div>
        </div>
      )}

      {/* Sem palpite após cutoff */}
      {(cutoffPassed || isFinished) && !existing && (
        <div className="mt-4 pt-3 border-t border-[var(--color-outline-variant)]/50 flex justify-between items-center text-[10px] font-bold">
          <span className="text-[var(--color-on-surface-variant)] uppercase tracking-wider">Seu palpite:</span>
          <span className="px-3 py-1 rounded-full bg-[#3b1116] text-[#ffb4ab] border border-[#a40217]/30">Sem palpite</span>
        </div>
      )}

      {/* Feedback */}
      {feedback && (
        <div
          className={`mt-3 text-center text-[10px] font-bold p-2 rounded-xl border ${
            feedback.ok 
              ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-[var(--color-primary)]/20' 
              : 'bg-[var(--color-error)]/10 text-[var(--color-error)] border-[var(--color-error)]/20'
          }`}
        >
          {feedback.msg}
        </div>
      )}
    </div>
  )
}
