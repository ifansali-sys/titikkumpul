import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { SOP_EVAKUASI } from '@/lib/utils'
import { AktivasiPanel } from '@/components/evakuasi/aktivasi-panel'
import { EvakuasiLogList } from '@/components/evakuasi/evakuasi-log-list'
import { Map } from 'lucide-react'

export default async function EvakuasiDashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const role        = (session.user as any).role
  const sessionTKId = (session.user as any).titikKumpulId

  // Admin tanpa TK terpilih: tampilkan overview semua TK
  if (role === 'admin' && !sessionTKId) {
    const semua = await prisma.titikKumpul.findMany({
      orderBy: { kode: 'asc' },
      include: {
        evakuasiLog: { where: { waktuSelesai: null }, take: 1 },
      },
    })
    const logs = await prisma.evakuasiLog.findMany({
      orderBy: { waktuMulai: 'desc' },
      take: 20,
      include: {
        user: { select: { nama: true } },
        titikKumpul: { select: { kode: true, nama: true } },
      },
    })

    return (
      <div className="space-y-6">
        <h1 className="text-xl font-bold text-gray-900">Modul Evakuasi</h1>

        <div className="grid gap-3 sm:grid-cols-2">
          {semua.map((tk) => {
            const aktif = tk.evakuasiLog.length > 0
            return (
              <div key={tk.id}
                className={`rounded-xl border p-4 ${aktif ? 'bg-red-50 border-red-300' : 'bg-white border-gray-100'}`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="font-bold text-sm text-gray-900">{tk.kode}</p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    aktif ? 'bg-red-100 text-red-700' :
                    tk.status === 'siaga' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-emerald-100 text-emerald-700'
                  }`}>
                    {aktif ? 'EVAKUASI AKTIF' : tk.status === 'siaga' ? 'Siaga' : 'Normal'}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{tk.nama}</p>
              </div>
            )
          })}
        </div>

        <div>
          <h2 className="text-sm font-bold text-gray-700 mb-3">Riwayat Evakuasi</h2>
          <EvakuasiLogList logs={logs} showTK />
        </div>
      </div>
    )
  }

  // Koordinator / admin dengan TK
  const tkId = sessionTKId as string
  const [tk, logAktif, logs, jamaahCount] = await Promise.all([
    prisma.titikKumpul.findUnique({ where: { id: tkId } }),
    prisma.evakuasiLog.findFirst({
      where: { titikKumpulId: tkId, waktuSelesai: null },
      include: { user: { select: { nama: true, hp: true } } },
    }),
    prisma.evakuasiLog.findMany({
      where: { titikKumpulId: tkId, waktuSelesai: { not: null } },
      orderBy: { waktuMulai: 'desc' },
      take: 10,
      include: { user: { select: { nama: true } } },
    }),
    prisma.jamaah.count({ where: { titikKumpulId: tkId } }),
  ])

  if (!tk) redirect('/dashboard')

  return (
    <div className="space-y-6 max-w-lg">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Modul Evakuasi</h1>
        <Link href="/dashboard/peta"
          className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg font-medium hover:bg-emerald-100">
          <Map className="w-3.5 h-3.5" /> Lihat Peta
        </Link>
      </div>

      {/* Panel aktivasi */}
      <AktivasiPanel
        titikKumpulId={tk.id}
        titikKumpulNama={tk.nama}
        statusTK={tk.status}
        logAktif={logAktif ? {
          id: logAktif.id,
          waktuMulai: logAktif.waktuMulai.toISOString(),
          jumlahJamaah: logAktif.jumlahJamaah,
          catatan: logAktif.catatan,
          user: logAktif.user,
        } : null}
        jamaahCount={jamaahCount}
      />

      {/* SOP Accordion */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <p className="text-sm font-bold text-gray-900">5 Langkah Prosedur Evakuasi</p>
        </div>
        <div className="divide-y divide-gray-50">
          {SOP_EVAKUASI.map(({ langkah, judul, isi }) => (
            <div key={langkah} className="px-4 py-3 flex gap-3">
              <div className="w-7 h-7 bg-emerald-700 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">
                {langkah}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">{judul}</p>
                <p className="text-xs text-gray-500 mt-0.5">{isi}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Nomor darurat */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
        <p className="text-sm font-bold text-emerald-800 mb-3">Nomor Darurat</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'BPBD Kab. Malang',  no: '0341-362222' },
            { label: 'Gawat Darurat',      no: '118 / 119' },
            { label: 'Pemadam',            no: '113' },
            { label: 'Polisi',             no: '110' },
          ].map(({ label, no }) => (
            <a key={label} href={`tel:${no.replace(/[^0-9+]/g, '')}`}
              className="bg-white rounded-lg p-2.5 border border-emerald-100">
              <p className="text-[10px] text-gray-500">{label}</p>
              <p className="text-sm font-bold text-emerald-700">{no}</p>
            </a>
          ))}
        </div>
      </div>

      {/* Riwayat */}
      {logs.length > 0 && (
        <div>
          <p className="text-sm font-bold text-gray-700 mb-3">Riwayat Evakuasi</p>
          <EvakuasiLogList logs={logs} />
        </div>
      )}
    </div>
  )
}
