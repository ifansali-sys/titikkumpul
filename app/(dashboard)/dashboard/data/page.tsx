import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { EksporPanel } from '@/components/dashboard/ekspor-panel'
import { AuditLogTable } from '@/components/dashboard/audit-log-table'

export default async function DataEksporPage() {
  const session = await getServerSession(authOptions)
  const u = session?.user as any
  const isAdmin: boolean = u?.role === 'admin'

  // Hitung total record untuk info
  const tkFilter = isAdmin ? {} : { titikKumpulId: u?.titikKumpulId ?? '__none__' }

  const [totalJamaah, totalLaporan, totalDemplot] = await Promise.all([
    prisma.jamaah.count({ where: tkFilter }),
    prisma.laporan.count({ where: tkFilter }),
    prisma.demplot.count({ where: tkFilter }),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Data &amp; Ekspor</h1>
        <p className="text-sm text-gray-500 mt-1">Unduh data dalam format CSV (kompatibel Excel)</p>
      </div>

      {/* Export cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm font-medium text-gray-500">Data Jamaah / Check-in</p>
            <p className="text-2xl font-bold">{totalJamaah.toLocaleString('id-ID')}</p>
            <p className="text-xs text-gray-400">total record</p>
          </CardHeader>
          <CardContent>
            <EksporPanel
              endpoint="/api/ekspor/jamaah"
              label="Unduh CSV Jamaah"
              isAdmin={isAdmin}
              titikKumpulId={u?.titikKumpulId}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm font-medium text-gray-500">Laporan Temuan</p>
            <p className="text-2xl font-bold">{totalLaporan.toLocaleString('id-ID')}</p>
            <p className="text-xs text-gray-400">total record</p>
          </CardHeader>
          <CardContent>
            <EksporPanel
              endpoint="/api/ekspor/laporan"
              label="Unduh CSV Laporan"
              isAdmin={isAdmin}
              titikKumpulId={u?.titikKumpulId}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm font-medium text-gray-500">Demplot Pangan</p>
            <p className="text-2xl font-bold">{totalDemplot.toLocaleString('id-ID')}</p>
            <p className="text-xs text-gray-400">total record</p>
          </CardHeader>
          <CardContent>
            <EksporPanel
              endpoint="/api/ekspor/demplot"
              label="Unduh CSV Demplot"
              isAdmin={isAdmin}
              titikKumpulId={u?.titikKumpulId}
            />
          </CardContent>
        </Card>
      </div>

      {/* Audit log — admin only */}
      {isAdmin && (
        <div>
          <h2 className="text-base font-semibold text-gray-800 mb-3">Log Aktivitas Sistem</h2>
          <AuditLogTable />
        </div>
      )}
    </div>
  )
}
