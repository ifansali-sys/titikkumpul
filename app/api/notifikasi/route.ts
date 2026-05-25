import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  judul:         z.string().min(1),
  isi:           z.string().min(1),
  kategori:      z.string().default('umum'),
  targetRole:    z.string().optional(),
  titikKumpulId: z.string().optional(),
})

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const tkId = searchParams.get('titikKumpulId')
  const role = (session.user as any).role
  const sessionTKId = (session.user as any).titikKumpulId

  const where: Record<string, unknown> = role === 'admin' && tkId
    ? { titikKumpulId: tkId }
    : role !== 'admin' && sessionTKId
      ? { OR: [{ titikKumpulId: sessionTKId }, { titikKumpulId: null }] }
      : {}

  const notifikasi = await prisma.notifikasi.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 50,
  })
  return NextResponse.json(notifikasi)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if ((session.user as any).role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const notif = await prisma.notifikasi.create({ data: parsed.data })
  return NextResponse.json(notif, { status: 201 })
}
