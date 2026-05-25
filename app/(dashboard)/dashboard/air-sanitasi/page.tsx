import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Droplets, Toilet, MapPin, Plus } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

export default async function AirSanitasiPage() {
  const session = await getServerSession(authOptions)
  const role        = (session?.user as any)?.role
  const sessionTKId = (session?.user as any)?.titikKumpulId

  const where = role === 'admin'
    ? { aktif: true, tipe: { in: ['air', 'toilet'] as string[] } }
    : { aktif: true, tipe: { in: ['air', 'toilet'] as string[] }, titikKumpulId: sessionTKId }

  const markers = await prisma.marker.findMany({
    where,
    orderBy: [{ tipe: 'asc' }, { nama: 'asc' }],
    include: { titikKumpul: { select: { kode: true, nama: true } } },
  })

  type MarkerItem = (typeof markers)[number]
  const air     = markers.filter((m: MarkerItem) => m.tipe === 'air')
  const toilet  = markers.filter((m: MarkerItem) => m.tipe === 'toilet')

  const stats = [
    { label: 'Sumber Air',      count: air.length,    icon: Droplets, color: 'text-blue-600',   bg: 'bg-blue-50' },
    { label: 'Toilet Darurat',  count: toilet.length, icon: Toilet,   color: 'text-purple-600', bg: 'bg-purple-50' },
  ]

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Air & Sanitasi</h1>
          <p className="text-sm text-gray-500 mt-0.5">Sumber air & fasilitas sanitasi darurat</p>
        </div>
        <Link href="/dashboard/peta"
          className="flex items-center gap-1.5 text-xs bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg font-medium hover:bg-emerald-100">
          <MapPin className="w-3.5 h-3.5" /> Lihat di Peta
        </Link>
      </div>

      {/* Stat widgets */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map(({ label, count, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center shrink-0`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div>
                <p className={`text-2xl font-bold ${color}`}>{count}</p>
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Panduan */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4 space-y-2">
          <p className="text-sm font-bold text-blue-800 flex items-center gap-2">
            <Droplets className="w-4 h-4" /> Panduan Sanitasi Darurat
          </p>
          <ul className="space-y-1.5 text-xs text-blue-700">
            {[
              'Gunakan air dari sumber terdaftar saja — jangan ambil dari aliran terbuka',
              'Masak air hingga mendidih 5 menit sebelum diminum',
              'Cuci tangan dengan sabun sebelum dan sesudah makan',
              'Pisahkan sampah organik dan anorganik di area toilet',
              'Laporkan jika toilet penuh atau sumber air keruh melalui menu Lapor',
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="font-bold shrink-0 mt-0.5">→</span>{item}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Daftar sumber air */}
      {air.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700 flex items-center gap-2">
            <Droplets className="w-4 h-4 text-blue-600" /> Sumber Air ({air.length})
          </h2>
          {air.map((m) => (
            <div key={m.id} className="bg-white border border-gray-100 rounded-xl px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                <Droplets className="w-4 h-4 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900">{m.nama}</p>
                {m.deskripsi && <p className="text-xs text-gray-500 truncate">{m.deskripsi}</p>}
                <p className="text-[10px] text-gray-400 mt-0.5">
                  {m.lat.toFixed(5)}, {m.lng.toFixed(5)}
                  {m.titikKumpul && <span className="ml-1.5">· {m.titikKumpul.kode}</span>}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Daftar toilet */}
      {toilet.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700 flex items-center gap-2">
            <Toilet className="w-4 h-4 text-purple-600" /> Toilet Darurat ({toilet.length})
          </h2>
          {toilet.map((m) => (
            <div key={m.id} className="bg-white border border-gray-100 rounded-xl px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center shrink-0">
                <Toilet className="w-4 h-4 text-purple-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900">{m.nama}</p>
                {m.deskripsi && <p className="text-xs text-gray-500 truncate">{m.deskripsi}</p>}
                <p className="text-[10px] text-gray-400 mt-0.5">
                  {m.lat.toFixed(5)}, {m.lng.toFixed(5)}
                  {m.titikKumpul && <span className="ml-1.5">· {m.titikKumpul.kode}</span>}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {air.length === 0 && toilet.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <Droplets className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Belum ada fasilitas air & sanitasi</p>
          <p className="text-sm mt-1">Tambahkan marker air/toilet melalui halaman Peta Zona</p>
          <Link href="/dashboard/peta"
            className="inline-flex items-center gap-1.5 mt-3 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700">
            <Plus className="w-4 h-4" /> Buka Peta
          </Link>
        </div>
      )}
    </div>
  )
}
