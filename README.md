# Staff Check-In

Employee check-in management system built with Next.js 14, PostgreSQL, and Cloudflare Workers.

## Local Development

### 1. Database Setup

**Option A — Neon (recommended, free tier)**

1. Sign up at [neon.tech](https://neon.tech) and create a project
2. Copy the connection string from your Neon dashboard
3. Run the schema:
   ```bash
   psql "your-neon-connection-string" -f src/lib/schema.sql
   ```

**Option B — Local PostgreSQL**

```bash
brew install postgresql@16
brew services start postgresql@16
createdb staff_checkin
psql staff_checkin -f src/lib/schema.sql
```

### 2. Google OAuth Setup

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a project → APIs & Services → Credentials → Create OAuth 2.0 Client ID
3. Application type: Web application
4. Authorized JavaScript origins: `http://localhost:3000`
5. Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
6. Copy Client ID and Client Secret

### 3. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in:

```bash
cp .env.local.example .env.local
```

```env
NEXTAUTH_SECRET=any-random-secret-for-local
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
ALLOWED_DOMAIN=yourcompany.com        # Only this domain can sign in
DATABASE_URL=postgresql://...          # Neon or local postgres
SLACK_BOT_TOKEN=xoxb-...              # Optional for local dev
SLACK_CHANNEL_ID=C0XXXXXXXXX          # Optional for local dev
CRON_SECRET=any-random-secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **Slack is optional for local dev.** If `SLACK_BOT_TOKEN` starts with `xoxb-your`, messages are silently skipped.

### 4. Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. First-Time Setup

1. Visit `http://localhost:3000/setup`
2. Sign in with Google — you become the first admin
3. Go to `/admin/users` and assign schedules to staff members
4. Staff can now sign in and check in at `/dashboard`

---

## Slack Bot Setup

1. Go to [api.slack.com/apps](https://api.slack.com/apps) → Create New App → From Scratch
2. OAuth & Permissions → Bot Token Scopes → add `chat:write`
3. Install App to Workspace → copy Bot User OAuth Token (`xoxb-...`)
4. Invite bot to your channel: `/invite @your-bot-name`
5. Copy the channel ID (right-click channel → View channel details → bottom of About tab)

---

## Cloudflare Deployment

### Install adapter

```bash
npm install --save-dev @opennextjs/cloudflare wrangler
```

### `wrangler.toml`

```toml
name = "staff-checkin"
main = ".open-next/worker.js"
compatibility_date = "2024-09-23"
compatibility_flags = ["nodejs_compat"]

[triggers]
crons = ["59 11 * * *"]
```

### Build & Deploy

```bash
npx @opennextjs/cloudflare build
npx wrangler deploy
```

### Set Secrets

```bash
wrangler secret put NEXTAUTH_SECRET
wrangler secret put GOOGLE_CLIENT_ID
wrangler secret put GOOGLE_CLIENT_SECRET
wrangler secret put DATABASE_URL
wrangler secret put SLACK_BOT_TOKEN
wrangler secret put CRON_SECRET
```

Set plain env vars in `wrangler.toml` under `[vars]`:

```toml
[vars]
NEXTAUTH_URL = "https://staff-checkin.yourname.workers.dev"
NEXT_PUBLIC_APP_URL = "https://staff-checkin.yourname.workers.dev"
ALLOWED_DOMAIN = "aseelapp.com"
SLACK_CHANNEL_ID = "C0XXXXXXXXX"
```

### Cron Trigger

The `wrangler.toml` cron `"59 11 * * *"` fires daily at 11:59 UTC. The Worker's `scheduled` handler calls `/api/cron/absent` with the `CRON_SECRET` header. Update the UTC time to match your team's timezone.

---

## Database Schema

Run [`src/lib/schema.sql`](src/lib/schema.sql) against your PostgreSQL database to create all tables.

---

## Pages

| Route | Description |
|---|---|
| `/` | Landing — Google sign in |
| `/dashboard` | Staff check-in + personal stats |
| `/admin` | Admin overview — today's check-ins |
| `/admin/users` | Manage staff, assign schedules |
| `/admin/holidays` | Mark holidays / non-working days |
| `/admin/reports` | Full reports + CSV export |
| `/setup` | First-run admin creation |
