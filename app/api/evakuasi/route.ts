import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { logAudit } from '@/lib/audit'

const aktivasiSchema = z.object({
  titikKumpulId: z.string().min(1),
  jumlahJamaah: z.number().int().min(0).default(0),
  catatan:       z.string().optional(),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = aktivasiSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { titikKumpulId, jumlahJamaah, catatan } = parsed.data
  const userId = (session.user as any).id

  // Tolak jika sudah ada evakuasi aktif
  const aktif = await prisma.evakuasiLog.findFirst({
    where: { titikKumpulId, waktuSelesai: null },
  })
  if (aktif) return NextResponse.json({ error: 'Evakuasi sudah aktif', logId: aktif.id }, { status: 409 })

  const [log] = await prisma.$transaction([
    prisma.evakuasiLog.create({
      data: { aktivasiOleh: userId, titikKumpulId, jumlahJamaah, catatan },
    }),
    prisma.titikKumpul.update({
      where: { id: titikKumpulId },
      data: { status: 'siaga' },
    }),
  ])

  await logAudit('EVAKUASI_AKTIVASI', 'EvakuasiLog', log.id,
    { userId, userName: (session.user as any).name },
    { titikKumpulId, jumlahJamaah, catatan })

  return NextResponse.json(log, { status: 201 })
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const tkId  = searchParams.get('titikKumpulId')
  const aktif = searchParams.get('aktif')

  const role        = (session.user as any).role
  const sessionTKId = (session.user as any).titikKumpulId

  const where: Record<string, unknown> = {}
  if (role !== 'admin' && sessionTKId) where.titikKumpulId = sessionTKId
  else if (tkId) where.titikKumpulId = tkId
  if (aktif === '1') where.waktuSelesai = null

  const logs = await prisma.evakuasiLog.findMany({
    where,
    orderBy: { waktuMulai: 'desc' },
    take: 50,
    include: {
      user: { select: { nama: true, hp: true } },
      titikKumpul: { select: { kode: true, nama: true } },
    },
  })
  return NextResponse.json(logs)
}
