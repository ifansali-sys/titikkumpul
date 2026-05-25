import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createSchema = z.object({
  jenis:         z.string().min(1),
  urgensi:       z.enum(['rendah', 'sedang', 'tinggi']).default('sedang'),
  deskripsi:     z.string().optional(),
  lokasi:        z.string().optional(),
  lat:           z.number().optional(),
  lng:           z.number().optional(),
  foto:          z.string().optional(),
  panjang:       z.number().optional(),
  lebar:         z.number().optional(),
  dalam:         z.number().optional(),
  titikKumpulId: z.string().min(1),
})

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const session = await getServerSession(authOptions)
  const pelaporId = session ? (session.user as any).id : undefined

  const laporan = await prisma.laporan.create({
    data: { ...parsed.data, pelaporId },
  })
  return NextResponse.json(laporan, { status: 201 })
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const tkId    = searchParams.get('titikKumpulId')
  const status  = searchParams.get('status')
  const urgensi = searchParams.get('urgensi')
  const jenis   = searchParams.get('jenis')
  const page    = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
  const limit   = 20

  const role        = (session.user as any).role
  const sessionTKId = (session.user as any).titikKumpulId

  const where: Record<string, unknown> = {}
  if (role !== 'admin' && sessionTKId) where.titikKumpulId = sessionTKId
  else if (tkId) where.titikKumpulId = tkId
  if (status)  where.status  = status
  if (urgensi) where.urgensi = urgensi
  if (jenis)   where.jenis   = jenis

  const [total, items] = await Promise.all([
    prisma.laporan.count({ where }),
    prisma.laporan.findMany({
      where,
      orderBy: [{ urgensi: 'desc' }, { createdAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
      include: { pelapor: { select: { nama: true, hp: true } } },
    }),
  ])

  return NextResponse.json({ items, total, page, totalPages: Math.ceil(total / limit) })
}
