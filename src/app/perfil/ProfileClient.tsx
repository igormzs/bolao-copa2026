'use client'

import { useActionState, useState, useRef, useEffect } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import { updateProfile } from '@/actions/profile'
import { BADGE_DEFINITIONS } from '@/lib/badges'
import type { Profile } from '@/lib/types'

const TLA_TO_FLAG: Record<string, string> = {
  ALG: 'dz', ARG: 'ar', AUS: 'au', AUT: 'at', BEL: 'be',
  BIH: 'ba', BRA: 'br', CAN: 'ca', CPV: 'cv', COL: 'co',
  COD: 'cd', CRO: 'hr', CUR: 'cw', CZE: 'cz', ECU: 'ec',
  EGY: 'eg', ENG: 'gb-eng', FRA: 'fr', GER: 'de', GHA: 'gh',
  HAI: 'ht', IRN: 'ir', IRQ: 'iq', CIV: 'ci', JPN: 'jp',
  JOR: 'jo', MEX: 'mx', MAR: 'ma', NED: 'nl', NZL: 'nz',
  NOR: 'no', PAN: 'pa', PAR: 'py', POR: 'pt', QAT: 'qa',
  KSA: 'sa', SCO: 'gb-sct', SEN: 'sn', RSA: 'za', KOR: 'kr',
  ESP: 'es', SWE: 'se', SUI: 'ch', TUN: 'tn', TUR: 'tr',
  USA: 'us', URY: 'uy', UZB: 'uz',
}

const TEAM_NAMES: Record<string, string> = {
  GER: 'Alemanha',
  KSA: 'Arábia Saudita',
  ALG: 'Argélia',
  ARG: 'Argentina',
  AUS: 'Austrália',
  AUT: 'Áustria',
  BEL: 'Bélgica',
  BIH: 'Bósnia-Herzegovina',
  BRA: 'Brasil',
  CPV: 'Cabo Verde',
  CAN: 'Canadá',
  QAT: 'Catar',
  COL: 'Colômbia',
  COD: 'Congo RD',
  KOR: 'Coreia do Sul',
  CIV: 'Costa do Marfim',
  CRO: 'Croácia',
  CUR: 'Curaçao',
  EGY: 'Egito',
  ECU: 'Equador',
  SCO: 'Escócia',
  ESP: 'Espanha',
  USA: 'Estados Unidos',
  FRA: 'França',
  GHA: 'Gana',
  HAI: 'Haiti',
  ENG: 'Inglaterra',
  IRN: 'Irã',
  IRQ: 'Iraque',
  JPN: 'Japão',
  JOR: 'Jordânia',
  MAR: 'Marrocos',
  MEX: 'México',
  NOR: 'Noruega',
  NZL: 'Nova Zelândia',
  NED: 'Países Baixos',
  PAN: 'Panamá',
  PAR: 'Paraguai',
  POR: 'Portugal',
  CZE: 'República Checa',
  SEN: 'Senegal',
  SUI: 'Suíça',
  TUN: 'Tunísia',
  TUR: 'Turquia',
  URY: 'Uruguai',
  UZB: 'Uzbequistão',
}

const COUNTRIES = [
  { code: '', name: 'Nenhum' },
  ...Object.entries(TEAM_NAMES)
    .map(([tla, name]) => ({ code: tla, name }))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
]

function getFlagEmoji(tla: string): string {
  if (!tla) return '🏳️'
  const countryCode = TLA_TO_FLAG[tla.toUpperCase()]
  if (!countryCode) return '🏳️'
  const lower = countryCode.toLowerCase()
  if (lower === 'gb-eng') return '🏴󠁧󠁢󠁥󠁮󠁧󠁿'
  if (lower === 'gb-sct') return '🏴󠁧󠁢󠁳󠁣󠁴󠁿'
  if (lower === 'gb-wls') return '🏴󠁧󠁢󠁷󠁬󠁳󠁿'
  if (lower === 'gb-nir') return '🇬🇧'

  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0))
  
  try {
    return String.fromCodePoint(...codePoints)
  } catch (e) {
    return '🏳️'
  }
}

interface BadgeRow {
  badge_type: string
  awarded_at: string
}

interface StatsData {
  predictedCount: number
  exactCount: number
  winnerCount: number
  exactAccuracy: number
  winnerAccuracy: number
  totalPoints: number
  groupPoints: number
  knockoutPoints: number
  brazilTotal: number
  brazilWinnerCount: number
  bestRound: string
  bestRoundPoints: number
  pointsByRound: { round: string; label: string; points: number }[]
}

type ProfileTab = 'perfil' | 'estatisticas' | 'conquistas'

interface ProfileClientProps {
  profile: Profile
  badges: BadgeRow[]
  userId: string
}

export function ProfileClient({ profile, badges, userId }: ProfileClientProps) {
  const [tab, setTab] = useState<ProfileTab>('perfil')
  const [avatarPreview, setAvatarPreview] = useState<string | null>(profile.avatar_url ?? null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [stats, setStats] = useState<StatsData | null>(null)
  const [statsLoading, setStatsLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const [state, action, pending] = useActionState(updateProfile, null)

  useEffect(() => {
    if (tab === 'estatisticas' && !stats) {
      setStatsLoading(true)
      fetch(`/api/stats/${userId}`)
        .then((r) => r.json())
        .then((data) => { setStats(data); setStatsLoading(false) })
        .catch(() => setStatsLoading(false))
    }
  }, [tab, userId, stats])

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadError(null)
    const preview = URL.createObjectURL(file)
    setAvatarPreview(preview)

    const fd = new FormData()
    fd.append('avatar', file)
    setUploading(true)

    try {
      const res = await fetch('/api/upload-avatar', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) {
        setUploadError(data.error ?? 'Erro ao fazer upload')
        setAvatarPreview(profile.avatar_url ?? null)
      } else {
        setAvatarPreview(data.url)
      }
    } catch {
      setUploadError('Erro de rede')
      setAvatarPreview(profile.avatar_url ?? null)
    } finally {
      setUploading(false)
    }
  }

  const badgeSet = new Set(badges.map((b) => b.badge_type))

  const tabs: { value: ProfileTab; label: string }[] = [
    { value: 'perfil', label: 'Perfil' },
    { value: 'estatisticas', label: 'Estatísticas' },
    { value: 'conquistas', label: 'Conquistas' },
  ]
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-bold text-xl tracking-tight">Meu Perfil</h1>

      <div className="flex gap-1 flex-wrap bg-[var(--color-surface-container-low)]/40 p-1 rounded-2xl border border-[var(--color-outline-variant)]/50 backdrop-blur-sm">
        {tabs.map((t) => {
          const isActive = tab === t.value
          return (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              className={`px-2.5 py-1.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider transition-all duration-200 text-center flex-1 min-w-[64px] ${
                isActive
                  ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-[0_0_10px_rgba(154,217,17,0.25)] font-black'
                  : 'text-[var(--color-on-surface-variant)] hover:text-white hover:bg-[var(--color-surface-container-high)]/60'
              }`}
            >
              {t.label}
            </button>
          )
        })}
      </div>

      {tab === 'perfil' && (
        <div className="rounded-[24px] p-6 border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md flex flex-col gap-6">
          {/* Avatar section */}
          <div className="flex items-center gap-4 border-b border-[var(--color-outline-variant)]/30 pb-6">
            <div className="relative cursor-pointer group" onClick={() => fileRef.current?.click()}>
              <Avatar
                userId={userId}
                displayName={profile.display_name}
                avatarUrl={avatarPreview}
                nickname={profile.nickname}
                size={64}
              />
              <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-lg text-white">
                {uploading ? '⏳' : '📷'}
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[var(--color-surface-container-highest)] border border-[var(--color-outline-variant)] flex items-center justify-center text-xs">
                📷
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="font-bold text-sm text-[var(--color-on-surface)]">{profile.nickname ?? profile.display_name}</div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-[var(--color-on-surface-variant)]">Clique para mudar foto</div>
              {uploadError && <div className="text-xs text-[var(--color-error)] font-medium mt-1">{uploadError}</div>}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>

          <form action={action} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                Nome *
              </label>
              <input
                className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-semibold text-[var(--color-on-surface)] py-2.5 px-3.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                name="display_name"
                defaultValue={profile.display_name}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                Apelido
              </label>
              <input
                className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-semibold text-[var(--color-on-surface)] py-2.5 px-3.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                name="nickname"
                defaultValue={profile.nickname ?? ''}
                placeholder="Como quer ser chamado?"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                Bio
              </label>
              <textarea
                className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-semibold text-[var(--color-on-surface)] py-2.5 px-3.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                name="bio"
                defaultValue={profile.bio ?? ''}
                rows={3}
                placeholder="Apresente-se..."
                style={{ resize: 'vertical' }}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                Time do coração
              </label>
              <div className="relative">
                <select
                  name="favorite_team_code"
                  defaultValue={profile.favorite_team_code?.toUpperCase() ?? ''}
                  className="w-full appearance-none bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-semibold text-[var(--color-on-surface)] py-2.5 pl-3.5 pr-10 outline-none focus:border-[var(--color-primary)] transition-colors"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code} className="bg-[var(--color-surface-container)] text-[var(--color-on-surface)]">
                      {c.code ? `${getFlagEmoji(c.code)} ${c.name}` : c.name}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-[var(--color-on-surface-variant)]">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {state?.error && (
              <div className="text-xs text-[var(--color-error)] font-medium mt-1">{state.error}</div>
            )}
            {state?.success && (
              <div className="text-xs text-green-400 font-medium mt-1">Perfil atualizado!</div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-[var(--color-primary)] text-[var(--color-on-primary)] rounded-full text-xs font-extrabold uppercase tracking-wider shadow-[0_0_12px_rgba(154,217,17,0.25)] transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none mt-2"
              disabled={pending}
            >
              {pending ? 'Salvando...' : 'Salvar'}
            </button>
          </form>
        </div>
      )}

      {tab === 'estatisticas' && (
        <div>
          {statsLoading ? (
            <div className="rounded-[24px] p-6 border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md text-center text-xs text-[var(--color-on-surface-variant)]">Carregando...</div>
          ) : stats ? (
            <StatsPanel stats={stats} />
          ) : (
            <div className="rounded-[24px] p-6 border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md text-center text-xs text-[var(--color-on-surface-variant)]">Sem dados ainda</div>
          )}
        </div>
      )}

      {tab === 'conquistas' && (
        <div className="grid grid-cols-2 gap-4">
          {BADGE_DEFINITIONS.map((def) => {
            const earned = badgeSet.has(def.type)
            return (
              <div
                key={def.type}
                className="rounded-[24px] border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md text-center p-5 flex flex-col items-center justify-center gap-2 transition-all duration-300 hover:border-[var(--color-primary)]/50"
                style={{ opacity: earned ? 1 : 0.35 }}
              >
                <div className="text-3xl filter drop-shadow-[0_0_8px_rgba(255,255,255,0.1)]">{def.emoji}</div>
                <div className="font-extrabold text-xs text-[var(--color-on-surface)] mt-1">{def.label}</div>
                <div className="text-[10px] text-[var(--color-on-surface-variant)] leading-normal mt-0.5">{def.description}</div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function StatItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between items-center py-2.5 border-b border-[var(--color-outline-variant)]/20 last:border-b-0">
      <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-on-surface-variant)]">{label}</span>
      <span className="text-xs font-extrabold text-[var(--color-on-surface)]">{value}</span>
    </div>
  )
}

function StatsPanel({ stats }: { stats: StatsData }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-[24px] p-6 border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md flex flex-col gap-1">
        <StatItem label="Palpites realizados" value={stats.predictedCount} />
        <StatItem label="Placares exatos" value={stats.exactCount} />
        <StatItem label="Vencedores corretos" value={stats.winnerCount} />
        <StatItem label="Precisão exata" value={`${(stats.exactAccuracy * 100).toFixed(1)}%`} />
        <StatItem label="Precisão vencedor" value={`${(stats.winnerAccuracy * 100).toFixed(1)}%`} />
      </div>
      <div className="rounded-[24px] p-6 border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md flex flex-col gap-1">
        <StatItem label="Total de pontos" value={stats.totalPoints} />
        <StatItem label="Pontos fase de grupos" value={stats.groupPoints} />
        <StatItem label="Pontos mata-mata" value={stats.knockoutPoints} />
        <StatItem label="Pontos em jogos do Brasil" value={stats.brazilTotal} />
        <StatItem label="Vit. Brasil acertadas" value={stats.brazilWinnerCount} />
      </div>
      {stats.bestRound && (
        <div className="rounded-[24px] p-6 border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md flex flex-col gap-1">
          <StatItem label="Melhor rodada" value={stats.bestRound} />
          <StatItem label="Pontos na melhor rodada" value={stats.bestRoundPoints} />
        </div>
      )}
      {stats.pointsByRound.length > 0 && (
        <div className="rounded-[24px] p-6 border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md flex flex-col gap-1">
          <div className="font-extrabold text-[10px] tracking-wider uppercase text-[var(--color-primary)] border-b border-[var(--color-outline-variant)]/30 pb-2 mb-1">
            Pontos por Rodada
          </div>
          {stats.pointsByRound.map(({ round, label, points }) => (
            <StatItem key={round} label={label} value={points} />
          ))}
        </div>
      )}
    </div>
  )
}
