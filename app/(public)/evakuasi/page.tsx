import { prisma } from '@/lib/prisma'
import { ShieldCheck, AlertTriangle, Siren } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { SOP_EVAKUASI } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export default async function EvakuasiPublikPage() {
  const tkList = await prisma.titikKumpul.findMany({
    where: { status: { not: 'tidak_aktif' } },
    select: { id: true, kode: true, nama: true, status: true },
    orderBy: { kode: 'asc' },
  })

  const logAktifList = await prisma.evakuasiLog.findMany({
    where: { waktuSelesai: null },
    include: { titikKumpul: { select: { kode: true, nama: true } } },
  })

  const adaSiaga = tkList.some((tk) => tk.status === 'siaga') || logAktifList.length > 0

  return (
    <main className="max-w-lg mx-auto px-4 py-6 space-y-5 pb-20">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${adaSiaga ? 'bg-red-100' : 'bg-green-100'}`}>
          {adaSiaga
            ? <Siren className="w-5 h-5 text-red-700" />
            : <ShieldCheck className="w-5 h-5 text-green-700" />
          }
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">SOP Evakuasi</h1>
          <p className="text-xs text-gray-500">Titik Kumpul Jatayu — Slorok Kromengan</p>
        </div>
      </div>

      {/* Banner siaga aktif */}
      {adaSiaga && (
        <div className="bg-red-600 rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-2">
            <Siren className="w-5 h-5 text-white" />
            <p className="font-bold text-white">EVAKUASI SEDANG BERLANGSUNG</p>
          </div>
          {logAktifList.map((log) => (
            <p key={log.id} className="text-sm text-red-100">
              📍 {log.titikKumpul?.kode} — {log.titikKumpul?.nama}
            </p>
          ))}
          <p className="text-xs text-red-200 mt-1">
            Ikuti arahan koordinator. Jangan kembali ke area berbahaya.
          </p>
        </div>
      )}

      {/* Status per TK */}
      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-gray-700">Status Titik Kumpul</h2>
        {tkList.map((tk) => {
          const isSiaga = tk.status === 'siaga' || logAktifList.some((l) => l.titikKumpulId === tk.id)
          return (
            <div key={tk.id}
              className={`flex items-center justify-between rounded-xl px-4 py-3 border ${
                isSiaga ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'
              }`}>
              <div>
                <p className="text-sm font-semibold text-gray-900">{tk.kode}</p>
                <p className="text-xs text-gray-500">{tk.nama}</p>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                isSiaga ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
              }`}>
                {isSiaga ? '🚨 SIAGA' : '✅ Normal'}
              </span>
            </div>
          )
        })}
      </div>

      {/* Tanda Bahaya */}
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-4">
          <h2 className="font-bold text-red-800 text-sm mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Tanda Bahaya — Segera Evakuasi!
          </h2>
          <ul className="space-y-2">
            {[
              'Hujan intensif lebih dari 1 jam tanpa henti',
              'Air sungai/parit keruh dan naik cepat',
              'Terdengar gemuruh dari arah hulu sungai',
              'Muncul retakan tanah baru atau amblesan',
              'Tiang/bangunan miring tiba-tiba',
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-red-700">
                <span className="font-bold mt-0.5 shrink-0">⚠</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* SOP 5 Langkah */}
      <div className="space-y-3">
        <h2 className="font-bold text-gray-800 text-sm">5 Langkah Prosedur Evakuasi</h2>
        {SOP_EVAKUASI.map(({ langkah, judul, isi }) => (
          <Card key={langkah} className="border-gray-200">
            <CardContent className="p-4 flex gap-3">
              <div className="w-8 h-8 bg-green-700 text-white rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                {langkah}
              </div>
              <div>
                <p className="font-semibold text-sm text-gray-800">{judul}</p>
                <p className="text-xs text-gray-600 mt-0.5">{isi}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Nomor Darurat */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="p-4 space-y-3">
          <h3 className="font-bold text-green-800 text-sm">Nomor Darurat</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              { label: 'BPBD Kab. Malang', no: '0341-362222' },
              { label: 'Gawat Darurat',     no: '118 / 119' },
              { label: 'Pemadam Kebakaran', no: '113' },
              { label: 'Polisi',            no: '110' },
            ].map(({ label, no }) => (
              <a key={label} href={`tel:${no.replace(/[^0-9]/g, '')}`} className="block bg-white rounded-lg p-2 border border-green-100">
                <p className="text-gray-500">{label}</p>
                <p className="font-semibold text-green-700">{no}</p>
              </a>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
