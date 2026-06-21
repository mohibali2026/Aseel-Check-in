interface CheckInSlackPayload {
  name: string
  email: string
  status: 'on_time' | 'late'
  country: string | null
  lateByMinutes?: number | null
}

export async function sendCheckInSlack(payload: CheckInSlackPayload) {
  const token = process.env.SLACK_BOT_TOKEN
  const channel = process.env.SLACK_CHANNEL_ID

  if (!token || !channel || token.startsWith('xoxb-your')) return

  let statusLine: string
  if (payload.status === 'on_time') {
    statusLine = 'On time check-in 🚀'
  } else {
    const hours = Math.floor((payload.lateByMinutes ?? 0) / 60)
    const mins = (payload.lateByMinutes ?? 0) % 60
    const parts = []
    if (hours > 0) parts.push(`${hours} hour${hours !== 1 ? 's' : ''}`)
    if (mins > 0) parts.push(`${mins} minute${mins !== 1 ? 's' : ''}`)
    statusLine = `Late check-in · ${parts.join(' and ')} late 😢`
  }

  const text = [
    payload.name,
    payload.email,
    statusLine,
    payload.country ? `📍 ${payload.country}` : '📍 Unknown',
  ].join('\n')

  await fetch('https://slack.com/api/chat.postMessage', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ channel, text }),
  })
}

interface AbsentSlackPayload {
  absentUsers: { name: string; email: string }[]
  totalStaff: number
  dateLabel: string
}

export async function sendAbsentSlack(payload: AbsentSlackPayload) {
  const token = process.env.SLACK_BOT_TOKEN
  const channel = process.env.SLACK_CHANNEL_ID

  if (!token || !channel || token.startsWith('xoxb-your')) return

  const lines = [
    `📋 Today's Absent Staff — ${payload.dateLabel}`,
    'The following staff missed their check-in today:',
    ...payload.absentUsers.map((u) => `• ${u.name} — ${u.email}`),
    `Total absent: ${payload.absentUsers.length} of ${payload.totalStaff} staff`,
  ]

  await fetch('https://slack.com/api/chat.postMessage', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ channel, text: lines.join('\n') }),
  })
}
