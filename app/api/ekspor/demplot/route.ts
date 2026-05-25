import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { toCSV, csvResponse } from '@/lib/csv'
import { NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const role        = (session.user as any).role
  const sessionTKId = (session.user as any).titikKumpulId
  const { searchParams } = new URL(req.url)
  const tkId = searchParams.get('titikKumpulId')

  const where = role === 'admin' && tkId
    ? { titikKumpulId: tkId }
    : role !== 'admin' && sessionTKId
      ? { titikKumpulId: sessionTKId }
      : {}

  const rows = await prisma.demplot.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      ujiTanah: { orderBy: { tanggalUji: 'desc' }, take: 1 },
      titikKumpul: { select: { kode: true } },
    },
  })

  const headers = [
    'No', 'Kode', 'Komoditas', 'Status', 'Luas (m²)',
    'Tanggal Tanam', 'Estimasi Panen',
    'pH Terakhir', 'C-Org Terakhir', 'Rekomendasi Level',
    'Catatan', 'Titik Kumpul',
  ]

  const data = rows.map((r, i) => {
    const uji = r.ujiTanah[0]
    let rekLevel = ''
    if (uji?.rekomendasi) {
      try { rekLevel = JSON.parse(uji.rekomendasi).level ?? '' } catch {}
    }
    return [
      i + 1,
      r.kode,
      r.komoditas,
      r.status,
      r.ukuranM2,
      r.tanggalTanam ? new Date(r.tanggalTanam).toLocaleDateString('id-ID') : '',
      r.estimasiPanen ? new Date(r.estimasiPanen).toLocaleDateString('id-ID') : '',
      uji?.pH ?? '',
      uji?.cOrganik ?? '',
      rekLevel,
      r.catatan ?? '',
      r.titikKumpul?.kode ?? '',
    ]
  })

  const tgl = new Date().toISOString().slice(0, 10)
  return csvResponse(toCSV(headers, data), `demplot_${tgl}.csv`)
}
