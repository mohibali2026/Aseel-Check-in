import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { query } from '@/lib/db'

// Nager.Date country code map — countries not in Nager use Islamic holiday fallback
const NAGER_CODES: Record<string, string> = {
  'United States': 'US',
  'United Kingdom': 'GB',
  'Germany': 'DE',
  'France': 'FR',
  'Canada': 'CA',
  'Australia': 'AU',
  'Netherlands': 'NL',
  'Sweden': 'SE',
  'Norway': 'NO',
  'India': 'IN',
  'Turkey': 'TR',
}

// Islamic holidays for Afghanistan + countries not in Nager (approximate dates per year)
const ISLAMIC_HOLIDAYS: Record<number, { date: string; name: string }[]> = {
  2025: [
    { date: '2025-01-29', name: 'Ramadan begins (approx)' },
    { date: '2025-03-20', name: 'Eid al-Fitr' },
    { date: '2025-03-21', name: 'Eid al-Fitr Holiday' },
    { date: '2025-03-22', name: 'Eid al-Fitr Holiday' },
    { date: '2025-05-26', name: 'Eid al-Adha' },
    { date: '2025-05-27', name: 'Eid al-Adha Holiday' },
    { date: '2025-05-28', name: 'Eid al-Adha Holiday' },
    { date: '2025-06-26', name: 'Islamic New Year' },
    { date: '2025-09-04', name: "Prophet's Birthday" },
    { date: '2025-03-21', name: 'Nowruz (Afghan New Year)' },
  ],
  2026: [
    { date: '2026-02-18', name: 'Ramadan begins (approx)' },
    { date: '2026-03-20', name: 'Eid al-Fitr' },
    { date: '2026-03-21', name: 'Eid al-Fitr Holiday' },
    { date: '2026-03-22', name: 'Eid al-Fitr Holiday' },
    { date: '2026-05-26', name: 'Day of Arafat' },
    { date: '2026-05-27', name: 'Eid al-Adha' },
    { date: '2026-05-28', name: 'Eid al-Adha Holiday' },
    { date: '2026-08-26', name: "Prophet's Birthday" },
    { date: '2026-03-21', name: 'Nowruz (Afghan New Year)' },
  ],
}

const AFGHANISTAN_EXTRA: Record<number, { date: string; name: string }[]> = {
  2025: [{ date: '2025-08-19', name: 'Afghanistan Independence Day' }],
  2026: [{ date: '2026-08-19', name: 'Afghanistan Independence Day' }],
}

const UAE_SAUDI: Record<number, { date: string; name: string }[]> = {
  2025: [
    { date: '2025-12-02', name: 'UAE National Day' },
    { date: '2025-09-23', name: 'Saudi National Day' },
  ],
  2026: [
    { date: '2026-12-02', name: 'UAE National Day' },
    { date: '2026-09-23', name: 'Saudi National Day' },
  ],
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (session?.user?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { country, year } = await req.json()
  if (!country || !year) return NextResponse.json({ error: 'country and year required' }, { status: 400 })

  const nagerCode = NAGER_CODES[country]
  let holidays: { date: string; name: string }[] = []

  if (nagerCode) {
    try {
      const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${nagerCode}`, {
        next: { revalidate: 86400 },
      })
      if (res.ok) {
        const data = await res.json() as { date: string; localName: string; name: string }[]
        holidays = data.map((h) => ({ date: h.date, name: h.localName || h.name }))
      }
    } catch {
      // fall through to empty
    }
  } else {
    // Islamic holiday fallback
    const islamic = ISLAMIC_HOLIDAYS[year] ?? []
    const extra =
      country === 'Afghanistan' ? (AFGHANISTAN_EXTRA[year] ?? []) :
      (country === 'United Arab Emirates' || country === 'Saudi Arabia') ? (UAE_SAUDI[year] ?? []) : []
    holidays = [...islamic, ...extra]
  }

  if (holidays.length === 0) {
    return NextResponse.json({ error: 'No holidays found for this country/year', inserted: 0 })
  }

  // Upsert all — update name if already exists
  let inserted = 0
  for (const h of holidays) {
    await query(
      `INSERT INTO work_days (date, is_working_day, note, name, country, synced)
       VALUES ($1, false, $2, $2, $3, true)
       ON CONFLICT (date, country) DO UPDATE SET name = EXCLUDED.name, note = EXCLUDED.note, synced = true`,
      [h.date, h.name, country]
    )
    inserted++
  }

  return NextResponse.json({ inserted, country, year })
}
