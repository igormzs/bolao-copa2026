'use client'

import { useState, useEffect } from 'react'
import { PRIZE_POOL_PER_GROUP, PRIZE_PERCENTAGES, ROUND_LABELS } from '@/lib/types'
import { Avatar } from '@/components/ui/Avatar'
import Image from 'next/image'

interface LeaderboardRow {
  user_id: string
  total_points: number
  group_points: number
  knockout_points: number
  matches_predicted: number
  exact_scores: number
  profile: {
    display_name: string
    group_type: string
    is_active: boolean
    nickname: string | null
    avatar_url: string | null
  }
}

interface RoundRankingRow {
  user_id: string
  points: number
  display_name: string
  nickname: string | null
  avatar_url: string | null
}

type Tab = 'geral' | 'entendedor' | 'nao_entendedor' | 'rodada'

function calcPrize(rank: number): number | null {
  if (rank <= 3) return Math.round(PRIZE_POOL_PER_GROUP * PRIZE_PERCENTAGES[rank - 1])
  return null
}

function LeaderboardTable({ rows, showPrize }: { rows: LeaderboardRow[]; showPrize: boolean }) {
  const active = rows.filter((r) => r.profile.is_active)

  if (active.length === 0) {
    return (
      <div className="text-center text-xs text-[var(--color-on-surface-variant)] py-8 font-medium">
        Nenhum resultado ainda
      </div>
    )
  }

  return (
    <div className="divide-y divide-[var(--color-outline-variant)]/30">
      {/* Table Header */}
      <div className="flex items-center justify-between px-4 py-2.5 text-[9px] font-bold uppercase tracking-widest text-[var(--color-on-surface-variant)]">
        <div className="flex items-center gap-3">
          <span className="w-5 text-center">#</span>
          <span>Nome</span>
        </div>
        <div className="flex items-center gap-5 text-right">
          <span className="w-8">Pts</span>
          <span className="w-12">Jogos</span>
          {showPrize && <span className="w-12">Prêmio</span>}
        </div>
      </div>

      {/* Table Body */}
      {active.map((row, idx) => {
        const rank = idx + 1
        const prize = showPrize ? calcPrize(rank) : null

        return (
          <div key={row.user_id} className="flex items-center justify-between px-4 py-3 hover:bg-[var(--color-surface-container)]/30 transition-colors">
            <div className="flex items-center gap-3">
              <span className="w-5 text-center text-xs font-black">
                {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank}
              </span>
              <div className="flex items-center gap-2">
                <Avatar
                  userId={row.user_id}
                  displayName={row.profile.display_name}
                  avatarUrl={row.profile.avatar_url}
                  nickname={row.profile.nickname}
                  size={28}
                />
                <span className="text-xs font-semibold text-[var(--color-on-surface)]">
                  {row.profile.nickname ?? row.profile.display_name}
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-5 text-right text-xs">
              <span className="w-8 font-extrabold text-[var(--color-primary)]">{row.total_points}</span>
              <span className="w-12 font-medium text-[var(--color-on-surface-variant)]">{row.matches_predicted}</span>
              {showPrize && (
                <span className={`w-12 font-extrabold ${prize ? 'text-[#4ade80]' : 'text-[var(--color-on-surface-variant)] opacity-50'}`}>
                  {prize ? `€${prize}` : '—'}
                </span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function RoundRankingTable({ rows }: { rows: RoundRankingRow[] }) {
  if (rows.length === 0) {
    return (
      <div className="text-center text-xs text-[var(--color-on-surface-variant)] py-8 font-medium">
        Nenhum resultado ainda
      </div>
    )
  }

  return (
    <div className="divide-y divide-[var(--color-outline-variant)]/30">
      {/* Table Header */}
      <div className="flex items-center justify-between px-4 py-2.5 text-[9px] font-bold uppercase tracking-widest text-[var(--color-on-surface-variant)]">
        <div className="flex items-center gap-3">
          <span className="w-5 text-center">#</span>
          <span>Nome</span>
        </div>
        <div className="text-right">
          <span className="w-8 block">Pts</span>
        </div>
      </div>

      {/* Table Body */}
      {rows.map((row, idx) => {
        const rank = idx + 1
        return (
          <div key={row.user_id} className="flex items-center justify-between px-4 py-3 hover:bg-[var(--color-surface-container)]/30 transition-colors">
            <div className="flex items-center gap-3">
              <span className="w-5 text-center text-xs font-black">
                {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank}
              </span>
              <div className="flex items-center gap-2">
                <Avatar
                  userId={row.user_id}
                  displayName={row.display_name}
                  avatarUrl={row.avatar_url}
                  nickname={row.nickname}
                  size={28}
                />
                <span className="text-xs font-semibold text-[var(--color-on-surface)]">{row.nickname ?? row.display_name}</span>
              </div>
            </div>
            <div className="text-right text-xs">
              <span className="w-8 block font-extrabold text-[var(--color-primary)]">{row.points}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function ClassificacaoPage() {
  const [tab, setTab] = useState<Tab>('geral')
  const [rows, setRows] = useState<LeaderboardRow[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRound, setSelectedRound] = useState('GROUP_1')
  const [roundRows, setRoundRows] = useState<RoundRankingRow[]>([])
  const [roundLoading, setRoundLoading] = useState(false)

  useEffect(() => {
    fetch('/api/leaderboard')
      .then((r) => r.json())
      .then((data) => {
        setRows(data.rows ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (tab !== 'rodada') return
    setRoundLoading(true)
    fetch(`/api/round-ranking?round=${selectedRound}`)
      .then((r) => r.json())
      .then((data) => {
        setRoundRows(data.rows ?? [])
        setRoundLoading(false)
      })
      .catch(() => setRoundLoading(false))
  }, [tab, selectedRound])

  const geralRows = [...rows].sort((a, b) => b.total_points - a.total_points)
  const entendedores = rows
    .filter((r) => r.profile.group_type === 'entendedor')
    .sort((a, b) => b.total_points - a.total_points)
  const naoEntendedores = rows
    .filter((r) => r.profile.group_type === 'nao_entendedor')
    .sort((a, b) => b.total_points - a.total_points)

  const tabs: { value: Tab; label: string }[] = [
    { value: 'geral', label: 'Geral' },
    { value: 'entendedor', label: 'Pro' },
    { value: 'nao_entendedor', label: 'Fun' },
    { value: 'rodada', label: 'Rodada' },
  ]

  const currentRows =
    tab === 'geral' ? geralRows : tab === 'entendedor' ? entendedores : naoEntendedores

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

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-4">
          <h1 className="font-bold text-xl tracking-tight">Classificação</h1>

          {/* Tabs de navegação */}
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
        </div>

        {tab !== 'geral' && tab !== 'rodada' && (
          <div className="rounded-[24px] p-6 border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md text-xs flex flex-col gap-2">
            <div className="flex justify-between items-center border-b border-[var(--color-outline-variant)]/30 pb-2">
              <span className="font-bold uppercase tracking-wide text-[var(--color-on-surface-variant)] text-[10px]">Grupo Pool</span>
              <span className="font-extrabold text-[var(--color-primary)]">€{PRIZE_POOL_PER_GROUP}</span>
            </div>
            <div className="flex justify-between text-[10px] text-[var(--color-on-surface-variant)]">
              <span>🥇 1º: €{Math.round(PRIZE_POOL_PER_GROUP * 0.3)}</span>
              <span>🥈 2º: €{Math.round(PRIZE_POOL_PER_GROUP * 0.15)}</span>
              <span>🥉 3º: €{Math.round(PRIZE_POOL_PER_GROUP * 0.05)}</span>
            </div>
          </div>
        )}

        {tab === 'rodada' ? (
          <div className="flex flex-col gap-4">
            <div className="relative">
              <select
                value={selectedRound}
                onChange={(e) => setSelectedRound(e.target.value)}
                className="w-full appearance-none bg-[var(--color-surface-container-low)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-bold text-[var(--color-on-surface)] py-2.5 pl-3.5 pr-10 outline-none focus:border-[var(--color-primary)] transition-colors"
              >
                {Object.entries(ROUND_LABELS).map(([value, label]) => (
                  <option key={value} value={value} className="bg-[var(--color-surface-container-low)] text-[var(--color-on-surface)]">{label}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-[var(--color-on-surface-variant)]">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            <div className="rounded-[24px] border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md overflow-hidden p-1">
              {roundLoading ? (
                <div className="text-center text-xs text-[var(--color-on-surface-variant)] py-8 font-medium">
                  Carregando...
                </div>
              ) : (
                <RoundRankingTable rows={roundRows} />
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-[24px] border border-[var(--color-outline-variant)]/30 bg-[var(--color-surface-container-low)]/60 backdrop-blur-md overflow-hidden p-1">
            {loading ? (
              <div className="text-center text-xs text-[var(--color-on-surface-variant)] py-8 font-medium">
                Carregando...
              </div>
            ) : (
              <LeaderboardTable rows={currentRows} showPrize={tab !== 'geral'} />
            )}
          </div>
        )}
      </section>
    </main>
  )
}
