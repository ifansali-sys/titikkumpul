import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { UserManager } from '@/components/dashboard/user-manager'
import { UserCog } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function PenggunaPage() {
  const session = await getServerSession(authOptions)
  const u = session?.user as any
  if (u?.role !== 'admin') redirect('/dashboard')

  const [users, titikKumpulList] = await Promise.all([
    prisma.user.findMany({
      where: { role: 'koordinator' },
      orderBy: { nama: 'asc' },
      select: {
        id: true, nama: true, email: true, hp: true, titikKumpulId: true, createdAt: true,
        titikKumpul: { select: { kode: true, nama: true } },
      },
    }),
    prisma.titikKumpul.findMany({
      orderBy: { kode: 'asc' },
      select: { id: true, kode: true, nama: true },
    }),
  ])

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <UserCog className="w-5 h-5 text-emerald-700" />
          Pengguna Koordinator
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">Kelola akun koordinator per titik kumpul</p>
      </div>
      <UserManager users={users as any} titikKumpulList={titikKumpulList} />
    </div>
  )
}
