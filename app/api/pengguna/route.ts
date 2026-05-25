import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import bcrypt from 'bcryptjs'

const createSchema = z.object({
  nama:          z.string().min(2),
  email:         z.string().email(),
  hp:            z.string().optional(),
  password:      z.string().min(6, 'Password minimal 6 karakter'),
  titikKumpulId: z.string().min(1, 'Pilih titik kumpul'),
})

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if ((session.user as any).role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const tkId = searchParams.get('titikKumpulId')

  const where: Record<string, unknown> = { role: 'koordinator' }
  if (tkId) where.titikKumpulId = tkId

  const users = await prisma.user.findMany({
    where,
    orderBy: { nama: 'asc' },
    select: {
      id: true, nama: true, email: true, hp: true, titikKumpulId: true, createdAt: true,
      titikKumpul: { select: { kode: true, nama: true } },
    },
  })
  return NextResponse.json(users)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if ((session.user as any).role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { password, ...rest } = parsed.data
  const passwordHash = await bcrypt.hash(password, 10)

  const existing = await prisma.user.findUnique({ where: { email: rest.email } })
  if (existing) return NextResponse.json({ error: 'Email sudah digunakan' }, { status: 409 })

  const user = await prisma.user.create({
    data: { ...rest, passwordHash, role: 'koordinator' },
    select: { id: true, nama: true, email: true, hp: true, titikKumpulId: true },
  })
  return NextResponse.json(user, { status: 201 })
}
