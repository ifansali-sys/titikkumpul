import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const uji = await prisma.ujiTanah.findUnique({ where: { id } })
  if (!uji) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(uji)
}

export async function DELETE(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  await prisma.ujiTanah.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
