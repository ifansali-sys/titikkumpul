'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Users, UserMinus, UserPlus, Phone } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Koordinator {
  id: string
  nama: string
  email: string
  hp: string | null
  titikKumpulId: string | null
}

interface Props {
  titikKumpulId: string
  titikKumpulNama: string
  koordinatorTerdaftar: Koordinator[]
  semuaKoordinator: Koordinator[]
}

export function KoordinatorManager({ titikKumpulId, titikKumpulNama, koordinatorTerdaftar, semuaKoordinator }: Props) {
  const router = useRouter()
  const [selectedId, setSelectedId] = useState('')
  const [loading, setLoading] = useState<string | null>(null)

  // Koordinator yang belum ditugaskan ke titik kumpul ini
  const tersedia = semuaKoordinator.filter((k) => k.titikKumpulId !== titikKumpulId)

  async function assign() {
    if (!selectedId) return
    setLoading('assign')
    const res = await fetch(`/api/titik-kumpul/${titikKumpulId}/koordinator`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: selectedId }),
    })
    setLoading(null)
    if (res.ok) {
      toast.success('Koordinator ditugaskan')
      setSelectedId('')
      router.refresh()
    } else {
      toast.error('Gagal menugaskan koordinator')
    }
  }

  async function remove(userId: string, nama: string) {
    setLoading(userId)
    const res = await fetch(`/api/titik-kumpul/${titikKumpulId}/koordinator`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    })
    setLoading(null)
    if (res.ok) {
      toast.success(`${nama} dilepas dari titik kumpul ini`)
      router.refresh()
    } else {
      toast.error('Gagal melepas koordinator')
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3 pt-4 px-4">
        <h3 className="font-semibold text-sm text-gray-800 flex items-center gap-2">
          <Users className="w-4 h-4 text-emerald-700" />
          Koordinator — {titikKumpulNama}
        </h3>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-4">
        {/* Daftar koordinator terdaftar */}
        {koordinatorTerdaftar.length > 0 ? (
          <div className="space-y-2">
            {koordinatorTerdaftar.map((k) => (
              <div key={k.id} className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-xs font-bold text-emerald-700 shrink-0">
                  {k.nama.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{k.nama}</p>
                  <p className="text-xs text-gray-500 truncate">{k.email}</p>
                  {k.hp && (
                    <p className="text-[10px] text-gray-400 flex items-center gap-1">
                      <Phone className="w-2.5 h-2.5" />{k.hp}
                    </p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={loading === k.id}
                  onClick={() => remove(k.id, k.nama)}
                  className="h-8 w-8 p-0 text-red-400 hover:text-red-600 hover:bg-red-50 shrink-0"
                >
                  <UserMinus className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-400 text-center py-2">Belum ada koordinator ditugaskan</p>
        )}

        {/* Assign koordinator baru */}
        {tersedia.length > 0 && (
          <div className="flex gap-2 pt-2 border-t border-gray-100">
            <Select value={selectedId} onValueChange={(v) => setSelectedId(v ?? '')}>
              <SelectTrigger className="flex-1 h-10 text-sm">
                <SelectValue placeholder="Pilih koordinator..." />
              </SelectTrigger>
              <SelectContent>
                {tersedia.map((k) => (
                  <SelectItem key={k.id} value={k.id}>
                    <div>
                      <span className="font-medium">{k.nama}</span>
                      {k.titikKumpulId && (
                        <Badge className="ml-2 text-[10px] bg-yellow-100 text-yellow-700">sudah ditugaskan</Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={assign}
              disabled={!selectedId || loading === 'assign'}
              className="h-10 bg-emerald-700 hover:bg-emerald-800 text-white gap-1 text-sm shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              Tugaskan
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
