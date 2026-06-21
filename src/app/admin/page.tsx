export const dynamic = 'force-dynamic'
import { query, queryOne } from '@/lib/db'
import { format } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import Link from 'next/link'
import { Users, UserCheck, UserX, Download } from 'lucide-react'

export default async function AdminOverviewPage() {
  const today = format(new Date(), 'yyyy-MM-dd')

  const [totalStaffRow, todayCheckIns, allUsers] = await Promise.all([
    queryOne<{ count: string }>("SELECT COUNT(*) as count FROM users WHERE is_active = true AND role = 'staff'"),
    query<{ id: string; user_id: string; checked_in_at: string; status: string; country: string | null; late_by_minutes: number | null; user_name: string; user_email: string }>(
      `SELECT c.*, u.name as user_name, u.email as user_email
       FROM check_ins c JOIN users u ON u.id = c.user_id
       WHERE DATE(c.checked_in_at) = $1
       ORDER BY c.checked_in_at DESC`,
      [today]
    ),
    query<{ id: string; name: string; email: string }>(
      "SELECT id, name, email FROM users WHERE is_active = true AND role = 'staff'"
    ),
  ])

  const totalStaff = parseInt(totalStaffRow?.count ?? '0')
  const checkedInIds = new Set(todayCheckIns.map((c) => c.user_id))
  const absentCount = allUsers.filter((u) => !checkedInIds.has(u.id)).length

  const stats = [
    { label: 'Total Staff', value: totalStaff, color: 'text-ds-text', icon: Users },
    { label: 'Checked In', value: todayCheckIns.length, color: 'text-ds-icon-success', icon: UserCheck },
    { label: 'Absent', value: absentCount, color: 'text-ds-icon-danger', icon: UserX },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-lg font-semibold text-ds-text">Overview</h1>
          <p className="text-sm text-ds-text-3 mt-0.5">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
        </div>
        <Link
          href={`/api/admin/export?from=${today}&to=${today}`}
          className="flex items-center gap-1.5 text-sm border border-ds-border px-3 py-1.5 rounded-lg hover:bg-ds-hover-ghost text-ds-text-2 transition-colors"
        >
          <Download size={13} strokeWidth={2} className="text-ds-icon" />
          Export CSV
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map(({ label, value, color, icon: Icon }) => (
          <Card key={label} className="border border-ds-border-subtle shadow-none bg-ds-surface">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-ds-text-3">{label}</p>
                <Icon size={15} strokeWidth={1.75} className="text-ds-icon-muted" />
              </div>
              <p className={`text-3xl font-bold ${color}`}>{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border border-ds-border-subtle shadow-none bg-ds-surface">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-ds-text-2">Today&apos;s Check-ins</CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-ds-border-subtle">
                <TableHead className="px-6 text-[11px] font-semibold text-ds-text-muted uppercase tracking-wide">Name</TableHead>
                <TableHead className="text-[11px] font-semibold text-ds-text-muted uppercase tracking-wide">Email</TableHead>
                <TableHead className="text-[11px] font-semibold text-ds-text-muted uppercase tracking-wide">Time</TableHead>
                <TableHead className="text-[11px] font-semibold text-ds-text-muted uppercase tracking-wide">Status</TableHead>
                <TableHead className="text-[11px] font-semibold text-ds-text-muted uppercase tracking-wide">Country</TableHead>
                <TableHead className="text-[11px] font-semibold text-ds-text-muted uppercase tracking-wide">Late By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {todayCheckIns.map((c) => (
                <TableRow key={c.id} className="hover:bg-ds-hover-ghost border-ds-border-subtle">
                  <TableCell className="px-6 font-medium text-sm text-ds-text">{c.user_name}</TableCell>
                  <TableCell className="text-sm text-ds-text-3">{c.user_email}</TableCell>
                  <TableCell className="text-sm text-ds-text-2">{format(new Date(c.checked_in_at), 'h:mm a')}</TableCell>
                  <TableCell>
                    <Badge variant={c.status === 'on_time' ? 'default' : 'destructive'} className="text-xs font-medium">
                      {c.status === 'on_time' ? 'On Time' : 'Late'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-ds-text-3">{c.country ?? '—'}</TableCell>
                  <TableCell className="text-sm text-ds-text-3">{c.late_by_minutes != null ? `${c.late_by_minutes}m` : '—'}</TableCell>
                </TableRow>
              ))}
              {todayCheckIns.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-ds-text-muted text-sm py-12">
                    No check-ins yet today
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
