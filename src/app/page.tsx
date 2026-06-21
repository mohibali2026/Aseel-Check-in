import { getServerSession } from 'next-auth/next'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { LandingButtons } from '@/components/landing-buttons'

export default async function LandingPage() {
  const session = await getServerSession(authOptions)
  if (session) redirect(session.user?.role === 'admin' ? '/admin' : '/dashboard')

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-base)]">
      <div
        className="w-full max-w-xs px-8 py-10 rounded-[16px] space-y-8 bg-[var(--bg-elevated)] border border-[var(--border-base)]"
        style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.06)' }}
      >
        {/* Logo + Title */}
        <div className="flex flex-col items-center space-y-4">
          <svg width="44" height="44" viewBox="0 0 1880 1880" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M666.054 962.949H878.917L612.864 1229H400L666.054 962.949Z" fill="#106090"/>
            <path d="M917.149 1213.95V1001.08L650.993 1267.14V1480L917.149 1213.95Z" fill="#106090"/>
            <path d="M1213.95 917.138H1001.08L1267.14 650.982H1480L1213.95 917.138Z" fill="#106090"/>
            <path d="M962.96 666.054V878.917L1229.01 612.864V400L962.96 666.054Z" fill="#106090"/>
            <path d="M917.149 666.054V878.917L650.993 612.864V400L917.149 666.054Z" fill="#106090"/>
            <path d="M666.054 917.138H878.917L612.864 650.982H400L666.054 917.138Z" fill="#106090"/>
            <path d="M962.96 1213.95V1001.08L1229.01 1267.14V1480L962.96 1213.95Z" fill="#106090"/>
            <path d="M1213.95 962.949H1001.08L1267.14 1229H1480L1213.95 962.949Z" fill="#106090"/>
            <path d="M940.023 901.808L901.833 939.999L940.023 978.19L978.214 939.999L940.023 901.808Z" fill="#106090"/>
          </svg>
          <div className="text-center space-y-1">
            <h1 className="text-[20px] font-semibold text-[var(--text-primary)] tracking-[-0.02em]">Staff Check-In</h1>
            <p className="text-[13px] text-[var(--text-tertiary)]">Only @aseelapp.com accounts are allowed.</p>
          </div>
        </div>

        <LandingButtons />
      </div>
    </div>
  )
}
