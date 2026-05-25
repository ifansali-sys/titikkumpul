import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  tipe:          z.enum(['titikKumpul', 'air', 'toilet', 'demplot', 'laporan']),
  nama:          z.string().min(2),
  lat:           z.number(),
  lng:           z.number(),
  deskripsi:     z.string().optional(),
  titikKumpulId: z.string().optional(),
})

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const tkId = searchParams.get('titikKumpulId')
  const tipe = searchParams.get('tipe')

  const where: Record<string, unknown> = { aktif: true }
  if (tkId) where.titikKumpulId = tkId
  if (tipe) where.tipe = tipe

  const markers = await prisma.marker.findMany({ where, orderBy: { tipe: 'asc' } })
  return NextResponse.json(markers)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const marker = await prisma.marker.create({ data: parsed.data })
  return NextResponse.json(marker, { status: 201 })
}
