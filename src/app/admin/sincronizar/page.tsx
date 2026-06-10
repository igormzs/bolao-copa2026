'use client'

import { useState, useEffect, useTransition } from 'react'
import { enterResult, syncFromApi } from '@/actions/admin'
import { Flag } from '@/components/ui/Flag'
import { ROUND_LABELS } from '@/lib/types'
import type { Match } from '@/lib/types'

export default function SincronizarPage() {
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null)
  const [syncResult, setSyncResult] = useState<string | null>(null)
  const [isPendingSync, startSync] = useTransition()
  const [isPendingResult, startResult] = useTransition()

  useEffect(() => {
    fetch('/api/matches?status=SCHEDULED,LIVE')
      .then((r) => r.json())
      .then((d) => { setMatches(d.matches ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  function handleSync() {
    startSync(async () => {
      const result = await syncFromApi()
      if ('error' in result) {
        setSyncResult(`Erro: ${result.error}`)
      } else {
        setSyncResult(`Sincronizado! ${(result as { updated: number }).updated} jogo(s) atualizados.`)
        // Recarregar lista
        const r = await fetch('/api/matches?status=SCHEDULED,LIVE')
        const d = await r.json()
        setMatches(d.matches ?? [])
      }
    })
  }

  function handleResultSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    // Transformar penalty_info nos campos individuais que o action espera
    const penaltyInfo = formData.get('penalty_info') as string | null
    if (penaltyInfo) {
      formData.delete('penalty_info')
      if (penaltyInfo === 'extra') {
        formData.set('extra_time', 'true')
        formData.set('penalties', 'false')
        formData.set('penalty_winner', '')
      } else if (penaltyInfo === 'home_pen') {
        formData.set('extra_time', 'false')
        formData.set('penalties', 'true')
        formData.set('penalty_winner', 'HOME')
      } else if (penaltyInfo === 'away_pen') {
        formData.set('extra_time', 'false')
        formData.set('penalties', 'true')
        formData.set('penalty_winner', 'AWAY')
      } else {
        formData.set('extra_time', 'false')
        formData.set('penalties', 'false')
        formData.set('penalty_winner', '')
      }
    }

    startResult(async () => {
      const result = await enterResult(formData)
      if (result?.error) {
        setSyncResult(`Erro: ${result.error}`)
      } else {
        setSyncResult('Resultado salvo e pontos calculados!')
        setSelectedMatch(null)
        const r = await fetch('/api/matches?status=SCHEDULED,LIVE')
        const d = await r.json()
        setMatches(d.matches ?? [])
      }
    })
  }

  return (
    <main className="page-content">
      <h1 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.25rem' }}>
        <span className="gold-text">Resultados</span>
      </h1>

      {/* Sync API */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Sincronizar API</h2>
        <p style={{ fontSize: '0.8rem', color: 'var(--copa-muted)', marginBottom: '0.75rem' }}>
          Buscar resultados automaticamente no football-data.org
        </p>
        <button onClick={handleSync} disabled={isPendingSync} className="btn-primary" style={{ width: 'auto', padding: '0.5rem 1.25rem' }}>
          {isPendingSync ? 'Sincronizando...' : '⟳ Sincronizar agora'}
        </button>
        {syncResult && (
          <p className={syncResult.startsWith('Erro') ? 'error-msg' : 'success-msg'} style={{ marginTop: '0.75rem', marginBottom: 0 }}>
            {syncResult}
          </p>
        )}
      </div>

      {/* Lista de jogos pendentes */}
      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem' }}>Inserir resultado manual</h2>

      {loading ? (
        <p style={{ color: 'var(--copa-muted)' }}>Carregando...</p>
      ) : matches.length === 0 ? (
        <p style={{ color: 'var(--copa-muted)' }}>Todos os jogos já têm resultado!</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {matches.map((match) => (
            <div key={match.id}>
              <div
                className="card"
                onClick={() => setSelectedMatch(selectedMatch?.id === match.id ? null : match)}
                style={{ cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Flag code={match.home_team_code} size={20} />
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{match.home_team}</span>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--copa-muted)' }}>{ROUND_LABELS[match.round] ?? match.round}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--copa-muted)' }}>
                      {new Date(match.match_date).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{match.away_team}</span>
                    <Flag code={match.away_team_code} size={20} />
                  </div>
                </div>
              </div>

              {/* Formulário expandido */}
              {selectedMatch?.id === match.id && (
                <div className="card" style={{ marginTop: '0.25rem', background: '#1a1a2e' }}>
                  <form onSubmit={handleResultSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <input type="hidden" name="match_id" value={match.id} />

                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: '0.75rem', color: 'var(--copa-muted)', display: 'block', marginBottom: '0.25rem' }}>
                          {match.home_team}
                        </label>
                        <input type="number" name="home_score" min="0" max="20" defaultValue="0" required className="input" />
                      </div>
                      <span style={{ marginTop: '1.25rem' }}>–</span>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: '0.75rem', color: 'var(--copa-muted)', display: 'block', marginBottom: '0.25rem' }}>
                          {match.away_team}
                        </label>
                        <input type="number" name="away_score" min="0" max="20" defaultValue="0" required className="input" />
                      </div>
                    </div>

                    {match.stage === 'KNOCKOUT' && (
                      <div>
                        <label style={{ fontSize: '0.75rem', color: 'var(--copa-muted)', display: 'block', marginBottom: '0.25rem' }}>
                          Desfecho
                        </label>
                        <select name="penalty_info" className="input" style={{ fontSize: '0.85rem' }}>
                          <option value="normal">Tempo normal</option>
                          <option value="extra">Prorrogação</option>
                          <option value="home_pen">Pênaltis — {match.home_team} vence</option>
                          <option value="away_pen">Pênaltis — {match.away_team} vence</option>
                        </select>
                        <input type="hidden" name="extra_time" value="false" />
                        <input type="hidden" name="penalties" value="false" />
                        <input type="hidden" name="penalty_winner" value="" />
                      </div>
                    )}
                    {match.stage !== 'KNOCKOUT' && (
                      <>
                        <input type="hidden" name="extra_time" value="false" />
                        <input type="hidden" name="penalties" value="false" />
                        <input type="hidden" name="penalty_winner" value="" />
                      </>
                    )}

                    <button type="submit" className="btn-primary" disabled={isPendingResult}>
                      {isPendingResult ? 'Salvando...' : 'Salvar resultado'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
