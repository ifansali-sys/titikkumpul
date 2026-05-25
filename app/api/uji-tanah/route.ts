import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { rekomendasiTanah } from '@/lib/rekomendasi-tanah'

const schema = z.object({
  demplotId:    z.string().min(1),
  pH:           z.number().optional(),
  cOrganik:     z.number().optional(),
  nTotal:       z.number().optional(),
  pTersedia:    z.number().optional(),
  kTersedia:    z.number().optional(),
  tekstur:      z.string().optional(),
  kapasitasAir: z.number().optional(),
  bahanOrganik: z.number().optional(),
  tanggalUji:   z.string().optional(),
  sampelOleh:   z.string().optional(),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { tanggalUji, ...rest } = parsed.data

  // Generate rekomendasi otomatis
  const rekResult = rekomendasiTanah(rest)
  const rekomendasi = JSON.stringify(rekResult)

  const uji = await prisma.ujiTanah.create({
    data: {
      ...rest,
      rekomendasi,
      tanggalUji: tanggalUji ? new Date(tanggalUji) : new Date(),
    },
  })
  return NextResponse.json({ ...uji, rekomendasiParsed: rekResult }, { status: 201 })
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const demplotId = searchParams.get('demplotId')
  const where = demplotId ? { demplotId } : {}

  const list = await prisma.ujiTanah.findMany({
    where,
    orderBy: { tanggalUji: 'desc' },
    include: { demplot: { select: { kode: true, komoditas: true, titikKumpulId: true } } },
  })
  return NextResponse.json(list)
}
