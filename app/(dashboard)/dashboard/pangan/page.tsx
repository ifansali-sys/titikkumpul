import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Leaf, FlaskConical, CalendarDays } from 'lucide-react'

export default function PanganPage() {
  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Demplot Pangan</h1>
        <p className="text-sm text-gray-500">Kelola kebun pangan darurat titik kumpul</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link href="/dashboard/pangan/demplot">
          <Card className="hover:border-green-300 hover:shadow-sm transition-all cursor-pointer">
            <CardContent className="p-4 flex items-center gap-3">
              <Leaf className="w-8 h-8 text-green-600" />
              <div>
                <p className="font-semibold text-sm">Manajemen Demplot</p>
                <p className="text-xs text-gray-500">Daftar & kelola bedengan</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/pangan/uji-tanah">
          <Card className="hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer">
            <CardContent className="p-4 flex items-center gap-3">
              <FlaskConical className="w-8 h-8 text-blue-600" />
              <div>
                <p className="font-semibold text-sm">Uji Tanah</p>
                <p className="text-xs text-gray-500">Input & rekomendasi otomatis</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/pangan/kalender">
          <Card className="hover:border-purple-300 hover:shadow-sm transition-all cursor-pointer">
            <CardContent className="p-4 flex items-center gap-3">
              <CalendarDays className="w-8 h-8 text-purple-600" />
              <div>
                <p className="font-semibold text-sm">Kalender Tanam</p>
                <p className="text-xs text-gray-500">Timeline tanam-panen</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  )
}
