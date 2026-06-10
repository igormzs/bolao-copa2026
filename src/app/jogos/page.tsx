import { requireAuth } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'
import { Flag } from '@/components/ui/Flag'
import { LocalDate } from '@/components/ui/LocalDate'
import { ROUND_LABELS } from '@/lib/types'
import type { Match, Prediction } from '@/lib/types'

export const revalidate = 60

export default async function JogosPage() {
  const session = await requireAuth()
  const supabase = createServerClient()

  const [{ data: matches }, { data: predictions }] = await Promise.all([
    supabase.from('matches').select('*').order('match_date', { ascending: true }),
    supabase.from('predictions').select('*').eq('user_id', session.userId),
  ])

  const predMap = new Map((predictions ?? []).map((p: Prediction) => [p.match_id, p]))

  const roundOrder = ['GROUP_1', 'GROUP_2', 'GROUP_3', 'R32', 'R16', 'QF', 'SF', 'THIRD', 'FINAL']
  const grouped = new Map<string, Match[]>()
  for (const m of matches ?? []) {
    if (!grouped.has(m.round)) grouped.set(m.round, [])
    grouped.get(m.round)!.push(m as Match)
  }

  function subgroupByGroup(ms: Match[]): Map<string, Match[]> {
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
      <div className="flex flex-col gap-4">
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

        <div className="flex items-center justify-between">
          <h1 className="font-bold text-xl tracking-tight">Central de Jogos</h1>
          <svg className="w-5 h-5 text-[var(--color-on-surface-variant)]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
        </div>
      </div>

      {roundOrder.map((round) => {
        const roundMatches = grouped.get(round)
        if (!roundMatches?.length) return null

        const isGroupStage = round.startsWith('GROUP_')

        return (
          <section key={round} className="flex flex-col gap-4">
            <h2 className="text-[10px] font-bold text-[var(--color-on-surface-variant)] uppercase tracking-widest mb-0 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]"></span>
              {ROUND_LABELS[round] ?? round}
            </h2>

            {isGroupStage
              ? [...subgroupByGroup(roundMatches).entries()].map(([group, ms]) => (
                  <div key={group} className="flex flex-col gap-4">
                    <div className="text-[10px] font-black uppercase tracking-widest px-2 text-[var(--color-on-surface)] opacity-80 mt-2">
                      Grupo {group}
                    </div>
                    <div className="flex flex-col gap-4">
                      {ms.map((match) => <MatchRow key={match.id} match={match} pred={predMap.get(match.id)} />)}
                    </div>
                  </div>
                ))
              : <div className="flex flex-col gap-4">
                  {roundMatches.map((match: Match) => <MatchRow key={match.id} match={match} pred={predMap.get(match.id)} />)}
                </div>
            }
          </section>
        )
      })}

      {!matches?.length && (
        <div className="rounded-[24px] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/50 flex flex-col items-center justify-center p-12 text-center">
          <p className="text-[var(--color-on-surface-variant)] font-medium">Nenhum jogo cadastrado ainda.</p>
        </div>
      )}
    </main>
  )
}

function MatchRow({ match, pred }: { match: Match; pred: Prediction | undefined }) {
  const isFinished = match.status === 'FINISHED'
  const isLive = match.status === 'LIVE'
  const hasStarted = new Date(match.match_date) <= new Date()

  return (
    <div className={`relative rounded-[24px] p-5 border ${match.is_brazil_match ? 'border-[var(--color-primary)] shadow-[0_0_15px_rgba(154,217,17,0.15)]' : 'border-[var(--color-outline-variant)]/30'} bg-[var(--color-surface-container-low)]/60 backdrop-blur-md overflow-hidden`}>
      {isLive && <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-[#ffb4ab]/10 rounded-full blur-[40px] pointer-events-none"></div>}

      {/* Cabeçalho */}
      <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-4">
        <span>{ROUND_LABELS[match.round] ?? match.round}</span>
        {match.is_brazil_match && (
          <span className="bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/30 px-2 py-0.5 rounded-full font-black text-[8px] tracking-wider">🇧🇷 2x Points</span>
        )}
      </div>

      <div className="flex justify-between items-center px-1">
        {/* Time casa */}
        <div className="flex flex-col items-center gap-2 w-1/3">
          <div className="w-14 h-14 bg-[var(--color-surface-container-highest)] rounded-xl shadow-inner flex items-center justify-center">
            <Flag code={match.home_team_code} size={40} />
          </div>
          <span className="text-[12px] font-bold text-center uppercase tracking-widest leading-[1] text-[var(--color-on-surface)]">{match.home_team}</span>
        </div>

        {/* Placar, VS, Data/Hora e Cidade no Centro */}
        <div className="flex flex-col items-center justify-center w-1/3 gap-5">
          {/* Top: Date/Time Pill or Live/Finished Pill */}
          <span suppressHydrationWarning className={`px-2.5 py-1 rounded-xl border text-[8px] font-black tracking-wider uppercase text-center whitespace-nowrap ${
            isLive 
              ? 'bg-[#3b1116] text-[#ffb4ab] border-[#a40217]/30 animate-pulse' 
              : isFinished 
                ? 'bg-[var(--color-surface-container-highest)] text-[var(--color-on-surface-variant)] border-[var(--color-outline-variant)]/50' 
                : 'bg-[var(--color-surface-container)] text-[var(--color-primary)] border-[var(--color-primary)]/20'
          }`}>
            {isLive ? '● AO VIVO' : isFinished ? 'Encerrado' : <LocalDate iso={match.match_date} format="datetime" />}
          </span>

          {/* Middle: VS or Score */}
          {isFinished || isLive ? (
            <span className="font-[family-name:var(--font-geist)] font-black text-3xl tracking-wider select-none">
              {match.home_score} <span className="text-[var(--color-primary)] mx-0.5">:</span> {match.away_score}
            </span>
          ) : (
            <span className="text-xl font-black text-[var(--color-outline)]/40 tracking-wider uppercase select-none">VS</span>
          )}

          {/* Bottom: City Sede Pill */}
          {match.venue ? (
            <span className={`px-2.5 py-1 rounded-xl border text-[8px] font-black tracking-wider text-center whitespace-nowrap bg-[var(--color-surface-container-highest)] text-[var(--color-on-surface-variant)] border-[var(--color-outline-variant)]/50`}>
              {match.venue}
            </span>
          ) : (
            <span className="opacity-0 select-none text-[8px] py-1">placeholder</span>
          )}

          {match.is_brazil_match && (
            <div className="flex items-center gap-1 mt-1 text-[8px] uppercase tracking-widest font-black text-[var(--color-primary)]">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" /></svg>
              Pontos em Dobro
            </div>
          )}
        </div>

        {/* Time visitante */}
        <div className="flex flex-col items-center gap-2 w-1/3">
          <div className="w-14 h-14 bg-[var(--color-surface-container-highest)] rounded-xl shadow-inner flex items-center justify-center">
            <Flag code={match.away_team_code} size={40} />
          </div>
          <span className="text-[12px] font-bold text-center uppercase tracking-widest leading-[1] text-[var(--color-on-surface)]">{match.away_team}</span>
        </div>
      </div>

      {/* Meu palpite (após kickoff) */}
      {hasStarted && (
        <div className="mt-5 pt-3 border-t border-[var(--color-outline-variant)]/50 flex justify-between items-center text-[10px] font-bold">
          <span className="text-[var(--color-on-surface-variant)] uppercase tracking-wider">Seu Palpite:</span>
          {pred ? (
            <div className="flex items-center gap-3">
              <div className="px-3 py-1 rounded-full bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 text-[var(--color-primary)]">
                {pred.home_score} : {pred.away_score}
              </div>
              {pred.points_earned != null ? (
                <div className={`px-2 py-1 rounded-md ${pred.points_earned > 0 ? 'bg-[#1e2f00] text-[var(--color-primary)] border border-[var(--color-primary)]/30' : 'bg-[#3b1116] text-[#ffb4ab] border border-[#a40217]/30'}`}>
                  {pred.points_earned} pts
                </div>
              ) : (
                <span className="text-[8px] text-[var(--color-on-surface-variant)] uppercase">AGUARDANDO</span>
              )}
            </div>
          ) : (
            <span className="px-3 py-1 rounded-full bg-[#3b1116] text-[#ffb4ab] border border-[#a40217]/30">Sem Palpite</span>
          )}
        </div>
      )}
    </div>
  )
}
