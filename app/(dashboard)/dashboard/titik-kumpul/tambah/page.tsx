import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { TitikKumpulForm } from '@/components/form/titik-kumpul-form'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default async function TambahTitikKumpulPage() {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'admin') redirect('/dashboard')

  return (
    <div className="space-y-5 max-w-xl">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/titik-kumpul" className="text-gray-400 hover:text-gray-700">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Tambah Titik Kumpul</h1>
          <p className="text-sm text-gray-500">Buat lokasi titik kumpul baru</p>
        </div>
      </div>
      <TitikKumpulForm mode="tambah" />
    </div>
  )
}
