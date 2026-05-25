import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Plus, Leaf } from 'lucide-react'
import { formatTanggal, STATUS_DEMPLOT } from '@/lib/utils'

const STATUS_COLOR: Record<string, string> = {
  persiapan: 'bg-gray-100 text-gray-600',
  tanam:     'bg-blue-100 text-blue-700',
  perawatan: 'bg-yellow-100 text-yellow-700',
  panen:     'bg-emerald-100 text-emerald-700',
  istirahat: 'bg-purple-100 text-purple-700',
}

export default async function DemplotPage() {
  const session = await getServerSession(authOptions)
  const role        = (session?.user as any)?.role
  const sessionTKId = (session?.user as any)?.titikKumpulId

  const where = role === 'admin' ? {} : { titikKumpulId: sessionTKId }
  const demplots = await prisma.demplot.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { ujiTanah: { orderBy: { tanggalUji: 'desc' }, take: 1 } },
  })

  function labelStatus(val: string) {
    return STATUS_DEMPLOT.find((s) => s.value === val)?.label ?? val
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Manajemen Demplot</h1>
          <p className="text-sm text-gray-500 mt-0.5">{demplots.length} demplot terdaftar</p>
        </div>
        <Link href="/dashboard/pangan/demplot/tambah"
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700">
          <Plus className="w-4 h-4" /> Tambah
        </Link>
      </div>

      {demplots.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Leaf className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Belum ada demplot</p>
          <p className="text-sm mt-1">Tambahkan demplot pertama untuk titik kumpul ini</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {demplots.map((d) => (
            <Link key={d.id} href={`/dashboard/pangan/demplot/${d.id}`}
              className="bg-white border border-gray-100 rounded-xl p-4 hover:shadow-sm hover:border-emerald-200 transition-all">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <p className="font-bold text-gray-900 text-sm">{d.kode}</p>
                  <p className="text-xs text-gray-500 capitalize">{d.komoditas}</p>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${STATUS_COLOR[d.status] ?? 'bg-gray-100 text-gray-600'}`}>
                  {labelStatus(d.status)}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Leaf className="w-3 h-3" />{d.ukuranM2} m²
                </span>
                {d.tanggalTanam && (
                  <span>Tanam: {formatTanggal(d.tanggalTanam)}</span>
                )}
              </div>

              {d.estimasiPanen && (
                <p className="text-xs text-emerald-600 mt-1.5 font-medium">
                  Estimasi panen: {formatTanggal(d.estimasiPanen)}
                </p>
              )}

              {d.ujiTanah.length > 0 && (
                <p className="text-[10px] text-blue-500 mt-1.5">
                  Uji tanah terakhir: {formatTanggal(d.ujiTanah[0].tanggalUji)}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
