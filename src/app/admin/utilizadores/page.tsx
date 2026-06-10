'use client'

import { useState, useEffect, useTransition } from 'react'
import { createUser, updateUser } from '@/actions/admin'

interface Profile {
  id: string
  display_name: string
  group_type: string
  is_admin: boolean
  is_active: boolean
  created_at: string
}

export default function UtilizadoresPage() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editProfile, setEditProfile] = useState<Profile | null>(null)
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null)
  const [isPending, startTransition] = useTransition()

  function loadProfiles() {
    fetch('/api/profiles')
      .then((r) => r.json())
      .then((d) => { setProfiles(d.profiles ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { loadProfiles() }, [])

  function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createUser(formData)
      if (result?.error) {
        setFeedback({ ok: false, msg: result.error })
      } else {
        setFeedback({ ok: true, msg: 'Participante criado! Partilha as credenciais.' })
        setShowForm(false)
        loadProfiles()
      }
    })
  }

  function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await updateUser(formData)
      if (result?.error) {
        setFeedback({ ok: false, msg: result.error })
      } else {
        setFeedback({ ok: true, msg: 'Participante atualizado!' })
        setEditProfile(null)
        loadProfiles()
      }
    })
  }

  return (
    <main className="page-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>
          <span className="gold-text">Participantes</span>
        </h1>
        <button onClick={() => { setShowForm(!showForm); setEditProfile(null) }} className="btn-secondary">
          {showForm ? 'Cancelar' : '+ Adicionar'}
        </button>
      </div>

      {feedback && (
        <div className={feedback.ok ? 'success-msg' : 'error-msg'} style={{ marginBottom: '1rem' }}>
          {feedback.msg}
        </div>
      )}

      {/* Formulário de criação */}
      {showForm && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Novo Participante</h2>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--copa-muted)', display: 'block', marginBottom: '0.25rem' }}>Nome</label>
              <input name="display_name" required className="input" placeholder="Ex: João Silva" />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--copa-muted)', display: 'block', marginBottom: '0.25rem' }}>Email</label>
              <input name="email" type="email" required className="input" placeholder="joao@email.com" />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--copa-muted)', display: 'block', marginBottom: '0.25rem' }}>Senha temporária</label>
              <input name="password" type="text" required className="input" placeholder="Mínimo 8 caracteres" minLength={8} />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--copa-muted)', display: 'block', marginBottom: '0.25rem' }}>Grupo</label>
              <select name="group_type" className="input">
                <option value="entendedor">Entendedor (football fan)</option>
                <option value="nao_entendedor">Não-entendedor</option>
              </select>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', cursor: 'pointer' }}>
              <input type="checkbox" name="is_admin_check" /> É administrador do bolão
            </label>
            <input type="hidden" name="is_admin" value="false" />
            <button type="submit" className="btn-primary" disabled={isPending}>
              {isPending ? 'Criando...' : 'Criar participante'}
            </button>
          </form>
        </div>
      )}

      {/* Lista de participantes */}
      {loading ? (
        <p style={{ color: 'var(--copa-muted)' }}>Carregando...</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {profiles.map((profile) => (
            <div key={profile.id}>
              <div
                className="card"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', opacity: profile.is_active ? 1 : 0.5 }}
                onClick={() => setEditProfile(editProfile?.id === profile.id ? null : profile)}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                    {profile.display_name}
                    {!profile.is_active && <span style={{ marginLeft: '0.5rem', fontSize: '0.7rem', color: 'var(--copa-red)' }}>INATIVO</span>}
                    {profile.is_admin && <span style={{ marginLeft: '0.5rem', fontSize: '0.7rem', color: 'var(--copa-gold)' }}>ADMIN</span>}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--copa-muted)' }}>
                    {profile.group_type === 'entendedor' ? 'Entendedor' : 'Não-entendedor'}
                  </div>
                </div>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: '1rem', color: 'var(--copa-muted)' }}>
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>

              {editProfile?.id === profile.id && (
                <div className="card" style={{ marginTop: '0.25rem', background: '#1a1a2e' }}>
                  <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <input type="hidden" name="user_id" value={profile.id} />
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--copa-muted)', display: 'block', marginBottom: '0.25rem' }}>Nome</label>
                      <input name="display_name" defaultValue={profile.display_name} required className="input" />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: 'var(--copa-muted)', display: 'block', marginBottom: '0.25rem' }}>Grupo</label>
                      <select name="group_type" defaultValue={profile.group_type} className="input">
                        <option value="entendedor">Entendedor</option>
                        <option value="nao_entendedor">Não-entendedor</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                        <input type="checkbox" name="is_admin_val" defaultChecked={profile.is_admin} />
                        Admin
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                        <input type="checkbox" name="is_active_val" defaultChecked={profile.is_active} />
                        Ativo
                      </label>
                    </div>
                    <input type="hidden" name="is_admin" value="false" />
                    <input type="hidden" name="is_active" value="true" />
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="submit" className="btn-primary" disabled={isPending} style={{ flex: 1 }}>
                        {isPending ? 'Salvando...' : 'Salvar'}
                      </button>
                      <button type="button" onClick={() => setEditProfile(null)} className="btn-secondary">
                        Cancelar
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: '1.5rem', padding: '0.75rem', background: 'rgba(245,166,35,0.08)', borderRadius: 8, fontSize: '0.8rem', color: 'var(--copa-muted)' }}>
        <strong style={{ color: 'var(--copa-gold)' }}>Participantes: {profiles.filter(p => p.is_active).length}</strong>
        {' · '}Entendedores: {profiles.filter(p => p.is_active && p.group_type === 'entendedor').length}
        {' · '}Não-entendedores: {profiles.filter(p => p.is_active && p.group_type === 'nao_entendedor').length}
      </div>
    </main>
  )
}
