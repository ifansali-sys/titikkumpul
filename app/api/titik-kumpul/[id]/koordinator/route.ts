import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const { id } = await params
  const { userId } = await req.json()
  if (!userId) return NextResponse.json({ error: 'userId diperlukan' }, { status: 400 })

  const tk = await prisma.titikKumpul.findUnique({ where: { id } })
  if (!tk) return NextResponse.json({ error: 'Titik kumpul tidak ditemukan' }, { status: 404 })

  const user = await prisma.user.update({
    where: { id: userId },
    data: { titikKumpulId: id },
  })
  return NextResponse.json({ ok: true, user })
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  await params
  const { userId } = await req.json()
  if (!userId) return NextResponse.json({ error: 'userId diperlukan' }, { status: 400 })

  const user = await prisma.user.update({
    where: { id: userId },
    data: { titikKumpulId: null },
  })
  return NextResponse.json({ ok: true, user })
}
