import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { toCSV, csvResponse } from '@/lib/csv'
import { NextResponse } from 'next/server'
import { JENIS_LAPORAN } from '@/lib/utils'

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

  const rows = await prisma.laporan.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { titikKumpul: { select: { kode: true } } },
  })

  const labelJenis = (v: string) => JENIS_LAPORAN.find((j) => j.value === v)?.label ?? v

  const headers = [
    'No', 'Jenis', 'Urgensi', 'Status', 'Deskripsi',
    'Lokasi', 'Lat', 'Lng',
    'Panjang (m)', 'Lebar (m)', 'Dalam (m)',
    'Tanggal Laporan', 'Titik Kumpul',
  ]

  const data = rows.map((r, i) => [
    i + 1,
    labelJenis(r.jenis),
    r.urgensi,
    r.status,
    r.deskripsi ?? '',
    r.lokasi ?? '',
    r.lat ?? '',
    r.lng ?? '',
    r.panjang ?? '',
    r.lebar ?? '',
    r.dalam ?? '',
    new Date(r.createdAt).toLocaleString('id-ID'),
    r.titikKumpul?.kode ?? '',
  ])

  const tgl = new Date().toISOString().slice(0, 10)
  return csvResponse(toCSV(headers, data), `laporan_${tgl}.csv`)
}
