import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { formatTanggal, STATUS_DEMPLOT } from '@/lib/utils'
import { CalendarDays, ArrowRight } from 'lucide-react'

const STATUS_COLOR: Record<string, string> = {
  persiapan: 'bg-gray-400',
  tanam:     'bg-blue-500',
  perawatan: 'bg-yellow-500',
  panen:     'bg-emerald-500',
  istirahat: 'bg-purple-400',
}

const STATUS_TEXT: Record<string, string> = {
  persiapan: 'text-gray-600',
  tanam:     'text-blue-700',
  perawatan: 'text-yellow-700',
  panen:     'text-emerald-700',
  istirahat: 'text-purple-700',
}

export default async function KalenderTanamPage() {
  const session = await getServerSession(authOptions)
  const role        = (session?.user as any)?.role
  const sessionTKId = (session?.user as any)?.titikKumpulId

  const where = role === 'admin' ? {} : { titikKumpulId: sessionTKId }
  const demplots = await prisma.demplot.findMany({
    where: { ...where, OR: [{ tanggalTanam: { not: null } }, { estimasiPanen: { not: null } }] },
    orderBy: { tanggalTanam: 'asc' },
  })

  const today = new Date()

  function labelStatus(val: string) {
    return STATUS_DEMPLOT.find((s) => s.value === val)?.label ?? val
  }

  function daysDiff(date: Date) {
    const diff = Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return diff
  }

  // Group by month of tanam
  const grouped: Record<string, typeof demplots> = {}
  demplots.forEach((d) => {
    const key = d.tanggalTanam
      ? new Date(d.tanggalTanam).toLocaleDateString('id-ID', { year: 'numeric', month: 'long' })
      : 'Tanpa tanggal tanam'
    if (!grouped[key]) grouped[key] = []
    grouped[key].push(d)
  })

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Kalender Tanam</h1>
        <p className="text-sm text-gray-500 mt-0.5">Timeline tanam–panen demplot aktif</p>
      </div>

      {demplots.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <CalendarDays className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Belum ada data kalender tanam</p>
          <p className="text-sm mt-1">Tambahkan tanggal tanam pada demplot untuk melihat kalender</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([bulan, items]) => (
            <div key={bulan}>
              <div className="flex items-center gap-2 mb-3">
                <CalendarDays className="w-4 h-4 text-emerald-600" />
                <h2 className="text-sm font-bold text-gray-700">{bulan}</h2>
              </div>

              <div className="space-y-3">
                {items.map((d) => {
                  const harianPanen = d.estimasiPanen ? daysDiff(new Date(d.estimasiPanen)) : null
                  return (
                    <Link key={d.id} href={`/dashboard/pangan/demplot/${d.id}`}
                      className="block bg-white border border-gray-100 rounded-xl p-4 hover:shadow-sm transition-shadow">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-bold text-gray-900 text-sm">{d.kode}
                            <span className="text-gray-400 font-normal ml-1.5 capitalize">· {d.komoditas}</span>
                          </p>
                          <span className={`text-xs font-semibold ${STATUS_TEXT[d.status] ?? 'text-gray-600'}`}>
                            {labelStatus(d.status)}
                          </span>
                        </div>
                        {harianPanen !== null && (
                          <div className={`text-right text-xs ${harianPanen < 0 ? 'text-red-500' : harianPanen <= 7 ? 'text-yellow-600' : 'text-emerald-600'}`}>
                            <p className="font-bold text-base">{Math.abs(harianPanen)}</p>
                            <p className="leading-tight">{harianPanen < 0 ? 'hari lalu' : 'hari lagi'}</p>
                          </div>
                        )}
                      </div>

                      {/* Timeline bar */}
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        {d.tanggalTanam && (
                          <span className="shrink-0">{formatTanggal(d.tanggalTanam)}</span>
                        )}
                        <div className="flex-1 relative h-2 bg-gray-100 rounded-full overflow-hidden">
                          {d.tanggalTanam && d.estimasiPanen && (() => {
                            const start = new Date(d.tanggalTanam).getTime()
                            const end   = new Date(d.estimasiPanen).getTime()
                            const now   = today.getTime()
                            const total = end - start
                            const elapsed = Math.min(Math.max(now - start, 0), total)
                            const pct = total > 0 ? (elapsed / total) * 100 : 0
                            return (
                              <div
                                className={`absolute inset-y-0 left-0 rounded-full ${STATUS_COLOR[d.status] ?? 'bg-gray-400'}`}
                                style={{ width: `${pct}%` }}
                              />
                            )
                          })()}
                        </div>
                        {d.estimasiPanen ? (
                          <span className="shrink-0">{formatTanggal(d.estimasiPanen)}</span>
                        ) : (
                          <span className="text-gray-300 shrink-0">Panen?</span>
                        )}
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
