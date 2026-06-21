import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { sendAbsentSlack } from '@/lib/slack'
import { format } from 'date-fns'

export async function GET(req: NextRequest) {
  const auth = req.headers.get('authorization')
  const secret = process.env.CRON_SECRET
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const today = new Date()
  const todayDate = today.toISOString().split('T')[0]
  const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
  const todayName = dayNames[today.getDay()]

  // Check if today is a working day in work_days table
  const workDay = await query(
    'SELECT is_working_day FROM work_days WHERE date = $1',
    [todayDate]
  )
  if (workDay.length > 0 && !(workDay[0] as { is_working_day: boolean }).is_working_day) {
    return NextResponse.json({ message: 'Holiday — skipped' })
  }

  // Find all active staff scheduled to work today
  const scheduled = await query<{ id: string; name: string; email: string }>(
    `SELECT DISTINCT u.id, u.name, u.email
     FROM users u
     JOIN schedules s ON s.user_id = u.id
     WHERE u.is_active = true
       AND u.role = 'staff'
       AND $1 = ANY(s.work_days)
     ORDER BY u.name`,
    [todayName]
  )

  if (scheduled.length === 0) {
    return NextResponse.json({ message: 'No staff scheduled today' })
  }

  // Who already checked in today
  const checkedInRows = await query<{ user_id: string }>(
    `SELECT DISTINCT user_id
     FROM check_ins
     WHERE DATE(checked_in_at) = $1`,
    [todayDate]
  )
  const checkedInIds = new Set(checkedInRows.map((r) => r.user_id))

  const absent = scheduled.filter((u) => !checkedInIds.has(u.id))

  if (absent.length === 0) {
    return NextResponse.json({ message: 'Everyone checked in!' })
  }

  const dateLabel = format(today, 'EEEE, d MMMM yyyy')
  await sendAbsentSlack({
    absentUsers: absent,
    totalStaff: scheduled.length,
    dateLabel,
  })

  return NextResponse.json({
    sent: true,
    absent: absent.length,
    total: scheduled.length,
  })
}
