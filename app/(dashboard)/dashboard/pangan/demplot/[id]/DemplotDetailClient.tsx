'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { FlaskConical, ChevronDown, ChevronUp, Trash2 } from 'lucide-react'
import { UjiTanahForm } from '@/components/pangan/uji-tanah-form'
import { RekomendasiCard } from '@/components/pangan/rekomendasi-card'
import { formatTanggal } from '@/lib/utils'
import { rekomendasiTanah } from '@/lib/rekomendasi-tanah'
import type { HasilRekomendasi } from '@/lib/rekomendasi-tanah'

interface UjiItem {
  id: string
  tanggalUji: string
  pH?: number | null
  cOrganik?: number | null
  nTotal?: number | null
  pTersedia?: number | null
  kTersedia?: number | null
  tekstur?: string | null
  sampelOleh?: string | null
  rekomendasi?: string | null
}

interface Props {
  demplotId: string
  ujiTanahList: UjiItem[]
  isAdmin: boolean
}

export function DemplotDetailClient({ demplotId, ujiTanahList: initialList, isAdmin }: Props) {
  const [list, setList]         = useState<UjiItem[]>(initialList)
  const [showForm, setShowForm] = useState(false)
  const [latestRek, setLatestRek] = useState<HasilRekomendasi | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  function handleNewUji(rek: HasilRekomendasi) {
    setLatestRek(rek)
    setShowForm(false)
    // Reload page to get fresh list
    window.location.reload()
  }

  async function hapusUji(id: string) {
    if (!confirm('Hapus data uji tanah ini?')) return
    const res = await fetch(`/api/uji-tanah/${id}`, { method: 'DELETE' })
    if (!res.ok) { toast.error('Gagal menghapus'); return }
    setList((prev) => prev.filter((u) => u.id !== id))
    toast.success('Data uji tanah dihapus')
  }

  function parseRek(item: UjiItem): HasilRekomendasi | null {
    if (!item.rekomendasi) return null
    try { return JSON.parse(item.rekomendasi) } catch { return null }
  }

  return (
    <div className="space-y-4">
      {/* Latest rekomendasi if just submitted */}
      {latestRek && (
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">Rekomendasi Baru</p>
          <RekomendasiCard data={latestRek} />
        </div>
      )}

      {/* Add uji tanah */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <button
          onClick={() => setShowForm(!showForm)}
          className="w-full flex items-center justify-between px-4 py-3.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <span className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-blue-600" />
            Input Uji Tanah Baru
          </span>
          {showForm ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showForm && (
          <div className="px-4 pb-4 border-t border-gray-100">
            <div className="pt-4">
              <UjiTanahForm demplotId={demplotId} onSuccess={handleNewUji} />
            </div>
          </div>
        )}
      </div>

      {/* Riwayat uji tanah */}
      {list.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-gray-700">Riwayat Uji Tanah ({list.length})</p>
          {list.map((u) => {
            const rek = parseRek(u)
            const isOpen = expandedId === u.id
            return (
              <div key={u.id} className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                <div
                  className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50"
                  onClick={() => setExpandedId(isOpen ? null : u.id)}
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Uji: {formatTanggal(u.tanggalUji)}
                    </p>
                    <p className="text-xs text-gray-400">
                      {[
                        u.pH !== null && u.pH !== undefined && `pH ${u.pH}`,
                        u.cOrganik !== null && u.cOrganik !== undefined && `C-org ${u.cOrganik}%`,
                        u.tekstur,
                        u.sampelOleh && `oleh ${u.sampelOleh}`,
                      ].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {rek && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        rek.level === 'baik' ? 'bg-emerald-100 text-emerald-700' :
                        rek.level === 'perlu_intervensi' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {rek.level === 'baik' ? 'Baik' : rek.level === 'perlu_intervensi' ? 'Intervensi' : 'Tidak Layak'}
                      </span>
                    )}
                    {isOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                  </div>
                </div>

                {isOpen && (
                  <div className="px-4 pb-4 border-t border-gray-100 space-y-3 pt-3">
                    {/* Parameter grid */}
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {[
                        { label: 'pH',         val: u.pH },
                        { label: 'C-Organik',  val: u.cOrganik   !== null && u.cOrganik   !== undefined ? `${u.cOrganik}%`   : null },
                        { label: 'N Total',    val: u.nTotal      !== null && u.nTotal      !== undefined ? `${u.nTotal}%`     : null },
                        { label: 'P Tersedia', val: u.pTersedia   !== null && u.pTersedia   !== undefined ? `${u.pTersedia} ppm` : null },
                        { label: 'K Tersedia', val: u.kTersedia   !== null && u.kTersedia   !== undefined ? `${u.kTersedia} ppm` : null },
                        { label: 'Tekstur',    val: u.tekstur },
                      ].map(({ label, val }) => val !== null && val !== undefined ? (
                        <div key={label} className="bg-gray-50 rounded-lg p-2">
                          <p className="text-gray-400 text-[10px]">{label}</p>
                          <p className="font-semibold text-gray-800">{val}</p>
                        </div>
                      ) : null)}
                    </div>

                    {rek && <RekomendasiCard data={rek} />}

                    {isAdmin && (
                      <button onClick={() => hapusUji(u.id)}
                        className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700">
                        <Trash2 className="w-3.5 h-3.5" /> Hapus data uji ini
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
