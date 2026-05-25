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

  const rows = await prisma.jamaah.findMany({
    where,
    orderBy: { waktuCheckin: 'desc' },
    include: { titikKumpul: { select: { kode: true, nama: true } } },
  })

  const headers = [
    'No', 'Nama', 'NIK', 'Asal RT', 'Asal RW',
    'Jumlah Keluarga', 'Kondisi Khusus', 'HP',
    'Waktu Check-in', 'Titik Kumpul',
  ]

  const data = rows.map((r, i) => [
    i + 1,
    r.nama,
    r.nik ?? '',
    r.asalRT ?? '',
    r.asalRW ?? '',
    r.jumlahKeluarga,
    r.kondisiKhusus ?? '',
    r.hp ?? '',
    new Date(r.waktuCheckin).toLocaleString('id-ID'),
    r.titikKumpul ? `${r.titikKumpul.kode} — ${r.titikKumpul.nama}` : '',
  ])

  const tgl = new Date().toISOString().slice(0, 10)
  return csvResponse(toCSV(headers, data), `jamaah_${tgl}.csv`)
}
