'use server'

import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@/lib/supabase-server'
import { createSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import type { GroupType } from '@/lib/types'

export async function register(formData: FormData) {
  const inviteCode = formData.get('invite_code') as string
  const name = (formData.get('display_name') as string)?.trim()
  const email = (formData.get('email') as string)?.trim()
  const password = formData.get('password') as string
  const groupType = formData.get('group_type') as GroupType

  if (!inviteCode || inviteCode !== process.env.INVITE_CODE) {
    return { error: 'Código de convite inválido. Pede o link ao administrador.' }
  }

  if (!name || !email || !password || !groupType) {
    return { error: 'Todos os campos são obrigatórios' }
  }

  if (password.length < 8) {
    return { error: 'Senha deve ter pelo menos 8 caracteres' }
  }

  const adminClient = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  const { data, error } = await adminClient.auth.admin.createUser({
    email,
    password,
    user_metadata: { display_name: name, group_type: groupType, is_admin: false },
    email_confirm: true,
  })

  if (error) {
    if (error.message.toLowerCase().includes('already')) {
      return { error: 'Este email já está registado. Vai para a página de login.' }
    }
    return { error: `Erro ao criar conta: ${error.message}` }
  }

  const supabase = createServerClient()

  await supabase.from('profiles').update({ display_name: name, group_type: groupType })
    .eq('id', data.user.id)

  await supabase.from('leaderboard_cache').upsert(
    { user_id: data.user.id, total_points: 0 },
    { onConflict: 'user_id' }
  )

  const anonClient = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  )

  const { data: loginData, error: loginError } = await anonClient.auth.signInWithPassword({ email, password })

  if (loginError || !loginData.user) {
    redirect('/login?registered=1')
  }

  await createSession({
    userId: loginData.user.id,
    isAdmin: false,
    displayName: name,
    groupType,
  })

  redirect('/')
}
