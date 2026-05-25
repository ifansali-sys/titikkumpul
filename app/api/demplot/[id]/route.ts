import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const patchSchema = z.object({
  kode:          z.string().min(1).optional(),
  ukuranM2:      z.number().positive().optional(),
  komoditas:     z.string().min(1).optional(),
  tanggalTanam:  z.string().optional(),
  estimasiPanen: z.string().optional(),
  status:        z.string().optional(),
  foto:          z.string().optional(),
  catatan:       z.string().optional(),
})

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const demplot = await prisma.demplot.findUnique({
    where: { id },
    include: {
      ujiTanah: { orderBy: { tanggalUji: 'desc' } },
    },
  })
  if (!demplot) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(demplot)
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await req.json()
  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { tanggalTanam, estimasiPanen, ...rest } = parsed.data
  const demplot = await prisma.demplot.update({
    where: { id },
    data: {
      ...rest,
      ...(tanggalTanam  !== undefined && { tanggalTanam:  tanggalTanam  ? new Date(tanggalTanam)  : null }),
      ...(estimasiPanen !== undefined && { estimasiPanen: estimasiPanen ? new Date(estimasiPanen) : null }),
    },
  })
  return NextResponse.json(demplot)
}

export async function DELETE(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  await prisma.demplot.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
