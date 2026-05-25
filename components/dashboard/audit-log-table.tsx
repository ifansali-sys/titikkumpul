'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'

interface AuditLogItem {
  id: string
  aksi: string
  entitas: string
  entitasId?: string
  olehNama?: string
  data?: string
  createdAt: string
}

const AKSI_COLOR: Record<string, string> = {
  EVAKUASI_AKTIVASI: 'bg-red-100 text-red-700',
  EVAKUASI_SELESAI:  'bg-green-100 text-green-700',
  EVAKUASI_UPDATE:   'bg-blue-100 text-blue-700',
  LAPORAN_UPDATE:    'bg-yellow-100 text-yellow-700',
}

export function AuditLogTable() {
  const [items, setItems]     = useState<AuditLogItem[]>([])
  const [total, setTotal]     = useState(0)
  const [page, setPage]       = useState(1)
  const [pages, setPages]     = useState(1)
  const [loading, setLoading] = useState(true)
  const [entitas, setEntitas] = useState('')

  async function load(p: number, ent: string) {
    setLoading(true)
    try {
      const url = new URL('/api/audit-log', window.location.origin)
      url.searchParams.set('page', String(p))
      if (ent) url.searchParams.set('entitas', ent)
      const res = await fetch(url.toString())
      const json = await res.json()
      setItems(json.items ?? [])
      setTotal(json.total ?? 0)
      setPages(json.totalPages ?? 1)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(page, entitas) }, [page, entitas])

  function handleEntitas(e: React.ChangeEvent<HTMLSelectElement>) {
    setEntitas(e.target.value)
    setPage(1)
  }

  return (
    <Card>
      <CardContent className="p-0">
        {/* Filter bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b">
          <label className="text-sm text-gray-600">Filter entitas:</label>
          <select
            value={entitas}
            onChange={handleEntitas}
            className="text-sm border rounded px-2 py-1 bg-white"
          >
            <option value="">Semua</option>
            <option value="EvakuasiLog">EvakuasiLog</option>
            <option value="Laporan">Laporan</option>
          </select>
          <span className="ml-auto text-xs text-gray-400">{total.toLocaleString('id-ID')} entri</span>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        ) : items.length === 0 ? (
          <p className="text-center text-sm text-gray-400 py-8">Belum ada log aktivitas</p>
        ) : (
          <div className="divide-y text-sm">
            {items.map(item => (
              <div key={item.id} className="px-4 py-3 flex flex-wrap items-start gap-2">
                <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${AKSI_COLOR[item.aksi] ?? 'bg-gray-100 text-gray-700'}`}>
                  {item.aksi}
                </span>
                <span className="text-gray-600">{item.entitas}</span>
                {item.entitasId && (
                  <span className="font-mono text-xs text-gray-400">{item.entitasId.slice(0, 8)}…</span>
                )}
                {item.olehNama && (
                  <span className="text-gray-700">oleh <strong>{item.olehNama}</strong></span>
                )}
                <span className="ml-auto text-xs text-gray-400">
                  {new Date(item.createdAt).toLocaleString('id-ID', {
                    day: '2-digit', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <Button
              variant="outline" size="sm"
              disabled={page <= 1 || loading}
              onClick={() => setPage(p => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-gray-600">Halaman {page} / {pages}</span>
            <Button
              variant="outline" size="sm"
              disabled={page >= pages || loading}
              onClick={() => setPage(p => p + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
