import { NextRequest, NextResponse } from 'next/server'
import { verifySession } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'

export async function GET(request: NextRequest) {
  const session = await verifySession()
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const statusParam = searchParams.get('status')
  const supabase = createServerClient()

  let query = supabase.from('matches').select('*').order('match_date', { ascending: true })

  if (statusParam) {
    const statuses = statusParam.split(',')
    query = query.in('status', statuses)
  }

  const { data, error } = await query
  if (error) return NextResponse.json({ error: 'Erro ao buscar jogos' }, { status: 500 })

  return NextResponse.json({ matches: data ?? [] })
}
