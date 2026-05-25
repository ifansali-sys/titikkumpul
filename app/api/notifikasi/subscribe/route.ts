import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const subSchema = z.object({
  endpoint: z.string().url(),
  p256dh:   z.string().min(1),
  auth:     z.string().min(1),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const body = await req.json()
  const parsed = subSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const userId        = session ? (session.user as any).id : undefined
  const titikKumpulId = session ? (session.user as any).titikKumpulId : undefined

  await prisma.pushSubscription.upsert({
    where: { endpoint: parsed.data.endpoint },
    create: { ...parsed.data, userId, titikKumpulId },
    update: { p256dh: parsed.data.p256dh, auth: parsed.data.auth, userId, titikKumpulId },
  })
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const body = await req.json()
  const endpoint = body.endpoint as string
  if (!endpoint) return NextResponse.json({ error: 'Missing endpoint' }, { status: 400 })

  await prisma.pushSubscription.deleteMany({ where: { endpoint } })
  return NextResponse.json({ ok: true })
}
