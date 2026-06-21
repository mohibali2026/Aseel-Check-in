-- Run this once against your PostgreSQL database to set up the schema

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT UNIQUE NOT NULL,
  name          TEXT NOT NULL,
  avatar_url    TEXT,
  role          TEXT DEFAULT 'staff',  -- 'staff' | 'admin'
  is_active     BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS schedules (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID REFERENCES users(id) ON DELETE CASCADE,
  label               TEXT,
  work_days           TEXT[],             -- e.g. ARRAY['mon','tue','wed','thu','fri']
  check_in_start      TIME NOT NULL,      -- earliest allowed check-in
  on_time_cutoff      TIME NOT NULL,      -- after this = late
  check_in_end        TIME NOT NULL,      -- after this = absent for that day
  effective_from      DATE NOT NULL,
  created_at          TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS check_ins (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
  checked_in_at   TIMESTAMPTZ NOT NULL,
  status          TEXT NOT NULL,    -- 'on_time' | 'late'
  country         TEXT,
  ip_address      TEXT,
  late_by_minutes INTEGER,
  created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS work_days (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date            DATE UNIQUE NOT NULL,
  is_working_day  BOOLEAN DEFAULT true,
  note            TEXT
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS check_ins_user_id_idx ON check_ins(user_id);
CREATE INDEX IF NOT EXISTS check_ins_checked_in_at_idx ON check_ins(checked_in_at);
CREATE INDEX IF NOT EXISTS schedules_user_id_idx ON schedules(user_id);
