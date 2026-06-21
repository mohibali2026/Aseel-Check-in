'use client'

import { useState, useEffect, useCallback } from 'react'
import { signOut } from 'next-auth/react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO, startOfWeek, endOfWeek } from 'date-fns'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { toast } from 'sonner'
import { LogOut } from 'lucide-react'
import type { User, CheckIn, Schedule } from '@/lib/types'

interface Props {
  user: User
  schedule: Schedule | null
  todayCheckIn: CheckIn | null
  checkIns: CheckIn[]
  stats: { total: number; onTime: number; late: number; absent: number }
  holidays: string[]
}

const DAY_NAMES = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

export function DashboardClient({ user, schedule, todayCheckIn: initial, checkIns, stats, holidays }: Props) {
  const [todayCheckIn, setTodayCheckIn] = useState(initial)
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState('')
  const [buttonState, setButtonState] = useState<'too_early' | 'active' | 'checked_in' | 'closed' | 'no_schedule' | 'not_today'>('no_schedule')

  const computeState = useCallback(() => {
    if (!schedule) { setButtonState('no_schedule'); return }

    const now = new Date()
    const localDayName = DAY_NAMES[now.getDay()]
    if (!schedule.work_days.includes(localDayName)) {
      setButtonState('not_today'); return
    }

    if (todayCheckIn) { setButtonState('checked_in'); return }

    const timeStr = now.toTimeString().substring(0, 8)
    if (timeStr < schedule.check_in_start) {
      setButtonState('too_early')
      const [sh, sm] = schedule.check_in_start.split(':').map(Number)
      const opens = new Date(now)
      opens.setHours(sh, sm, 0, 0)
      const diff = opens.getTime() - now.getTime()
      const h = Math.floor(diff / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      setCountdown(`${h > 0 ? h + 'h ' : ''}${m}m ${s}s`)
    } else if (timeStr > schedule.check_in_end) {
      setButtonState('closed')
    } else {
      setButtonState('active')
    }
  }, [schedule, todayCheckIn])

  useEffect(() => {
    computeState()
    const interval = setInterval(computeState, 1000)
    return () => clearInterval(interval)
  }, [computeState])

  async function handleCheckIn() {
    setLoading(true)
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timezone }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Check-in failed')
        return
      }
      setTodayCheckIn(data.checkIn)
      toast.success('Checked in successfully!')
    } finally {
      setLoading(false)
    }
  }

  // Calendar data
  const now = new Date()
  const monthDays = eachDayOfInterval({ start: startOfMonth(now), end: endOfMonth(now) })
  const checkInDates = new Map(checkIns.map((c) => [format(parseISO(c.checked_in_at), 'yyyy-MM-dd'), c.status]))

  function getDayStatus(day: Date): string {
    const key = format(day, 'yyyy-MM-dd')
    if (holidays.includes(key)) return 'holiday'
    if (!schedule) return 'future'
    if (!schedule.work_days.includes(DAY_NAMES[day.getDay()])) return 'weekend'
    if (day > now) return 'future'
    return checkInDates.get(key) ?? 'absent'
  }

  const dayColors: Record<string, string> = {
    on_time: 'bg-[var(--bg-success)] text-[var(--text-success)]',
    late:    'bg-[var(--bg-warning)] text-[var(--text-warning)]',
    absent:  'bg-[var(--bg-danger)] text-[var(--text-danger)]',
    holiday: 'bg-[var(--bg-sunken)] text-[var(--text-tertiary)]',
    weekend: 'bg-[var(--bg-base)] text-[var(--text-disabled)]',
    future:  'bg-[var(--bg-elevated)] text-[var(--border-base)]',
  }

  // Weekly bar chart data
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 })
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd })
  const weekData = weekDays.map((d) => {
    const key = format(d, 'yyyy-MM-dd')
    const status = checkInDates.get(key)
    return {
      day: format(d, 'EEE'),
      onTime: status === 'on_time' ? 1 : 0,
      late: status === 'late' ? 1 : 0,
    }
  })

  const initials = user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      {/* Header */}
      <header className="h-[52px] bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user.avatar_url ?? undefined} referrerPolicy="no-referrer" />
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-[14px] font-semibold text-[var(--text-primary)]">{user.name}</p>
              <p className="text-[12px] text-[var(--text-tertiary)]">{user.email}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5"
            onClick={() => signOut({ callbackUrl: '/' })}
          >
            <LogOut size={16} strokeWidth={1.5} />
            Sign out
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        {/* Check-In Card */}
        <Card>
          <CardContent className="py-16 flex flex-col items-center gap-3">
            <p className="text-[11px] uppercase tracking-[0.04em] font-semibold text-[var(--text-tertiary)]">
              {format(now, 'EEEE, MMMM d, yyyy')}
            </p>

            {buttonState === 'no_schedule' && (
              <div className="text-center space-y-1.5 mt-2">
                <p className="text-[17px] font-semibold text-[var(--text-primary)]">You&apos;re not set up yet</p>
                <p className="text-sm text-[var(--text-tertiary)]">Your admin hasn&apos;t assigned a schedule to you. Reach out to get that sorted.</p>
              </div>
            )}

            {buttonState === 'not_today' && (
              <div className="text-center space-y-1.5 mt-2">
                <p className="text-[17px] font-semibold text-[var(--text-primary)]">You&apos;re off today</p>
                <p className="text-sm text-[var(--text-tertiary)]">No check-in needed — enjoy your day.</p>
              </div>
            )}

            {buttonState === 'too_early' && (
              <div className="text-center space-y-1.5 mt-2">
                <p className="text-[17px] font-semibold text-[var(--text-primary)]">A bit early — work starts at {schedule?.check_in_start?.substring(0, 5)}</p>
                <p className="text-sm text-[var(--text-tertiary)]">You can check in then. Come back in:</p>
                <p className="text-3xl font-mono font-bold text-[var(--text-primary)] mt-2 tabular-nums">{countdown}</p>
              </div>
            )}

            {buttonState === 'active' && (
              <div className="mt-2 text-center space-y-3">
                <p className="text-[15px] text-[var(--text-secondary)]">Good to go — mark yourself in for today.</p>
                <Button
                  onClick={handleCheckIn}
                  disabled={loading}
                  className="bg-[var(--interactive-primary)] hover:bg-[var(--interactive-primary-hover)] text-[var(--text-on-primary)] rounded-[6px] h-10 px-8 text-[15px] font-semibold"
                  style={{ boxShadow: '0 4px 20px rgba(16,96,144,0.25)' }}
                >
                  {loading ? 'Marking you in…' : 'Check In'}
                </Button>
              </div>
            )}

            {buttonState === 'checked_in' && todayCheckIn && (
              <div className="text-center space-y-2 mt-2">
                <p className="text-[17px] font-semibold text-[var(--text-primary)]">You&apos;re checked in for today</p>
                <div className="flex items-center justify-center gap-2 text-sm text-[var(--text-tertiary)]">
                  <span>Marked in at {format(parseISO(todayCheckIn.checked_in_at), 'h:mm a')}</span>
                  <span>·</span>
                  <Badge variant={todayCheckIn.status === 'on_time' ? 'default' : 'destructive'} className="text-xs">
                    {todayCheckIn.status === 'on_time' ? 'On time' : `${todayCheckIn.late_by_minutes}m late`}
                  </Badge>
                </div>
              </div>
            )}

            {buttonState === 'closed' && (
              <div className="text-center space-y-1.5 mt-2">
                <p className="text-[17px] font-semibold text-[var(--text-primary)]">Check-in is no longer available for today</p>
                <p className="text-sm text-[var(--text-tertiary)]">The check-in period ended at {schedule?.check_in_end?.substring(0, 5)}. See you tomorrow.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total Check-ins',    value: stats.total,   color: 'text-[var(--text-primary)]' },
            { label: 'On Time',            value: stats.onTime,  color: 'text-[var(--icon-success)]' },
            { label: 'Late',               value: stats.late,    color: 'text-[var(--icon-warning)]' },
            { label: 'Absent this month',  value: stats.absent,  color: 'text-[var(--icon-danger)]' },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="p-5">
                <p className="text-xs text-[var(--text-tertiary)] font-medium">{s.label}</p>
                <p className={`text-[32px] font-bold mt-2 ${s.color}`}>{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {/* Monthly Calendar */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-[var(--text-primary)]">{format(now, 'MMMM yyyy')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1 text-center">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d, i) => (
                  <div key={i} className="text-[10px] font-semibold text-[var(--text-tertiary)] py-1 uppercase tracking-wide">{d}</div>
                ))}
                {Array.from({ length: monthDays[0].getDay() }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {monthDays.map((day) => {
                  const status = getDayStatus(day)
                  return (
                    <div
                      key={day.toISOString()}
                      className={`rounded-md text-xs py-1.5 font-medium ${dayColors[status]} ${isSameDay(day, now) ? 'ring-2 ring-offset-1 ring-[var(--border-focus)]' : ''}`}
                      title={status}
                    >
                      {format(day, 'd')}
                    </div>
                  )
                })}
              </div>
              <div className="flex gap-4 mt-5 flex-wrap">
                {[
                  { color: 'bg-[var(--bg-success)]', label: 'On Time' },
                  { color: 'bg-[var(--bg-warning)]', label: 'Late' },
                  { color: 'bg-[var(--bg-danger)]',  label: 'Absent' },
                  { color: 'bg-[var(--bg-sunken)]',  label: 'Holiday' },
                ].map((l) => (
                  <span key={l.label} className="flex items-center gap-1.5 text-xs text-[var(--text-tertiary)]">
                    <span className={`w-2.5 h-2.5 rounded-sm ${l.color} inline-block`} />
                    {l.label}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Weekly Chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-[var(--text-primary)]">This Week</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={190}>
                <BarChart data={weekData} barSize={14} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip cursor={{ fill: 'var(--bg-sunken)' }} />
                  <Bar dataKey="onTime" name="On Time" fill="var(--icon-success)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="late"   name="Late"    fill="var(--icon-warning)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* History Table */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-[var(--text-primary)]">Check-in History</CardTitle>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-[var(--border-subtle)]">
                  <TableHead className="px-6 text-[11px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wide">Date</TableHead>
                  <TableHead className="text-[11px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wide">Time</TableHead>
                  <TableHead className="text-[11px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wide">Status</TableHead>
                  <TableHead className="text-[11px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wide">Country</TableHead>
                  <TableHead className="text-[11px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wide">Late By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {checkIns.slice(0, 30).map((c) => {
                  const dt = parseISO(c.checked_in_at)
                  return (
                    <TableRow key={c.id} className="border-[var(--border-subtle)]">
                      <TableCell className="px-6 text-sm font-medium text-[var(--text-primary)]">{format(dt, 'EEE, MMM d, yyyy')}</TableCell>
                      <TableCell className="text-sm text-[var(--text-secondary)]">{format(dt, 'h:mm a')}</TableCell>
                      <TableCell>
                        <Badge variant={c.status === 'on_time' ? 'default' : 'destructive'} className="text-xs">
                          {c.status === 'on_time' ? 'On Time' : 'Late'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-[var(--text-tertiary)]">{c.country ?? '—'}</TableCell>
                      <TableCell className="text-sm text-[var(--text-tertiary)]">
                        {c.late_by_minutes != null ? `${c.late_by_minutes}m` : '—'}
                      </TableCell>
                    </TableRow>
                  )
                })}
                {checkIns.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-[var(--text-tertiary)] text-sm py-12">
                      No check-ins yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
