'use client'

import { signIn } from 'next-auth/react'

const GoogleIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
    <path fill="#EA4335" d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.27 0 3.198 2.698 1.24 6.65l4.026 3.115Z"/>
    <path fill="#34A853" d="M16.04 18.013c-1.09.703-2.474 1.078-4.04 1.078a7.077 7.077 0 0 1-6.723-4.777l-4.04 3.096C3.196 21.296 7.265 24 12 24c2.933 0 5.735-1.043 7.834-3L16.04 18.013Z"/>
    <path fill="#4A90D9" d="M19.834 21c2.195-2.048 3.62-5.096 3.62-9 0-.71-.109-1.473-.272-2.182H12v4.637h6.436c-.317 1.559-1.17 2.766-2.395 3.558L19.834 21Z"/>
    <path fill="#FBBC05" d="M5.277 14.268A7.12 7.12 0 0 1 4.909 12c0-.782.125-1.533.357-2.235L1.24 6.65A11.934 11.934 0 0 0 0 12c0 1.92.445 3.73 1.237 5.335l4.04-3.067Z"/>
  </svg>
)

export function LandingButtons() {
  return (
    <div className="flex flex-col gap-2">
      {/* Primary — Check-in */}
      <button
        onClick={() => signIn('google', { callbackUrl: '/auth/to/staff' })}
        className="flex items-center justify-center gap-2 w-full h-9 px-4 rounded-[6px] bg-[var(--interactive-primary)] hover:bg-[var(--interactive-primary-hover)] text-[var(--text-on-primary)] text-sm font-medium transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-1"
      >
        <GoogleIcon />
        Check-in
      </button>

      {/* Tertiary — Admin */}
      <button
        onClick={() => signIn('google', { callbackUrl: '/auth/to/admin' })}
        className="flex items-center justify-center gap-2 w-full h-9 px-4 rounded-[6px] bg-transparent hover:bg-[var(--interactive-ghost-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] text-sm font-medium transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-1"
      >
        <GoogleIcon />
        Admin
      </button>
    </div>
  )
}
