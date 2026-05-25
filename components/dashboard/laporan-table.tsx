'use client'

import { useEffect, useState, useCallback } from 'react'
import { toast } from 'sonner'
import { Loader2, ChevronLeft, ChevronRight, Image as ImageIcon, MapPin, X } from 'lucide-react'
import { JENIS_LAPORAN, LABEL_STATUS_LAPORAN, LABEL_URGENSI, formatTanggal } from '@/lib/utils'

interface Laporan {
  id: string
  jenis: string
  urgensi: string
  status: string
  deskripsi?: string | null
  lokasi?: string | null
  lat?: number | null
  lng?: number | null
  foto?: string | null
  panjang?: number | null
  lebar?: number | null
  dalam?: number | null
  createdAt: string
  titikKumpulId?: string | null
  pelapor?: { nama: string | null; hp: string | null } | null
}

const URGENSI_COLOR: Record<string, string> = {
  rendah: 'bg-green-100 text-green-700',
  sedang: 'bg-yellow-100 text-yellow-700',
  tinggi: 'bg-red-100 text-red-700',
}

const STATUS_COLOR: Record<string, string> = {
  baru:         'bg-gray-100 text-gray-700',
  diverifikasi: 'bg-blue-100 text-blue-700',
  ditangani:    'bg-orange-100 text-orange-700',
  dipantau:     'bg-purple-100 text-purple-700',
  selesai:      'bg-emerald-100 text-emerald-700',
}

const STATUS_OPTS = Object.entries(LABEL_STATUS_LAPORAN) as [string, string][]

interface Props {
  titikKumpulId?: string
  isAdmin: boolean
}

export function LaporanTable({ titikKumpulId, isAdmin }: Props) {
  const [items, setItems]         = useState<Laporan[]>([])
  const [total, setTotal]         = useState(0)
  const [page, setPage]           = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading]     = useState(true)
  const [filterStatus, setFilterStatus]   = useState('')
  const [filterUrgensi, setFilterUrgensi] = useState('')
  const [filterJenis, setFilterJenis]     = useState('')
  const [detail, setDetail]       = useState<Laporan | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    if (titikKumpulId) params.set('titikKumpulId', titikKumpulId)
    if (filterStatus)  params.set('status', filterStatus)
    if (filterUrgensi) params.set('urgensi', filterUrgensi)
    if (filterJenis)   params.set('jenis', filterJenis)

    const res = await fetch(`/api/laporan?${params}`)
    if (!res.ok) { setLoading(false); return }
    const data = await res.json()
    setItems(data.items)
    setTotal(data.total)
    setTotalPages(data.totalPages)
    setLoading(false)
  }, [page, titikKumpulId, filterStatus, filterUrgensi, filterJenis])

  useEffect(() => { load() }, [load])
  useEffect(() => { setPage(1) }, [filterStatus, filterUrgensi, filterJenis])

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id)
    const res = await fetch(`/api/laporan/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (!res.ok) { toast.error('Gagal memperbarui status'); setUpdatingId(null); return }
    const updated: Laporan = await res.json()
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: updated.status } : i)))
    if (detail?.id === id) setDetail({ ...detail, status: updated.status })
    toast.success('Status diperbarui')
    setUpdatingId(null)
  }

  async function hapus(id: string) {
    if (!confirm('Hapus laporan ini?')) return
    const res = await fetch(`/api/laporan/${id}`, { method: 'DELETE' })
    if (!res.ok) { toast.error('Gagal menghapus'); return }
    setItems((prev) => prev.filter((i) => i.id !== id))
    setDetail(null)
    toast.success('Laporan dihapus')
  }

  function labelJenis(val: string) {
    return JENIS_LAPORAN.find((j) => j.value === val)?.label ?? val
  }

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div className="flex flex-wrap gap-2">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">Semua Status</option>
          {STATUS_OPTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>

        <select
          value={filterUrgensi}
          onChange={(e) => setFilterUrgensi(e.target.value)}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">Semua Urgensi</option>
          {Object.entries(LABEL_URGENSI).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>

        <select
          value={filterJenis}
          onChange={(e) => setFilterJenis(e.target.value)}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">Semua Jenis</option>
          {JENIS_LAPORAN.map((j) => <option key={j.value} value={j.value}>{j.label}</option>)}
        </select>

        <span className="ml-auto text-xs text-gray-500 self-center">{total} laporan</span>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-4xl mb-2">📋</p>
          <p className="text-sm">Belum ada laporan</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-gray-100 rounded-xl p-3.5 flex gap-3 cursor-pointer hover:shadow-sm transition-shadow"
              onClick={() => setDetail(item)}
            >
              {/* Foto thumbnail */}
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 shrink-0 flex items-center justify-center">
                {item.foto
                  ? <img src={item.foto} alt="foto" className="w-full h-full object-cover" />
                  : <ImageIcon className="w-5 h-5 text-gray-300" />
                }
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-gray-900 leading-tight">{labelJenis(item.jenis)}</p>
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 ${URGENSI_COLOR[item.urgensi] ?? 'bg-gray-100 text-gray-600'}`}>
                    {LABEL_URGENSI[item.urgensi as keyof typeof LABEL_URGENSI] ?? item.urgensi}
                  </span>
                </div>
                {item.deskripsi && (
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{item.deskripsi}</p>
                )}
                <div className="flex items-center gap-3 mt-1.5">
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${STATUS_COLOR[item.status] ?? 'bg-gray-100 text-gray-600'}`}>
                    {LABEL_STATUS_LAPORAN[item.status as keyof typeof LABEL_STATUS_LAPORAN] ?? item.status}
                  </span>
                  <span className="text-[10px] text-gray-400">{formatTanggal(item.createdAt)}</span>
                  {item.lokasi && (
                    <span className="text-[10px] text-gray-400 flex items-center gap-0.5 truncate max-w-[100px]">
                      <MapPin className="w-2.5 h-2.5" />{item.lokasi}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs text-gray-600">Hal {page} / {totalPages}</span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Detail modal */}
      {detail && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setDetail(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between rounded-t-2xl">
              <h2 className="font-bold text-gray-900">{labelJenis(detail.jenis)}</h2>
              <button onClick={() => setDetail(null)} className="p-1 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {/* Foto */}
              {detail.foto && (
                <img src={detail.foto} alt="foto temuan" className="w-full rounded-xl object-cover max-h-56" />
              )}

              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${URGENSI_COLOR[detail.urgensi] ?? ''}`}>
                  Urgensi: {LABEL_URGENSI[detail.urgensi as keyof typeof LABEL_URGENSI] ?? detail.urgensi}
                </span>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${STATUS_COLOR[detail.status] ?? ''}`}>
                  {LABEL_STATUS_LAPORAN[detail.status as keyof typeof LABEL_STATUS_LAPORAN] ?? detail.status}
                </span>
              </div>

              {/* Info */}
              <div className="space-y-2 text-sm">
                {detail.deskripsi && (
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase">Deskripsi</p>
                    <p className="text-gray-700 mt-0.5">{detail.deskripsi}</p>
                  </div>
                )}
                {detail.lokasi && (
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase">Lokasi</p>
                    <p className="text-gray-700 mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />{detail.lokasi}
                    </p>
                  </div>
                )}
                {(detail.panjang || detail.lebar || detail.dalam) && (
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase">Dimensi</p>
                    <p className="text-gray-700 mt-0.5">
                      {[
                        detail.panjang && `P: ${detail.panjang}m`,
                        detail.lebar   && `L: ${detail.lebar}m`,
                        detail.dalam   && `D: ${detail.dalam}m`,
                      ].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                )}
                {detail.pelapor?.nama && (
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase">Pelapor</p>
                    <p className="text-gray-700 mt-0.5">{detail.pelapor.nama}
                      {detail.pelapor.hp && <span className="text-gray-400 ml-1">({detail.pelapor.hp})</span>}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase">Dilaporkan</p>
                  <p className="text-gray-700 mt-0.5">{formatTanggal(detail.createdAt, true)}</p>
                </div>
              </div>

              {/* Update status */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase">Ubah Status</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {STATUS_OPTS.map(([v, l]) => (
                    <button
                      key={v}
                      disabled={detail.status === v || updatingId === detail.id}
                      onClick={() => updateStatus(detail.id, v)}
                      className={`py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                        detail.status === v
                          ? STATUS_COLOR[v] + ' border-transparent'
                          : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                      } disabled:opacity-50`}
                    >
                      {updatingId === detail.id && detail.status !== v
                        ? <Loader2 className="w-3 h-3 animate-spin mx-auto" />
                        : l
                      }
                    </button>
                  ))}
                </div>
              </div>

              {/* Hapus (admin only) */}
              {isAdmin && (
                <button
                  onClick={() => hapus(detail.id)}
                  className="w-full py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl border border-red-100 font-medium transition-colors"
                >
                  Hapus Laporan
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
