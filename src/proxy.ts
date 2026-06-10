import { NextRequest, NextResponse } from 'next/server'
import { verifySessionToken } from './lib/session'

const PUBLIC_PATHS = ['/login', '/registar', '/auth/callback']
const ADMIN_PATHS = ['/admin']

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const token = request.cookies.get('bolao_session')?.value ?? null
  const session = token ? await verifySessionToken(token) : null

  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p))
  const isAdmin = ADMIN_PATHS.some((p) => pathname.startsWith(p))

  if (!session && !isPublic) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (session && pathname === '/login') {
    return NextResponse.redirect(new URL('/', request.url))
  }

  if (isAdmin && session && !session.isAdmin) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/auth).*)'],
}
