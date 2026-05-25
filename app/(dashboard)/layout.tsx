import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { Sidebar } from '@/components/dashboard/sidebar'
import { DashboardHeader } from '@/components/dashboard/header'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const u = session.user as any
  const role: string = u?.role ?? 'koordinator'
  const titikKumpulNama: string | undefined = u?.titikKumpulNama

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-60 bg-white border-r border-gray-200 fixed inset-y-0">
        <Sidebar role={role} titikKumpulNama={titikKumpulNama} />
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:ml-60">
        <DashboardHeader />
        <main className="flex-1 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
