export const dynamic = 'force-dynamic'

import { getServerSession } from 'next-auth/next'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'

export default async function AuthRedirect({ params }: { params: { dest: string } }) {
  const session = await getServerSession(authOptions)

  if (!session) redirect('/')

  const isAdmin = session.user?.role === 'admin'

  if (params.dest === 'admin') {
    if (isAdmin) redirect('/admin')
    redirect('/dashboard')
  }

  redirect('/dashboard')
}
