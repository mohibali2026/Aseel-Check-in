import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { query } from '@/lib/db'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  console.log('schedule payload', body)

  const { contract, country, work_days, work_start, work_end, checkin_window_minutes } = body

  if (!contract || !country || !work_days?.length || !work_start || !checkin_window_minutes) {
    return NextResponse.json({ error: `Missing: ${JSON.stringify({ contract, country, work_days, work_start, checkin_window_minutes })}` }, { status: 400 })
  }

  // Compute check_in_end = work_start + window minutes
  const windowMins = parseInt(checkin_window_minutes, 10)
  const [h, m] = work_start.split(':').map(Number)
  const totalMins = h * 60 + m + windowMins
  const endH = String(Math.floor(totalMins / 60) % 24).padStart(2, '0')
  const endM = String(totalMins % 60).padStart(2, '0')
  const check_in_end = `${endH}:${endM}`

  try {
    const [schedule] = await query(
      `INSERT INTO schedules (user_id, label, country, work_days, check_in_start, on_time_cutoff, check_in_end, work_end, checkin_window_minutes, effective_from)
       VALUES ($1, $2, $3, $4::text[], $5, $5, $6, $7, $8, CURRENT_DATE)
       RETURNING *`,
      [params.id, contract, country, work_days, work_start, check_in_end, work_end || null, windowMins]
    )
    return NextResponse.json({ schedule })
  } catch (err) {
    console.error('schedule save error', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
