import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, UserCheck, AlertTriangle, UserPlus } from 'lucide-react'
import { formatTanggal } from '@/lib/utils'
import { JamaahTable } from '@/components/dashboard/jamaah-table'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

const KONDISI_LABEL: Record<string, string> = {
  lansia: 'Lansia', hamil: 'Ibu Hamil', balita: 'Balita',
  sakit: 'Butuh Medis', disabilitas: 'Disabilitas',
}

export default async function JamaahPage() {
  const session = await getServerSession(authOptions)
  const u = session?.user as any
  const role = u?.role
  const titikKumpulId = u?.titikKumpulId

  const tkFilter = role === 'admin'
    ? {}
    : { titikKumpulId: titikKumpulId ?? '__none__' }

  const [total, kondisiStats, terbaru, titikKumpulList, kapasitasInfo] = await Promise.all([
    prisma.jamaah.count({ where: tkFilter }),

    // Hitung kondisi khusus
    prisma.jamaah.findMany({
      where: { ...tkFilter, kondisiKhusus: { not: null } },
      select: { kondisiKhusus: true },
    }),

    // 5 jamaah terdaftar terbaru
    prisma.jamaah.findMany({
      where: tkFilter,
      orderBy: { waktuCheckin: 'desc' },
      take: 5,
      include: { titikKumpul: { select: { nama: true, kode: true } } },
    }),

    // Untuk filter dropdown (admin)
    role === 'admin'
      ? prisma.titikKumpul.findMany({ orderBy: { kode: 'asc' }, select: { id: true, nama: true, kode: true } })
      : Promise.resolve([]),

    // Kapasitas
    titikKumpulId
      ? prisma.titikKumpul.findUnique({ where: { id: titikKumpulId }, select: { kapasitas: true, nama: true } })
      : null,
  ])

  // Hitung kondisi
  const kondisiCount: Record<string, number> = {}
  for (const j of kondisiStats) {
    if (!j.kondisiKhusus) continue
    try {
      const list: string[] = JSON.parse(j.kondisiKhusus)
      for (const k of list) kondisiCount[k] = (kondisiCount[k] ?? 0) + 1
    } catch { /* skip */ }
  }

  const kapasitasMax = kapasitasInfo?.kapasitas ?? 120
  const kapasitasPersen = Math.round((total / kapasitasMax) * 100)

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-700" />
            Data Jamaah
          </h1>
          <p className="text-sm text-gray-500">
            {kapasitasInfo?.nama ?? 'Semua lokasi'}
          </p>
        </div>
        <Link
          href="/dashboard/jamaah/tambah"
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800 transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Tambah Jamaah
        </Link>
      </div>

      {/* Statistik */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <UserCheck className="w-4 h-4 text-emerald-700" />
              <span className="text-xs text-gray-500">Total Hadir</span>
            </div>
            <p className={`text-2xl font-bold ${kapasitasPersen >= 80 ? 'text-yellow-600' : 'text-emerald-700'}`}>
              {total}
            </p>
            <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
              <div
                className={`h-1.5 rounded-full ${kapasitasPersen >= 100 ? 'bg-red-500' : kapasitasPersen >= 80 ? 'bg-yellow-500' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min(kapasitasPersen, 100)}%` }}
              />
            </div>
            <p className="text-[10px] text-gray-400 mt-0.5">Kapasitas: {kapasitasMax}</p>
          </CardContent>
        </Card>

        {Object.entries(kondisiCount).slice(0, 3).map(([kondisi, jumlah]) => (
          <Card key={kondisi}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle className="w-4 h-4 text-orange-500" />
                <span className="text-xs text-gray-500">{KONDISI_LABEL[kondisi] ?? kondisi}</span>
              </div>
              <p className="text-2xl font-bold text-orange-600">{jumlah}</p>
              <p className="text-[10px] text-gray-400">orang</p>
            </CardContent>
          </Card>
        ))}

        {Object.keys(kondisiCount).length === 0 && (
          <Card className="col-span-3">
            <CardContent className="p-4 flex items-center gap-2 text-gray-400">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm">Tidak ada kondisi khusus tercatat</span>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Kondisi khusus breakdown */}
      {Object.keys(kondisiCount).length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Kondisi Khusus yang Membutuhkan Perhatian</h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(kondisiCount).map(([kondisi, jumlah]) => (
                <Badge key={kondisi} className="bg-orange-100 text-orange-800 text-xs px-3 py-1">
                  {KONDISI_LABEL[kondisi] ?? kondisi}: <span className="font-bold ml-1">{jumlah}</span>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Daftar jamaah interaktif */}
      <JamaahTable
        role={role}
        titikKumpulId={titikKumpulId}
        titikKumpulList={titikKumpulList}
      />
    </div>
  )
}
