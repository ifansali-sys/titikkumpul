'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Send, Loader2, ChevronDown, ChevronUp } from 'lucide-react'
import { PushSubscribe } from '@/components/pwa/push-subscribe'

interface TKOption { id: string; kode: string; nama: string }

const KATEGORI = ['umum', 'evakuasi', 'laporan', 'cuaca', 'pangan']

export function NotifikasiAdminPanel({ tkList }: { tkList: TKOption[] }) {
  const [open, setOpen]           = useState(false)
  const [judul, setJudul]         = useState('')
  const [isi, setIsi]             = useState('')
  const [kategori, setKategori]   = useState('umum')
  const [tkId, setTkId]           = useState('')
  const [sendPush, setSendPush]   = useState(true)
  const [loading, setLoading]     = useState(false)

  async function kirim() {
    if (!judul.trim() || !isi.trim()) { toast.error('Judul dan isi wajib diisi'); return }
    setLoading(true)
    try {
      const endpoint = sendPush ? '/api/notifikasi/send' : '/api/notifikasi'
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ judul, isi, kategori, titikKumpulId: tkId || undefined }),
      })
      if (!res.ok) { toast.error('Gagal mengirim notifikasi'); return }
      const data = await res.json()
      if (sendPush && data.sent !== undefined) {
        toast.success(`Notifikasi terkirim ke ${data.sent} perangkat`)
      } else {
        toast.success('Notifikasi disimpan')
      }
      setJudul(''); setIsi(''); setKategori('umum'); setTkId('')
      setOpen(false)
      window.location.reload()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
      >
        <span className="flex items-center gap-2">
          <Send className="w-4 h-4 text-emerald-600" />
          Kirim Notifikasi Baru
        </span>
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {open && (
        <div className="px-4 pb-4 pt-1 border-t border-gray-100 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1 col-span-2">
              <label className="text-xs font-medium text-gray-600">Judul</label>
              <input value={judul} onChange={(e) => setJudul(e.target.value)} placeholder="Judul notifikasi..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-600">Kategori</label>
              <select value={kategori} onChange={(e) => setKategori(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                {KATEGORI.map((k) => <option key={k} value={k} className="capitalize">{k}</option>)}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-600">Titik Kumpul (kosong = semua)</label>
              <select value={tkId} onChange={(e) => setTkId(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="">— Semua TK —</option>
                {tkList.map((tk) => <option key={tk.id} value={tk.id}>{tk.kode}</option>)}
              </select>
            </div>

            <div className="col-span-2 space-y-1">
              <label className="text-xs font-medium text-gray-600">Isi</label>
              <textarea value={isi} onChange={(e) => setIsi(e.target.value)} rows={2}
                placeholder="Isi pesan..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={sendPush} onChange={(e) => setSendPush(e.target.checked)}
                className="rounded" />
              <span className="text-xs text-gray-600">Kirim push notification ke perangkat terdaftar</span>
            </label>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1">
              <PushSubscribe />
            </div>
            <button onClick={kirim} disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Kirim
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
