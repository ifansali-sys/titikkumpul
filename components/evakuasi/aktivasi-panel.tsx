'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { ShieldAlert, ShieldCheck, Siren, X, Loader2, Users, FileText } from 'lucide-react'
import { formatTanggal } from '@/lib/utils'

interface LogAktif {
  id: string
  waktuMulai: string
  jumlahJamaah: number
  catatan?: string | null
  user?: { nama: string | null; hp: string | null } | null
}

interface Props {
  titikKumpulId: string
  titikKumpulNama: string
  statusTK: string
  logAktif: LogAktif | null
  jamaahCount: number
}

export function AktivasiPanel({ titikKumpulId, titikKumpulNama, statusTK, logAktif: initialLog, jamaahCount }: Props) {
  const [status, setStatus]     = useState(statusTK)
  const [log, setLog]           = useState<LogAktif | null>(initialLog)
  const [showModal, setShowModal]     = useState(false)
  const [showSelesaiModal, setShowSelesaiModal] = useState(false)
  const [jumlah, setJumlah]     = useState(String(jamaahCount))
  const [catatan, setCatatan]   = useState('')
  const [loading, setLoading]   = useState(false)

  const isSiaga = status === 'siaga'

  async function aktivasi() {
    setLoading(true)
    try {
      const res = await fetch('/api/evakuasi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titikKumpulId,
          jumlahJamaah: parseInt(jumlah) || 0,
          catatan: catatan || undefined,
        }),
      })
      if (!res.ok) {
        const err = await res.json()
        toast.error(err.error ?? 'Gagal aktivasi')
        return
      }
      const newLog: LogAktif = await res.json()
      setLog(newLog)
      setStatus('siaga')
      setShowModal(false)
      setCatatan('')
      toast.success('🚨 EVAKUASI DIAKTIFKAN — Arahkan jamaah ke jalur aman!')
    } finally {
      setLoading(false)
    }
  }

  async function selesai() {
    if (!log) return
    setLoading(true)
    try {
      const res = await fetch(`/api/evakuasi/${log.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selesai: true,
          jumlahJamaah: parseInt(jumlah) || log.jumlahJamaah,
          catatan: catatan || log.catatan || undefined,
        }),
      })
      if (!res.ok) { toast.error('Gagal mengakhiri evakuasi'); return }
      setLog(null)
      setStatus('aktif')
      setShowSelesaiModal(false)
      setCatatan('')
      toast.success('Evakuasi selesai. Status titik kumpul kembali normal.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Status Banner */}
      <div className={`rounded-2xl p-5 ${isSiaga
        ? 'bg-red-600 text-white animate-pulse'
        : 'bg-emerald-50 border border-emerald-200'
      }`}>
        <div className="flex items-center gap-3 mb-3">
          {isSiaga
            ? <Siren className="w-7 h-7 text-white" />
            : <ShieldCheck className="w-7 h-7 text-emerald-600" />
          }
          <div>
            <p className={`font-bold text-base ${isSiaga ? 'text-white' : 'text-gray-900'}`}>
              {isSiaga ? 'EVAKUASI AKTIF' : 'Kondisi Normal'}
            </p>
            <p className={`text-xs ${isSiaga ? 'text-red-100' : 'text-gray-500'}`}>
              {titikKumpulNama}
            </p>
          </div>
        </div>

        {isSiaga && log && (
          <div className="space-y-1 mb-4">
            <p className="text-xs text-red-100">Dimulai: {formatTanggal(log.waktuMulai, true)}</p>
            <p className="text-xs text-red-100 flex items-center gap-1">
              <Users className="w-3 h-3" /> {log.jumlahJamaah} jamaah dalam evakuasi
            </p>
            {log.catatan && (
              <p className="text-xs text-red-100 flex items-start gap-1">
                <FileText className="w-3 h-3 mt-0.5 shrink-0" /> {log.catatan}
              </p>
            )}
          </div>
        )}

        {isSiaga ? (
          <button
            onClick={() => { setJumlah(String(log?.jumlahJamaah ?? jamaahCount)); setCatatan(''); setShowSelesaiModal(true) }}
            className="w-full py-3 bg-white text-red-600 rounded-xl font-bold text-sm hover:bg-red-50 transition-colors"
          >
            ✅ Akhiri Evakuasi
          </button>
        ) : (
          <button
            onClick={() => { setJumlah(String(jamaahCount)); setCatatan(''); setShowModal(true) }}
            className="w-full py-3 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
          >
            <ShieldAlert className="w-5 h-5" />
            AKTIFKAN EVAKUASI DARURAT
          </button>
        )}
      </div>

      {/* Modal Aktivasi */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-gray-900 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-600" />
                Konfirmasi Evakuasi
              </h2>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                <p className="text-sm text-red-700 font-semibold">⚠️ Tindakan ini akan:</p>
                <ul className="text-xs text-red-600 mt-1 space-y-0.5 list-disc list-inside">
                  <li>Mengubah status titik kumpul ke SIAGA</li>
                  <li>Mencatat waktu mulai evakuasi</li>
                  <li>Menampilkan peringatan di halaman publik</li>
                </ul>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">Jumlah Jamaah Dievakuasi</label>
                <input
                  type="number" min="0" value={jumlah}
                  onChange={(e) => setJumlah(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">Catatan (opsional)</label>
                <textarea
                  value={catatan} onChange={(e) => setCatatan(e.target.value)} rows={2}
                  placeholder="Alasan aktivasi, kondisi lapangan..."
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="flex gap-3">
                <button onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50">
                  Batal
                </button>
                <button onClick={aktivasi} disabled={loading}
                  className="flex-1 py-2.5 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Siren className="w-4 h-4" />}
                  AKTIFKAN
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Selesai */}
      {showSelesaiModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-gray-900">Akhiri Evakuasi</h2>
              <button onClick={() => setShowSelesaiModal(false)} className="p-1 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">Total Jamaah Dievakuasi</label>
                <input type="number" min="0" value={jumlah}
                  onChange={(e) => setJumlah(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">Catatan Akhir</label>
                <textarea value={catatan} onChange={(e) => setCatatan(e.target.value)} rows={2}
                  placeholder="Situasi akhir, tindakan yang diambil..."
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowSelesaiModal(false)}
                  className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50">
                  Batal
                </button>
                <button onClick={selesai} disabled={loading}
                  className="flex-1 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  Selesai
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
