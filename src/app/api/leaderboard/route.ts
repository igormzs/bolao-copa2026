import { NextResponse } from 'next/server'
import { verifySession } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'

export async function GET() {
  const session = await verifySession()
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('leaderboard_cache')
    .select('*, profile:profiles(display_name, group_type, is_active, nickname, avatar_url)')
    .order('total_points', { ascending: false })

  if (error) return NextResponse.json({ error: 'Erro ao buscar leaderboard' }, { status: 500 })

  return NextResponse.json({ rows: data ?? [] })
}
