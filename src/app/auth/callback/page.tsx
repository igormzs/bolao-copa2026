'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { handleCode, handleAccessToken } from '@/actions/auth'

export default function AuthCallbackPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function processAuth() {
      try {
        // 1. Check for code in query params (PKCE flow)
        const code = searchParams.get('code')
        if (code) {
          const result = await handleCode(code)
          if (result.error) {
            setError(result.error)
            router.push(`/login?error=${encodeURIComponent(result.error)}`)
          } else {
            router.push('/redefinir-senha')
          }
          return
        }

        // 2. Check for access_token in hash fragment (Implicit/Recovery flow)
        if (typeof window !== 'undefined' && window.location.hash) {
          const hash = window.location.hash.substring(1)
          const params = new URLSearchParams(hash)
          const accessToken = params.get('access_token')
          const type = params.get('type')

          if (accessToken && type === 'recovery') {
            const result = await handleAccessToken(accessToken)
            if (result.error) {
              setError(result.error)
              router.push(`/login?error=${encodeURIComponent(result.error)}`)
            } else {
              router.push('/redefinir-senha')
            }
            return
          }
        }

        // If nothing matches
        const err = 'Código de recuperação em falta'
        setError(err)
        router.push(`/login?error=${encodeURIComponent(err)}`)
      } catch (e) {
        const err = 'Ocorreu um erro ao processar a autenticação'
        setError(err)
        router.push(`/login?error=${encodeURIComponent(err)}`)
      }
    }

    processAuth()
  }, [searchParams, router])

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(180deg, #0a0a0f 0%, #13131a 100%)',
        color: 'var(--copa-text)',
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem', animation: 'spin 2s linear infinite' }}>⚽</div>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
          {error ? 'Redirecionando...' : 'A processar autenticação...'}
        </h2>
        {error && <p style={{ color: 'var(--copa-error)', marginTop: '0.5rem' }}>{error}</p>}
      </div>
    </div>
  )
}
