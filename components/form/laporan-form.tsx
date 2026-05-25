'use client'

import { useState, useRef } from 'react'
import { toast } from 'sonner'
import { MapPin, Camera, X, Loader2 } from 'lucide-react'
import { JENIS_LAPORAN } from '@/lib/utils'

interface TitikKumpulOption {
  id: string
  kode: string
  nama: string
}

interface Props {
  titikKumpulList: TitikKumpulOption[]
  onSuccess?: (id: string) => void
}

const URGENSI_OPTIONS = [
  { value: 'rendah', label: 'Rendah', color: 'bg-green-100 text-green-700 border-green-300' },
  { value: 'sedang', label: 'Sedang', color: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
  { value: 'tinggi', label: 'Tinggi', color: 'bg-red-100 text-red-700 border-red-300' },
]

const JENIS_DIMENSI = ['retakan', 'amblesan', 'rembesan', 'ponding', 'longsoran']

export function LaporanForm({ titikKumpulList, onSuccess }: Props) {
  const [tkId, setTkId]           = useState(titikKumpulList[0]?.id ?? '')
  const [jenis, setJenis]         = useState('')
  const [urgensi, setUrgensi]     = useState<'rendah'|'sedang'|'tinggi'>('sedang')
  const [deskripsi, setDeskripsi] = useState('')
  const [lokasi, setLokasi]       = useState('')
  const [lat, setLat]             = useState<number | undefined>()
  const [lng, setLng]             = useState<number | undefined>()
  const [fotoPreview, setFotoPreview] = useState<string>('')
  const [panjang, setPanjang]     = useState('')
  const [lebar, setLebar]         = useState('')
  const [dalam, setDalam]         = useState('')
  const [loadingGps, setLoadingGps] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const butuhDimensi = JENIS_DIMENSI.includes(jenis)

  function handleFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { toast.error('Foto maksimal 2 MB'); return }
    const reader = new FileReader()
    reader.onload = () => setFotoPreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  function ambilGPS() {
    if (!navigator.geolocation) { toast.error('GPS tidak didukung'); return }
    setLoadingGps(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude)
        setLng(pos.coords.longitude)
        setLokasi(`${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`)
        setLoadingGps(false)
        toast.success('Koordinat GPS berhasil diambil')
      },
      () => { setLoadingGps(false); toast.error('Gagal mengambil GPS') },
      { timeout: 10000, enableHighAccuracy: true }
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!jenis) { toast.error('Pilih jenis temuan'); return }
    if (!tkId)  { toast.error('Pilih titik kumpul'); return }

    setSubmitting(true)
    try {
      const res = await fetch('/api/laporan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jenis, urgensi, deskripsi: deskripsi || undefined,
          lokasi: lokasi || undefined, lat, lng,
          foto: fotoPreview || undefined,
          panjang: panjang ? parseFloat(panjang) : undefined,
          lebar:   lebar   ? parseFloat(lebar)   : undefined,
          dalam:   dalam   ? parseFloat(dalam)   : undefined,
          titikKumpulId: tkId,
        }),
      })
      if (!res.ok) { toast.error('Gagal mengirim laporan'); return }
      const data = await res.json()
      toast.success('Laporan berhasil dikirim! Terima kasih.')
      onSuccess?.(data.id)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Titik kumpul */}
      {titikKumpulList.length > 1 && (
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">Titik Kumpul</label>
          <select
            value={tkId}
            onChange={(e) => setTkId(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
          >
            {titikKumpulList.map((tk) => (
              <option key={tk.id} value={tk.id}>{tk.kode} — {tk.nama}</option>
            ))}
          </select>
        </div>
      )}

      {/* Jenis temuan */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">Jenis Temuan <span className="text-red-500">*</span></label>
        <select
          value={jenis}
          onChange={(e) => setJenis(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
          required
        >
          <option value="">— Pilih jenis temuan —</option>
          {JENIS_LAPORAN.map((j) => (
            <option key={j.value} value={j.value}>{j.label}</option>
          ))}
        </select>
      </div>

      {/* Urgensi */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">Tingkat Urgensi</label>
        <div className="flex gap-2">
          {URGENSI_OPTIONS.map((u) => (
            <button
              key={u.value}
              type="button"
              onClick={() => setUrgensi(u.value as any)}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold border-2 transition-all ${
                urgensi === u.value ? u.color + ' scale-105' : 'bg-gray-50 text-gray-500 border-gray-200'
              }`}
            >
              {u.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dimensi (hanya untuk jenis tertentu) */}
      {butuhDimensi && (
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">Dimensi (opsional, dalam meter)</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Panjang', val: panjang, set: setPanjang },
              { label: 'Lebar',   val: lebar,   set: setLebar   },
              { label: 'Dalam',   val: dalam,   set: setDalam   },
            ].map(({ label, val, set }) => (
              <div key={label} className="space-y-1">
                <span className="text-xs text-gray-500">{label}</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={val}
                  onChange={(e) => set(e.target.value)}
                  placeholder="0.0"
                  className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Deskripsi */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">Deskripsi</label>
        <textarea
          value={deskripsi}
          onChange={(e) => setDeskripsi(e.target.value)}
          rows={3}
          placeholder="Ceritakan apa yang Anda temukan..."
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Lokasi GPS */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">Lokasi</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={lokasi}
            onChange={(e) => setLokasi(e.target.value)}
            placeholder="Nama atau koordinat lokasi..."
            className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="button"
            onClick={ambilGPS}
            disabled={loadingGps}
            className="px-3 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-1.5 shrink-0"
          >
            {loadingGps ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
            GPS
          </button>
        </div>
        {lat && lng && (
          <p className="text-xs text-emerald-600 font-medium">✓ {lat.toFixed(6)}, {lng.toFixed(6)}</p>
        )}
      </div>

      {/* Foto */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">Foto Temuan (opsional, maks 2 MB)</label>
        {fotoPreview ? (
          <div className="relative">
            <img src={fotoPreview} alt="preview" className="w-full h-48 object-cover rounded-xl border border-gray-200" />
            <button
              type="button"
              onClick={() => { setFotoPreview(''); if (fileRef.current) fileRef.current.value = '' }}
              className="absolute top-2 right-2 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full h-32 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-emerald-400 hover:text-emerald-600 transition-colors"
          >
            <Camera className="w-6 h-6" />
            <span className="text-sm">Ketuk untuk mengunggah foto</span>
          </button>
        )}
        <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={handleFoto} className="hidden" />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full h-12 bg-emerald-600 text-white rounded-xl font-semibold text-base hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
      >
        {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
        {submitting ? 'Mengirim...' : 'Kirim Laporan'}
      </button>
    </form>
  )
}
