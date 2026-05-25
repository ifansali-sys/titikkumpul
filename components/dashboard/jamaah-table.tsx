'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, ChevronLeft, ChevronRight, Users, MapPin, Phone, Clock } from 'lucide-react'
import { formatTanggal } from '@/lib/utils'

const KONDISI_LABEL: Record<string, string> = {
  lansia: 'Lansia', hamil: 'Ibu Hamil', balita: 'Balita',
  sakit: 'Butuh Medis', disabilitas: 'Disabilitas',
}

interface JamaahData {
  id: string
  nama: string
  nik: string | null
  asalRT: string | null
  asalRW: string | null
  jumlahKeluarga: number
  kondisiKhusus: string | null
  hp: string | null
  waktuCheckin: string
  titikKumpul: { nama: string; kode: string } | null
}

interface TKOption { id: string; nama: string; kode: string }

interface Props {
  role: string
  titikKumpulId?: string
  titikKumpulList: TKOption[]
}

export function JamaahTable({ role, titikKumpulId, titikKumpulList }: Props) {
  const [data, setData] = useState<JamaahData[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState('')
  const [filterTK, setFilterTK] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    if (search) params.set('search', search)
    if (filterTK) params.set('titikKumpulId', filterTK)

    const res = await fetch(`/api/jamaah?${params}`)
    if (res.ok) {
      const json = await res.json()
      setData(json.data)
      setTotal(json.total)
      setTotalPages(json.totalPages)
    }
    setLoading(false)
  }, [page, search, filterTK])

  useEffect(() => { fetchData() }, [fetchData])

  // Debounce search
  useEffect(() => {
    setPage(1)
  }, [search, filterTK])

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        {/* Toolbar */}
        <div className="flex gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[160px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Cari nama atau HP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10"
            />
          </div>

          {role === 'admin' && titikKumpulList.length > 0 && (
            <Select value={filterTK} onValueChange={(v) => setFilterTK(v === 'all' ? '' : (v ?? ''))}>
              <SelectTrigger className="h-10 w-44">
                <SelectValue placeholder="Semua lokasi" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua lokasi</SelectItem>
                {titikKumpulList.map((tk) => (
                  <SelectItem key={tk.id} value={tk.id}>{tk.kode} — {tk.nama}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <div className="flex items-center text-sm text-gray-500 ml-auto">
            <Users className="w-4 h-4 mr-1" />
            <span className="font-medium text-gray-800">{total}</span>
            <span className="ml-1">jamaah</span>
          </div>
        </div>

        {/* List jamaah */}
        {loading ? (
          <div className="space-y-2">
            {[1,2,3].map((i) => (
              <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Belum ada jamaah terdaftar</p>
          </div>
        ) : (
          <div className="space-y-2">
            {data.map((j) => {
              const kondisiList: string[] = j.kondisiKhusus
                ? (() => { try { return JSON.parse(j.kondisiKhusus!); } catch { return [] } })()
                : []

              return (
                <div key={j.id} className="border border-gray-200 rounded-xl p-3 hover:border-emerald-200 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-gray-900">{j.nama}</span>
                        {kondisiList.map((k) => (
                          <Badge key={k} className="text-[10px] bg-orange-100 text-orange-700 px-1.5 py-0.5">
                            {KONDISI_LABEL[k] ?? k}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
                        {(j.asalRT || j.asalRW) && (
                          <span className="text-xs text-gray-500">
                            RT {j.asalRT ?? '-'}/RW {j.asalRW ?? '-'}
                          </span>
                        )}
                        {j.hp && (
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Phone className="w-2.5 h-2.5" />{j.hp}
                          </span>
                        )}
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Users className="w-2.5 h-2.5" />{j.jumlahKeluarga} orang
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-x-3 mt-1">
                        {j.titikKumpul && role === 'admin' && (
                          <span className="text-[10px] text-emerald-600 flex items-center gap-1">
                            <MapPin className="w-2.5 h-2.5" />{j.titikKumpul.kode}
                          </span>
                        )}
                        <span className="text-[10px] text-gray-400 flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" />
                          {formatTanggal(j.waktuCheckin, true)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
              className="gap-1 h-9"
            >
              <ChevronLeft className="w-4 h-4" />
              Sebelumnya
            </Button>
            <span className="text-xs text-gray-500">
              Halaman {page} dari {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || loading}
              className="gap-1 h-9"
            >
              Berikutnya
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
