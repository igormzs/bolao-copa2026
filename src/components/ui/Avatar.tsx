import Image from 'next/image'

const AVATAR_COLORS = ['#FF6B00', '#4655F5', '#22D3EE', '#4ADE80', '#FF3366', '#F59E0B']

function hashColor(userId: string): string {
  let hash = 0
  for (let i = 0; i < userId.length; i++) {
    hash ^= userId.charCodeAt(i)
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

interface AvatarProps {
  userId: string
  displayName: string
  avatarUrl?: string | null
  nickname?: string | null
  size?: number
}

export function Avatar({ userId, displayName, avatarUrl, nickname, size = 36 }: AvatarProps) {
  const label = nickname || displayName
  const initial = label.charAt(0).toUpperCase()
  const color = hashColor(userId)

  if (avatarUrl) {
    return (
      <Image
        src={avatarUrl}
        alt={label}
        width={size}
        height={size}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
        }}
      />
    )
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#0a0a0f',
        fontWeight: 800,
        fontSize: size * 0.42,
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      {initial}
    </div>
  )
}
