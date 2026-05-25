import { getServerSession } from 'next-auth'
import { redirect, notFound } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { TitikKumpulForm } from '@/components/form/titik-kumpul-form'
import { KoordinatorManager } from '@/components/dashboard/koordinator-manager'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default async function EditTitikKumpulPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'admin') redirect('/dashboard')

  const tk = await prisma.titikKumpul.findUnique({
    where: { id: params.id },
    include: {
      users: { select: { id: true, nama: true, email: true, role: true, hp: true, titikKumpulId: true } },
    },
  })
  if (!tk) notFound()

  const allKoordinator = await prisma.user.findMany({
    where: { role: 'koordinator' },
    select: { id: true, nama: true, email: true, hp: true, titikKumpulId: true },
    orderBy: { nama: 'asc' },
  })

  return (
    <div className="space-y-6 max-w-xl">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/titik-kumpul" className="text-gray-400 hover:text-gray-700">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Edit: {tk.nama}</h1>
          <p className="text-sm text-gray-500">{tk.kode}</p>
        </div>
      </div>

      <TitikKumpulForm
        mode="edit"
        defaultValues={{
          id: tk.id,
          kode: tk.kode,
          nama: tk.nama,
          alamat: tk.alamat ?? undefined,
          lat: tk.lat?.toString(),
          lng: tk.lng?.toString(),
          kapasitas: tk.kapasitas.toString(),
          status: tk.status as any,
          deskripsi: tk.deskripsi ?? undefined,
        }}
      />

      <KoordinatorManager
        titikKumpulId={tk.id}
        titikKumpulNama={tk.nama}
        koordinatorTerdaftar={tk.users}
        semuaKoordinator={allKoordinator}
      />
    </div>
  )
}
