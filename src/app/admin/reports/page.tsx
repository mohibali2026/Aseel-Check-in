export const dynamic = 'force-dynamic'
import { query } from '@/lib/db'
import { format, parseISO } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ReportsFilters } from './reports-filters'
import { Download } from 'lucide-react'

interface SearchParams { userId?: string; from?: string; to?: string; status?: string }

export default async function ReportsPage({ searchParams }: { searchParams: SearchParams }) {
  const users = await query<{ id: string; name: string; email: string }>(
    "SELECT id, name, email FROM users WHERE is_active = true ORDER BY name"
  )

  const conditions: string[] = []
  const params: unknown[] = []
  let idx = 1
  if (searchParams.userId) { conditions.push(`c.user_id = $${idx++}`); params.push(searchParams.userId) }
  if (searchParams.from) { conditions.push(`DATE(c.checked_in_at) >= $${idx++}`); params.push(searchParams.from) }
  if (searchParams.to) { conditions.push(`DATE(c.checked_in_at) <= $${idx++}`); params.push(searchParams.to) }
  if (searchParams.status) { conditions.push(`c.status = $${idx++}`); params.push(searchParams.status) }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const checkIns = await query<{
    id: string; checked_in_at: string; status: string; country: string | null;
    late_by_minutes: number | null; user_name: string; user_email: string
  }>(
    `SELECT c.id, c.checked_in_at, c.status, c.country, c.late_by_minutes, u.name as user_name, u.email as user_email
     FROM check_ins c JOIN users u ON u.id = c.user_id ${where}
     ORDER BY c.checked_in_at DESC LIMIT 500`,
    params
  )

  const exportParams = new URLSearchParams()
  if (searchParams.userId) exportParams.set('userId', searchParams.userId)
  if (searchParams.from) exportParams.set('from', searchParams.from)
  if (searchParams.to) exportParams.set('to', searchParams.to)
  if (searchParams.status) exportParams.set('status', searchParams.status)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-ds-text">Reports</h1>
          <p className="text-sm text-ds-text-3 mt-0.5">{checkIns.length} records</p>
        </div>
        <a
          href={`/api/admin/export?${exportParams}`}
          className="flex items-center gap-1.5 text-sm border border-ds-border px-3 py-1.5 rounded-lg hover:bg-ds-hover-ghost text-ds-text-2 transition-colors"
        >
          <Download size={13} strokeWidth={2} className="text-ds-icon" />
          Export CSV
        </a>
      </div>

      <ReportsFilters users={users} current={searchParams} />

      <Card className="border border-ds-border-subtle shadow-none bg-ds-surface">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-ds-text-2">{checkIns.length} records</CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-ds-border-subtle">
                <TableHead className="px-6 text-[11px] font-semibold text-ds-text-muted uppercase tracking-wide">Name</TableHead>
                <TableHead className="text-[11px] font-semibold text-ds-text-muted uppercase tracking-wide">Email</TableHead>
                <TableHead className="text-[11px] font-semibold text-ds-text-muted uppercase tracking-wide">Date</TableHead>
                <TableHead className="text-[11px] font-semibold text-ds-text-muted uppercase tracking-wide">Time</TableHead>
                <TableHead className="text-[11px] font-semibold text-ds-text-muted uppercase tracking-wide">Status</TableHead>
                <TableHead className="text-[11px] font-semibold text-ds-text-muted uppercase tracking-wide">Country</TableHead>
                <TableHead className="text-[11px] font-semibold text-ds-text-muted uppercase tracking-wide">Late By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {checkIns.map((c) => {
                const dt = parseISO(c.checked_in_at)
                return (
                  <TableRow key={c.id} className="hover:bg-ds-hover-ghost border-ds-border-subtle">
                    <TableCell className="px-6 font-medium text-sm text-ds-text">{c.user_name}</TableCell>
                    <TableCell className="text-sm text-ds-text-3">{c.user_email}</TableCell>
                    <TableCell className="text-sm text-ds-text-2">{format(dt, 'EEE, MMM d, yyyy')}</TableCell>
                    <TableCell className="text-sm text-ds-text-2">{format(dt, 'h:mm a')}</TableCell>
                    <TableCell>
                      <Badge variant={c.status === 'on_time' ? 'default' : 'destructive'} className="text-xs">
                        {c.status === 'on_time' ? 'On Time' : 'Late'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-ds-text-3">{c.country ?? '—'}</TableCell>
                    <TableCell className="text-sm text-ds-text-3">{c.late_by_minutes != null ? `${c.late_by_minutes}m` : '—'}</TableCell>
                  </TableRow>
                )
              })}
              {checkIns.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-ds-text-muted text-sm py-12">No records found</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
