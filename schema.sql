-- Staff Check-In schema
-- Run this on a fresh PostgreSQL database

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL,
  avatar_url text,
  role text DEFAULT 'staff',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS schedules (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  label text,
  work_days text[],
  check_in_start time NOT NULL,
  on_time_cutoff time NOT NULL,
  check_in_end time NOT NULL,
  effective_from date NOT NULL,
  created_at timestamptz DEFAULT now(),
  country text,
  work_end time,
  checkin_window_minutes integer DEFAULT 30
);

CREATE INDEX IF NOT EXISTS schedules_user_id_idx ON schedules(user_id);

CREATE TABLE IF NOT EXISTS check_ins (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  checked_in_at timestamptz NOT NULL,
  status text NOT NULL,
  country text,
  ip_address text,
  late_by_minutes integer,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS check_ins_user_id_idx ON check_ins(user_id);
CREATE INDEX IF NOT EXISTS check_ins_checked_in_at_idx ON check_ins(checked_in_at);

CREATE TABLE IF NOT EXISTS work_days (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  date date NOT NULL,
  is_working_day boolean DEFAULT true,
  note text,
  country text,
  name text,
  synced boolean DEFAULT false,
  UNIQUE (date, country)
);
