import { requireAuth } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'
import { PredictionCard } from '@/components/predictions/PredictionCard'
import { isCutoffPassed } from '@/lib/cutoff'
import { ROUND_LABELS } from '@/lib/types'
import type { Match, Prediction } from '@/lib/types'
import Link from 'next/link'

interface Props {
  params: Promise<{ rodada: string }>
}

const GROUP_TABS = [
  { value: '1', label: 'R1' },
  { value: '2', label: 'R2' },
  { value: '3', label: 'R3' },
]
const KNOCKOUT_TABS = [
  { value: 'r32', label: 'F32', round: 'R32' },
  { value: 'r16', label: 'Oit.', round: 'R16' },
  { value: 'qf',  label: 'QF', round: 'QF' },
  { value: 'sf',  label: 'SF', round: 'SF' },
  { value: 'third', label: '3º', round: 'THIRD' },
  { value: 'final', label: 'F', round: 'FINAL' },
]

function rodadaToRound(rodada: string): string {
  const num = parseInt(rodada, 10)
  if (!isNaN(num) && num >= 1 && num <= 3) return `GROUP_${num}`
  const kt = KNOCKOUT_TABS.find((k) => k.value === rodada.toLowerCase())
  return kt?.round ?? rodada.toUpperCase()
}

export default async function PalpitesPage({ params }: Props) {
  const session = await requireAuth()
  const { rodada } = await params
  const round = rodadaToRound(rodada)
  const isGroupStage = round.startsWith('GROUP_')

  const supabase = createServerClient()

  const [{ data: matches }, { data: allPredictions }] = await Promise.all([
    supabase.from('matches').select('*').eq('round', round).order('match_date', { ascending: true }),
    supabase.from('predictions').select('*').eq('user_id', session.userId),
  ])

  const matchIdSet = new Set((matches ?? []).map((m: Match) => m.id))
  const predictions = (allPredictions ?? []).filter((p: Prediction) => matchIdSet.has(p.match_id))
  const predMap = new Map(predictions.map((p: Prediction) => [p.match_id, p]))

  // Separar jogos abertos (antes do corte 36h) e fechados
  const openMatches = (matches ?? []).filter((m: Match) => !isCutoffPassed(m.match_date))
  const closedMatches = (matches ?? []).filter((m: Match) => isCutoffPassed(m.match_date))

  // Progresso de palpites nos abertos
  const openWithPred = openMatches.filter((m: Match) => predMap.has(m.id)).length
  const roundLabel = ROUND_LABELS[round] ?? `Rodada ${rodada}`

  // Para fase de grupos: agrupar por grupo (A, B, C...)
  function groupMatchesByGroup(ms: Match[]): Map<string, Match[]> {
    const map = new Map<string, Match[]>()
    for (const m of ms) {
      const key = m.group_name ?? '?'
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(m)
    }
    return new Map([...map.entries()].sort())
  }

  return (
    <main className="px-5 pt-6 pb-24 max-w-[480px] mx-auto min-h-screen flex flex-col gap-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[var(--color-outline-variant)] bg-[var(--color-surface-container-highest)] flex items-center justify-center relative flex-shrink-0">
            <img
              src="/logo-copa2026.png"
              alt="Logo Copa 2026"
              style={{
                width: '44px',
                height: '44px',
                objectFit: 'cover',
                borderRadius: '50%',
              }}
            />
          </div>
          <div className="flex-1">
            <div className="font-[family-name:var(--font-geist)] font-black text-sm text-[var(--color-primary)] leading-tight uppercase tracking-wide whitespace-nowrap">Bolão Copa 2026</div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h1 className="font-bold text-xl tracking-tight">{roundLabel}</h1>

        {/* Tabs de navegação */}
        <div className="flex gap-0.5 flex-nowrap overflow-x-auto bg-[var(--color-surface-container-low)]/40 p-1 rounded-2xl border border-[var(--color-outline-variant)]/50 backdrop-blur-sm">
          {GROUP_TABS.map((t) => {
            const isActive = rodada === t.value
            return (
              <Link key={t.value} href={`/palpites/${t.value}`}
                className={`px-1.5 py-1 rounded-xl text-[9px] font-extrabold uppercase tracking-wider transition-all duration-200 text-center flex-1 min-w-[26px] ${
                  isActive
                    ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-[0_0_10px_rgba(154,217,17,0.25)]'
                    : 'text-[var(--color-on-surface-variant)] hover:text-white hover:bg-[var(--color-surface-container-high)]/60'
                }`}>
                {t.label}
              </Link>
            )
          })}
          <div className="w-[1px] bg-[var(--color-outline-variant)]/30 my-1 self-stretch mx-0.5" />
          {KNOCKOUT_TABS.map((t) => {
            const isActive = rodada === t.value
            return (
              <Link key={t.value} href={`/palpites/${t.value}`}
                className={`px-1.5 py-1 rounded-xl text-[9px] font-extrabold uppercase tracking-wider transition-all duration-200 text-center flex-1 min-w-[26px] ${
                  isActive
                    ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-[0_0_10px_rgba(154,217,17,0.25)]'
                    : 'text-[var(--color-on-surface-variant)] hover:text-white hover:bg-[var(--color-surface-container-high)]/60'
                }`}>
                {t.label}
              </Link>
            )
          })}
        </div>
      </div>

      {!matches?.length && (
        <div className="rounded-[24px] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/50 backdrop-blur-sm p-8 text-center text-sm text-[var(--color-on-surface-variant)]">
          Nenhum jogo nesta fase ainda. Aguardar sorteio ou importar jogos no painel admin.
        </div>
      )}

      {/* Progresso — apenas quando há jogos abertos */}
      {openMatches.length > 0 && (
        <div className={`rounded-[24px] p-2 border transition-colors duration-300 flex justify-between items-center ${
          openWithPred === openMatches.length
            ? 'bg-[var(--color-primary)]/5 border-[var(--color-primary)]/20 text-[var(--color-primary)]'
            : 'bg-[var(--color-secondary)]/5 border-[var(--color-secondary)]/20 text-[var(--color-secondary)]'
        }`}>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold flex items-center gap-1.5">
              {openWithPred === openMatches.length ? (
                <>
                  <svg className="w-4 h-4 text-[var(--color-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                  Todos os palpites feitos!
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 text-[var(--color-secondary)] animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                  {openMatches.length - openWithPred} jogo{openMatches.length - openWithPred > 1 ? 's' : ''} sem palpite
                </>
              )}
            </span>
          </div>
          <span className="text-xs font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-black/30 border border-current/20">
            {openWithPred}/{openMatches.length}
          </span>
        </div>
      )}

      {/* Jogos abertos — agrupados por Grupo A, B... */}
      {openMatches.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-[10px] font-bold text-[var(--color-on-surface-variant)] uppercase tracking-widest flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]"></span>
            Abertos para palpite
          </h2>
          {isGroupStage
            ? <div className="flex flex-col gap-4">
                {[...groupMatchesByGroup(openMatches).entries()].map(([group, ms]) => (
                  <div key={group} className="flex flex-col gap-2">
                    <div className="text-[10px] font-black uppercase tracking-widest px-2 text-[var(--color-on-surface)] opacity-80">
                      Grupo {group}
                    </div>
                    <div className="flex flex-col gap-4">
                      {ms.map((m) => <PredictionCard key={m.id} match={m} existing={predMap.get(m.id) ?? null} />)}
                    </div>
                  </div>
                ))}
              </div>
            : <div className="flex flex-col gap-4">
                {openMatches.map((m: Match) => <PredictionCard key={m.id} match={m} existing={predMap.get(m.id) ?? null} />)}
              </div>
          }
        </section>
      )}

      {/* Jogos fechados */}
      {closedMatches.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-[10px] font-bold text-[var(--color-on-surface-variant)] uppercase tracking-widest flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-surface-container-bright)]"></span>
            Palpites encerrados — {closedMatches.length}
          </h2>
          {isGroupStage
            ? <div className="flex flex-col gap-4">
                {[...groupMatchesByGroup(closedMatches).entries()].map(([group, ms]) => (
                  <div key={group} className="flex flex-col gap-2">
                    <div className="text-[10px] font-black uppercase tracking-widest px-2 text-[var(--color-on-surface)] opacity-80">
                      Grupo {group}
                    </div>
                    <div className="flex flex-col gap-4">
                      {ms.map((m) => <PredictionCard key={m.id} match={m} existing={predMap.get(m.id) ?? null} />)}
                    </div>
                  </div>
                ))}
              </div>
            : <div className="flex flex-col gap-4">
                {closedMatches.map((m: Match) => <PredictionCard key={m.id} match={m} existing={predMap.get(m.id) ?? null} />)}
              </div>
          }
        </section>
      )}
    </main>
  )
}
