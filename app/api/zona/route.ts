import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  nama:          z.string().min(2),
  level:         z.enum(['hijau', 'kuning', 'merah']),
  geojson:       z.string().min(10),
  deskripsi:     z.string().optional(),
  titikKumpulId: z.string().min(1),
})

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const tkId = searchParams.get('titikKumpulId')

  const where = tkId ? { titikKumpulId: tkId } : {}
  const zonas = await prisma.zona.findMany({
    where,
    orderBy: { level: 'asc' },
  })
  return NextResponse.json(zonas)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const userId = (session.user as any).id
  const zona = await prisma.zona.create({
    data: { ...parsed.data, updatedBy: userId },
  })
  return NextResponse.json(zona, { status: 201 })
}
