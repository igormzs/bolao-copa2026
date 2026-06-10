'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface NavBarProps {
  isAdmin: boolean
}

export function NavBar({ isAdmin }: NavBarProps) {
  const pathname = usePathname()

  const links = [
    {
      href: '/',
      label: 'Início',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
    {
      href: '/palpites/1',
      label: 'Palpites',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      ),
    },
    {
      href: '/jogos',
      label: 'Jogos',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
    {
      href: '/classificacao',
      label: 'Ranking',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <line x1="3" y1="21" x2="21" y2="21" />
          <rect x="5" y="12" width="4" height="9" />
          <rect x="10" y="6" width="4" height="15" />
          <rect x="15" y="9" width="4" height="12" />
        </svg>
      ),
    },
  ]

  links.push({
    href: '/perfil',
    label: 'Perfil',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  })

  if (isAdmin) {
    links.push({
      href: '/admin',
      label: 'Admin',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
      ),
    })
  }

  return (
    <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm flex justify-around items-center p-2 rounded-full bg-[#161626]/80 backdrop-blur-xl border border-[#2A2A2A] z-50 shadow-2xl">
      {links.map((link) => {
        const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href))
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex justify-center items-center w-12 h-12 rounded-full transition-all duration-200 ${
              isActive 
                ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-[0_0_15px_rgba(154,217,17,0.3)]' 
                : 'text-[var(--color-on-surface-variant)] hover:text-white'
            }`}
            title={link.label}
          >
            <span className="w-6 h-6 flex items-center justify-center">
              {link.icon}
            </span>
            <span className="sr-only">{link.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
