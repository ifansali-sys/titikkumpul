import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { generateQRCodeValue } from '@/lib/utils'
import { randomUUID } from 'crypto'

const schemaRegistrasi = z.object({
  nama:           z.string().min(2, 'Nama minimal 2 karakter').max(100),
  nik:            z.string().optional(),
  asalRT:         z.string().optional(),
  asalRW:         z.string().optional(),
  jumlahKeluarga: z.number().int().min(1).max(50).default(1),
  kondisiKhusus:  z.array(z.string()).optional(),
  hp:             z.string().optional(),
  titikKumpulId:  z.string().min(1, 'Pilih titik kumpul'),
  lat:            z.number().optional(),
  lng:            z.number().optional(),
})

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = schemaRegistrasi.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  const { titikKumpulId, kondisiKhusus, ...rest } = parsed.data

  // Cek titik kumpul valid dan aktif
  const tk = await prisma.titikKumpul.findUnique({ where: { id: titikKumpulId } })
  if (!tk || tk.status === 'tidak_aktif') {
    return NextResponse.json({ error: 'Titik kumpul tidak tersedia' }, { status: 400 })
  }

  // Cek kapasitas
  const totalHadir = await prisma.jamaah.count({ where: { titikKumpulId } })
  if (totalHadir >= tk.kapasitas) {
    return NextResponse.json(
      { error: `Titik kumpul ${tk.nama} sudah penuh (${tk.kapasitas} orang)` },
      { status: 409 }
    )
  }

  const qrCode = generateQRCodeValue(randomUUID())

  const jamaah = await prisma.jamaah.create({
    data: {
      ...rest,
      kondisiKhusus: kondisiKhusus?.length ? JSON.stringify(kondisiKhusus) : null,
      titikKumpulId,
      qrCode,
    },
  })

  return NextResponse.json(
    {
      id: jamaah.id,
      qrCode: jamaah.qrCode,
      nama: jamaah.nama,
      titikKumpulNama: tk.nama,
      kapasitasTersisa: tk.kapasitas - totalHadir - 1,
    },
    { status: 201 }
  )
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const u = session.user as any
  const role: string = u?.role
  const titikKumpulId: string | undefined = u?.titikKumpulId

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') ?? '1')
  const perPage = 20
  const search = searchParams.get('search') ?? ''
  const tkId = searchParams.get('titikKumpulId')

  // Admin bisa filter semua, koordinator hanya TK-nya
  const whereBase =
    role === 'admin'
      ? tkId ? { titikKumpulId: tkId } : {}
      : { titikKumpulId: titikKumpulId ?? '__none__' }

  const where = search
    ? { ...whereBase, OR: [{ nama: { contains: search } }, { hp: { contains: search } }] }
    : whereBase

  const [total, data] = await Promise.all([
    prisma.jamaah.count({ where }),
    prisma.jamaah.findMany({
      where,
      orderBy: { waktuCheckin: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
      include: { titikKumpul: { select: { nama: true, kode: true } } },
    }),
  ])

  return NextResponse.json({ data, total, page, perPage, totalPages: Math.ceil(total / perPage) })
}
