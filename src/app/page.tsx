import { requireAuth } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'
import { Flag } from '@/components/ui/Flag'
import { LocalDate } from '@/components/ui/LocalDate'
import { ROUND_LABELS } from '@/lib/types'
import type { Match, Prediction } from '@/lib/types'
import Link from 'next/link'
import { logout } from '@/actions/auth'
import { Avatar } from '@/components/ui/Avatar'

const CUTOFF_HOURS = 36

function isCutoffPassed(matchDate: string): boolean {
  const cutoff = new Date(matchDate).getTime() - CUTOFF_HOURS * 60 * 60 * 1000
  return Date.now() >= cutoff
}

function Countdown({ targetDate }: { targetDate: string }) {
  const cutoff = new Date(new Date(targetDate).getTime() - CUTOFF_HOURS * 60 * 60 * 1000)
  const diff = cutoff.getTime() - Date.now()
  if (diff <= 0) return null

  const hours = Math.floor(diff / 3600000)
  const minutes = Math.floor((diff % 3600000) / 60000)

  return (
    <span style={{ fontSize: '0.75rem', color: hours < 6 ? '#ff6b75' : 'var(--copa-muted)' }}>
      ⏰ {hours}h {minutes}m para fechar palpites
    </span>
  )
}

export default async function DashboardPage() {
  const session = await requireAuth()
  const supabase = createServerClient()

  const [
    { data: upcomingMatches },
    { data: myPredictions },
    { data: leaderboard },
    { data: allLeaderboard },
    { data: profile },
  ] = await Promise.all([
    supabase.from('matches').select('*').eq('status', 'SCHEDULED').order('match_date', { ascending: true }).limit(10),
    supabase.from('predictions').select('match_id').eq('user_id', session.userId),
    supabase.from('leaderboard_cache')
      .select('user_id, total_points, profile:profiles(display_name, group_type, is_active)')
      .order('total_points', { ascending: false }).limit(5),
    supabase.from('leaderboard_cache')
      .select('user_id, total_points')
      .order('total_points', { ascending: false }),
    supabase.from('profiles').select('avatar_url, nickname').eq('id', session.userId).maybeSingle(),
  ])

  const upcomingIds = new Set((upcomingMatches ?? []).map((m: Match) => m.id))
  const predictedSet = new Set((myPredictions ?? []).map((p: Pick<Prediction, 'match_id'>) => p.match_id))

  // Separar: abertos (antes do cutoff) vs travados (após cutoff mas antes do jogo)
  const openMatches = (upcomingMatches ?? []).filter((m: Match) => !isCutoffPassed(m.match_date) && upcomingIds.has(m.id))
  const pendingCount = openMatches.filter((m: Match) => !predictedSet.has(m.id)).length

  const userRank = (allLeaderboard ?? []).findIndex((r: { user_id: string }) => r.user_id === session.userId) + 1
  const userPoints = (allLeaderboard ?? []).find((r: { user_id: string }) => r.user_id === session.userId)?.total_points ?? 0

  return (
    <>
      {/* Top App Bar */}
      <header className="fixed top-0 w-full max-w-[480px] z-50 flex justify-between items-center px-5 h-16 bg-[var(--color-surface)]/80 backdrop-blur-xl border-b border-[var(--color-outline-variant)]/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-[var(--color-primary)] overflow-hidden transition-transform active:scale-95 flex items-center justify-center bg-[var(--color-surface-container-highest)]">
            <Avatar
              userId={session.userId}
              displayName={session.displayName}
              avatarUrl={profile?.avatar_url}
              nickname={profile?.nickname}
              size={36}
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[18px] font-semibold text-[var(--color-primary)] leading-[1.4]">{session.displayName}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-[var(--color-primary)]/20 px-3 py-1 rounded-full border border-[var(--color-primary)]/30">
            <span className="text-[12px] font-bold text-[var(--color-primary)] leading-[1]">{userPoints} pts</span>
          </div>
          <form action={logout}>
            <button type="submit" className="w-10 h-10 flex items-center justify-center rounded-full bg-[var(--color-surface-container)] hover:opacity-80 transition-opacity">
              <span className="material-symbols-outlined text-[var(--color-on-surface)]" style={{ fontVariationSettings: "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24" }}>logout</span>
            </button>
          </form>
        </div>
      </header>

      <main className="pt-20 px-5 pb-32 max-w-[480px] mx-auto min-h-screen flex flex-col gap-8">
        
        {/* Dashboard Overview */}
        {(userRank > 0 || pendingCount > 0 || (myPredictions?.length ?? 0) > 0) && (
          <section className="flex flex-col gap-4">
            {/* Global Leaderboard Card */}
            {userRank > 0 && (
              <div className="relative overflow-hidden rounded-[24px] p-6 border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md shadow-xl">
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-[radial-gradient(circle_at_center,rgba(128,131,255,0.15)_0%,transparent_70%)]"></div>
                <div className="relative z-10 flex justify-between items-center">
                  <div>
                    <h1 className="font-[family-name:var(--font-geist)] font-bold text-2xl text-[var(--color-on-surface)] leading-[1.2]">Ranking Global</h1>
                    <p className="text-sm font-normal text-[var(--color-on-surface-variant)] leading-[1.5] mt-1">Você está indo muito bem nesta temporada!</p>
                  </div>
                  <div className="text-right">
                    <span className="font-[family-name:var(--font-geist)] font-extrabold text-5xl text-[var(--color-primary)] tracking-tighter leading-[1.1]">#{userRank}</span>
                    <p className="text-[12px] font-bold text-[var(--color-on-surface-variant)] uppercase leading-[1] mt-1">Sua Posição</p>
                  </div>
                </div>
              </div>
            )}

            {/* Prediction Stats / Next Milestone */}
            {(pendingCount > 0 || (myPredictions?.length ?? 0) > 0) && (
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-[24px] p-6 flex flex-col justify-between min-h-[160px] relative overflow-hidden border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md">
                  <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-[radial-gradient(circle_at_center,rgba(79,219,200,0.1)_0%,transparent_70%)]"></div>
                  <div className="flex justify-between items-start relative z-10">
                    <h2 className="text-lg font-semibold text-[var(--color-on-surface)] leading-[1.4]">Estatísticas de Palpites</h2>
                  </div>
                  <div className="mt-4 relative z-10">
                    <span className="font-[family-name:var(--font-geist)] font-extrabold text-[36px] text-[var(--color-on-surface)] leading-[1] tracking-[0.1em]">
                      {myPredictions?.length || 0}
                      <span className="text-lg font-semibold text-[var(--color-on-surface-variant)] leading-[1.4] tracking-normal">/104</span>
                    </span>
                  </div>
                </div>

                <Link href="/palpites/1" className="rounded-[24px] p-6 flex flex-col justify-between min-h-[160px] relative overflow-hidden border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md group hover:border-[var(--color-primary)]/50 transition-colors">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(128,131,255,0.15)_0%,transparent_70%)] opacity-30"></div>
                  <div className="relative z-10">
                    <h2 className="text-lg font-semibold text-[var(--color-on-surface)] leading-[1.4]">Jogos da rodada</h2>
                  </div>
                  <div className="relative z-10 flex justify-between items-end">
                    <span className="font-[family-name:var(--font-geist)] font-extrabold text-[36px] text-[var(--color-on-surface)] leading-[1] tracking-[0.1em]">
                      {pendingCount}
                      <span className="text-lg font-semibold text-[var(--color-on-surface-variant)] leading-[1.4] tracking-normal">/{openMatches.length}</span>
                    </span>
                    <span className="material-symbols-outlined text-[var(--color-primary)] text-2xl transition-transform group-hover:translate-x-1" style={{ fontVariationSettings: "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24" }}>arrow_forward</span>
                  </div>
                </Link>
              </div>
            )}
          </section>
        )}

        {/* Upcoming Matches */}
        {openMatches.length > 0 && (
          <section className="flex flex-col gap-4">
            <div className="flex justify-between items-end">
              <h2 className="font-[family-name:var(--font-geist)] font-bold text-2xl text-[var(--color-on-surface)] leading-[1.2]">Próximos Jogos</h2>
              <Link href="/palpites/1" className="text-[12px] font-bold text-[var(--color-primary)] uppercase leading-[1] hover:opacity-80">VER TODOS</Link>
            </div>
            <div className="flex flex-col gap-4">
              {openMatches.slice(0, 5).map((match: Match) => {
                 const hasPredicted = predictedSet.has(match.id);
                 return (
                <div key={match.id} className="rounded-[16px] p-5 flex flex-col gap-4 relative overflow-hidden group active:scale-[0.98] transition-transform border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md">
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col gap-1">
                      <span className="text-[12px] font-bold text-[var(--color-on-surface-variant)] uppercase tracking-widest leading-[1]">
                        <LocalDate iso={match.match_date} format="date" /> • <LocalDate iso={match.match_date} format="time" />
                      </span>
                      {match.venue && (
                        <span className="text-[10px] font-semibold text-[var(--color-on-surface-variant)] opacity-70 flex items-center gap-0.5">
                          {match.venue}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 bg-[var(--color-surface-container-high)] px-2 py-0.5 rounded text-[12px] font-bold text-[var(--color-on-surface-variant)] leading-[1] mt-0.5">
                      <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24" }}>stadium</span>
                      <span>{ROUND_LABELS[match.round]}</span>
                    </div>
                  </div>
                  <div className="flex justify-center items-center gap-4">
                    <div className="flex flex-col items-center gap-2 flex-1">
                      <div className="w-14 h-14 bg-[var(--color-surface-container-highest)] rounded-xl shadow-inner flex items-center justify-center">
                        <Flag code={match.home_team_code} size={40} />
                      </div>
                      <span className="text-[12px] font-bold text-[var(--color-on-surface)] uppercase tracking-widest leading-[1] text-center">{match.home_team}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-lg font-semibold text-[var(--color-outline)] leading-[1.4]">VS</span>
                      {hasPredicted ? (
                         <span className="text-[12px] font-bold text-[var(--color-primary)] uppercase leading-[1]">PALPITADO</span>
                       ) : (
                         <Link href={`/palpites/${match.round}`} className="bg-[var(--color-primary)] text-[var(--color-on-primary)] px-4 py-1.5 rounded-full text-[12px] font-bold uppercase leading-[1] shadow-[0_4px_14px_rgba(154,217,17,0.2)] hover:opacity-90 transition-opacity">PALPITE</Link>
                       )}
                    </div>
                    <div className="flex flex-col items-center gap-2 flex-1">
                      <div className="w-14 h-14 bg-[var(--color-surface-container-highest)] rounded-xl shadow-inner flex items-center justify-center">
                        <Flag code={match.away_team_code} size={40} />
                      </div>
                      <span className="text-[12px] font-bold text-[var(--color-on-surface)] uppercase tracking-widest leading-[1] text-center">{match.away_team}</span>
                    </div>
                  </div>
                </div>
              )})}
            </div>
          </section>
        )}

        {/* Leaderboard Table Preview */}
        {leaderboard && leaderboard.length > 0 && (
          <section className="flex flex-col gap-4">
            <div className="flex justify-between items-end">
              <h2 className="font-[family-name:var(--font-geist)] font-bold text-2xl text-[var(--color-on-surface)] leading-[1.2]">Ranking</h2>
              <Link href="/classificacao" className="text-[12px] font-bold text-[var(--color-primary)] uppercase leading-[1] hover:opacity-80">TABELA COMPLETA</Link>
            </div>
            <div className="rounded-[16px] border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md overflow-hidden">
              {(leaderboard as unknown as Array<{ user_id: string; total_points: number; profile: { display_name: string; is_active: boolean } }>).map((row, idx) => (
                <div
                  key={row.user_id}
                  className={`flex items-center justify-between px-5 py-3 border-b border-[var(--color-outline-variant)]/30 last:border-b-0 ${row.user_id === session.userId ? 'bg-[var(--color-primary)]/5' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`font-bold w-5 text-sm ${idx < 3 ? 'text-[var(--color-primary)]' : 'text-[var(--color-on-surface-variant)]'}`}>
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-sm">{row.profile.display_name}</span>
                    {row.user_id === session.userId && (
                      <span className="text-[8px] bg-[var(--color-primary)]/20 text-[var(--color-primary)] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest border border-[var(--color-primary)]/30">
                        Você
                      </span>
                    )}
                  </div>
                  <span className="font-bold text-[var(--color-primary)] text-sm">{row.total_points}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {openMatches.length === 0 && (!leaderboard || leaderboard.length === 0) && (
          <div className="rounded-[24px] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/50 flex flex-col items-center justify-center p-12 text-center">
            <div className="text-4xl mb-3 opacity-80">⚽</div>
            <p className="text-[var(--color-on-surface-variant)] font-medium">Aguardando o início da Copa 2026!</p>
          </div>
        )}
      </main>
    </>
  )
}
