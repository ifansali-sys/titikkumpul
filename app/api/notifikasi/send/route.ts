import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sendPush } from '@/lib/web-push'
import { z } from 'zod'

const schema = z.object({
  judul:         z.string().min(1),
  isi:           z.string().min(1),
  kategori:      z.string().default('umum'),
  titikKumpulId: z.string().optional(),
  url:           z.string().default('/dashboard'),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if ((session.user as any).role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { judul, isi, kategori, titikKumpulId, url } = parsed.data

  // Simpan ke DB
  await prisma.notifikasi.create({ data: { judul, isi, kategori, titikKumpulId } })

  // Ambil semua subscription yang relevan
  const where = titikKumpulId ? { titikKumpulId } : {}
  const subs = await prisma.pushSubscription.findMany({ where })

  const payload = { title: judul, body: isi, url, tag: kategori }
  const results = await Promise.allSettled(subs.map((s) => sendPush(s, payload)))

  const sent   = results.filter((r) => r.status === 'fulfilled').length
  const failed = results.filter((r) => r.status === 'rejected').length

  // Hapus subscription yang expired (410)
  const expiredEndpoints: string[] = []
  results.forEach((r, i) => {
    if (r.status === 'rejected' && (r.reason as any)?.statusCode === 410) {
      expiredEndpoints.push(subs[i].endpoint)
    }
  })
  if (expiredEndpoints.length > 0) {
    await prisma.pushSubscription.deleteMany({ where: { endpoint: { in: expiredEndpoints } } })
  }

  return NextResponse.json({ ok: true, sent, failed, total: subs.length })
}
