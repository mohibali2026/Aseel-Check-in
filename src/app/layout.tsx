import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'
import { Toaster } from '@/components/ui/sonner'
import { ScreenGuard } from '@/components/screen-guard'

export const metadata: Metadata = {
  title: 'Staff Check-In',
  description: 'Employee check-in management system',
  icons: {
    icon: '/favicon.svg',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="antialiased">
      <body>
        <Providers><ScreenGuard>{children}</ScreenGuard></Providers>
        <Toaster />
      </body>
    </html>
  )
}
