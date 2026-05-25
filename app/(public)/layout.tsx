import Link from 'next/link'
import { MapPin, Users, AlertTriangle, ShieldCheck } from 'lucide-react'

const navItems = [
  { href: '/', icon: MapPin, label: 'Beranda' },
  { href: '/checkin', icon: Users, label: 'Check-in' },
  { href: '/peta', icon: MapPin, label: 'Peta' },
  { href: '/lapor', icon: AlertTriangle, label: 'Lapor' },
  { href: '/evakuasi', icon: ShieldCheck, label: 'Evakuasi' },
]

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col pb-16">
      {children}
      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 safe-bottom">
        <div className="max-w-lg mx-auto flex">
          {navItems.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className="flex-1 flex flex-col items-center justify-center py-2 min-h-[56px] text-gray-500 hover:text-green-700 active:text-green-700 transition-colors"
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  )
}
