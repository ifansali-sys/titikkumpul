import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  nama:       z.string().min(3).optional(),
  alamat:     z.string().optional(),
  lat:        z.number().optional().nullable(),
  lng:        z.number().optional().nullable(),
  kapasitas:  z.number().int().min(10).max(10000).optional(),
  status:     z.enum(['aktif', 'tidak_aktif', 'siaga']).optional(),
  deskripsi:  z.string().optional(),
})

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  const tk = await prisma.titikKumpul.findUnique({
    where: { id },
    include: {
      users: { select: { id: true, nama: true, email: true, role: true, hp: true } },
      _count: { select: { jamaah: true, laporan: true, demplot: true } },
    },
  })
  if (!tk) return NextResponse.json({ error: 'Tidak ditemukan' }, { status: 404 })
  return NextResponse.json(tk)
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const { id } = await params
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const tk = await prisma.titikKumpul.update({ where: { id }, data: parsed.data })
  return NextResponse.json(tk)
}

export async function DELETE(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const { id } = await params

  const tk = await prisma.titikKumpul.findUnique({
    where: { id },
    include: { _count: { select: { users: true, jamaah: true } } },
  })
  if (!tk) return NextResponse.json({ error: 'Tidak ditemukan' }, { status: 404 })
  if (tk._count.users > 0 || tk._count.jamaah > 0) {
    return NextResponse.json(
      { error: 'Tidak bisa dihapus — masih ada koordinator atau jamaah terdaftar' },
      { status: 409 }
    )
  }

  await prisma.titikKumpul.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
