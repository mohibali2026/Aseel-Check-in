'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { SlidersHorizontal, X } from 'lucide-react'

interface Props {
  users: { id: string; name: string; email: string }[]
  current: { userId?: string; from?: string; to?: string; status?: string }
}

export function ReportsFilters({ users, current }: Props) {
  const router = useRouter()
  const [userId, setUserId] = useState(current.userId ?? 'all')
  const [from, setFrom] = useState(current.from ?? '')
  const [to, setTo] = useState(current.to ?? '')
  const [status, setStatus] = useState(current.status ?? 'all')

  function apply() {
    const p = new URLSearchParams()
    if (userId && userId !== 'all') p.set('userId', userId)
    if (from) p.set('from', from)
    if (to) p.set('to', to)
    if (status && status !== 'all') p.set('status', status)
    router.push(`/admin/reports?${p}`)
  }

  function clear() {
    setUserId('all'); setFrom(''); setTo(''); setStatus('all')
    router.push('/admin/reports')
  }

  return (
    <div className="bg-ds-surface border border-ds-border-subtle rounded-xl p-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs text-ds-text-2">Staff Member</Label>
          <Select value={userId} onValueChange={(v) => setUserId(v ?? 'all')}>
            <SelectTrigger className="h-8 text-sm border-ds-border"><SelectValue placeholder="All staff" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All staff</SelectItem>
              {users.map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-ds-text-2">From</Label>
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-8 text-sm border-ds-border" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-ds-text-2">To</Label>
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-8 text-sm border-ds-border" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-ds-text-2">Status</Label>
          <Select value={status} onValueChange={(v) => setStatus(v ?? 'all')}>
            <SelectTrigger className="h-8 text-sm border-ds-border"><SelectValue placeholder="Any status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any</SelectItem>
              <SelectItem value="on_time">On Time</SelectItem>
              <SelectItem value="late">Late</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <Button size="sm" onClick={apply} className="bg-ds-brand hover:bg-ds-hover-primary text-ds-text-inverse gap-1.5">
          <SlidersHorizontal size={13} strokeWidth={2} />
          Apply
        </Button>
        <Button size="sm" variant="ghost" onClick={clear} className="gap-1.5 text-ds-text-3 hover:text-ds-text hover:bg-ds-hover-ghost">
          <X size={13} strokeWidth={2} />
          Clear
        </Button>
      </div>
    </div>
  )
}
