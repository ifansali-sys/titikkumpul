import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  kode:       z.string().min(3, 'Kode minimal 3 karakter').toUpperCase(),
  nama:       z.string().min(3, 'Nama minimal 3 karakter'),
  alamat:     z.string().optional(),
  lat:        z.number().optional(),
  lng:        z.number().optional(),
  kapasitas:  z.number().int().min(10).max(10000).default(120),
  status:     z.enum(['aktif', 'tidak_aktif', 'siaga']).default('aktif'),
  deskripsi:  z.string().optional(),
})

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const role = (session.user as any)?.role
  const titikKumpulId = (session.user as any)?.titikKumpulId

  const list = await prisma.titikKumpul.findMany({
    where: role === 'admin' ? {} : { id: titikKumpulId ?? '__none__' },
    orderBy: { kode: 'asc' },
  })

  return NextResponse.json(list)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  try {
    const tk = await prisma.titikKumpul.create({ data: parsed.data })
    return NextResponse.json(tk, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Kode sudah digunakan' }, { status: 409 })
  }
}
