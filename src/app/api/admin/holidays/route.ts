import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { query } from '@/lib/db'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { date, note, name, country, is_working_day = false } = await req.json()
  if (!date) return NextResponse.json({ error: 'Date required' }, { status: 400 })

  const [workDay] = await query(
    `INSERT INTO work_days (date, is_working_day, note, name, country, synced)
     VALUES ($1, $2, $3, $4, $5, false)
     ON CONFLICT (date, country) DO UPDATE SET is_working_day = EXCLUDED.is_working_day, note = EXCLUDED.note, name = EXCLUDED.name
     RETURNING id, date::text, is_working_day, note, name, country, synced`,
    [date, is_working_day, note || name || null, name || note || null, country || null]
  )
  return NextResponse.json({ workDay })
}
