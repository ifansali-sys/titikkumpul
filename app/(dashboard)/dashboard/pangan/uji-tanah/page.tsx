import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { formatTanggal } from '@/lib/utils'
import { rekomendasiTanah } from '@/lib/rekomendasi-tanah'
import { FlaskConical } from 'lucide-react'

const LEVEL_COLOR: Record<string, string> = {
  baik:             'bg-emerald-100 text-emerald-700',
  perlu_intervensi: 'bg-yellow-100 text-yellow-700',
  tidak_layak:      'bg-red-100 text-red-700',
}
const LEVEL_LABEL: Record<string, string> = {
  baik:             'Baik',
  perlu_intervensi: 'Perlu Intervensi',
  tidak_layak:      'Tidak Layak',
}

export default async function UjiTanahPage() {
  const session = await getServerSession(authOptions)
  const role        = (session?.user as any)?.role
  const sessionTKId = (session?.user as any)?.titikKumpulId

  const tkWhere  = role === 'admin' ? {} : { titikKumpulId: sessionTKId }
  const demplots = await prisma.demplot.findMany({
    where: tkWhere,
    select: { id: true },
  })
  const demplotIds = demplots.map((d) => d.id)

  const ujis = await prisma.ujiTanah.findMany({
    where: { demplotId: { in: demplotIds } },
    orderBy: { tanggalUji: 'desc' },
    include: { demplot: { select: { kode: true, komoditas: true, id: true } } },
  })

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Riwayat Uji Tanah</h1>
        <p className="text-sm text-gray-500 mt-0.5">{ujis.length} hasil uji terdaftar</p>
      </div>

      {ujis.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <FlaskConical className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Belum ada data uji tanah</p>
          <p className="text-sm mt-1">Buka detail demplot untuk menambahkan data uji</p>
        </div>
      ) : (
        <div className="space-y-2">
          {ujis.map((u) => {
            const rek = u.rekomendasi ? (() => {
              try { return rekomendasiTanah(u) } catch { return null }
            })() : null

            return (
              <Link key={u.id} href={`/dashboard/pangan/demplot/${u.demplot.id}`}
                className="flex items-center gap-3 bg-white border border-gray-100 rounded-xl p-3.5 hover:shadow-sm transition-shadow">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                  <FlaskConical className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900">{u.demplot.kode}
                    <span className="text-gray-400 font-normal ml-1.5 capitalize">· {u.demplot.komoditas}</span>
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatTanggal(u.tanggalUji)}
                    {u.sampelOleh && ` · ${u.sampelOleh}`}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {[
                      u.pH    !== null && u.pH    !== undefined && `pH ${u.pH}`,
                      u.cOrganik !== null && u.cOrganik !== undefined && `C-org ${u.cOrganik}%`,
                      u.nTotal   !== null && u.nTotal   !== undefined && `N ${u.nTotal}%`,
                      u.tekstur,
                    ].filter(Boolean).join(' · ')}
                  </p>
                </div>
                {rek && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${LEVEL_COLOR[rek.level] ?? ''}`}>
                    {LEVEL_LABEL[rek.level] ?? rek.level}
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
