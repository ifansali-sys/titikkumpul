import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, AlertTriangle, Leaf, ShieldAlert, MapPin, Clock, Building2 } from 'lucide-react'
import Link from 'next/link'
import { formatTanggal, KAPASITAS_AMAN, STATUS_DEMPLOT } from '@/lib/utils'
import { JamaahChart } from '@/components/dashboard/charts/jamaah-chart'
import { LaporanChart } from '@/components/dashboard/charts/laporan-chart'
import { KapasitasChart } from '@/components/dashboard/charts/kapasitas-chart'
import { DemplotChart } from '@/components/dashboard/charts/demplot-chart'

// Helpers
function isoDate(d: Date) {
  return d.toISOString().slice(0, 10)
}
function labelHari(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' })
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const u = session?.user as any
  const role: string           = u?.role ?? 'koordinator'
  const titikKumpulId: string | undefined = u?.titikKumpulId

  const tkFilter = role === 'admin' ? {} : { titikKumpulId: titikKumpulId ?? '__none__' }

  // ── Data utama ──────────────────────────────────────────────────────────
  const [
    tk, totalJamaah, kapasitasRow,
    laporanBaru, laporanTinggi,
    evakuasiAktif, notifikasiTerbaru,
    semuaTK,
  ] = await Promise.all([
    titikKumpulId ? prisma.titikKumpul.findUnique({ where: { id: titikKumpulId } }) : null,
    prisma.jamaah.count({ where: tkFilter }),
    titikKumpulId ? prisma.titikKumpul.findUnique({ where: { id: titikKumpulId }, select: { kapasitas: true } }) : null,
    prisma.laporan.count({ where: { ...tkFilter, status: 'baru' } }),
    prisma.laporan.count({ where: { ...tkFilter, urgensi: 'tinggi', status: { not: 'selesai' } } }),
    prisma.evakuasiLog.findFirst({ where: { ...tkFilter, waktuSelesai: null }, orderBy: { waktuMulai: 'desc' } }),
    prisma.notifikasi.findMany({ where: { OR: [tkFilter, { titikKumpulId: null }] }, orderBy: { createdAt: 'desc' }, take: 3 }),
    role === 'admin'
      ? prisma.titikKumpul.findMany({
          where: { status: 'aktif' },
          include: { _count: { select: { jamaah: true } } },
          orderBy: { kode: 'asc' },
        })
      : [],
  ])

  const kapasitasMax = kapasitasRow?.kapasitas ?? KAPASITAS_AMAN
  const kapasitasPersen = Math.round((totalJamaah / kapasitasMax) * 100)
  const batasPeringatan = Math.round(kapasitasMax * 0.8)
  const kapasitasWarna =
    totalJamaah >= kapasitasMax  ? 'text-red-600' :
    totalJamaah >= batasPeringatan ? 'text-yellow-600' : 'text-emerald-600'

  // ── Chart data ───────────────────────────────────────────────────────────

  // Jamaah check-in per hari (7 hari terakhir)
  const hari7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return isoDate(d)
  })
  const jamaahRaw = await prisma.jamaah.findMany({
    where: {
      ...tkFilter,
      waktuCheckin: { gte: new Date(hari7[0] + 'T00:00:00.000Z') },
    },
    select: { waktuCheckin: true },
  })
  const jamaahPerHari = hari7.map((tgl) => ({
    tanggal: labelHari(tgl),
    jumlah: jamaahRaw.filter((j) => isoDate(new Date(j.waktuCheckin)) === tgl).length,
  }))

  // Laporan per urgensi
  const [lRendah, lSedang, lTinggi] = await Promise.all([
    prisma.laporan.count({ where: { ...tkFilter, urgensi: 'rendah' } }),
    prisma.laporan.count({ where: { ...tkFilter, urgensi: 'sedang' } }),
    prisma.laporan.count({ where: { ...tkFilter, urgensi: 'tinggi' } }),
  ])
  const laporanData = [
    { name: 'Rendah', value: lRendah, color: '#22c55e' },
    { name: 'Sedang', value: lSedang, color: '#eab308' },
    { name: 'Tinggi', value: lTinggi, color: '#ef4444' },
  ]

  // Demplot per status
  const demplotRows = await prisma.demplot.groupBy({
    by: ['status'],
    where: tkFilter,
    _count: { status: true },
  })
  const demplotData = STATUS_DEMPLOT.map((s) => ({
    status: s.value,
    label: s.label,
    jumlah: demplotRows.find((r) => r.status === s.value)?._count.status ?? 0,
    color: '',
  }))

  // Admin: kapasitas per TK
  const kapasitasData = semuaTK.map((t) => ({
    kode: t.kode,
    nama: t.nama,
    jumlah: t._count.jamaah,
    kapasitas: t.kapasitas,
    persen: Math.round((t._count.jamaah / t.kapasitas) * 100),
  }))

  const nama = (u?.name ?? u?.titikKumpulNama ?? 'Koordinator') as string

  return (
    <div className="space-y-5 max-w-4xl">

      {/* Greeting */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">Selamat datang, {nama.split(' ')[0]} 👋</h1>
        <p className="text-sm text-gray-500">
          {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          {tk && <span className="ml-2 text-emerald-600 font-medium">· {tk.nama}</span>}
        </p>
      </div>

      {/* Alert Evakuasi Aktif */}
      {evakuasiAktif && (
        <Card className="border-red-400 bg-red-50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center shrink-0 animate-pulse">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-red-800 text-sm">🚨 EVAKUASI SEDANG BERLANGSUNG</p>
              <p className="text-xs text-red-700">Dimulai: {formatTanggal(evakuasiAktif.waktuMulai, true)}</p>
            </div>
            <Link href="/dashboard/evakuasi" className="ml-auto">
              <Badge className="bg-red-600 text-white hover:bg-red-700 text-xs cursor-pointer">Detail</Badge>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Widget Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-4 h-4 text-blue-700" />
              </div>
              <Badge className={`text-xs ${kapasitasPersen >= 100 ? 'bg-red-100 text-red-700' : kapasitasPersen >= 80 ? 'bg-yellow-100 text-yellow-700' : 'bg-emerald-100 text-emerald-700'}`}>
                {kapasitasPersen}%
              </Badge>
            </div>
            <p className={`text-2xl font-bold ${kapasitasWarna}`}>{totalJamaah}</p>
            <p className="text-xs text-gray-500">Jamaah hadir</p>
            <p className="text-[10px] text-gray-400">Kapasitas: {kapasitasMax}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-orange-700" />
              </div>
              {laporanTinggi > 0 && (
                <Badge className="text-xs bg-red-100 text-red-700">{laporanTinggi} urgen</Badge>
              )}
            </div>
            <p className={`text-2xl font-bold ${laporanBaru > 0 ? 'text-orange-600' : 'text-gray-800'}`}>{laporanBaru}</p>
            <p className="text-xs text-gray-500">Laporan baru</p>
            <Link href="/dashboard/laporan" className="text-[10px] text-emerald-600 hover:underline">Lihat semua →</Link>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center mb-2">
              <Leaf className="w-4 h-4 text-emerald-700" />
            </div>
            <p className="text-2xl font-bold text-emerald-700">
              {demplotData.reduce((s, d) => s + d.jumlah, 0)}
            </p>
            <p className="text-xs text-gray-500">Total demplot</p>
            <Link href="/dashboard/pangan" className="text-[10px] text-emerald-600 hover:underline">Kelola →</Link>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center mb-2">
              <MapPin className="w-4 h-4 text-emerald-700" />
            </div>
            <p className="text-sm font-bold text-emerald-700 capitalize">{tk?.status ?? 'aktif'}</p>
            <p className="text-xs text-gray-500">Status lokasi</p>
            <Link href="/dashboard/peta" className="text-[10px] text-emerald-600 hover:underline">Lihat peta →</Link>
          </CardContent>
        </Card>
      </div>

      {/* Kapasitas progress */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-800">
              Kapasitas{tk ? ` — ${tk.nama}` : ''}
            </h3>
            <span className={`text-sm font-bold ${kapasitasWarna}`}>{totalJamaah} / {kapasitasMax}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className={`h-3 rounded-full transition-all ${kapasitasPersen >= 100 ? 'bg-red-500' : kapasitasPersen >= 80 ? 'bg-yellow-500' : 'bg-emerald-500'}`}
              style={{ width: `${Math.min(kapasitasPersen, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-gray-400 mt-1">
            <span>0</span>
            <span className="text-yellow-600">Peringatan {batasPeringatan}</span>
            <span className="text-red-600">Penuh {kapasitasMax}</span>
          </div>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid gap-4 sm:grid-cols-2">

        {/* Jamaah check-in 7 hari */}
        <Card>
          <CardHeader className="pb-1 pt-4 px-4">
            <h3 className="text-sm font-semibold text-gray-800">Check-in Jamaah (7 Hari)</h3>
          </CardHeader>
          <CardContent className="px-2 pb-3">
            <JamaahChart data={jamaahPerHari} />
          </CardContent>
        </Card>

        {/* Laporan per urgensi */}
        <Card>
          <CardHeader className="pb-1 pt-4 px-4">
            <h3 className="text-sm font-semibold text-gray-800">Laporan per Urgensi</h3>
          </CardHeader>
          <CardContent className="px-2 pb-3">
            <LaporanChart data={laporanData} />
          </CardContent>
        </Card>

        {/* Demplot per status */}
        <Card>
          <CardHeader className="pb-1 pt-4 px-4">
            <h3 className="text-sm font-semibold text-gray-800">Status Demplot</h3>
          </CardHeader>
          <CardContent className="px-2 pb-3">
            <DemplotChart data={demplotData} />
          </CardContent>
        </Card>

        {/* Admin: kapasitas per TK */}
        {role === 'admin' && kapasitasData.length > 0 && (
          <Card>
            <CardHeader className="pb-1 pt-4 px-4">
              <h3 className="text-sm font-semibold text-gray-800">Kapasitas per Titik Kumpul</h3>
            </CardHeader>
            <CardContent className="px-2 pb-3">
              <KapasitasChart data={kapasitasData} />
            </CardContent>
          </Card>
        )}
      </div>

      {/* Admin: ringkasan semua TK */}
      {role === 'admin' && semuaTK.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Building2 className="w-4 h-4" /> Semua Titik Kumpul Aktif
            </h2>
            <Link href="/dashboard/titik-kumpul" className="text-xs text-emerald-600 hover:underline">Kelola →</Link>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {semuaTK.map((t) => {
              const persen = Math.round((t._count.jamaah / t.kapasitas) * 100)
              return (
                <Card key={t.id} className="border-gray-200">
                  <CardContent className="p-3 flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4 text-emerald-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{t.nama}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-500">{t._count.jamaah}/{t.kapasitas} jamaah</span>
                        <div className="flex-1 bg-gray-100 rounded-full h-1">
                          <div className={`h-1 rounded-full ${persen >= 80 ? 'bg-red-500' : 'bg-emerald-500'}`}
                            style={{ width: `${Math.min(persen, 100)}%` }} />
                        </div>
                      </div>
                    </div>
                    <Badge className={`text-[10px] ${t.status === 'aktif' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                      {t.kode}
                    </Badge>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Notifikasi */}
      {notifikasiTerbaru.length > 0 && (
        <Card>
          <CardHeader className="pb-2 pt-4 px-4">
            <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
              <Clock className="w-4 h-4" /> Notifikasi Terbaru
            </h3>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-3">
            {notifikasiTerbaru.map((notif) => (
              <div key={notif.id} className="flex gap-3 pb-3 border-b border-gray-100 last:border-0 last:pb-0">
                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                  notif.kategori === 'evakuasi' ? 'bg-red-500' :
                  notif.kategori === 'cuaca'    ? 'bg-blue-500' :
                  notif.kategori === 'laporan'  ? 'bg-orange-500' : 'bg-emerald-500'
                }`} />
                <div>
                  <p className="text-sm font-medium text-gray-800">{notif.judul}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{notif.isi}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{formatTanggal(notif.createdAt, true)}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Link href="/dashboard/evakuasi">
          <Card className="hover:border-red-300 hover:shadow-sm transition-all cursor-pointer border-red-200">
            <CardContent className="p-4 flex items-center gap-3">
              <ShieldAlert className="w-8 h-8 text-red-600" />
              <div>
                <p className="font-semibold text-sm text-gray-800">Modul Evakuasi</p>
                <p className="text-xs text-gray-500">Kelola rute, aktivasi evakuasi</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/pangan">
          <Card className="hover:border-emerald-300 hover:shadow-sm transition-all cursor-pointer border-emerald-200">
            <CardContent className="p-4 flex items-center gap-3">
              <Leaf className="w-8 h-8 text-emerald-600" />
              <div>
                <p className="font-semibold text-sm text-gray-800">Demplot Pangan</p>
                <p className="text-xs text-gray-500">Kelola demplot & uji tanah</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  )
}
