import { requireAdmin } from '@/lib/dal'
import Link from 'next/link'
import { InviteLinks } from './InviteLinks'

export default async function AdminPage() {
  await requireAdmin()
  const inviteCode = process.env.INVITE_CODE ?? ''

  const cards = [
    {
      href: '/admin/sincronizar',
      emoji: '⚽',
      title: 'Resultados',
      description: 'Inserir resultados dos jogos manualmente ou sincronizar com a API',
    },
    {
      href: '/admin/utilizadores',
      emoji: '👥',
      title: 'Participantes',
      description: 'Adicionar, editar ou desativar participantes do bolão',
    },
    {
      href: '/admin/seed',
      emoji: '📥',
      title: 'Importar Jogos',
      description: 'Importar calendário da Copa 2026 via football-data.org (executar uma vez)',
    },
  ]

  return (
    <main className="page-content">
      <h1 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.25rem' }}>
        <span className="gold-text">Painel Admin</span>
      </h1>
      <p style={{ color: 'var(--copa-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
        Gestão do Bolão Copa 2026
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            style={{ textDecoration: 'none' }}
          >
            <div
              className="card"
              style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', transition: 'border-color 0.15s' }}
            >
              <span style={{ fontSize: '2rem' }}>{card.emoji}</span>
              <div>
                <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{card.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--copa-muted)' }}>{card.description}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {inviteCode && <InviteLinks code={inviteCode} />}
    </main>
  )
}
