import { formatTanggal } from '@/lib/utils'
import { Clock, Users, CheckCircle, Siren } from 'lucide-react'

interface LogItem {
  id: string
  waktuMulai: string | Date
  waktuSelesai: string | Date | null
  jumlahJamaah: number
  catatan?: string | null
  user?: { nama: string | null } | null
  titikKumpul?: { kode: string; nama: string } | null
}

interface Props {
  logs: LogItem[]
  showTK?: boolean
}

function durasi(mulai: string | Date, selesai: string | Date | null): string {
  if (!selesai) return 'Berlangsung...'
  const ms = new Date(selesai).getTime() - new Date(mulai).getTime()
  const mnt = Math.floor(ms / 60000)
  if (mnt < 60) return `${mnt} menit`
  const jam = Math.floor(mnt / 60)
  return `${jam}j ${mnt % 60}m`
}

export function EvakuasiLogList({ logs, showTK = false }: Props) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400">
        <p className="text-3xl mb-2">📋</p>
        <p className="text-sm">Belum ada riwayat evakuasi</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {logs.map((log) => {
        const selesai = !!log.waktuSelesai
        return (
          <div key={log.id}
            className={`rounded-xl border p-4 ${selesai ? 'bg-white border-gray-100' : 'bg-red-50 border-red-200'}`}>
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                {selesai
                  ? <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  : <Siren className="w-4 h-4 text-red-500 shrink-0 animate-pulse" />
                }
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {selesai ? 'Selesai' : 'Aktif'}
                    {showTK && log.titikKumpul && (
                      <span className="text-gray-500 font-normal ml-1.5">— {log.titikKumpul.kode}</span>
                    )}
                  </p>
                  {log.user?.nama && (
                    <p className="text-xs text-gray-400">oleh {log.user.nama}</p>
                  )}
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${selesai ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {durasi(log.waktuMulai, log.waktuSelesai)}
              </span>
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatTanggal(log.waktuMulai, true)}
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                {log.jumlahJamaah} jamaah
              </span>
            </div>

            {log.catatan && (
              <p className="text-xs text-gray-600 mt-1.5 italic">"{log.catatan}"</p>
            )}
          </div>
        )
      })}
    </div>
  )
}
