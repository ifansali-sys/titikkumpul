'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Loader2, MapPin } from 'lucide-react'
import { STATUS_DEMPLOT } from '@/lib/utils'

interface TitikKumpulOption { id: string; kode: string; nama: string }

interface Props {
  titikKumpulList: TitikKumpulOption[]
  defaultTKId?: string
}

const KOMODITAS_LIST = [
  'Kangkung', 'Bayam', 'Sawi', 'Pakcoy', 'Cabai', 'Tomat',
  'Kacang Panjang', 'Ketela', 'Ubi Jalar', 'Talas',
  'Kacang Tanah', 'Kacang Hijau', 'Pisang', 'Pepaya', 'Kelor',
]

export function DemplotForm({ titikKumpulList, defaultTKId }: Props) {
  const router = useRouter()
  const [tkId, setTkId]                   = useState(defaultTKId ?? titikKumpulList[0]?.id ?? '')
  const [kode, setKode]                   = useState('')
  const [ukuranM2, setUkuranM2]           = useState('')
  const [komoditas, setKomoditas]         = useState('')
  const [status, setStatus]               = useState('persiapan')
  const [tanggalTanam, setTanggalTanam]   = useState('')
  const [estimasiPanen, setEstimasiPanen] = useState('')
  const [catatan, setCatatan]             = useState('')
  const [lat, setLat]                     = useState('')
  const [lng, setLng]                     = useState('')
  const [loadingGps, setLoadingGps]       = useState(false)
  const [submitting, setSubmitting]       = useState(false)

  function ambilGPS() {
    if (!navigator.geolocation) { toast.error('GPS tidak didukung'); return }
    setLoadingGps(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6))
        setLng(pos.coords.longitude.toFixed(6))
        setLoadingGps(false)
        toast.success('Koordinat GPS berhasil diambil')
      },
      () => { setLoadingGps(false); toast.error('Gagal mengambil GPS') },
      { timeout: 10000, enableHighAccuracy: true }
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!lat || !lng) { toast.error('Koordinat GPS wajib diisi'); return }
    setSubmitting(true)
    try {
      const res = await fetch('/api/demplot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kode, ukuranM2: parseFloat(ukuranM2), komoditas, status,
          lat: parseFloat(lat), lng: parseFloat(lng),
          tanggalTanam:  tanggalTanam  || undefined,
          estimasiPanen: estimasiPanen || undefined,
          catatan: catatan || undefined,
          titikKumpulId: tkId,
        }),
      })
      if (!res.ok) {
        const err = await res.json()
        toast.error('Gagal menyimpan: ' + JSON.stringify(err.error))
        return
      }
      toast.success('Demplot berhasil ditambahkan')
      router.push('/dashboard/pangan/demplot')
      router.refresh()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
      {/* TK selector */}
      {titikKumpulList.length > 1 && (
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">Titik Kumpul</label>
          <select value={tkId} onChange={(e) => setTkId(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
            {titikKumpulList.map((tk) => <option key={tk.id} value={tk.id}>{tk.kode} — {tk.nama}</option>)}
          </select>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">Kode Demplot <span className="text-red-500">*</span></label>
          <input value={kode} onChange={(e) => setKode(e.target.value)} required placeholder="cth. B-01"
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">Luas (m²) <span className="text-red-500">*</span></label>
          <input value={ukuranM2} onChange={(e) => setUkuranM2(e.target.value)} required type="number" min="0.1" step="0.1" placeholder="cth. 50"
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">Komoditas <span className="text-red-500">*</span></label>
        <select value={komoditas} onChange={(e) => setKomoditas(e.target.value)} required
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
          <option value="">— Pilih komoditas —</option>
          {KOMODITAS_LIST.map((k) => <option key={k} value={k.toLowerCase()}>{k}</option>)}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">Status</label>
        <div className="flex flex-wrap gap-2">
          {STATUS_DEMPLOT.map((s) => (
            <button key={s.value} type="button" onClick={() => setStatus(s.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border-2 transition-all ${
                status === s.value ? 'bg-emerald-50 text-emerald-700 border-emerald-400' : 'bg-gray-50 text-gray-500 border-gray-200'
              }`}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">Tanggal Tanam</label>
          <input type="date" value={tanggalTanam} onChange={(e) => setTanggalTanam(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">Estimasi Panen</label>
          <input type="date" value={estimasiPanen} onChange={(e) => setEstimasiPanen(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>
      </div>

      {/* Koordinat */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">Koordinat Lokasi <span className="text-red-500">*</span></label>
        <div className="flex gap-2">
          <input value={lat} onChange={(e) => setLat(e.target.value)} placeholder="Lat" readOnly
            className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50" />
          <input value={lng} onChange={(e) => setLng(e.target.value)} placeholder="Lng" readOnly
            className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50" />
          <button type="button" onClick={ambilGPS} disabled={loadingGps}
            className="px-3 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-1.5 shrink-0">
            {loadingGps ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
            GPS
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">Catatan</label>
        <textarea value={catatan} onChange={(e) => setCatatan(e.target.value)} rows={3}
          placeholder="Kondisi lahan, catatan khusus..."
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500" />
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={() => router.back()}
          className="flex-1 h-11 border border-gray-200 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-50">
          Batal
        </button>
        <button type="submit" disabled={submitting}
          className="flex-1 h-11 bg-emerald-600 text-white rounded-xl font-semibold text-sm hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2">
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          Simpan Demplot
        </button>
      </div>
    </form>
  )
}
