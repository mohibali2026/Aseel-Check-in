'use client'

import { useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { CalendarDays, ShieldCheck, ShieldOff, AlertTriangle } from 'lucide-react'

const DAY_OPTIONS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
const DAY_LABELS: Record<string, string> = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' }

const COUNTRIES = [
  { label: 'Afghanistan', value: 'Afghanistan', tz: 'Asia/Kabul' },
  { label: 'Turkey', value: 'Turkey', tz: 'Europe/Istanbul' },
  { label: 'United States', value: 'United States', tz: 'America/New_York' },
  { label: 'United Kingdom', value: 'United Kingdom', tz: 'Europe/London' },
  { label: 'Germany', value: 'Germany', tz: 'Europe/Berlin' },
  { label: 'France', value: 'France', tz: 'Europe/Paris' },
  { label: 'United Arab Emirates', value: 'United Arab Emirates', tz: 'Asia/Dubai' },
  { label: 'Saudi Arabia', value: 'Saudi Arabia', tz: 'Asia/Riyadh' },
  { label: 'Pakistan', value: 'Pakistan', tz: 'Asia/Karachi' },
  { label: 'India', value: 'India', tz: 'Asia/Kolkata' },
  { label: 'Canada', value: 'Canada', tz: 'America/Toronto' },
  { label: 'Australia', value: 'Australia', tz: 'Australia/Sydney' },
  { label: 'Netherlands', value: 'Netherlands', tz: 'Europe/Amsterdam' },
  { label: 'Sweden', value: 'Sweden', tz: 'Europe/Stockholm' },
  { label: 'Norway', value: 'Norway', tz: 'Europe/Oslo' },
]

const CONTRACT_HOURS: Record<string, number | null> = {
  'Full Time': 8,
  'Part Time': 5,
  'Volunteer': null,
  'Freelance': null,
}

function addHours(time: string, hours: number): string {
  const [h, m] = time.split(':').map(Number)
  const total = h * 60 + m + hours * 60
  const hh = Math.floor(total / 60) % 24
  const mm = total % 60
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

interface UserRow {
  id: string; name: string; email: string; role: string; is_active: boolean; avatar_url: string | null;
  schedule_id: string | null; schedule_label: string | null; work_days: string[] | null;
  check_in_start: string | null; on_time_cutoff: string | null; check_in_end: string | null;
  effective_from: string | null; checkin_window_minutes: number | null; country: string | null; work_end: string | null
}

export function UsersClient({ users: initial }: { users: UserRow[] }) {
  const [users, setUsers] = useState(initial)
  const [editUser, setEditUser] = useState<UserRow | null>(null)
  const [scheduleForm, setScheduleForm] = useState({
    contract: 'Full Time', country: 'Afghanistan',
    work_days: ['mon', 'tue', 'wed', 'thu', 'fri'],
    work_start: '09:00', work_end: '17:00',
    checkin_window_minutes: '30',
  })
  const [saving, setSaving] = useState(false)

  function openEdit(u: UserRow) {
    setEditUser(u)
    const contract = u.schedule_label ?? 'Full Time'
    const work_start = u.check_in_start?.substring(0, 5) ?? '09:00'
    const hours = CONTRACT_HOURS[contract]
    // Use saved work_end if available, otherwise compute from contract hours
    const saved_work_end = u.work_end?.substring(0, 5)
    const work_end = saved_work_end ?? (hours != null ? addHours(work_start, hours) : '17:00')
    setScheduleForm({
      contract,
      country: u.country ?? 'Afghanistan',
      work_days: u.work_days ?? ['mon', 'tue', 'wed', 'thu', 'fri'],
      work_start,
      work_end,
      checkin_window_minutes: u.checkin_window_minutes != null ? String(u.checkin_window_minutes) : '30',
    })
  }

  async function saveSchedule() {
    if (!editUser) return
    if (!scheduleForm.contract) return toast.error('Contract is required')
    if (!scheduleForm.country) return toast.error('Country is required')
    if (!scheduleForm.work_days.length) return toast.error('Select at least one working day')
    if (!scheduleForm.work_start) return toast.error('Work start time is required')
    if (!scheduleForm.work_end) return toast.error('Work end time is required')

    setSaving(true)
    try {
      const payload = { ...scheduleForm }
      const res = await fetch(`/api/admin/users/${editUser.id}/schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      let data: Record<string, unknown> = {}
      try { data = await res.json() } catch { /* empty body */ }
      if (!res.ok) {
        toast.error((data.error as string) || `Server error ${res.status}`)
        return
      }
      const saved = data.schedule as { id: string } | undefined
      if (!saved?.id) {
        toast.error('Unexpected response from server — check console')
        console.error('unexpected response:', data)
        return
      }
      setUsers((prev) => prev.map((u) => u.id === editUser.id
        ? { ...u, schedule_id: saved.id, schedule_label: scheduleForm.contract,
            work_days: scheduleForm.work_days, check_in_start: scheduleForm.work_start,
            check_in_end: scheduleForm.work_end, on_time_cutoff: scheduleForm.work_start,
            work_end: scheduleForm.work_end, country: scheduleForm.country,
            checkin_window_minutes: parseInt(scheduleForm.checkin_window_minutes), effective_from: null }
        : u
      ))
      toast.success('Schedule saved successfully')
      setEditUser(null)
    } catch (err) {
      toast.error('Network error — could not reach server')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(u: UserRow) {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !u.is_active }),
    })
    if (!res.ok) { toast.error('Failed'); return }
    setUsers((prev) => prev.map((x) => x.id === u.id ? { ...x, is_active: !u.is_active } : x))
  }

  async function toggleRole(u: UserRow) {
    const newRole = u.role === 'admin' ? 'staff' : 'admin'
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole }),
    })
    if (!res.ok) { toast.error('Failed'); return }
    setUsers((prev) => prev.map((x) => x.id === u.id ? { ...x, role: newRole } : x))
    toast.success(`${u.name} is now ${newRole}`)
  }

  function toggleWorkDay(day: string) {
    setScheduleForm((prev) => ({
      ...prev,
      work_days: prev.work_days.includes(day)
        ? prev.work_days.filter((d) => d !== day)
        : [...prev.work_days, day],
    }))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-ds-text">Staff Management</h1>
        <p className="text-sm text-ds-text-3 mt-0.5">
          Accounts are created on first Google sign-in. Manage schedules and roles here.
        </p>
      </div>

      <Card className="border border-ds-border-subtle shadow-none bg-ds-surface">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-ds-text-2">All Users ({users.length})</CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <div className="divide-y divide-ds-border-subtle">
            {users.map((u) => {
              const initials = u.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
              return (
                <div key={u.id} className="flex items-center justify-between px-6 py-4 hover:bg-ds-hover-ghost transition-colors">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <Avatar className="h-8 w-8 shrink-0 ring-1 ring-ds-border">
                      <AvatarImage src={u.avatar_url ?? undefined} referrerPolicy="no-referrer" />
                      <AvatarFallback className="text-xs font-semibold bg-ds-sunken text-ds-text-2">{initials}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm text-ds-text">{u.name}</span>
                        <Badge variant={u.role === 'admin' ? 'default' : 'secondary'} className="text-xs">{u.role}</Badge>
                        {!u.is_active && <Badge variant="outline" className="text-xs text-ds-text-muted">Inactive</Badge>}
                      </div>
                      <p className="text-xs text-ds-text-3 mt-0.5">{u.email}</p>
                      {u.schedule_id ? (
                        <p className="text-xs text-ds-text-muted mt-0.5 flex items-center gap-1">
                          <CalendarDays size={11} className="text-ds-icon-muted" />
                          {u.schedule_label || 'Schedule'} · {(u.work_days ?? []).join(', ')} · {u.check_in_start?.substring(0, 5)}–{u.check_in_end?.substring(0, 5)}
                        </p>
                      ) : (
                        <p className="text-xs text-ds-text-warning mt-0.5 flex items-center gap-1">
                          <AlertTriangle size={11} />
                          No schedule — can&apos;t check in
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4 shrink-0">
                    <Button size="sm" variant="outline" className="text-xs h-7 gap-1 border-ds-border text-ds-text-2 hover:bg-ds-hover-ghost" onClick={() => openEdit(u)}>
                      <CalendarDays size={12} strokeWidth={2} />
                      Schedule
                    </Button>
                    <Button size="sm" variant="ghost" className="text-xs h-7 gap-1 text-ds-text-3 hover:text-ds-text hover:bg-ds-hover-ghost" onClick={() => toggleRole(u)}>
                      {u.role === 'admin'
                        ? <><ShieldOff size={12} strokeWidth={2} /> Demote</>
                        : <><ShieldCheck size={12} strokeWidth={2} /> Make Admin</>
                      }
                    </Button>
                    <div className="flex items-center gap-1.5">
                      <Switch checked={u.is_active} onCheckedChange={() => toggleActive(u)} className="scale-75" />
                      <span className="text-xs text-ds-text-muted">{u.is_active ? 'Active' : 'Off'}</span>
                    </div>
                  </div>
                </div>
              )
            })}
            {users.length === 0 && (
              <div className="px-6 py-12 text-center text-sm text-ds-text-muted">
                No users yet — they appear after first sign-in
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!editUser} onOpenChange={(o) => !o && setEditUser(null)}>
        <DialogContent className="sm:max-w-[520px]" onClose={() => setEditUser(null)}>
          <DialogHeader>
            <DialogTitle>Edit Schedule — {editUser?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 pt-2">

            {/* Country */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[var(--text-secondary)]">Country</Label>
              <select
                value={scheduleForm.country}
                onChange={(e) => setScheduleForm((p) => ({ ...p, country: e.target.value }))}
                style={{ height: '36px', borderRadius: '6px', border: '1px solid var(--border-base)', background: 'var(--bg-elevated)', color: 'var(--text-primary)', fontSize: '13px', padding: '0 32px 0 12px', width: '100%', outline: 'none', appearance: 'auto', cursor: 'pointer' }}
              >
                {COUNTRIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>

            {/* Contract */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[var(--text-secondary)]">Contract</Label>
              <select
                value={scheduleForm.contract}
                onChange={(e) => {
                  const contract = e.target.value
                  const hours = CONTRACT_HOURS[contract]
                  setScheduleForm((p) => ({
                    ...p,
                    contract,
                    work_end: hours != null ? addHours(p.work_start, hours) : p.work_end,
                  }))
                }}
                style={{ height: '36px', borderRadius: '6px', border: '1px solid var(--border-base)', background: 'var(--bg-elevated)', color: 'var(--text-primary)', fontSize: '13px', padding: '0 32px 0 12px', width: '100%', outline: 'none', appearance: 'auto', cursor: 'pointer' }}
              >
                <option value="Full Time">Full Time</option>
                <option value="Part Time">Part Time</option>
                <option value="Volunteer">Volunteer</option>
                <option value="Freelance">Freelance</option>
              </select>
            </div>

            {/* Working Days — equal-width buttons filling full row */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[var(--text-secondary)]">Working Days</Label>
              <div className="grid grid-cols-7 gap-1.5">
                {DAY_OPTIONS.map((d) => (
                  <button key={d} type="button"
                    onClick={() => toggleWorkDay(d)}
                    className={`h-9 rounded-[6px] text-xs font-medium border transition-colors ${
                      scheduleForm.work_days.includes(d)
                        ? 'bg-[var(--interactive-primary)] text-[var(--text-on-primary)] border-[var(--interactive-primary)]'
                        : 'bg-transparent text-[var(--text-secondary)] border-[var(--border-base)] hover:bg-[var(--interactive-ghost-hover)] hover:text-[var(--text-primary)]'
                    }`}>
                    {DAY_LABELS[d]}
                  </button>
                ))}
              </div>
            </div>

            {/* Work Starts / Work Ends — always shown; auto-link only for Fixed-hour contracts */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-[var(--text-secondary)]">
                  Work Starts
                </Label>
                <Input type="time" value={scheduleForm.work_start}
                  onChange={(e) => {
                    const work_start = e.target.value
                    const hours = CONTRACT_HOURS[scheduleForm.contract]
                    setScheduleForm((p) => ({
                      ...p,
                      work_start,
                      work_end: hours != null ? addHours(work_start, hours) : p.work_end,
                    }))
                  }} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-[var(--text-secondary)]">
                  Work Ends
                  {CONTRACT_HOURS[scheduleForm.contract] != null && (
                    <span className="ml-1 text-[var(--text-tertiary)] font-normal">
                      ({CONTRACT_HOURS[scheduleForm.contract]}h fixed)
                    </span>
                  )}
                </Label>
                <Input type="time" value={scheduleForm.work_end}
                  onChange={(e) => {
                    const work_end = e.target.value
                    const hours = CONTRACT_HOURS[scheduleForm.contract]
                    setScheduleForm((p) => ({
                      ...p,
                      work_end,
                      work_start: hours != null ? addHours(work_end, -hours) : p.work_start,
                    }))
                  }} />
              </div>
            </div>

            {/* Can check in */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[var(--text-secondary)]">Can check in</Label>
              <select
                value={scheduleForm.checkin_window_minutes}
                onChange={(e) => setScheduleForm((p) => ({ ...p, checkin_window_minutes: e.target.value }))}
                style={{ height: '36px', borderRadius: '6px', border: '1px solid var(--border-base)', background: 'var(--bg-elevated)', color: 'var(--text-primary)', fontSize: '13px', padding: '0 32px 0 12px', width: '100%', outline: 'none', appearance: 'auto', cursor: 'pointer' }}
              >
                <option value="15">15 mins after work starts</option>
                <option value="30">30 mins after work starts</option>
                <option value="60">1 hour after work starts</option>
                <option value="1440">Any time</option>
              </select>
            </div>

            <div className="flex gap-2 pt-1">
              <Button onClick={saveSchedule} disabled={saving} className="flex-1">
                {saving ? 'Saving…' : 'Save Schedule'}
              </Button>
              <Button variant="outline" onClick={() => setEditUser(null)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
