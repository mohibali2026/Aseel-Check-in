export const dynamic = 'force-dynamic'
import { getServerSession } from 'next-auth/next'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { queryOne, query } from '@/lib/db'
import { SetupClient } from './setup-client'

export default async function SetupPage() {
  // Check if any admins exist
  const adminCount = await queryOne<{ count: string }>(
    "SELECT COUNT(*) as count FROM users WHERE role = 'admin'"
  )

  if (adminCount && parseInt(adminCount.count) > 0) {
    redirect('/')
  }

  const session = await getServerSession(authOptions)

  // If signed in, auto-promote to admin
  if (session?.user?.email) {
    await query(
      "UPDATE users SET role = 'admin' WHERE email = $1",
      [session.user.email]
    )
    redirect('/admin')
  }

  return <SetupClient />
}
