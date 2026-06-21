import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { query } from '@/lib/db'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const userId = searchParams.get('userId')
  const from = searchParams.get('from')
  const to = searchParams.get('to')
  const status = searchParams.get('status')

  const conditions: string[] = []
  const params: unknown[] = []
  let idx = 1

  if (userId) { conditions.push(`c.user_id = $${idx++}`); params.push(userId) }
  if (from) { conditions.push(`DATE(c.checked_in_at) >= $${idx++}`); params.push(from) }
  if (to) { conditions.push(`DATE(c.checked_in_at) <= $${idx++}`); params.push(to) }
  if (status) { conditions.push(`c.status = $${idx++}`); params.push(status) }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const rows = await query<{
    name: string; email: string; checked_in_at: string; status: string;
    country: string; late_by_minutes: number
  }>(
    `SELECT u.name, u.email, c.checked_in_at, c.status, c.country, c.late_by_minutes
     FROM check_ins c
     JOIN users u ON u.id = c.user_id
     ${where}
     ORDER BY c.checked_in_at DESC`,
    params
  )

  const header = ['Name', 'Email', 'Date', 'Time', 'Status', 'Country', 'Late By (mins)']
  const csvRows = rows.map((r) => {
    const dt = new Date(r.checked_in_at)
    return [
      `"${r.name}"`,
      r.email,
      dt.toISOString().split('T')[0],
      dt.toTimeString().substring(0, 8),
      r.status,
      r.country ?? '',
      r.late_by_minutes ?? '',
    ].join(',')
  })

  const csv = [header.join(','), ...csvRows].join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="checkins-${new Date().toISOString().split('T')[0]}.csv"`,
    },
  })
}
