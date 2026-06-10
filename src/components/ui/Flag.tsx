interface FlagProps {
  code: string  // ISO 3166-1 alpha-2 lowercase (br, ar, fr...)
  size?: number // size in px
  className?: string
}

function getFlagEmoji(countryCode: string): string {
  if (!countryCode) return ''
  const lower = countryCode.toLowerCase()
  if (lower === 'gb-eng') return '🏴󠁧󠁢󠁥󠁮󠁧󠁿'
  if (lower === 'gb-sct') return '🏴󠁧󠁢󠁳󠁣󠁴󠁿'
  if (lower === 'gb-wls') return '🏴󠁧󠁢󠁷󠁬󠁳󠁿'
  if (lower === 'gb-nir') return '🇬🇧'

  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0))
  
  try {
    return String.fromCodePoint(...codePoints)
  } catch (e) {
    return countryCode.toUpperCase()
  }
}

export function Flag({ code, size = 32, className }: FlagProps) {
  if (!code) return null
  const emoji = getFlagEmoji(code)

  return (
    <span
      className={className}
      style={{
        fontSize: `${size * 0.8}px`,
        lineHeight: 1,
        display: 'inline-block',
        verticalAlign: 'middle',
        flexShrink: 0
      }}
      role="img"
      aria-label={code.toUpperCase()}
    >
      {emoji}
    </span>
  )
}
