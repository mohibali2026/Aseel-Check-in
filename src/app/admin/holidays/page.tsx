export const dynamic = 'force-dynamic'
import { query } from '@/lib/db'
import { HolidaysClient } from './holidays-client'

export default async function HolidaysPage() {
  const holidays = await query<{ id: string; date: string; is_working_day: boolean; note: string | null; name: string | null; country: string | null; synced: boolean }>(
    "SELECT id, date::text, is_working_day, note, name, country, synced FROM work_days ORDER BY date ASC"
  )
  return <HolidaysClient holidays={holidays} />
}
