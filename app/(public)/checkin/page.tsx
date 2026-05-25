import { prisma } from '@/lib/prisma'
import { CheckinForm } from '@/components/form/checkin-form'
import { MapPin, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export const dynamic = 'force-dynamic'

export default async function CheckinPage() {
  const [titikKumpulList, jamaahGroups] = await Promise.all([
    prisma.titikKumpul.findMany({
      where: { status: { in: ['aktif', 'siaga'] } },
      orderBy: { kode: 'asc' },
      select: { id: true, kode: true, nama: true, alamat: true, kapasitas: true, status: true },
    }),
    prisma.jamaah.groupBy({
      by: ['titikKumpulId'],
      _count: { id: true },
    }),
  ])

  const jamaahCount: Record<string, number> = {}
  for (const g of jamaahGroups) {
    if (g.titikKumpulId) jamaahCount[g.titikKumpulId] = g._count.id
  }

  return (
    <main className="max-w-lg mx-auto px-4 py-6 space-y-5 pb-24">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
          <Users className="w-5 h-5 text-emerald-700" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Daftar / Check-in</h1>
          <p className="text-xs text-gray-500">Titik Kumpul Jatayu</p>
        </div>
      </div>

      {titikKumpulList.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <MapPin className="w-12 h-12 text-gray-300 mx-auto" />
          <p className="text-gray-500 font-medium">Tidak ada titik kumpul aktif</p>
          <p className="text-gray-400 text-sm">Hubungi koordinator untuk informasi lebih lanjut</p>
        </div>
      ) : (
        <CheckinForm titikKumpulList={titikKumpulList} jamaahCount={jamaahCount} />
      )}
    </main>
  )
}
