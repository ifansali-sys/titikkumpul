'use client'

import { useEffect, useState } from 'react'
import { PetaZona, type ZonaData, type MarkerData, type TitikKumpulOption } from '@/components/peta/PetaZona'
import 'leaflet/dist/leaflet.css'

export default function PetaPage() {
  const [tkList, setTkList] = useState<TitikKumpulOption[]>([])
  const [selectedTKId, setSelectedTKId] = useState<string>('')
  const [zonas, setZonas] = useState<ZonaData[]>([])
  const [markers, setMarkers] = useState<MarkerData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/titik-kumpul')
      .then((r) => r.json())
      .then((data: TitikKumpulOption[]) => {
        setTkList(data)
        if (data.length > 0) setSelectedTKId(data[0].id)
      })
  }, [])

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

  return (
    <main className="flex flex-col h-[calc(100vh-56px)]">
      {/* Header + TK selector */}
      <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3 shrink-0">
        <div className="flex-1">
          <h1 className="text-sm font-bold text-gray-900 leading-tight">Peta Zona</h1>
          <p className="text-[11px] text-gray-500">Zona risiko & fasilitas darurat</p>
        </div>
        {tkList.length > 1 && (
          <select
            value={selectedTKId}
            onChange={(e) => setSelectedTKId(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 max-w-[160px]"
          >
            {tkList.map((tk) => (
              <option key={tk.id} value={tk.id}>
                {tk.kode} — {tk.nama}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Peta */}
      <div className="flex-1 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-full bg-gray-50">
            <div className="text-center space-y-2">
              <div className="text-4xl">🗺️</div>
              <p className="text-sm text-gray-500">Memuat peta...</p>
            </div>
          </div>
        ) : (
          <PetaZona
            zonas={zonas}
            markers={markers}
            titikKumpulList={tkList}
            selectedTKId={selectedTKId}
            isAdmin={false}
            height="100%"
          />
        )}
      </div>
    </main>
  )
}
