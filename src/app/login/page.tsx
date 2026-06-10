'use client'

import { useState, useEffect, useActionState } from 'react'
import { login, requestPasswordReset } from '@/actions/auth'
import { register } from '@/actions/register'

export default function LoginPage() {
  const [tab, setTab] = useState<'login' | 'register' | 'forgot'>('login')
  const [defaultTipo, setDefaultTipo] = useState<string>('entendedor')
  const [resetSuccess, setResetSuccess] = useState<boolean>(false)
  const [urlError, setUrlError] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      if (params.get('tab') === 'register') {
        setTab('register')
      }
      const tipo = params.get('tipo')
      if (tipo === 'nao_entendedor' || tipo === 'entendedor') {
        setDefaultTipo(tipo)
      }
      const errorParam = params.get('error')
      if (errorParam) {
        setUrlError(errorParam)
      }
    }
  }, [])

  const [loginError, loginAction, isLoginPending] = useActionState(
    async (_: string | null, formData: FormData) => {
      const result = await login(formData)
      return result?.error ?? null
    },
    null
  )

  const [registerError, registerAction, isRegisterPending] = useActionState(
    async (_: string | null, formData: FormData) => {
      const result = await register(formData)
      return result?.error ?? null
    },
    null
  )

  const [resetError, resetAction, isResetPending] = useActionState(
    async (_: string | null, formData: FormData) => {
      if (typeof window === 'undefined') return null
      const origin = window.location.origin
      const result = await requestPasswordReset(formData, origin)
      if (result?.error) {
        setResetSuccess(false)
        return result.error
      }
      setResetSuccess(true)
      return null
    },
    null
  )

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-[var(--color-surface)] to-[var(--color-surface-container-lowest)]">
      <div className="w-full max-w-[400px]">
        {/* Logo / Header */}
        <div className="flex flex-col items-center text-center" style={{ marginBottom: '48px' }}>
          <h1 className="font-[family-name:var(--font-geist)] font-black text-2xl tracking-tight text-[var(--color-primary)] drop-shadow-[0_0_12px_rgba(154,217,17,0.2)]">
            Bolão Copa do Mundo 2026 ⚽️
          </h1>
          <p className="text-[10px] uppercase tracking-widest text-[var(--color-on-surface-variant)] font-bold mt-2">
            EUA - México - Canadá
          </p>
        </div>

        {/* Unified Card */}
        <div className="rounded-[24px] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/80 backdrop-blur-md p-6 shadow-xl flex flex-col gap-5">
          
          {/* Tab Switcher / Navigation Header */}
          {tab !== 'forgot' ? (
            <div className="flex border-b border-[var(--color-outline-variant)]/50 pb-1 mb-12">
              <button
                onClick={() => setTab('login')}
                className={`flex-1 py-2 text-center text-xs font-black uppercase tracking-wider transition-all duration-200 border-b-2 ${
                  tab === 'login'
                    ? 'border-[var(--color-primary)] text-[var(--color-primary)] font-extrabold'
                    : 'border-transparent text-[var(--color-on-surface-variant)] hover:text-white'
                }`}
              >
                Entrar
              </button>
              <button
                onClick={() => setTab('register')}
                className={`flex-1 py-2 text-center text-xs font-black uppercase tracking-wider transition-all duration-200 border-b-2 ${
                  tab === 'register'
                    ? 'border-[var(--color-primary)] text-[var(--color-primary)] font-extrabold'
                    : 'border-transparent text-[var(--color-on-surface-variant)] hover:text-white'
                }`}
              >
                Criar Conta
              </button>
            </div>
          ) : (
            <div className="flex items-center mb-12">
              <button
                type="button"
                onClick={() => {
                  setTab('login')
                  setResetSuccess(false)
                }}
                className="text-[10px] font-black uppercase tracking-wider text-[var(--color-primary)] hover:underline flex items-center gap-1"
              >
                ← Voltar para o Login
              </button>
            </div>
          )}

          {/* URL Error Display */}
          {urlError && <p className="error-msg">{urlError}</p>}

          {/* Login Form */}
          {tab === 'login' && (
            <form action={loginAction} className="flex flex-col gap-4">
              <div className="space-y-2">
                <label htmlFor="email" className="block text-[10px] font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="seu@email.com"
                  className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-semibold text-[var(--color-on-surface)] py-2.5 px-3.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="block text-[10px] font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                  Senha
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-semibold text-[var(--color-on-surface)] py-2.5 px-3.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                />
              </div>

              {loginError && <p className="error-msg">{loginError}</p>}

              <div className="flex flex-col gap-2.5 mt-10">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-[var(--color-primary)] text-[var(--color-on-primary)] rounded-full text-xs font-extrabold uppercase tracking-wider shadow-[0_0_12px_rgba(154,217,17,0.25)] transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none"
                  disabled={isLoginPending}
                >
                  {isLoginPending ? 'Entrando...' : 'Entrar'}
                </button>

                <button
                  type="button"
                  onClick={() => setTab('forgot')}
                  className="w-full py-2.5 px-4 bg-[var(--color-surface-container-high)] text-[var(--color-on-surface)] border border-[var(--color-outline-variant)]/60 rounded-full text-xs font-extrabold uppercase tracking-wider transition-transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  Esqueceu a senha?
                </button>
              </div>
            </form>
          )}

          {/* Registration Form */}
          {tab === 'register' && (
            <form action={registerAction} className="flex flex-col gap-4">
              <div className="space-y-2">
                <label htmlFor="display_name" className="block text-[10px] font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                  Nome (aparece no ranking)
                </label>
                <input
                  id="display_name"
                  name="display_name"
                  type="text"
                  required
                  placeholder="Ex: João Silva"
                  className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-semibold text-[var(--color-on-surface)] py-2.5 px-3.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                  autoComplete="name"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="register_email" className="block text-[10px] font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                  Email
                </label>
                <input
                  id="register_email"
                  name="email"
                  type="email"
                  required
                  placeholder="seu@email.com"
                  className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-semibold text-[var(--color-on-surface)] py-2.5 px-3.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                  autoComplete="email"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="register_password" className="block text-[10px] font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                  Senha
                </label>
                <input
                  id="register_password"
                  name="password"
                  type="password"
                  required
                  placeholder="Mínimo 8 caracteres"
                  className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-semibold text-[var(--color-on-surface)] py-2.5 px-3.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                  autoComplete="new-password"
                  minLength={8}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="group_type" className="block text-[10px] font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                  Grupo
                </label>
                <select
                  id="group_type"
                  name="group_type"
                  className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-semibold text-[var(--color-on-surface)] py-2.5 px-3.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                  value={defaultTipo}
                  onChange={(e) => setDefaultTipo(e.target.value)}
                >
                  <option value="entendedor">Entendedor (fã de futebol)</option>
                  <option value="nao_entendedor">Não-entendedor</option>
                </select>
                <p className="text-[10px] text-[var(--color-on-surface-variant)] mt-1 opacity-70">
                  Entendedores e não-entendedores competem entre si no mesmo bolão.
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="invite_code" className="block text-[10px] font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                  Código de Convite
                </label>
                <input
                  id="invite_code"
                  name="invite_code"
                  type="text"
                  required
                  placeholder="Digite o código do grupo"
                  className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-semibold text-[var(--color-on-surface)] py-2.5 px-3.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                />
              </div>

              {registerError && <p className="error-msg">{registerError}</p>}

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-[var(--color-primary)] text-[var(--color-on-primary)] rounded-full text-xs font-extrabold uppercase tracking-wider shadow-[0_0_12px_rgba(154,217,17,0.25)] transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none mt-10"
                disabled={isRegisterPending}
              >
                {isRegisterPending ? 'Criando conta...' : 'Criar conta e entrar'}
              </button>
            </form>
          )}

          {/* Password Recovery Form */}
          {tab === 'forgot' && (
            <form action={resetAction} className="flex flex-col gap-4">
              <p className="text-xs text-[var(--color-on-surface-variant)] leading-relaxed">
                Digite seu e-mail abaixo. Se a conta existir, enviaremos um link para redefinir a sua senha.
              </p>

              <div className="space-y-2">
                <label htmlFor="reset_email" className="block text-[10px] font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                  E-mail
                </label>
                <input
                  id="reset_email"
                  name="email"
                  type="email"
                  required
                  placeholder="seu@email.com"
                  className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-semibold text-[var(--color-on-surface)] py-2.5 px-3.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                  autoComplete="email"
                />
              </div>

              {resetError && <p className="error-msg">{resetError}</p>}
              {resetSuccess && (
                <p className="success-msg text-xs">
                  ✓ Link de recuperação enviado! Verifique a sua caixa de entrada (e pasta de SPAM).
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-[var(--color-primary)] text-[var(--color-on-primary)] rounded-full text-xs font-extrabold uppercase tracking-wider shadow-[0_0_12px_rgba(154,217,17,0.25)] transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none mt-10"
                disabled={isResetPending}
              >
                {isResetPending ? 'Enviando...' : 'Enviar Link de Recuperação'}
              </button>
            </form>
          )}

        </div>

        <p className="text-center text-[10px] text-[var(--color-on-surface-variant)] mt-12 font-semibold">
          Para acessar, peça o código de convite ao administrador do bolão.
        </p>
      </div>
    </div>
  )
}
