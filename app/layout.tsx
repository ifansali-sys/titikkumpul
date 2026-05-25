import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/sonner'
import { Providers } from '@/components/providers'
import { SwRegister } from '@/components/pwa/sw-register'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })

export const metadata: Metadata = {
  title: 'Titik Kumpul Jatayu',
  description: 'Sistem Manajemen Titik Kumpul Jamaah — Jatayu',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'TK Jatayu',
  },
}

export const viewport: Viewport = {
  themeColor: '#16a34a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)

  return (
    <html lang="id" className={geist.variable}>
      <body className="min-h-screen bg-background font-sans antialiased">
        <Providers session={session}>
          <SwRegister />
          {children}
          <Toaster richColors position="top-center" />
        </Providers>
      </body>
    </html>
  )
}
