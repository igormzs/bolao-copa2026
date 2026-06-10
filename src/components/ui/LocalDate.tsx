'use client'

// Renderiza datas no fuso local do browser do utilizador.
// suppressHydrationWarning evita warning quando SSR (UTC) != cliente (fuso local).

interface LocalDateProps {
  iso: string
  format?: 'datetime' | 'time' | 'date'
}

const OPTIONS: Record<NonNullable<LocalDateProps['format']>, Intl.DateTimeFormatOptions> = {
  datetime: { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' },
  time:     { hour: '2-digit', minute: '2-digit' },
  date:     { day: '2-digit', month: '2-digit' },
}

export function LocalDate({ iso, format = 'datetime' }: LocalDateProps) {
  return (
    <time suppressHydrationWarning dateTime={iso} className="whitespace-nowrap">
      {new Date(iso).toLocaleString('pt-BR', OPTIONS[format])}
    </time>
  )
}
