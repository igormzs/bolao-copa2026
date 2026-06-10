'use client'

import { useActionState, useState } from 'react'
import { updatePassword } from '@/actions/auth'

export default function RedefinirSenhaPage() {
  const [confirmError, setConfirmError] = useState<string | null>(null)

  const [error, action, isPending] = useActionState(
    async (_: string | null, formData: FormData) => {
      const password = formData.get('password') as string
      const confirmPassword = formData.get('confirm_password') as string

      if (password !== confirmPassword) {
        setConfirmError('As senhas não coincidem')
        return null
      }

      setConfirmError(null)
      const result = await updatePassword(formData)
      return result?.error ?? null
    },
    null
  )

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-[var(--color-surface)] to-[var(--color-surface-container-lowest)]">
      <div className="w-full max-w-[400px]">
        {/* Header */}
        <div className="flex flex-col items-center text-center" style={{ marginBottom: '48px' }}>
          <h1 className="font-[family-name:var(--font-geist)] font-black text-2xl tracking-tight text-[var(--color-primary)] drop-shadow-[0_0_12px_rgba(154,217,17,0.2)]">
            Bolão Copa do Mundo 2026 ⚽️
          </h1>
          <p className="text-[10px] uppercase tracking-widest text-[var(--color-on-surface-variant)] font-bold mt-2">
            EUA - México - Canadá
          </p>
        </div>

        {/* Card */}
        <div className="rounded-[24px] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/80 backdrop-blur-md p-6 shadow-xl flex flex-col gap-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)] border-b border-[var(--color-outline-variant)]/50 pb-2 mb-12">
            Redefinir Senha
          </h2>

          <form action={action} className="flex flex-col gap-4">
            <div className="space-y-2">
              <label htmlFor="password" className="block text-[10px] font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                Nova Senha
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                placeholder="Mínimo 8 caracteres"
                className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-semibold text-[var(--color-on-surface)] py-2.5 px-3.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                autoComplete="new-password"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="confirm_password" className="block text-[10px] font-bold uppercase tracking-wider text-[var(--color-on-surface-variant)]">
                Confirmar Nova Senha
              </label>
              <input
                id="confirm_password"
                name="confirm_password"
                type="password"
                required
                minLength={8}
                placeholder="Repita a senha"
                className="w-full bg-[var(--color-surface-container)] border border-[var(--color-outline-variant)] rounded-xl text-xs font-semibold text-[var(--color-on-surface)] py-2.5 px-3.5 outline-none focus:border-[var(--color-primary)] transition-colors"
                autoComplete="confirm-password"
              />
            </div>

            {(confirmError || error) && (
              <p className="error-msg">{confirmError || error}</p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-[var(--color-primary)] text-[var(--color-on-primary)] rounded-full text-xs font-extrabold uppercase tracking-wider shadow-[0_0_12px_rgba(154,217,17,0.25)] transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none mt-10"
              disabled={isPending}
            >
              {isPending ? 'Salvando...' : 'Salvar Nova Senha'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
