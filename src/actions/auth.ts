'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { createSession, deleteSession } from '@/lib/session'

export async function login(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Email e senha são obrigatórios' }
  }

  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  )

  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error || !data.user) {
    return { error: 'Email ou senha incorretos' }
  }

  // Buscar profile com service role para ter is_admin
  const { createServerClient } = await import('@/lib/supabase-server')
  const adminClient = createServerClient()
  const { data: profile } = await adminClient
    .from('profiles')
    .select('display_name, group_type, is_admin, is_active')
    .eq('id', data.user.id)
    .single()

  if (!profile) return { error: 'Perfil não encontrado' }
  if (!profile.is_active) return { error: 'Conta desativada. Fale com o administrador.' }

  await createSession({
    userId: data.user.id,
    isAdmin: profile.is_admin,
    displayName: profile.display_name,
    groupType: profile.group_type,
  })

  redirect('/')
}

export async function logout() {
  await deleteSession()
  redirect('/login')
}

export async function requestPasswordReset(formData: FormData, origin: string) {
  const email = (formData.get('email') as string)?.trim()
  if (!email) {
    return { error: 'E-mail é obrigatório' }
  }

  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  )

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback`,
  })

  if (error) {
    return { error: `Erro ao enviar link: ${error.message}` }
  }

  return { success: true }
}

export async function updatePassword(formData: FormData) {
  const { requireAuth } = await import('@/lib/dal')
  const session = await requireAuth()

  const password = formData.get('password') as string
  if (!password || password.length < 8) {
    return { error: 'Senha deve ter pelo menos 8 caracteres' }
  }

  const { createServerClient } = await import('@/lib/supabase-server')
  const adminClient = createServerClient()

  const { error } = await adminClient.auth.admin.updateUserById(session.userId, {
    password: password,
  })

  if (error) {
    return { error: `Erro ao redefinir a senha: ${error.message}` }
  }

  redirect('/')
}

export async function handleCode(code: string) {
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  )

  const { data, error } = await supabase.auth.exchangeCodeForSession(code)

  if (error || !data.user) {
    return { error: 'Link de recuperação inválido ou expirado' }
  }

  // Fetch user profile properties using service role
  const { createServerClient } = await import('@/lib/supabase-server')
  const adminClient = createServerClient()
  const { data: profile } = await adminClient
    .from('profiles')
    .select('display_name, group_type, is_admin, is_active')
    .eq('id', data.user.id)
    .single()

  if (!profile || !profile.is_active) {
    return { error: 'Perfil inativo ou inexistente' }
  }

  // Create bolao_session JWT cookie
  await createSession({
    userId: data.user.id,
    isAdmin: profile.is_admin,
    displayName: profile.display_name,
    groupType: profile.group_type,
  })

  return { success: true }
}

export async function handleAccessToken(accessToken: string) {
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  )

  const { data: { user }, error } = await supabase.auth.getUser(accessToken)

  if (error || !user) {
    return { error: 'Token de recuperação inválido ou expirado' }
  }

  // Fetch user profile properties using service role
  const { createServerClient } = await import('@/lib/supabase-server')
  const adminClient = createServerClient()
  const { data: profile } = await adminClient
    .from('profiles')
    .select('display_name, group_type, is_admin, is_active')
    .eq('id', user.id)
    .single()

  if (!profile || !profile.is_active) {
    return { error: 'Perfil inativo ou inexistente' }
  }

  // Create bolao_session JWT cookie
  await createSession({
    userId: user.id,
    isAdmin: profile.is_admin,
    displayName: profile.display_name,
    groupType: profile.group_type,
  })

  return { success: true }
}


