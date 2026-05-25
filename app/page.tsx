import Link from 'next/link'
import { MapPin, Users, AlertTriangle, Leaf, ShieldCheck, ArrowRight, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const titikKumpulList = await prisma.titikKumpul.findMany({
    where: { status: 'aktif' },
    orderBy: { kode: 'asc' },
    select: { id: true, kode: true, nama: true, alamat: true, kapasitas: true, status: true },
  })

  const totalJamaah = await prisma.jamaah.count()

  return (
    <main className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      {/* Header */}
      <header className="bg-emerald-700 text-white px-4 py-4 sticky top-0 z-10 shadow-md">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm">Titik Kumpul Jatayu</span>
          </div>
          <Link href="/login">
            <Button variant="outline" size="sm" className="text-emerald-700 bg-white border-white hover:bg-emerald-50 text-xs h-8">
              Login Koordinator
            </Button>
          </Link>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Hero */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-gray-900">Titik Kumpul Jatayu</h1>
          <p className="text-gray-500 text-sm">
            Sistem Manajemen Jamaah & Evakuasi Terpadu
          </p>
        </div>

        {/* Daftar Titik Kumpul Aktif */}
        {titikKumpulList.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5" />
              Lokasi Titik Kumpul Aktif
            </h2>
            <div className="space-y-2">
              {titikKumpulList.map((tk) => (
                <Card key={tk.id} className="border-emerald-200">
                  <CardContent className="p-3 flex items-center gap-3">
                    <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4 text-emerald-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-gray-800 truncate">{tk.nama}</p>
                      {tk.alamat && (
                        <p className="text-xs text-gray-500 truncate">{tk.alamat}</p>
                      )}
                    </div>
                    <Badge className="bg-emerald-100 text-emerald-700 text-[10px] shrink-0">
                      {tk.kode}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/checkin" className="block">
            <Card className="border-emerald-200 hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer h-full">
              <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-emerald-700" />
                </div>
                <span className="font-semibold text-sm text-gray-800">Daftar / Check-in</span>
                <span className="text-xs text-gray-500">Daftarkan diri & keluarga</span>
              </CardContent>
            </Card>
          </Link>

          <Link href="/peta" className="block">
            <Card className="border-blue-200 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer h-full">
              <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-blue-700" />
                </div>
                <span className="font-semibold text-sm text-gray-800">Peta Zona</span>
                <span className="text-xs text-gray-500">Zona aman & rute evakuasi</span>
              </CardContent>
            </Card>
          </Link>

          <Link href="/lapor" className="block">
            <Card className="border-orange-200 hover:border-orange-400 hover:shadow-md transition-all cursor-pointer h-full">
              <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-orange-700" />
                </div>
                <span className="font-semibold text-sm text-gray-800">Lapor Temuan</span>
                <span className="text-xs text-gray-500">Retakan, amblesan, banjir</span>
              </CardContent>
            </Card>
          </Link>

          <Link href="/evakuasi" className="block">
            <Card className="border-red-200 hover:border-red-400 hover:shadow-md transition-all cursor-pointer h-full">
              <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6 text-red-700" />
                </div>
                <span className="font-semibold text-sm text-gray-800">SOP Evakuasi</span>
                <span className="text-xs text-gray-500">5 langkah prosedur darurat</span>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Peringatan */}
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <h3 className="font-bold text-red-800 text-sm mb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Tanda Bahaya — Segera Evakuasi!
            </h3>
            <ul className="text-xs text-red-700 space-y-1">
              <li>• Hujan intensif lebih dari 1 jam</li>
              <li>• Air sungai keruh dan naik cepat</li>
              <li>• Terdengar gemuruh dari hulu</li>
              <li>• Muncul retakan tanah baru</li>
            </ul>
          </CardContent>
        </Card>

        {/* Info pangan */}
        <Card className="border-emerald-200">
          <CardContent className="p-4 flex items-center gap-3">
            <Leaf className="w-8 h-8 text-emerald-600 shrink-0" />
            <div>
              <p className="font-semibold text-sm text-gray-800">Demplot Pangan Darurat</p>
              <p className="text-xs text-gray-500">
                Kebun pangan darurat dengan 15 komoditas — kangkung, bayam, cabai, ketela, dan lainnya.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-xs text-gray-400 pb-4">
          <p>Titik Kumpul Jatayu — Sistem Manajemen Terpadu</p>
          <p className="mt-1">
            Info koordinator:{' '}
            <span className="text-emerald-600 font-medium">admin@jatayu.id</span>
          </p>
        </div>
      </div>
    </main>
  )
}
