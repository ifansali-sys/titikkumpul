import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { DemplotForm } from '@/components/pangan/demplot-form'

export default async function TambahDemplotPage() {
  const session = await getServerSession(authOptions)
  const role        = (session?.user as any)?.role
  const sessionTKId = (session?.user as any)?.titikKumpulId

  const where = role === 'admin' ? {} : { id: sessionTKId as string }
  const tkList = await prisma.titikKumpul.findMany({
    where,
    select: { id: true, kode: true, nama: true },
    orderBy: { kode: 'asc' },
  })

  return (
    <div className="space-y-5 max-w-lg">
      <div className="flex items-center gap-2">
        <Link href="/dashboard/pangan/demplot"
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Tambah Demplot</h1>
      </div>

      <DemplotForm titikKumpulList={tkList} defaultTKId={sessionTKId ?? undefined} />
    </div>
  )
}
