export type UserRole = 'staff' | 'admin'

export interface User {
  id: string
  email: string
  name: string
  avatar_url: string | null
  role: UserRole
  is_active: boolean
  created_at: string
}

export interface Schedule {
  id: string
  user_id: string
  label: string | null
  work_days: string[]  // ['mon','tue','wed','thu','fri']
  check_in_start: string  // 'HH:MM:SS'
  on_time_cutoff: string
  check_in_end: string
  effective_from: string
  created_at: string
}

export type CheckInStatus = 'on_time' | 'late'

export interface CheckIn {
  id: string
  user_id: string
  checked_in_at: string
  status: CheckInStatus
  country: string | null
  ip_address: string | null
  late_by_minutes: number | null
  created_at: string
  // Joined fields
  user_name?: string
  user_email?: string
}

export interface WorkDay {
  id: string
  date: string
  is_working_day: boolean
  note: string | null
}

export type DayStatus = 'on_time' | 'late' | 'absent' | 'holiday' | 'weekend' | 'future'
