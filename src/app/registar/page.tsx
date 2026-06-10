import { redirect } from 'next/navigation'

type SearchParams = Promise<{ c?: string; tipo?: string }>

export default async function RegistarPage({ searchParams }: { searchParams: SearchParams }) {
  const { tipo } = await searchParams

  let redirectUrl = '/login?tab=register'
  if (tipo) {
    redirectUrl += `&tipo=${encodeURIComponent(tipo)}`
  }

  redirect(redirectUrl)
}
