import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MapPin, Plus, Users, Edit, Building2 } from 'lucide-react'
import { formatTanggal } from '@/lib/utils'

const STATUS_COLOR: Record<string, string> = {
  aktif:        'bg-emerald-100 text-emerald-700',
  tidak_aktif:  'bg-gray-100 text-gray-600',
  siaga:        'bg-yellow-100 text-yellow-700',
}

export default async function TitikKumpulAdminPage() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (role !== 'admin') redirect('/dashboard')

  const [titikKumpulList, jumlahJamaahPerTK] = await Promise.all([
    prisma.titikKumpul.findMany({
      orderBy: { kode: 'asc' },
      include: {
        _count: { select: { users: true, jamaah: true, laporan: true } },
      },
    }),
    prisma.jamaah.groupBy({
      by: ['titikKumpulId'],
      _count: { id: true },
    }),
  ])

  const jamaahMap = Object.fromEntries(
    jumlahJamaahPerTK.map((j) => [j.titikKumpulId ?? '', j._count.id])
  )

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-700" />
            Manajemen Titik Kumpul
          </h1>
          <p className="text-sm text-gray-500">{titikKumpulList.length} lokasi terdaftar</p>
        </div>
        <Link href="/dashboard/titik-kumpul/tambah">
          <Button className="bg-emerald-700 hover:bg-emerald-800 text-white gap-2 h-10">
            <Plus className="w-4 h-4" />
            Tambah Lokasi
          </Button>
        </Link>
      </div>

      <div className="grid gap-3">
        {titikKumpulList.map((tk) => {
          const jumlahJamaah = jamaahMap[tk.id] ?? 0
          const kapasitasPersen = Math.round((jumlahJamaah / tk.kapasitas) * 100)

          return (
            <Card key={tk.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-emerald-700" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900 text-sm">{tk.nama}</h3>
                      <Badge className={`text-[10px] px-1.5 ${STATUS_COLOR[tk.status] ?? 'bg-gray-100 text-gray-600'}`}>
                        {tk.status}
                      </Badge>
                      <Badge className="text-[10px] px-1.5 bg-gray-100 text-gray-600">{tk.kode}</Badge>
                    </div>

                    {tk.alamat && (
                      <p className="text-xs text-gray-500 mt-0.5">{tk.alamat}</p>
                    )}

                    {tk.lat && tk.lng && (
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        {tk.lat.toFixed(5)}, {tk.lng.toFixed(5)}
                      </p>
                    )}

                    {/* Stats row */}
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1 text-xs text-gray-600">
                        <Users className="w-3 h-3" />
                        <span>
                          <span className={kapasitasPersen >= 80 ? 'text-red-600 font-semibold' : 'font-semibold'}>
                            {jumlahJamaah}
                          </span>
                          <span className="text-gray-400"> / {tk.kapasitas} jamaah</span>
                        </span>
                      </div>
                      <div className="text-[10px] text-gray-400">
                        {tk._count.users} koordinator
                      </div>
                      <div className="text-[10px] text-gray-400">
                        {tk._count.laporan} laporan
                      </div>
                    </div>

                    {/* Kapasitas bar */}
                    <div className="mt-2 w-full bg-gray-100 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${
                          kapasitasPersen >= 100 ? 'bg-red-500' :
                          kapasitasPersen >= 80 ? 'bg-yellow-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(kapasitasPersen, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Edit button */}
                  <Link href={`/dashboard/titik-kumpul/${tk.id}`} className="shrink-0">
                    <Button variant="outline" size="sm" className="h-8 gap-1 text-xs">
                      <Edit className="w-3 h-3" />
                      Edit
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )
        })}

        {titikKumpulList.length === 0 && (
          <Card className="border-dashed border-2">
            <CardContent className="p-8 text-center">
              <Building2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Belum ada titik kumpul terdaftar.</p>
              <Link href="/dashboard/titik-kumpul/tambah" className="mt-3 inline-block">
                <Button className="bg-emerald-700 hover:bg-emerald-800 text-white gap-2">
                  <Plus className="w-4 h-4" />
                  Tambah Lokasi Pertama
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
