'use client'

import { useEffect, useState } from 'react'

const AseelLogo = () => (
  <svg width="36" height="36" viewBox="0 0 1880 1880" fill="none" xmlns="http://www.w3.org/2000/svg">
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

export function ScreenGuard({ children }: { children: React.ReactNode }) {
  const [tooSmall, setTooSmall] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    function check() {
      setTooSmall(window.innerWidth < 768)
    }
    check()
    setReady(true)
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  if (!ready) return null

  if (tooSmall) {
    return (
      <div
        style={{
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-base)',
          padding: '24px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-base)',
            borderRadius: '16px',
            padding: '40px 32px',
            maxWidth: '360px',
            width: '100%',
            boxShadow: 'var(--shadow-medium)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            <AseelLogo />
          </div>
          <h1
            style={{
              fontSize: '17px',
              fontWeight: 600,
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em',
              marginBottom: '8px',
            }}
          >
            Open on your laptop
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-tertiary)', lineHeight: '1.5' }}>
            Staff Check-In is designed for desktop use. Please open this page on your laptop or computer to continue.
          </p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
