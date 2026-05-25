'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Loader2, FlaskConical } from 'lucide-react'
import type { HasilRekomendasi } from '@/lib/rekomendasi-tanah'

interface Props {
  demplotId: string
  onSuccess?: (rekResult: HasilRekomendasi) => void
}

const TEKSTUR_OPTIONS = [
  { value: 'pasir',          label: 'Pasir' },
  { value: 'pasirBerlempung',label: 'Pasir Berlempung' },
  { value: 'lempung',        label: 'Lempung' },
  { value: 'lempungBerdebu', label: 'Lempung Berdebu' },
  { value: 'lempungBerliat', label: 'Lempung Berliat' },
  { value: 'liat',           label: 'Liat' },
  { value: 'liatBerlempung', label: 'Liat Berlempung' },
]

interface FieldDef {
  key: string
  label: string
  unit: string
  min?: number
  max?: number
  step?: number
  placeholder?: string
}

const FIELDS: FieldDef[] = [
  { key: 'pH',           label: 'pH Tanah',       unit: '',       min: 0,   max: 14,  step: 0.1,  placeholder: '6.5' },
  { key: 'cOrganik',     label: 'C-Organik',      unit: '%',      min: 0,   max: 20,  step: 0.01, placeholder: '2.0' },
  { key: 'nTotal',       label: 'N Total',        unit: '%',      min: 0,   max: 5,   step: 0.01, placeholder: '0.2' },
  { key: 'pTersedia',    label: 'P Tersedia',     unit: 'ppm',    min: 0,             step: 0.1,  placeholder: '15' },
  { key: 'kTersedia',    label: 'K Tersedia',     unit: 'ppm',    min: 0,             step: 0.1,  placeholder: '50' },
  { key: 'kapasitasAir', label: 'Kapasitas Air',  unit: '%',      min: 0,   max: 100, step: 0.1,  placeholder: '30' },
  { key: 'bahanOrganik', label: 'Bahan Organik',  unit: '%',      min: 0,   max: 20,  step: 0.01, placeholder: '3.4' },
]

export function UjiTanahForm({ demplotId, onSuccess }: Props) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [tekstur, setTekstur]     = useState('')
  const [sampelOleh, setSampelOleh] = useState('')
  const [tanggalUji, setTanggalUji] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function setVal(key: string, val: string) {
    setValues((prev) => ({ ...prev, [key]: val }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const hasAny = Object.values(values).some((v) => v !== '') || tekstur !== ''
    if (!hasAny) { toast.error('Isi minimal satu parameter uji tanah'); return }

    setSubmitting(true)
    try {
      const payload: Record<string, unknown> = { demplotId }
      FIELDS.forEach(({ key }) => {
        if (values[key] !== undefined && values[key] !== '') payload[key] = parseFloat(values[key])
      })
      if (tekstur)    payload.tekstur    = tekstur
      if (sampelOleh) payload.sampelOleh = sampelOleh
      if (tanggalUji) payload.tanggalUji = tanggalUji

      const res = await fetch('/api/uji-tanah', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) { toast.error('Gagal menyimpan uji tanah'); return }
      const data = await res.json()
      toast.success('Data uji tanah tersimpan & rekomendasi dihasilkan')
      setValues({})
      setTekstur('')
      setSampelOleh('')
      setTanggalUji('')
      onSuccess?.(data.rekomendasiParsed)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {FIELDS.map(({ key, label, unit, min, max, step, placeholder }) => (
          <div key={key} className="space-y-1">
            <label className="text-xs font-medium text-gray-600">
              {label}{unit ? <span className="text-gray-400 ml-0.5">({unit})</span> : null}
            </label>
            <input
              type="number" min={min} max={max} step={step}
              value={values[key] ?? ''}
              onChange={(e) => setVal(key, e.target.value)}
              placeholder={placeholder}
              className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        ))}

        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-600">Tekstur</label>
          <select value={tekstur} onChange={(e) => setTekstur(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
            <option value="">— Pilih —</option>
            {TEKSTUR_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-600">Tanggal Uji</label>
          <input type="date" value={tanggalUji} onChange={(e) => setTanggalUji(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-600">Sampel oleh</label>
          <input type="text" value={sampelOleh} onChange={(e) => setSampelOleh(e.target.value)}
            placeholder="Nama/instansi"
            className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>
      </div>

      <button type="submit" disabled={submitting}
        className="w-full h-11 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2">
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FlaskConical className="w-4 h-4" />}
        Simpan & Hasilkan Rekomendasi
      </button>
    </form>
  )
}
