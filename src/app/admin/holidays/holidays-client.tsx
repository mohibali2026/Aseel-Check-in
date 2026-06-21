'use client'

import { useState } from 'react'
import { format, parseISO, differenceInDays } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { PlusCircle, Trash2, RefreshCw, Pencil } from 'lucide-react'

const COUNTRIES = [
  'Afghanistan', 'Turkey', 'United States', 'United Kingdom', 'Germany',
  'France', 'United Arab Emirates', 'Saudi Arabia', 'Pakistan', 'India',
  'Canada', 'Australia', 'Netherlands', 'Sweden', 'Norway',
]

const NAGER_SUPPORTED = new Set([
  'United States', 'United Kingdom', 'Germany', 'France', 'Canada',
  'Australia', 'Netherlands', 'Sweden', 'Norway', 'India', 'Turkey',
])

interface Holiday {
  id: string; date: string; is_working_day: boolean
  note: string | null; name: string | null; country: string | null; synced: boolean
}

// Group holidays: consecutive dates with the same base name merge into one row
interface HolidayGroup {
  ids: string[]
  country: string
  name: string
  fromDate: string
  toDate: string
  days: number
  synced: boolean
}

function groupHolidays(holidays: Holiday[]): HolidayGroup[] {
  const groups: HolidayGroup[] = []
  const sorted = [...holidays].sort((a, b) => a.date.localeCompare(b.date))

  for (const h of sorted) {
    const baseName = (h.name || h.note || '').replace(/ Holiday$/, '').replace(/ \(.*\)$/, '').trim()
    const country = h.country || 'Unknown'
    // Try to merge into last group if same country + base name and date is consecutive
    const last = groups[groups.length - 1]
    if (
      last &&
      last.country === country &&
      last.name.replace(/ Holiday$/, '').replace(/ \(.*\)$/, '').trim() === baseName &&
      differenceInDays(parseISO(h.date), parseISO(last.toDate)) <= 1
    ) {
      last.toDate = h.date
      last.days = differenceInDays(parseISO(last.toDate), parseISO(last.fromDate)) + 1
      last.ids.push(h.id)
    } else {
      groups.push({ ids: [h.id], country, name: baseName, fromDate: h.date, toDate: h.date, days: 1, synced: h.synced })
    }
  }
  return groups
}

const selectStyle: React.CSSProperties = {
  height: '36px', borderRadius: '6px', border: '1px solid var(--border-base)',
  background: 'var(--bg-elevated)', color: 'var(--text-primary)',
  fontSize: '13px', padding: '0 32px 0 12px', width: '100%', outline: 'none',
  appearance: 'auto', cursor: 'pointer',
}

export function HolidaysClient({ holidays: initial }: { holidays: Holiday[] }) {
  const [holidays, setHolidays] = useState(initial)
  const [addDate, setAddDate] = useState('')
  const [addName, setAddName] = useState('')
  const [addCountry, setAddCountry] = useState('Afghanistan')
  const [adding, setAdding] = useState(false)
  const [syncCountry, setSyncCountry] = useState('Afghanistan')
  const [syncYear, setSyncYear] = useState(new Date().getFullYear().toString())
  const [syncing, setSyncing] = useState(false)
  const [editHoliday, setEditHoliday] = useState<Holiday | null>(null)
  const [editDate, setEditDate] = useState('')
  const [editName, setEditName] = useState('')
  const [editSaving, setEditSaving] = useState(false)

  const grouped = groupHolidays(holidays)
  const byCountry = COUNTRIES.reduce<Record<string, HolidayGroup[]>>((acc, c) => {
    const list = grouped.filter((g) => g.country === c)
    if (list.length) acc[c] = list
    return acc
  }, {})

  async function addHoliday() {
    if (!addDate || !addName) return toast.error('Date and name required')
    setAdding(true)
    try {
      const res = await fetch('/api/admin/holidays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: addDate, name: addName, country: addCountry, is_working_day: false }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      setHolidays((prev) => [...prev, data.workDay].sort((a, b) => a.date.localeCompare(b.date)))
      setAddDate(''); setAddName('')
      toast.success('Holiday added')
    } finally { setAdding(false) }
  }

  async function removeGroup(ids: string[]) {
    for (const id of ids) {
      await fetch(`/api/admin/holidays/${id}`, { method: 'DELETE' })
    }
    setHolidays((prev) => prev.filter((h) => !ids.includes(h.id)))
    toast.success('Removed')
  }

  async function syncHolidays() {
    setSyncing(true)
    try {
      const res = await fetch('/api/admin/holidays/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country: syncCountry, year: parseInt(syncYear) }),
      })
      const data = await res.json()
      if (!res.ok || data.error) { toast.error(data.error || 'Sync failed'); return }
      toast.success(`Synced ${data.inserted} holidays for ${syncCountry} ${syncYear}`)
      window.location.reload()
    } finally { setSyncing(false) }
  }

  function openEdit(g: HolidayGroup) {
    const h = holidays.find((x) => x.id === g.ids[0])
    if (!h) return
    setEditHoliday(h)
    setEditDate(h.date)
    setEditName(g.name)
  }

  async function saveEdit() {
    if (!editHoliday || !editDate || !editName) return
    setEditSaving(true)
    try {
      const res = await fetch('/api/admin/holidays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: editDate, name: editName, country: editHoliday.country, is_working_day: false }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      if (editDate !== editHoliday.date) {
        await fetch(`/api/admin/holidays/${editHoliday.id}`, { method: 'DELETE' })
        setHolidays((prev) => [...prev.filter((h) => h.id !== editHoliday.id), data.workDay].sort((a, b) => a.date.localeCompare(b.date)))
      } else {
        setHolidays((prev) => prev.map((h) => h.id === editHoliday.id ? { ...h, ...data.workDay } : h))
      }
      toast.success('Updated')
      setEditHoliday(null)
    } finally { setEditSaving(false) }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[17px] font-semibold text-[var(--text-primary)] tracking-tight">Holidays</h1>
        <p className="text-[13px] text-[var(--text-tertiary)] mt-0.5">Sync from world calendar or add manually. You can edit any date.</p>
      </div>

      {/* Sync */}
      <Card style={{ border: '1px solid var(--border-base)', boxShadow: 'none', background: 'var(--bg-elevated)' }}>
        <CardHeader className="pb-3">
          <CardTitle className="text-[13px] font-semibold text-[var(--text-secondary)]">Sync from World Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3 items-end">
            <div className="space-y-1.5 flex-1">
              <Label className="text-xs font-medium text-[var(--text-secondary)]">Country</Label>
              <select value={syncCountry} onChange={(e) => setSyncCountry(e.target.value)} style={selectStyle}>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}{!NAGER_SUPPORTED.has(c) ? ' (Islamic calendar)' : ''}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5 w-28">
              <Label className="text-xs font-medium text-[var(--text-secondary)]">Year</Label>
              <select value={syncYear} onChange={(e) => setSyncYear(e.target.value)} style={selectStyle}>
                {[2025, 2026, 2027].map((y) => <option key={y} value={String(y)}>{y}</option>)}
              </select>
            </div>
            <Button onClick={syncHolidays} disabled={syncing} className="gap-2 shrink-0">
              <RefreshCw size={14} strokeWidth={1.5} className={syncing ? 'animate-spin' : ''} />
              {syncing ? 'Syncing…' : 'Sync Holidays'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Add manually */}
      <Card style={{ border: '1px solid var(--border-base)', boxShadow: 'none', background: 'var(--bg-elevated)' }}>
        <CardHeader className="pb-3">
          <CardTitle className="text-[13px] font-semibold text-[var(--text-secondary)]">Add Manually</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3 items-end">
            <div className="space-y-1.5 w-40 shrink-0">
              <Label className="text-xs font-medium text-[var(--text-secondary)]">Date</Label>
              <Input type="date" value={addDate} onChange={(e) => setAddDate(e.target.value)} />
            </div>
            <div className="space-y-1.5 flex-1">
              <Label className="text-xs font-medium text-[var(--text-secondary)]">Holiday name</Label>
              <Input placeholder="e.g. Eid al-Fitr" value={addName} onChange={(e) => setAddName(e.target.value)} />
            </div>
            <div className="space-y-1.5 w-44 shrink-0">
              <Label className="text-xs font-medium text-[var(--text-secondary)]">Country</Label>
              <select value={addCountry} onChange={(e) => setAddCountry(e.target.value)} style={selectStyle}>
                {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <Button onClick={addHoliday} disabled={adding} className="gap-2 shrink-0">
              <PlusCircle size={14} strokeWidth={1.5} /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Holiday table */}
      {Object.keys(byCountry).length === 0 ? (
        <p className="text-[13px] text-[var(--text-tertiary)] text-center py-16">
          No holidays yet — use Sync above to load from the world calendar
        </p>
      ) : (
        <Card style={{ border: '1px solid var(--border-base)', boxShadow: 'none', background: 'var(--bg-elevated)' }}>
          <CardContent className="p-0">
            {/* Table header */}
            <div className="grid gap-4 px-6 py-3 border-b" style={{ gridTemplateColumns: '180px 1fr 180px 140px 80px 80px', borderColor: 'var(--border-subtle)', background: 'var(--bg-sunken)', borderRadius: '12px 12px 0 0' }}>
              {['Country', 'Holiday', 'From', 'To', 'Days off', ''].map((col) => (
                <span key={col} className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">{col}</span>
              ))}
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {Object.entries(byCountry).flatMap(([country, groups]) =>
                groups.map((g) => (
                  <div key={g.ids[0]} className="grid gap-4 px-6 py-3.5 items-center hover:bg-[var(--interactive-ghost-hover)] transition-colors" style={{ gridTemplateColumns: '180px 1fr 180px 140px 80px 80px' }}>
                    <span className="text-[13px] text-[var(--text-secondary)] truncate">{country}</span>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">{g.name}</span>
                      {g.synced && <Badge variant="secondary" className="shrink-0 text-[11px]">Synced</Badge>}
                    </div>
                    <span className="text-[13px] tabular-nums text-[var(--text-secondary)]">{format(parseISO(g.fromDate), 'MMM d, yyyy')}</span>
                    <span className="text-[13px] tabular-nums text-[var(--text-secondary)]">
                      {g.days > 1 ? format(parseISO(g.toDate), 'MMM d, yyyy') : '—'}
                    </span>
                    <span className="text-[13px] font-medium text-[var(--text-primary)]">{g.days} {g.days === 1 ? 'day' : 'days'}</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(g)}
                        className="flex items-center gap-1 h-7 px-2 rounded-[6px] text-[12px] text-[var(--text-secondary)] hover:bg-[var(--bg-sunken)] hover:text-[var(--text-primary)] transition-colors"
                      >
                        <Pencil size={11} strokeWidth={1.5} /> Edit
                      </button>
                      <button
                        onClick={() => removeGroup(g.ids)}
                        className="flex items-center gap-1 h-7 px-2 rounded-[6px] text-[12px] text-[var(--icon-danger)] hover:bg-[var(--bg-sunken)] transition-colors"
                      >
                        <Trash2 size={11} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit dialog */}
      <Dialog open={!!editHoliday} onOpenChange={(o) => !o && setEditHoliday(null)}>
        <DialogContent onClose={() => setEditHoliday(null)} className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Edit Holiday</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[var(--text-secondary)]">Date</Label>
              <Input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[var(--text-secondary)]">Holiday name</Label>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
            </div>
            <div className="flex gap-2 pt-1">
              <Button onClick={saveEdit} disabled={editSaving} className="flex-1">{editSaving ? 'Saving…' : 'Save Changes'}</Button>
              <Button variant="outline" onClick={() => setEditHoliday(null)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
