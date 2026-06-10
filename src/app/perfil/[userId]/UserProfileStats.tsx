'use client'

import { useEffect, useState } from 'react'
import { Avatar } from '@/components/ui/Avatar'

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

interface H2HData {
  userA: { display_name: string; nickname: string | null; avatar_url: string | null }
  userB: { display_name: string; nickname: string | null; avatar_url: string | null }
  total: number
  aWins: number
  bWins: number
  ties: number
  recentMatches: {
    match_date: string
    home_team: string
    away_team: string
    aPoints: number
    bPoints: number
  }[]
}

function StatItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--copa-border)' }}>
      <span style={{ color: 'var(--copa-muted)', fontSize: '0.875rem' }}>{label}</span>
      <span style={{ fontWeight: 700 }}>{value}</span>
    </div>
  )
}

interface UserProfileStatsProps {
  userId: string
  sessionUserId: string
}

export function UserProfileStats({ userId, sessionUserId }: UserProfileStatsProps) {
  const [stats, setStats] = useState<StatsData | null>(null)
  const [h2h, setH2H] = useState<H2HData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch(`/api/stats/${userId}`).then((r) => r.json()),
      fetch(`/api/h2h?a=${sessionUserId}&b=${userId}`).then((r) => r.json()),
    ]).then(([s, h]) => {
      setStats(s)
      if (!h.error) setH2H(h)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [userId, sessionUserId])

  if (loading) {
    return (
      <div className="card" style={{ textAlign: 'center', color: 'var(--copa-muted)' }}>
        Carregando...
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {stats && (
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--copa-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Estatísticas
          </div>
          <StatItem label="Total de pontos" value={stats.totalPoints} />
          <StatItem label="Palpites realizados" value={stats.predictedCount} />
          <StatItem label="Placares exatos" value={stats.exactCount} />
          <StatItem label="Precisão exata" value={`${(stats.exactAccuracy * 100).toFixed(1)}%`} />
          <StatItem label="Precisão vencedor" value={`${(stats.winnerAccuracy * 100).toFixed(1)}%`} />
          {stats.bestRound && <StatItem label="Melhor rodada" value={`${stats.bestRound} (${stats.bestRoundPoints}pts)`} />}
        </div>
      )}

      {h2h && h2h.total > 0 && (
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--copa-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Head-to-head
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '0.5rem', alignItems: 'center', marginBottom: '0.75rem' }}>
            <div style={{ textAlign: 'center' }}>
              <Avatar
                userId={sessionUserId}
                displayName={h2h.userA.display_name}
                avatarUrl={h2h.userA.avatar_url}
                nickname={h2h.userA.nickname}
                size={40}
              />
              <div style={{ fontWeight: 700, fontSize: '0.85rem', marginTop: '0.375rem' }}>
                {h2h.userA.nickname ?? h2h.userA.display_name}
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--copa-gold)' }}>{h2h.aWins}</div>
            </div>
            <div style={{ textAlign: 'center', color: 'var(--copa-muted)', fontSize: '0.8rem' }}>
              <div>VS</div>
              <div style={{ marginTop: '0.25rem' }}>Empates: {h2h.ties}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <Avatar
                userId={userId}
                displayName={h2h.userB.display_name}
                avatarUrl={h2h.userB.avatar_url}
                nickname={h2h.userB.nickname}
                size={40}
              />
              <div style={{ fontWeight: 700, fontSize: '0.85rem', marginTop: '0.375rem' }}>
                {h2h.userB.nickname ?? h2h.userB.display_name}
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--copa-gold)' }}>{h2h.bWins}</div>
            </div>
          </div>

          {h2h.recentMatches.length > 0 && (
            <>
              <div style={{ fontSize: '0.75rem', color: 'var(--copa-muted)', marginBottom: '0.5rem', fontWeight: 600 }}>
                ÚLTIMOS 5 JOGOS
              </div>
              {h2h.recentMatches.map((m, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.375rem 0',
                    borderBottom: i < h2h.recentMatches.length - 1 ? '1px solid var(--copa-border)' : 'none',
                    fontSize: '0.8rem',
                  }}
                >
                  <span style={{ color: 'var(--copa-muted)', flex: 1 }}>
                    {m.home_team} vs {m.away_team}
                  </span>
                  <span style={{ fontWeight: 700, minWidth: '4rem', textAlign: 'right' }}>
                    <span style={{ color: m.aPoints > m.bPoints ? '#4ade80' : 'var(--copa-muted)' }}>{m.aPoints}</span>
                    {' — '}
                    <span style={{ color: m.bPoints > m.aPoints ? '#4ade80' : 'var(--copa-muted)' }}>{m.bPoints}</span>
                  </span>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
