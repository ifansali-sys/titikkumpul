import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  kode:           z.string().min(1),
  ukuranM2:       z.number().positive(),
  lat:            z.number(),
  lng:            z.number(),
  komoditas:      z.string().min(1),
  tanggalTanam:   z.string().optional(),
  estimasiPanen:  z.string().optional(),
  status:         z.string().default('persiapan'),
  foto:           z.string().optional(),
  catatan:        z.string().optional(),
  titikKumpulId:  z.string().min(1),
})

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const tkId   = searchParams.get('titikKumpulId')
  const status = searchParams.get('status')

  const role        = (session.user as any).role
  const sessionTKId = (session.user as any).titikKumpulId

  const where: Record<string, unknown> = {}
  if (role !== 'admin' && sessionTKId) where.titikKumpulId = sessionTKId
  else if (tkId) where.titikKumpulId = tkId
  if (status) where.status = status

  const demplots = await prisma.demplot.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { ujiTanah: { orderBy: { tanggalUji: 'desc' }, take: 1 } },
  })
  return NextResponse.json(demplots)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { tanggalTanam, estimasiPanen, ...rest } = parsed.data
  const demplot = await prisma.demplot.create({
    data: {
      ...rest,
      tanggalTanam:  tanggalTanam  ? new Date(tanggalTanam)  : undefined,
      estimasiPanen: estimasiPanen ? new Date(estimasiPanen) : undefined,
    },
  })
  return NextResponse.json(demplot, { status: 201 })
}
