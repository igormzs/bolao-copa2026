import { NextRequest, NextResponse } from 'next/server'
import { triggerApiSync } from '@/actions/admin'

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const result = await triggerApiSync()
    return NextResponse.json({ ok: true, ...result })
  } catch (err) {
    console.error('Cron sync error:', err)
    return NextResponse.json({ error: 'Sync failed' }, { status: 500 })
  }
}
