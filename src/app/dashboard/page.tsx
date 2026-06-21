export const dynamic = 'force-dynamic'
import { getServerSession } from 'next-auth/next'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { queryOne, query } from '@/lib/db'
import type { User, CheckIn, Schedule } from '@/lib/types'
import { DashboardClient } from './dashboard-client'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, parseISO } from 'date-fns'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) redirect('/')

  const user = await queryOne<User>(
    'SELECT * FROM users WHERE email = $1',
    [session.user.email]
  )
  if (!user) redirect('/')

  const schedule = await queryOne<Schedule>(
    'SELECT * FROM schedules WHERE user_id = $1 ORDER BY effective_from DESC LIMIT 1',
    [user.id]
  )

  // Today's check-in
  const today = format(new Date(), 'yyyy-MM-dd')
  const todayCheckIn = await queryOne<CheckIn>(
    `SELECT * FROM check_ins WHERE user_id = $1 AND DATE(checked_in_at) = $2`,
    [user.id, today]
  )

  // All check-ins for this user
  const checkIns = await query<CheckIn>(
    'SELECT * FROM check_ins WHERE user_id = $1 ORDER BY checked_in_at DESC',
    [user.id]
  )

  // Stats
  const onTime = checkIns.filter((c) => c.status === 'on_time').length
  const late = checkIns.filter((c) => c.status === 'late').length

  // Work days this month
  const monthStart = startOfMonth(new Date())
  const monthEnd = endOfMonth(new Date())
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

  const workingDaysThisMonth = schedule
    ? daysInMonth.filter((d) => {
        if (d > new Date()) return false
        return schedule.work_days.includes(dayNames[d.getDay()])
      }).length
    : 0

  const absent = Math.max(0, workingDaysThisMonth - checkIns.filter((c) => {
    const d = parseISO(c.checked_in_at)
    return d >= monthStart && d <= new Date()
  }).length)

  // Holidays this month
  const holidays = await query<{ date: string; note: string }>(
    `SELECT date::text, note FROM work_days
     WHERE date >= $1 AND date <= $2 AND is_working_day = false`,
    [format(monthStart, 'yyyy-MM-dd'), format(monthEnd, 'yyyy-MM-dd')]
  )

  return (
    <DashboardClient
      user={user}
      schedule={schedule}
      todayCheckIn={todayCheckIn}
      checkIns={checkIns}
      stats={{ total: checkIns.length, onTime, late, absent }}
      holidays={holidays.map((h) => h.date)}
    />
  )
}
