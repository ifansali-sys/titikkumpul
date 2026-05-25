import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { logAudit } from '@/lib/audit'

const patchSchema = z.object({
  selesai:      z.boolean().optional(),
  jumlahJamaah: z.number().int().min(0).optional(),
  catatan:      z.string().optional(),
})

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const log = await prisma.evakuasiLog.findUnique({
    where: { id },
    include: {
      user: { select: { nama: true, hp: true } },
      titikKumpul: { select: { kode: true, nama: true, status: true } },
    },
  })
  if (!log) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(log)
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

  const existing = await prisma.evakuasiLog.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const updateData: Record<string, unknown> = {}
  if (parsed.data.jumlahJamaah !== undefined) updateData.jumlahJamaah = parsed.data.jumlahJamaah
  if (parsed.data.catatan      !== undefined) updateData.catatan      = parsed.data.catatan

  if (parsed.data.selesai && !existing.waktuSelesai) {
    updateData.waktuSelesai = new Date()

    // Set TK status back to aktif
    if (existing.titikKumpulId) {
      await prisma.titikKumpul.update({
        where: { id: existing.titikKumpulId },
        data: { status: 'aktif' },
      })
    }
  }

  const log = await prisma.evakuasiLog.update({ where: { id }, data: updateData })

  const aksi = parsed.data.selesai ? 'EVAKUASI_SELESAI' : 'EVAKUASI_UPDATE'
  await logAudit(aksi, 'EvakuasiLog', id,
    { userId: (session.user as any).id, userName: (session.user as any).name },
    updateData as Record<string, unknown>)

  return NextResponse.json(log)
}
