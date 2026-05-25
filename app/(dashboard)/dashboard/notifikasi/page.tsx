import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { formatTanggal } from '@/lib/utils'
import { Bell } from 'lucide-react'
import { NotifikasiAdminPanel } from './NotifikasiAdminPanel'

const KATEGORI_COLOR: Record<string, string> = {
  evakuasi: 'bg-red-500',
  laporan:  'bg-orange-500',
  cuaca:    'bg-blue-500',
  pangan:   'bg-green-500',
  umum:     'bg-gray-400',
}

export default async function NotifikasiPage() {
  const session = await getServerSession(authOptions)
  const role        = (session?.user as any)?.role
  const sessionTKId = (session?.user as any)?.titikKumpulId
  const isAdmin     = role === 'admin'

  const where = isAdmin
    ? {}
    : { OR: [{ titikKumpulId: sessionTKId }, { titikKumpulId: null }] }

  const notifikasi = await prisma.notifikasi.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: { titikKumpul: { select: { kode: true } } },
  })

  const tkList = isAdmin
    ? await prisma.titikKumpul.findMany({ select: { id: true, kode: true, nama: true }, orderBy: { kode: 'asc' } })
    : []

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Notifikasi</h1>
          <p className="text-sm text-gray-500 mt-0.5">{notifikasi.length} notifikasi</p>
        </div>
      </div>

      {/* Admin: kirim notifikasi baru + push */}
      {isAdmin && <NotifikasiAdminPanel tkList={tkList} />}

      {/* List */}
      {notifikasi.length === 0 ? (
        <div className="text-center py-14 text-gray-400">
          <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Belum ada notifikasi</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifikasi.map((n) => (
            <div key={n.id} className="bg-white border border-gray-100 rounded-xl px-4 py-3.5 flex gap-3">
              <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${KATEGORI_COLOR[n.kategori] ?? 'bg-gray-400'}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-gray-900">{n.judul}</p>
                  {n.titikKumpul && (
                    <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full shrink-0">
                      {n.titikKumpul.kode}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-600 mt-0.5">{n.isi}</p>
                <p className="text-[10px] text-gray-400 mt-1">{formatTanggal(n.createdAt, true)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
