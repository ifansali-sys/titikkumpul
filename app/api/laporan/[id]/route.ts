import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { logAudit } from '@/lib/audit'

const patchSchema = z.object({
  status:       z.enum(['baru', 'diverifikasi', 'ditangani', 'dipantau', 'selesai']).optional(),
  urgensi:      z.enum(['rendah', 'sedang', 'tinggi']).optional(),
  deskripsi:    z.string().optional(),
  koordinatorId: z.string().optional(),
})

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const laporan = await prisma.laporan.findUnique({
    where: { id },
    include: { pelapor: { select: { nama: true, hp: true } } },
  })
  if (!laporan) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(laporan)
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

  const laporan = await prisma.laporan.update({ where: { id }, data: parsed.data })
  await logAudit('LAPORAN_UPDATE', 'Laporan', id,
    { userId: (session.user as any).id, userName: (session.user as any).nama },
    parsed.data as Record<string, unknown>)
  return NextResponse.json(laporan)
}

export async function DELETE(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  await prisma.laporan.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
