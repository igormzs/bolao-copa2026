'use client'

import { useState } from 'react'

export function InviteLinks({ code }: { code: string }) {
  const [copied, setCopied] = useState<string | null>(null)

  const origin = typeof window !== 'undefined' ? window.location.origin : ''

  const links = [
    { label: 'Link geral', path: `/registar?c=${code}`, desc: 'Qualquer pessoa pode escolher o grupo' },
    { label: 'Entendedor', path: `/registar?c=${code}&tipo=entendedor`, desc: 'Pré-seleciona "Entendedor"' },
    { label: 'Não-entendedor', path: `/registar?c=${code}&tipo=nao_entendedor`, desc: 'Pré-seleciona "Não-entendedor"' },
  ]

  async function copyLink(path: string) {
    await navigator.clipboard.writeText(origin + path)
    setCopied(path)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="card" style={{ marginTop: '1.5rem' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.25rem' }}>Links de Convite</h2>
      <p style={{ fontSize: '0.8rem', color: 'var(--copa-muted)', marginBottom: '1rem' }}>
        Partilha estes links para que os amigos possam criar conta. Código: <strong style={{ color: 'var(--copa-gold)' }}>{code}</strong>
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {links.map((link) => (
          <div key={link.path} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', padding: '0.625rem 0.75rem', background: 'var(--copa-surface2)', borderRadius: 6 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{link.label}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--copa-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {link.path}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--copa-muted)' }}>{link.desc}</div>
            </div>
            <button
              onClick={() => copyLink(link.path)}
              className="btn-secondary"
              style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem', flexShrink: 0, minWidth: '3.5rem' }}
            >
              {copied === link.path ? '✓' : 'Copiar'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
