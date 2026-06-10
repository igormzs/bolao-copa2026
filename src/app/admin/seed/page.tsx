'use client'

import { useState, useTransition } from 'react'

export default function SeedPage() {
  const [result, setResult] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSeed() {
    startTransition(async () => {
      const r = await fetch('/api/admin/seed-matches', { method: 'POST' })
      const data = await r.json()
      if (data.error) {
        setResult(`Erro: ${data.error}`)
      } else {
        setResult(`✓ ${data.inserted} jogos importados com sucesso!`)
      }
    })
  }

  return (
    <main className="page-content">
      <h1 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1rem' }}>
        <span className="gold-text">Importar Jogos</span>
      </h1>
      <div className="card">
        <p style={{ color: 'var(--copa-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
          Importa todos os jogos da Copa 2026 do football-data.org.
          Requer que <code>FOOTBALL_DATA_API_KEY</code> esteja configurado.
        </p>
        <p style={{ color: '#ff6b75', fontSize: '0.8rem', marginBottom: '1rem' }}>
          ⚠️ Executar apenas uma vez — re-executar pode criar duplicados se external_id não corresponder.
        </p>
        <button onClick={handleSeed} disabled={isPending} className="btn-primary" style={{ width: 'auto', padding: '0.5rem 1.25rem' }}>
          {isPending ? 'Importando...' : 'Importar jogos da Copa 2026'}
        </button>
        {result && (
          <p className={result.startsWith('Erro') ? 'error-msg' : 'success-msg'} style={{ marginTop: '0.75rem' }}>
            {result}
          </p>
        )}
      </div>
    </main>
  )
}
