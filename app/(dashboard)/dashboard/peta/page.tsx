'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'
import { PetaZona, type ZonaData, type MarkerData, type TitikKumpulOption } from '@/components/peta/PetaZona'
import 'leaflet/dist/leaflet.css'

export default function DashboardPetaPage() {
  const { data: session } = useSession()
  const role = (session?.user as any)?.role
  const sessionTKId = (session?.user as any)?.titikKumpulId
  const isAdmin = role === 'admin'

  const [tkList, setTkList] = useState<TitikKumpulOption[]>([])
  const [selectedTKId, setSelectedTKId] = useState<string>('')
  const [zonas, setZonas] = useState<ZonaData[]>([])
  const [markers, setMarkers] = useState<MarkerData[]>([])
  const [loading, setLoading] = useState(true)

  // Load titik kumpul list
  useEffect(() => {
    fetch('/api/titik-kumpul')
      .then((r) => r.json())
      .then((data: TitikKumpulOption[]) => {
        setTkList(data)
        const initial = sessionTKId ?? (data.length > 0 ? data[0].id : '')
        setSelectedTKId(initial)
      })
  }, [sessionTKId])

  // Load zona + marker when TK changes
  useEffect(() => {
    if (!selectedTKId) return
    setLoading(true)
    Promise.all([
      fetch(`/api/zona?titikKumpulId=${selectedTKId}`).then((r) => r.json()),
      fetch(`/api/marker?titikKumpulId=${selectedTKId}`).then((r) => r.json()),
    ]).then(([z, m]) => {
      setZonas(z)
      setMarkers(m)
      setLoading(false)
    })
  }, [selectedTKId])

  async function handleZonaCreate(level: string, nama: string, geojson: string, tkId: string) {
    const res = await fetch('/api/zona', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nama, level, geojson, titikKumpulId: tkId }),
    })
    if (!res.ok) { toast.error('Gagal menyimpan zona'); return }
    const created: ZonaData = await res.json()
    setZonas((prev) => [...prev, created])
    toast.success(`Zona ${nama} berhasil ditambahkan`)
  }

  async function handleZonaUpdate(id: string, geojson: string) {
    const res = await fetch(`/api/zona/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ geojson }),
    })
    if (!res.ok) { toast.error('Gagal memperbarui zona'); return }
    const updated: ZonaData = await res.json()
    setZonas((prev) => prev.map((z) => (z.id === id ? updated : z)))
    toast.success('Zona diperbarui')
  }

  async function handleZonaDelete(id: string) {
    const res = await fetch(`/api/zona/${id}`, { method: 'DELETE' })
    if (!res.ok) { toast.error('Gagal menghapus zona'); return }
    setZonas((prev) => prev.filter((z) => z.id !== id))
    toast.success('Zona dihapus')
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] -mx-4 -mt-4">
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3 shrink-0">
        <div className="flex-1">
          <h1 className="text-base font-bold text-gray-900">Peta Zona & Marker</h1>
          {isAdmin && (
            <p className="text-xs text-gray-500">Klik ✏️ untuk menggambar zona baru pada peta</p>
          )}
        </div>

        {/* TK selector — admin sees all, koordinator fixed */}
        {isAdmin && tkList.length > 1 ? (
          <select
            value={selectedTKId}
            onChange={(e) => setSelectedTKId(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 max-w-[200px]"
          >
            {tkList.map((tk) => (
              <option key={tk.id} value={tk.id}>
                {tk.kode} — {tk.nama}
              </option>
            ))}
          </select>
        ) : (
          <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-lg font-medium">
            {tkList.find((t) => t.id === selectedTKId)?.nama ?? '—'}
          </span>
        )}
      </div>

      {/* Peta */}
      <div className="flex-1 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-full bg-gray-50">
            <div className="text-center space-y-2">
              <div className="text-4xl animate-pulse">🗺️</div>
              <p className="text-sm text-gray-500">Memuat peta...</p>
            </div>
          </div>
        ) : (
          <PetaZona
            zonas={zonas}
            markers={markers}
            titikKumpulList={tkList}
            selectedTKId={selectedTKId}
            isAdmin={isAdmin}
            onZonaCreate={handleZonaCreate}
            onZonaUpdate={handleZonaUpdate}
            onZonaDelete={handleZonaDelete}
            height="100%"
          />
        )}
      </div>
    </div>
  )
}
