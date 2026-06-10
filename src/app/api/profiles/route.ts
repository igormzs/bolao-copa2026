import { NextResponse } from 'next/server'
import { verifySession } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'

export async function GET() {
  const session = await verifySession()
  if (!session?.isAdmin) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('display_name', { ascending: true })

  if (error) return NextResponse.json({ error: 'Erro ao buscar perfis' }, { status: 500 })
  return NextResponse.json({ profiles: data ?? [] })
}
