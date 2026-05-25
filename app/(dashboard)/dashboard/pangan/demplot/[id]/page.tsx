import { notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { formatTanggal, STATUS_DEMPLOT } from '@/lib/utils'
import { rekomendasiTanah } from '@/lib/rekomendasi-tanah'
import { RekomendasiCard } from '@/components/pangan/rekomendasi-card'
import { DemplotDetailClient } from './DemplotDetailClient'

export default async function DemplotDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  const isAdmin = (session?.user as any)?.role === 'admin'

  const demplot = await prisma.demplot.findUnique({
    where: { id },
    include: { ujiTanah: { orderBy: { tanggalUji: 'desc' } } },
  })
  if (!demplot) notFound()

  const latestUji = demplot.ujiTanah[0]
  const rekomendasi = latestUji ? rekomendasiTanah(latestUji) : null

  function labelStatus(val: string) {
    return STATUS_DEMPLOT.find((s) => s.value === val)?.label ?? val
  }

  const STATUS_COLOR: Record<string, string> = {
    persiapan: 'bg-gray-100 text-gray-600',
    tanam:     'bg-blue-100 text-blue-700',
    perawatan: 'bg-yellow-100 text-yellow-700',
    panen:     'bg-emerald-100 text-emerald-700',
    istirahat: 'bg-purple-100 text-purple-700',
  }

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Link href="/dashboard/pangan/demplot" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{demplot.kode}</h1>
          <p className="text-sm text-gray-500 capitalize">{demplot.komoditas}</p>
        </div>
        <span className={`ml-auto text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLOR[demplot.status] ?? 'bg-gray-100 text-gray-600'}`}>
          {labelStatus(demplot.status)}
        </span>
      </div>

      {/* Info card */}
      <div className="bg-white border border-gray-100 rounded-xl p-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-xs text-gray-400 font-medium uppercase">Luas</p>
          <p className="font-semibold text-gray-900">{demplot.ukuranM2} m²</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 font-medium uppercase">Komoditas</p>
          <p className="font-semibold text-gray-900 capitalize">{demplot.komoditas}</p>
        </div>
        {demplot.tanggalTanam && (
          <div>
            <p className="text-xs text-gray-400 font-medium uppercase">Tanggal Tanam</p>
            <p className="font-semibold text-gray-900">{formatTanggal(demplot.tanggalTanam)}</p>
          </div>
        )}
        {demplot.estimasiPanen && (
          <div>
            <p className="text-xs text-gray-400 font-medium uppercase">Estimasi Panen</p>
            <p className="font-semibold text-emerald-700">{formatTanggal(demplot.estimasiPanen)}</p>
          </div>
        )}
        {demplot.catatan && (
          <div className="col-span-2">
            <p className="text-xs text-gray-400 font-medium uppercase">Catatan</p>
            <p className="text-gray-700">{demplot.catatan}</p>
          </div>
        )}
      </div>

      {/* Rekomendasi dari uji terakhir */}
      {rekomendasi && (
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">
            Rekomendasi Berdasarkan Uji Tanah ({formatTanggal(latestUji!.tanggalUji)})
          </p>
          <RekomendasiCard data={rekomendasi} />
        </div>
      )}

      {/* Form uji tanah baru + riwayat — client component */}
      <DemplotDetailClient
        demplotId={id}
        ujiTanahList={demplot.ujiTanah.map((u) => ({
          id: u.id,
          tanggalUji: u.tanggalUji.toISOString(),
          pH: u.pH, cOrganik: u.cOrganik, nTotal: u.nTotal,
          pTersedia: u.pTersedia, kTersedia: u.kTersedia,
          tekstur: u.tekstur, sampelOleh: u.sampelOleh,
          rekomendasi: u.rekomendasi,
        }))}
        isAdmin={isAdmin}
      />
    </div>
  )
}
