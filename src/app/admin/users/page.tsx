export const dynamic = 'force-dynamic'
import { query } from '@/lib/db'
import { UsersClient } from './users-client'

export default async function UsersPage() {
  const users = await query<{
    id: string; name: string; email: string; role: string; is_active: boolean; avatar_url: string | null;
    schedule_id: string | null; schedule_label: string | null; work_days: string[] | null;
    check_in_start: string | null; on_time_cutoff: string | null; check_in_end: string | null;
    effective_from: string | null; checkin_window_minutes: number | null; country: string | null; work_end: string | null
  }>(
    `SELECT u.id, u.name, u.email, u.role, u.is_active, u.avatar_url,
            s.id as schedule_id, s.label as schedule_label, s.work_days,
            s.check_in_start::text, s.on_time_cutoff::text, s.check_in_end::text, s.effective_from::text,
            s.checkin_window_minutes, s.country, s.work_end::text
     FROM users u
     LEFT JOIN LATERAL (
       SELECT * FROM schedules WHERE user_id = u.id ORDER BY effective_from DESC LIMIT 1
     ) s ON true
     ORDER BY u.name`
  )
  return <UsersClient users={users} />
}
