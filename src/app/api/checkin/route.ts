import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { queryOne, query } from '@/lib/db'
import { sendCheckInSlack } from '@/lib/slack'
import type { Schedule, User } from '@/lib/types'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const user = await queryOne<User>(
    'SELECT * FROM users WHERE email = $1 AND is_active = true',
    [session.user.email]
  )
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  // Check already checked in today
  const today = new Date().toISOString().split('T')[0]
  const existing = await queryOne(
    `SELECT id FROM check_ins
     WHERE user_id = $1
     AND DATE(checked_in_at AT TIME ZONE 'UTC') = $2`,
    [user.id, today]
  )
  if (existing) {
    return NextResponse.json({ error: 'Already checked in today' }, { status: 409 })
  }

  // Get active schedule
  const schedule = await queryOne<Schedule>(
    `SELECT * FROM schedules
     WHERE user_id = $1
     ORDER BY effective_from DESC
     LIMIT 1`,
    [user.id]
  )
  if (!schedule) {
    return NextResponse.json({ error: 'No schedule configured' }, { status: 400 })
  }

  const { timezone } = await req.json().catch(() => ({ timezone: 'UTC' }))
  const now = new Date()
  const localTime = new Date(now.toLocaleString('en-US', { timeZone: timezone || 'UTC' }))
  const timeStr = localTime.toTimeString().substring(0, 8)  // 'HH:MM:SS'

  const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
  const todayName = dayNames[localTime.getDay()]

  if (!schedule.work_days.includes(todayName)) {
    return NextResponse.json({ error: 'Not a working day for you' }, { status: 400 })
  }

  if (timeStr < schedule.check_in_start) {
    return NextResponse.json({ error: 'Too early', window_opens: schedule.check_in_start }, { status: 400 })
  }

  if (timeStr > schedule.check_in_end) {
    return NextResponse.json({ error: 'Window closed' }, { status: 400 })
  }

  const status = timeStr <= schedule.on_time_cutoff ? 'on_time' : 'late'
  let lateByMinutes: number | null = null
  if (status === 'late') {
    const [ch, cm] = schedule.on_time_cutoff.split(':').map(Number)
    const [lh, lm] = timeStr.split(':').map(Number)
    lateByMinutes = (lh * 60 + lm) - (ch * 60 + cm)
  }

  // IP country lookup
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') || null
  let country: string | null = null

  if (ip && !ip.startsWith('127.') && !ip.startsWith('::1')) {
    try {
      const geo = await fetch(`http://ip-api.com/json/${ip}?fields=country`)
      const data = await geo.json()
      if (data.status === 'success') country = data.country
    } catch {}
  }

  // Save check-in
  const [checkIn] = await query(
    `INSERT INTO check_ins (user_id, checked_in_at, status, country, ip_address, late_by_minutes)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [user.id, now.toISOString(), status, country, ip, lateByMinutes]
  )

  // Send Slack (non-blocking)
  sendCheckInSlack({
    name: user.name,
    email: user.email,
    status,
    country,
    lateByMinutes,
  }).catch(() => {})

  return NextResponse.json({ success: true, checkIn })
}
