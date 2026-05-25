'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { Menu, User, MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Sidebar } from './sidebar'
import { PushSubscribe } from '@/components/pwa/push-subscribe'

const ROLE_COLOR: Record<string, string> = {
  admin:       'bg-purple-100 text-purple-700',
  koordinator: 'bg-emerald-100 text-emerald-700',
}

export function DashboardHeader({ title }: { title?: string }) {
  const { data: session } = useSession()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const u = session?.user as any
  const role: string = u?.role ?? 'koordinator'
  const titikKumpulNama: string | undefined = u?.titikKumpulNama
  const titikKumpulKode: string | undefined = u?.titikKumpulKode

  return (
    <>
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-100 lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Buka menu"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            {title && <h1 className="font-semibold text-gray-900 text-base">{title}</h1>}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block"><PushSubscribe /></div>
          {/* Lokasi badge */}
          {titikKumpulKode ? (
            <div className="hidden sm:flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg">
              <MapPin className="w-3 h-3" />
              <span className="font-medium">{titikKumpulKode}</span>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1 text-xs text-purple-700 bg-purple-50 px-2 py-1 rounded-lg">
              <MapPin className="w-3 h-3" />
              <span className="font-medium">Semua Lokasi</span>
            </div>
          )}
          <Badge className={`text-[10px] px-2 py-0.5 ${ROLE_COLOR[role] ?? 'bg-gray-100 text-gray-700'}`}>
            {role === 'admin' ? 'Admin' : 'Koordinator'}
          </Badge>
          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-gray-600" />
          </div>
        </div>
      </header>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-64 bg-white shadow-xl">
            <Sidebar
              role={role}
              titikKumpulNama={titikKumpulNama}
              onClose={() => setSidebarOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  )
}
