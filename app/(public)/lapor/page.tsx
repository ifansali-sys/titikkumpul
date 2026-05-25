import { prisma } from '@/lib/prisma'
import { LaporanFormClient } from './LaporanFormClient'

export default async function LaporPage() {
  const tkList = await prisma.titikKumpul.findMany({
    where: { status: { not: 'tidak_aktif' } },
    select: { id: true, kode: true, nama: true },
    orderBy: { kode: 'asc' },
  })

  return (
    <main className="max-w-lg mx-auto px-4 py-6 pb-20">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900">Lapor Temuan</h1>
        <p className="text-gray-500 text-sm mt-1">
          Laporkan kondisi berbahaya atau temuan di sekitar lokasi
        </p>
      </div>

      <LaporanFormClient titikKumpulList={tkList} />
    </main>
  )
}
