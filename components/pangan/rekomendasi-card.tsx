import type { HasilRekomendasi } from '@/lib/rekomendasi-tanah'
import { CheckCircle, AlertTriangle, XCircle, Leaf, FlaskConical } from 'lucide-react'

const LEVEL_CONFIG = {
  baik:              { icon: CheckCircle,   color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200', label: 'Tanah Siap Tanam' },
  perlu_intervensi:  { icon: AlertTriangle, color: 'text-yellow-600',  bg: 'bg-yellow-50 border-yellow-200',  label: 'Perlu Intervensi' },
  tidak_layak:       { icon: XCircle,       color: 'text-red-600',     bg: 'bg-red-50 border-red-200',        label: 'Tidak Layak' },
}

export function RekomendasiCard({ data }: { data: HasilRekomendasi }) {
  const cfg = LEVEL_CONFIG[data.level]
  const Icon = cfg.icon

  return (
    <div className={`rounded-xl border p-4 space-y-4 ${cfg.bg}`}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <Icon className={`w-6 h-6 shrink-0 ${cfg.color}`} />
        <div>
          <p className={`font-bold text-sm ${cfg.color}`}>{cfg.label}</p>
          <p className="text-xs text-gray-500">Berdasarkan data uji tanah terbaru</p>
        </div>
      </div>

      {/* Peringatan */}
      {data.peringatan.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" /> Temuan
          </p>
          <ul className="space-y-1">
            {data.peringatan.map((p, i) => (
              <li key={i} className="text-xs text-gray-700 flex gap-2">
                <span className="text-yellow-500 shrink-0">•</span>{p}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Pemupukan */}
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-1.5">
          <FlaskConical className="w-3.5 h-3.5" /> Rekomendasi Pupuk
        </p>
        <ul className="space-y-1">
          {data.pemupukan.map((p, i) => (
            <li key={i} className="text-xs text-gray-700 flex gap-2">
              <span className="text-blue-500 shrink-0">→</span>{p}
            </li>
          ))}
        </ul>
      </div>

      {/* Komoditas cocok */}
      {data.komoditasCocok.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-1.5">
            <Leaf className="w-3.5 h-3.5" /> Komoditas Cocok
          </p>
          <div className="flex flex-wrap gap-1.5">
            {data.komoditasCocok.map((k) => (
              <span key={k} className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs rounded-full font-medium capitalize">
                {k}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
