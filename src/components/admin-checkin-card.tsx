'use client'

import { useState, useEffect, useCallback } from 'react'
import { format, parseISO } from 'date-fns'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import type { CheckIn, Schedule } from '@/lib/types'

const DAY_NAMES = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

interface Props {
  schedule: Schedule | null
  todayCheckIn: CheckIn | null
}

type ButtonState = 'too_early' | 'active' | 'checked_in' | 'closed' | 'no_schedule' | 'not_today'

export function AdminCheckInCard({ schedule, todayCheckIn: initial }: Props) {
  const [todayCheckIn, setTodayCheckIn] = useState(initial)
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState('')
  const [buttonState, setButtonState] = useState<ButtonState>('no_schedule')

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
      toast.success('Checked in!')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="shadow-none" style={{ background: 'var(--bg-primary-subtle)', border: '1px solid var(--border-subtle)', borderRadius: '12px' }}>
      <CardContent className="py-4 px-5">
        <div className="flex items-center justify-between">
          <div>
            <p style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-link)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '2px' }}>My Check-In</p>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{format(new Date(), 'EEEE, MMMM d')}</p>
          </div>

          <div className="flex items-center gap-3">
            {buttonState === 'no_schedule' && (
              <span style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>No schedule assigned</span>
            )}
            {buttonState === 'not_today' && (
              <span style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>Day off</span>
            )}
            {buttonState === 'too_early' && (
              <span style={{ fontFamily: 'monospace', fontSize: '13px', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>Opens in {countdown}</span>
            )}
            {buttonState === 'closed' && (
              <span style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>Window closed</span>
            )}
            {buttonState === 'checked_in' && todayCheckIn && (
              <div className="flex items-center gap-2">
                <Badge
                  variant={todayCheckIn.status === 'on_time' ? 'default' : 'destructive'}
                  className="text-xs"
                >
                  {todayCheckIn.status === 'on_time' ? 'On Time' : `Late · ${todayCheckIn.late_by_minutes}m`}
                </Badge>
                <span style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>{format(parseISO(todayCheckIn.checked_in_at), 'h:mm a')}</span>
              </div>
            )}
            {buttonState === 'active' && (
              <button
                onClick={handleCheckIn}
                disabled={loading}
                style={{
                  background: 'var(--interactive-primary)',
                  color: 'var(--text-on-primary)',
                  borderRadius: '6px',
                  height: '32px',
                  paddingLeft: '16px',
                  paddingRight: '16px',
                  fontSize: '14px',
                  fontWeight: 500,
                  border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1,
                }}
                onMouseEnter={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.background = 'var(--interactive-primary-hover)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--interactive-primary)' }}
              >
                {loading ? 'Checking in…' : 'Check In Now'}
              </button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
