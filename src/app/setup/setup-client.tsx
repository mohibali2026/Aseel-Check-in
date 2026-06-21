'use client'

import { signIn } from 'next-auth/react'
import { Button } from '@/components/ui/button'

export function SetupClient() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
      <div className="w-full max-w-md px-8 py-12 bg-white rounded-2xl shadow-2xl text-center space-y-8">
        <div className="space-y-2">
          <div className="text-4xl">⚙️</div>
          <h1 className="text-2xl font-bold text-slate-900">First-Time Setup</h1>
          <p className="text-slate-500 text-sm">
            No admin accounts exist yet. Sign in with Google to become the first admin.
          </p>
        </div>
        <Button
          onClick={() => signIn('google', { callbackUrl: '/setup' })}
          size="lg"
          className="w-full bg-slate-900 hover:bg-slate-700 text-white"
        >
          Sign in to claim admin
        </Button>
        <p className="text-xs text-slate-400">
          This page will disappear once an admin account is created.
        </p>
      </div>
    </div>
  )
}
