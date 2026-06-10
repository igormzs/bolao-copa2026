import { redirect } from 'next/navigation'
import { requireAuth } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'
import { ProfileClient } from './ProfileClient'

export default async function PerfilPage() {
  const session = await requireAuth()
  const supabase = createServerClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, display_name, nickname, avatar_url, bio, favorite_team_code, group_type, is_admin, is_active, created_at')
    .eq('id', session.userId)
    .single()

  if (!profile) redirect('/login')

  const { data: badges } = await supabase
    .from('user_badges')
    .select('badge_type, awarded_at')
    .eq('user_id', session.userId)

  return (
    <main className="px-5 pt-6 pb-24 max-w-[480px] mx-auto min-h-screen flex flex-col gap-4">
      <ProfileClient
        profile={profile}
        badges={badges ?? []}
        userId={session.userId}
      />
    </main>
  )
}
