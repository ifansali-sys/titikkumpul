'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  LayoutDashboard, ShieldAlert, Leaf, Droplets, FileWarning,
  Database, MapPin, LogOut, X, Building2, Users, Map, Bell,
  UserCog,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navGroups = [
  {
    label: 'Utama',
    items: [
      { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'koordinator'] },
    ],
  },
  {
    label: 'Operasional',
    items: [
      { href: '/dashboard/jamaah',        icon: Users,        label: 'Data Jamaah',    roles: ['admin', 'koordinator'] },
      { href: '/dashboard/peta',         icon: Map,          label: 'Peta Zona',      roles: ['admin', 'koordinator'] },
      { href: '/dashboard/evakuasi',    icon: ShieldAlert,  label: 'Evakuasi',       roles: ['admin', 'koordinator'] },
      { href: '/dashboard/pangan',      icon: Leaf,         label: 'Demplot Pangan', roles: ['admin', 'koordinator'] },
      { href: '/dashboard/air-sanitasi',icon: Droplets,     label: 'Air & Sanitasi', roles: ['admin', 'koordinator'] },
      { href: '/dashboard/laporan',     icon: FileWarning,  label: 'Laporan Temuan', roles: ['admin', 'koordinator'] },
      { href: '/dashboard/notifikasi',  icon: Bell,         label: 'Notifikasi',     roles: ['admin', 'koordinator'] },
    ],
  },
  {
    label: 'Admin',
    items: [
      { href: '/dashboard/titik-kumpul', icon: Building2, label: 'Titik Kumpul',      roles: ['admin'] },
      { href: '/dashboard/pengguna',     icon: UserCog,   label: 'Koordinator',        roles: ['admin'] },
      { href: '/dashboard/data',         icon: Database,  label: 'Data & Ekspor',      roles: ['admin'] },
    ],
  },
]

interface SidebarProps {
  role: string
  titikKumpulNama?: string
  onClose?: () => void
}

export function Sidebar({ role, titikKumpulNama, onClose }: SidebarProps) {
  const pathname = usePathname()

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <Link href="/dashboard" className="flex items-center gap-2" onClick={onClose}>
          <div className="w-8 h-8 bg-emerald-700 rounded-lg flex items-center justify-center">
            <MapPin className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="font-bold text-sm text-gray-900 leading-tight">Titik Kumpul Jatayu</p>
            {titikKumpulNama ? (
              <p className="text-[10px] text-emerald-600 font-medium truncate max-w-[120px]">{titikKumpulNama}</p>
            ) : (
              <p className="text-[10px] text-gray-400">Admin Global</p>
            )}
          </div>
        </Link>
        {onClose && (
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 lg:hidden">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-4">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter((item) => item.roles.includes(role))
          if (visibleItems.length === 0) return null
          return (
            <div key={group.label}>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-2 mb-1">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {visibleItems.map(({ href, icon: Icon, label }) => {
                  const active = pathname === href || pathname.startsWith(href + '/')
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={onClose}
                        className={cn(
                          'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors min-h-[44px]',
                          active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                        )}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-gray-200">
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-700 w-full transition-colors min-h-[44px]"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Keluar
        </button>
      </div>
    </div>
  )
}
