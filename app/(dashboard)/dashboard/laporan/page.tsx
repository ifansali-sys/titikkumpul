import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { LaporanTable } from '@/components/dashboard/laporan-table'
import { AlertTriangle } from 'lucide-react'

export default async function LaporanDashboardPage() {
  const session = await getServerSession(authOptions)
  const role        = (session?.user as any)?.role
  const sessionTKId = (session?.user as any)?.titikKumpulId
  const isAdmin     = role === 'admin'

  // Hitungan ringkasan
  const where = isAdmin ? {} : { titikKumpulId: sessionTKId }
  const [totalBaru, totalTinggi] = await Promise.all([
    prisma.laporan.count({ where: { ...where, status: 'baru' } }),
    prisma.laporan.count({ where: { ...where, urgensi: 'tinggi' } }),
  ])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Laporan Temuan</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Kelola dan tindak-lanjuti laporan dari lapangan
        </p>
      </div>

      {/* Ringkasan */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-orange-50 border border-orange-100 rounded-xl p-3.5">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-4 h-4 text-orange-500" />
            <span className="text-xs font-semibold text-orange-600">Belum Ditangani</span>
          </div>
          <p className="text-2xl font-bold text-orange-700">{totalBaru}</p>
          <p className="text-xs text-orange-500 mt-0.5">laporan baru</p>
        </div>
        <div className="bg-red-50 border border-red-100 rounded-xl p-3.5">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <span className="text-xs font-semibold text-red-600">Urgensi Tinggi</span>
          </div>
          <p className="text-2xl font-bold text-red-700">{totalTinggi}</p>
          <p className="text-xs text-red-500 mt-0.5">laporan</p>
        </div>
      </div>

      <LaporanTable titikKumpulId={sessionTKId ?? undefined} isAdmin={isAdmin} />
    </div>
  )
}
