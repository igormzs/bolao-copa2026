'use server'

import { revalidatePath } from 'next/cache'
import { requireAuth } from '@/lib/dal'
import { createServerClient } from '@/lib/supabase-server'

export async function updateProfile(
  _prev: { error?: string; success?: boolean } | null,
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  const session = await requireAuth()
  const supabase = createServerClient()

  const displayName = (formData.get('display_name') as string)?.trim()
  const nickname = (formData.get('nickname') as string)?.trim() || null
  const bio = (formData.get('bio') as string)?.trim() || null
  const favoriteTeamCode = (formData.get('favorite_team_code') as string)?.trim() || null

  if (!displayName) {
    return { error: 'Nome é obrigatório' }
  }

  const { error } = await supabase
    .from('profiles')
    .update({ display_name: displayName, nickname, bio, favorite_team_code: favoriteTeamCode })
    .eq('id', session.userId)

  if (error) return { error: 'Erro ao atualizar perfil' }

  revalidatePath('/perfil')
  return { success: true }
}
