import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { QRDisplay } from '@/components/pwa/qr-display'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, MapPin, Users, Clock, Share2 } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { formatTanggal } from '@/lib/utils'
import { ShareQRButton } from '@/components/pwa/share-qr-button'

export const dynamic = 'force-dynamic'

const KONDISI_LABEL: Record<string, string> = {
  lansia: 'Lansia', hamil: 'Ibu Hamil', balita: 'Balita',
  sakit: 'Butuh Bantuan Medis', disabilitas: 'Disabilitas',
}

export default async function KonfirmasiPage({
  params,
}: {
  params: Promise<{ qrCode: string }>
}) {
  const { qrCode: qrCodeRaw } = await params
  const qrCode = decodeURIComponent(qrCodeRaw)

  const jamaah = await prisma.jamaah.findUnique({
    where: { qrCode },
    include: { titikKumpul: true },
  })
  if (!jamaah) notFound()

  const kondisiList: string[] = jamaah.kondisiKhusus
    ? JSON.parse(jamaah.kondisiKhusus)
    : []

  return (
    <main className="max-w-lg mx-auto px-4 py-6 space-y-5 pb-24">
      {/* Success banner */}
      <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
        <div className="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center shrink-0">
          <CheckCircle className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-emerald-800 text-sm">Pendaftaran Berhasil!</p>
          <p className="text-xs text-emerald-700">
            {formatTanggal(jamaah.waktuCheckin, true)}
          </p>
        </div>
      </div>

      {/* QR Code */}
      <div className="flex flex-col items-center gap-3 py-2">
        <p className="text-sm font-medium text-gray-600">QR Code Check-in Anda</p>
        <QRDisplay value={jamaah.qrCode} size={220} label={jamaah.qrCode} />
        <p className="text-xs text-gray-400 text-center max-w-xs">
          Screenshot atau simpan QR ini. Tunjukkan ke koordinator untuk check-in ulang yang lebih cepat.
        </p>
        <ShareQRButton qrCode={jamaah.qrCode} nama={jamaah.nama} />
      </div>

      {/* Info jamaah */}
      <Card className="border-gray-200">
        <CardContent className="p-4 space-y-3">
          <h3 className="font-semibold text-sm text-gray-700">Detail Pendaftaran</h3>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Nama</span>
              <span className="font-medium text-gray-800">{jamaah.nama}</span>
            </div>
            {jamaah.nik && (
              <div className="flex justify-between">
                <span className="text-gray-500">NIK</span>
                <span className="font-mono text-gray-700">{jamaah.nik}</span>
              </div>
            )}
            {(jamaah.asalRT || jamaah.asalRW) && (
              <div className="flex justify-between">
                <span className="text-gray-500">Asal</span>
                <span className="text-gray-700">
                  RT {jamaah.asalRT ?? '-'} / RW {jamaah.asalRW ?? '-'}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">Anggota Keluarga</span>
              <span className="font-medium text-gray-800 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                {jamaah.jumlahKeluarga} orang
              </span>
            </div>
            {jamaah.hp && (
              <div className="flex justify-between">
                <span className="text-gray-500">HP</span>
                <span className="text-gray-700">{jamaah.hp}</span>
              </div>
            )}
          </div>

          {kondisiList.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1 border-t border-gray-100">
              {kondisiList.map((k) => (
                <Badge key={k} className="bg-orange-100 text-orange-700 text-xs">
                  {KONDISI_LABEL[k] ?? k}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Titik kumpul info */}
      {jamaah.titikKumpul && (
        <Card className="border-emerald-200 bg-emerald-50">
          <CardContent className="p-4 flex items-center gap-3">
            <MapPin className="w-5 h-5 text-emerald-700 shrink-0" />
            <div>
              <p className="font-semibold text-sm text-emerald-800">{jamaah.titikKumpul.nama}</p>
              {jamaah.titikKumpul.alamat && (
                <p className="text-xs text-emerald-700">{jamaah.titikKumpul.alamat}</p>
              )}
              <Badge className="mt-1 bg-emerald-200 text-emerald-800 text-[10px]">
                {jamaah.titikKumpul.kode}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* SOP singkat */}
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-4">
          <h3 className="font-bold text-red-800 text-sm mb-2">⚠️ Ingat Tanda Bahaya</h3>
          <ul className="text-xs text-red-700 space-y-1">
            <li>• Hujan deras &gt;1 jam — siaga evakuasi</li>
            <li>• Air sungai keruh/naik → segera evakuasi</li>
            <li>• Gemuruh dari hulu → langsung evakuasi ke tinggian</li>
          </ul>
          <Link href="/evakuasi" className="block mt-3">
            <Button variant="outline" size="sm" className="w-full border-red-300 text-red-700 hover:bg-red-100 h-10">
              Baca SOP Lengkap
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Link href="/">
        <Button variant="outline" className="w-full h-12">
          ← Kembali ke Beranda
        </Button>
      </Link>
    </main>
  )
}
