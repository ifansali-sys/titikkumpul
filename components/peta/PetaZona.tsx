'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { WARNA_ZONA } from '@/lib/utils'

// ======= TIPE =======
export interface ZonaData {
  id: string
  nama: string
  level: 'hijau' | 'kuning' | 'merah'
  geojson: string
  deskripsi?: string | null
  titikKumpulId?: string | null
}

export interface MarkerData {
  id: string
  tipe: string
  nama: string
  lat: number
  lng: number
  deskripsi?: string | null
  titikKumpulId?: string | null
}

export interface TitikKumpulOption {
  id: string
  kode: string
  nama: string
  lat?: number | null
  lng?: number | null
}

interface Props {
  zonas: ZonaData[]
  markers: MarkerData[]
  titikKumpulList: TitikKumpulOption[]
  selectedTKId?: string
  isAdmin?: boolean
  onZonaUpdate?: (id: string, geojson: string) => Promise<void>
  onZonaCreate?: (level: string, nama: string, geojson: string, tkId: string) => Promise<void>
  onZonaDelete?: (id: string) => Promise<void>
  height?: string
}

// ======= IKON WARNA =======
const TIPE_MARKER: Record<string, { emoji: string; color: string; label: string }> = {
  titikKumpul: { emoji: '🏕️', color: '#16a34a', label: 'Titik Kumpul' },
  air:         { emoji: '💧', color: '#2563eb', label: 'Sumber Air' },
  toilet:      { emoji: '🚻', color: '#7c3aed', label: 'Toilet Darurat' },
  demplot:     { emoji: '🌱', color: '#d97706', label: 'Demplot Pangan' },
  laporan:     { emoji: '⚠️', color: '#dc2626', label: 'Laporan Temuan' },
}

// ======= MAP CLICK HANDLER (child of MapContainer) =======
function MapClickCatcher({ onMapClick, useMapEvents }: {
  onMapClick: (lat: number, lng: number) => void
  useMapEvents: any
}) {
  useMapEvents({ click: (e: any) => onMapClick(e.latlng.lat, e.latlng.lng) })
  return null
}

// ======= INNER MAP COMPONENT (hanya diload client-side) =======
function PetaInner({
  zonas, markers, titikKumpulList, selectedTKId,
  isAdmin, onZonaUpdate, onZonaCreate, onZonaDelete, height,
}: Props) {
  const { MapContainer, TileLayer, GeoJSON, Marker, Popup, Polyline, useMapEvents } = require('react-leaflet')
  const L = require('leaflet')

  // Fix Leaflet icon di Next.js
  useEffect(() => {
    delete (L.Icon.Default.prototype as any)._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    })
  }, [L])

  const [layerVis, setLayerVis] = useState({
    hijau: true, kuning: true, merah: true,
    titikKumpul: true, air: true, toilet: true, demplot: true, laporan: true,
  })
  const [nightMode, setNightMode] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [drawingLevel, setDrawingLevel] = useState<'hijau'|'kuning'|'merah'>('hijau')
  const [drawPoints, setDrawPoints] = useState<[number, number][]>([])
  // Tentukan center peta dari TK terpilih atau default
  const selectedTK = titikKumpulList.find((t) => t.id === selectedTKId) ?? titikKumpulList[0]
  const center: [number, number] = selectedTK?.lat && selectedTK?.lng
    ? [selectedTK.lat, selectedTK.lng]
    : [-8.18, 112.42]

  // Buat ikon custom HTML
  function buatIkon(emoji: string, color: string) {
    return L.divIcon({
      html: `<div style="background:${color};color:white;border-radius:50%;width:34px;height:34px;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 2px 6px rgba(0,0,0,0.35);border:2px solid white;">${emoji}</div>`,
      className: '',
      iconSize: [34, 34],
      iconAnchor: [17, 17],
      popupAnchor: [0, -20],
    })
  }

  // Style polygon zona
  function zonStyle(level: string) {
    const color = WARNA_ZONA[level as keyof typeof WARNA_ZONA] ?? '#888'
    return { color, fillColor: color, fillOpacity: 0.25, weight: 2.5, dashArray: level === 'merah' ? '6 4' : undefined }
  }

  // Filter zona & marker sesuai TK terpilih
  const zonaFiltered = zonas.filter((z) => !selectedTKId || z.titikKumpulId === selectedTKId)
  const markerFiltered = markers.filter((m) => !selectedTKId || m.titikKumpulId === selectedTKId)

  // Rute evakuasi: dari titik kumpul utama ke titik evakuasi 1 & 2
  const titikUtama = markerFiltered.find((m) => m.tipe === 'titikKumpul' && m.nama.includes('Utama'))
  const titikEvakuasi = markerFiltered.filter((m) => m.tipe === 'titikKumpul' && m.nama.includes('Evakuasi'))

  // Tile layer: normal vs malam
  const tileUrl = nightMode
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
  const tileAttr = nightMode
    ? '© CartoDB © OpenStreetMap contributors'
    : '© OpenStreetMap contributors'

  function toggleLayer(key: keyof typeof layerVis) {
    setLayerVis((v) => ({ ...v, [key]: !v[key] }))
  }

  return (
    <div className="relative flex flex-col" style={{ height: height ?? '70vh' }}>
      {/* Panel kontrol */}
      <div className="absolute top-3 right-3 z-[1000] flex flex-col gap-2">
        {/* Mode malam */}
        <button
          onClick={() => setNightMode(!nightMode)}
          className={`w-10 h-10 rounded-xl shadow-lg flex items-center justify-center text-lg transition-all ${nightMode ? 'bg-gray-800 text-yellow-300' : 'bg-white text-gray-700'}`}
          title="Mode malam"
        >
          {nightMode ? '☀️' : '🌙'}
        </button>

        {/* Toggle layer panel */}
        <LayerPanel layerVis={layerVis} onToggle={toggleLayer} nightMode={nightMode} />

        {/* Admin: tombol edit */}
        {isAdmin && (
          <button
            onClick={() => { setEditMode(!editMode); setDrawPoints([]) }}
            className={`w-10 h-10 rounded-xl shadow-lg flex items-center justify-center text-lg transition-all ${editMode ? 'bg-orange-500 text-white' : 'bg-white text-gray-700'}`}
            title="Mode edit zona"
          >
            ✏️
          </button>
        )}
      </div>

      {/* Panel edit polygon */}
      {isAdmin && editMode && (
        <PolygonEditorPanel
          drawingLevel={drawingLevel}
          setDrawingLevel={setDrawingLevel}
          drawPoints={drawPoints}
          onClear={() => setDrawPoints([])}
          onSave={async (nama) => {
            if (drawPoints.length < 3 || !onZonaCreate || !selectedTKId) return
            const coords = [...drawPoints, drawPoints[0]]
            const geojson = JSON.stringify({
              type: 'Feature',
              properties: { level: drawingLevel },
              geometry: { type: 'Polygon', coordinates: [coords.map(([lat, lng]) => [lng, lat])] },
            })
            await onZonaCreate(drawingLevel, nama, geojson, selectedTKId)
            setDrawPoints([])
            setEditMode(false)
          }}
          nightMode={nightMode}
        />
      )}

      <MapContainer
        center={center}
        zoom={15}
        style={{ flex: 1 }}
        className="z-0 rounded-b-xl"
      >
        <TileLayer url={tileUrl} attribution={tileAttr} />
        {isAdmin && editMode && (
          <MapClickCatcher onMapClick={(lat, lng) => setDrawPoints((pts) => [...pts, [lat, lng]])} useMapEvents={useMapEvents} />
        )}

        {/* Polygon zona */}
        {zonaFiltered.map((zona) => {
          if (!layerVis[zona.level as keyof typeof layerVis]) return null
          try {
            const geojsonData = JSON.parse(zona.geojson)
            return (
              <GeoJSON
                key={zona.id}
                data={geojsonData}
                style={zonStyle(zona.level)}
              >
                <Popup>
                  <div className="text-sm space-y-1 min-w-[160px]">
                    <div className="flex items-center gap-2 font-semibold">
                      <span style={{ color: WARNA_ZONA[zona.level as keyof typeof WARNA_ZONA] }}>⬛</span>
                      {zona.nama}
                    </div>
                    {zona.deskripsi && <p className="text-gray-600 text-xs">{zona.deskripsi}</p>}
                    {isAdmin && (
                      <button
                        onClick={() => onZonaDelete?.(zona.id)}
                        className="text-xs text-red-600 hover:underline block"
                      >
                        Hapus zona ini
                      </button>
                    )}
                  </div>
                </Popup>
              </GeoJSON>
            )
          } catch { return null }
        })}

        {/* Marker */}
        {markerFiltered.map((m) => {
          const info = TIPE_MARKER[m.tipe] ?? { emoji: '📍', color: '#666', label: m.tipe }
          if (!layerVis[m.tipe as keyof typeof layerVis]) return null
          return (
            <Marker key={m.id} position={[m.lat, m.lng]} icon={buatIkon(info.emoji, info.color)}>
              <Popup>
                <div className="text-sm space-y-1 min-w-[160px]">
                  <p className="font-semibold">{m.nama}</p>
                  <p className="text-xs text-gray-500">{info.label}</p>
                  {m.deskripsi && <p className="text-gray-600 text-xs">{m.deskripsi}</p>}
                </div>
              </Popup>
            </Marker>
          )
        })}

        {/* Rute evakuasi */}
        {titikUtama && titikEvakuasi.map((te) => (
          <Polyline
            key={te.id}
            positions={[[titikUtama.lat, titikUtama.lng], [te.lat, te.lng]]}
            color="#f97316"
            weight={3}
            dashArray="8 6"
            opacity={0.85}
          />
        ))}

        {/* Preview polygon saat menggambar */}
        {isAdmin && editMode && drawPoints.length > 0 && (
          <>
            {drawPoints.map(([lat, lng], i) => (
              <Marker
                key={`dp-${i}`}
                position={[lat, lng]}
                icon={L.divIcon({
                  html: `<div style="background:#f97316;border-radius:50%;width:12px;height:12px;border:2px solid white;"></div>`,
                  className: '',
                  iconSize: [12, 12],
                  iconAnchor: [6, 6],
                })}
              />
            ))}
            {drawPoints.length >= 2 && (
              <Polyline
                positions={[...drawPoints, drawPoints[0]]}
                color={WARNA_ZONA[drawingLevel]}
                weight={2}
                dashArray="5 5"
              />
            )}
          </>
        )}
      </MapContainer>
    </div>
  )
}

// ======= LAYER PANEL =======
function LayerPanel({
  layerVis, onToggle, nightMode,
}: {
  layerVis: Record<string, boolean>
  onToggle: (k: any) => void
  nightMode: boolean
}) {
  const [open, setOpen] = useState(false)

  const LAYERS = [
    { key: 'hijau',       label: 'Zona Aman',     color: '#22c55e' },
    { key: 'kuning',      label: 'Zona Siaga',    color: '#eab308' },
    { key: 'merah',       label: 'Zona Larangan', color: '#ef4444' },
    { key: 'titikKumpul', label: 'Titik Kumpul',  color: '#16a34a' },
    { key: 'air',         label: 'Sumber Air',    color: '#2563eb' },
    { key: 'toilet',      label: 'Toilet',        color: '#7c3aed' },
    { key: 'demplot',     label: 'Demplot',       color: '#d97706' },
    { key: 'laporan',     label: 'Laporan',       color: '#dc2626' },
  ]

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className={`w-10 h-10 rounded-xl shadow-lg flex items-center justify-center text-lg transition-all ${nightMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-700'}`}
        title="Toggle layer"
      >
        🗺️
      </button>
      {open && (
        <div className={`absolute top-0 right-12 rounded-xl shadow-xl p-3 space-y-1.5 w-44 ${nightMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'}`}>
          <p className="text-xs font-semibold mb-2 opacity-60">TAMPILKAN LAYER</p>
          {LAYERS.map(({ key, label, color }) => (
            <label key={key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={layerVis[key] ?? true}
                onChange={() => onToggle(key as any)}
                className="rounded"
              />
              <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ background: color }} />
              <span className="text-xs">{label}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

// ======= POLYGON EDITOR PANEL =======
function PolygonEditorPanel({
  drawingLevel, setDrawingLevel, drawPoints, onClear, onSave, nightMode,
}: {
  drawingLevel: 'hijau' | 'kuning' | 'merah'
  setDrawingLevel: (v: 'hijau'|'kuning'|'merah') => void
  drawPoints: [number, number][]
  onClear: () => void
  onSave: (nama: string) => void
  nightMode: boolean
}) {
  const [nama, setNama] = useState('')

  return (
    <div className={`absolute bottom-16 left-3 z-[1000] rounded-xl shadow-xl p-3 w-64 space-y-3 ${nightMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'}`}>
      <p className="text-xs font-semibold">✏️ GAMBAR ZONA BARU</p>
      <p className="text-xs opacity-70">Klik pada peta untuk menambahkan titik polygon</p>

      <div className="flex gap-2">
        {(['hijau', 'kuning', 'merah'] as const).map((lvl) => (
          <button
            key={lvl}
            onClick={() => setDrawingLevel(lvl)}
            className={`flex-1 h-8 rounded-lg text-xs font-semibold border-2 transition-all ${
              drawingLevel === lvl ? 'opacity-100 scale-105' : 'opacity-50'
            }`}
            style={{
              background: WARNA_ZONA[lvl] + '30',
              borderColor: WARNA_ZONA[lvl],
              color: drawingLevel === lvl ? WARNA_ZONA[lvl] : '#666',
            }}
          >
            {lvl}
          </button>
        ))}
      </div>

      <p className="text-xs opacity-60">{drawPoints.length} titik ditambahkan{drawPoints.length >= 3 ? ' ✓' : ` (min. 3)`}</p>

      <input
        value={nama}
        onChange={(e) => setNama(e.target.value)}
        placeholder="Nama zona..."
        className={`w-full text-xs px-2 py-1.5 rounded-lg border ${nightMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}
      />

      <div className="flex gap-2">
        <button
          onClick={onClear}
          className="flex-1 h-8 rounded-lg text-xs bg-gray-100 text-gray-700 hover:bg-gray-200"
        >
          Reset
        </button>
        <button
          disabled={drawPoints.length < 3 || !nama.trim()}
          onClick={() => onSave(nama.trim())}
          className="flex-1 h-8 rounded-lg text-xs bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40"
        >
          Simpan
        </button>
      </div>
    </div>
  )
}

// ======= EXPORT: Dynamic import wrapper =======
export const PetaZona = dynamic(
  () => Promise.resolve(PetaInner),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center bg-gray-100 rounded-xl animate-pulse" style={{ height: '70vh' }}>
        <div className="text-center space-y-2">
          <div className="text-4xl">🗺️</div>
          <p className="text-sm text-gray-500">Memuat peta...</p>
        </div>
      </div>
    ),
  }
)
