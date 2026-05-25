import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { TambahJamaahForm } from '@/components/dashboard/tambah-jamaah-form'
import { Users } from 'lucide-react'

export default async function TambahJamaahPage() {
  const session = await getServerSession(authOptions)
  const u = session?.user as any
  const role = u?.role
  const titikKumpulId: string | undefined = u?.titikKumpulId

  const titikKumpulList = await prisma.titikKumpul.findMany({
    where: role === 'admin'
      ? { status: { in: ['aktif', 'siaga'] } }
      : { id: titikKumpulId ?? '__none__', status: { in: ['aktif', 'siaga'] } },
    orderBy: { kode: 'asc' },
    select: { id: true, kode: true, nama: true, kapasitas: true, status: true },
  })

  return (
    <div className="max-w-xl space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-emerald-700" />
          Tambah Jamaah
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">Daftarkan jamaah secara manual</p>
      </div>
      <TambahJamaahForm
        titikKumpulList={titikKumpulList}
        defaultTitikKumpulId={role === 'koordinator' ? titikKumpulId : undefined}
      />
    </div>
  )
}
