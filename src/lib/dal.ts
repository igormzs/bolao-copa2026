import { cache } from 'react'
import { redirect } from 'next/navigation'
import { getSessionToken, verifySessionToken } from './session'
import type { SessionPayload } from './types'

// Memoizado por request para evitar verificações redundantes
export const verifySession = cache(async (): Promise<SessionPayload | null> => {
  const token = await getSessionToken()
  if (!token) return null
  return verifySessionToken(token)
})

// Retorna sessão ou redireciona para /login
export async function requireAuth(): Promise<SessionPayload> {
  const session = await verifySession()
  if (!session) redirect('/login')
  return session
}

// Retorna sessão de admin ou redireciona para /
export async function requireAdmin(): Promise<SessionPayload> {
  const session = await requireAuth()
  if (!session.isAdmin) redirect('/')
  return session
}
