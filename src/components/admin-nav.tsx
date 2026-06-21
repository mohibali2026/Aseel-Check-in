'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Users, CalendarOff, BarChart2, LogOut, CheckSquare } from 'lucide-react'

const links = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Staff', icon: Users },
  { href: '/admin/holidays', label: 'Holidays', icon: CalendarOff },
  { href: '/admin/reports', label: 'Reports', icon: BarChart2 },
]

const AseelLogo = () => (
  <svg width="22" height="22" viewBox="0 0 1880 1880" fill="none" xmlns="http://www.w3.org/2000/svg">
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
)

interface NavUser {
  name?: string | null
  email?: string | null
  image?: string | null
}

export function AdminNav({ user }: { user: NavUser }) {
  const pathname = usePathname()
  const initials = (user.name ?? 'A').split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <header className="h-[52px] bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-6 h-full flex items-center justify-between">
        {/* Left: logo + nav */}
        <div className="flex items-center gap-7">
          <div className="flex items-center gap-2 shrink-0">
            <AseelLogo />
            <span className="text-[15px] font-semibold text-[var(--text-primary)] tracking-tight">Admin</span>
          </div>

          <nav className="flex items-center gap-0.5">
            {links.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'flex items-center gap-2 px-3 h-9 rounded-[6px] text-[13px] font-medium transition-colors',
                    isActive
                      ? 'bg-[var(--bg-primary-subtle)] text-[var(--text-link)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--interactive-ghost-hover)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <Icon
                    size={16}
                    strokeWidth={1.5}
                    style={{ color: isActive ? 'var(--icon-primary)' : 'var(--icon-default)' }}
                  />
                  {label}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Right: avatar + name + sign out */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Avatar className="h-7 w-7 ring-1 ring-[var(--border-base)]">
              <AvatarImage src={user.image ?? undefined} referrerPolicy="no-referrer" />
              <AvatarFallback className="text-[10px] font-semibold" style={{ background: 'var(--bg-sunken)', color: 'var(--text-secondary)' }}>
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="hidden sm:block">
              <p className="text-[13px] font-medium text-[var(--text-primary)] leading-tight">{user.name}</p>
              <p className="text-[11px] text-[var(--text-tertiary)] leading-tight">{user.email}</p>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-3 h-9 rounded-[6px] text-[13px] font-medium text-[var(--text-secondary)] hover:bg-[var(--interactive-ghost-hover)] hover:text-[var(--text-primary)] transition-colors"
          >
            <CheckSquare size={16} strokeWidth={1.5} />
            Check in
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--interactive-ghost-hover)] gap-2 h-9 px-3"
            onClick={() => signOut({ callbackUrl: '/' })}
          >
            <LogOut size={16} strokeWidth={1.5} />
            Sign out
          </Button>
        </div>
      </div>
    </header>
  )
}
