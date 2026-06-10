import type { Metadata } from 'next'
import './globals.css'
import { NavBar } from '@/components/layout/NavBar'
import { verifySession } from '@/lib/dal'
import { Geist, Inter } from 'next/font/google'

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Bolão Copa 2026',
  description: 'Bolão da Copa do Mundo 2026',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await verifySession()

  return (
    <html lang="pt-BR" className={`h-full ${geist.variable} ${inter.variable}`}>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col items-center bg-[var(--color-surface-container-lowest)]">
        <div className="w-full max-w-[480px] min-h-screen bg-[var(--color-background)] border-x border-[var(--color-outline-variant)]/20 relative flex flex-col">
          {children}
        </div>
        {session && <NavBar isAdmin={session.isAdmin} />}
      </body>
    </html>
  )
}
