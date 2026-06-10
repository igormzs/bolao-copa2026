import { redirect } from 'next/navigation'
import { requireAuth } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'
import { Avatar } from '@/components/ui/Avatar'
import { BADGE_DEFINITIONS } from '@/lib/badges'
import { UserProfileStats } from './UserProfileStats'

export default async function UserPerfilPage({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const session = await requireAuth()
  const { userId } = await params

  if (userId === session.userId) redirect('/perfil')

  const supabase = createServerClient()

  const [{ data: profile }, { data: badges }] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, display_name, nickname, avatar_url, bio, favorite_team_code, is_active')
      .eq('id', userId)
      .single(),
    supabase
      .from('user_badges')
      .select('badge_type, awarded_at')
      .eq('user_id', userId),
  ])

  if (!profile || !profile.is_active) redirect('/')

  const badgeSet = new Set((badges ?? []).map((b) => b.badge_type))
  const earnedBadges = BADGE_DEFINITIONS.filter((d) => badgeSet.has(d.type))

  return (
    <main className="px-5 pt-6 pb-24 max-w-[480px] mx-auto min-h-screen flex flex-col gap-8">
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Avatar
            userId={profile.id}
            displayName={profile.display_name}
            avatarUrl={profile.avatar_url}
            nickname={profile.nickname}
            size={64}
          />
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>
              {profile.nickname ?? profile.display_name}
            </div>
            {profile.nickname && (
              <div style={{ fontSize: '0.8rem', color: 'var(--copa-muted)' }}>{profile.display_name}</div>
            )}
            {profile.favorite_team_code && (
              <div style={{ fontSize: '0.8rem', color: 'var(--copa-orange)', marginTop: '0.2rem' }}>
                {profile.favorite_team_code.toUpperCase()}
              </div>
            )}
          </div>
        </div>
        {profile.bio && (
          <p style={{ marginTop: '0.875rem', fontSize: '0.875rem', color: 'var(--copa-muted)', lineHeight: 1.5 }}>
            {profile.bio}
          </p>
        )}
      </div>

      {earnedBadges.length > 0 && (
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--copa-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Conquistas
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {earnedBadges.map((def) => (
              <div
                key={def.type}
                title={def.description}
                style={{
                  background: 'var(--copa-surface2)',
                  border: '1px solid var(--copa-border)',
                  borderRadius: '6px',
                  padding: '0.375rem 0.625rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                <span>{def.emoji}</span>
                <span>{def.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <UserProfileStats userId={userId} sessionUserId={session.userId} />
    </main>
  )
}
