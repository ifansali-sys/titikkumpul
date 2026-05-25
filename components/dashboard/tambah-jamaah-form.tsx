'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2 } from 'lucide-react'

const KONDISI_KHUSUS = [
  { value: 'lansia',      label: 'Lansia (>60 thn)' },
  { value: 'hamil',       label: 'Ibu Hamil' },
  { value: 'balita',      label: 'Balita (<5 thn)' },
  { value: 'sakit',       label: 'Sakit / Butuh Medis' },
  { value: 'disabilitas', label: 'Disabilitas' },
]

const schema = z.object({
  nama:           z.string().min(2, 'Nama minimal 2 karakter'),
  nik:            z.string().optional(),
  hp:             z.string().optional(),
  asalRT:         z.string().optional(),
  asalRW:         z.string().optional(),
  jumlahKeluarga: z.number().int().min(1).max(50),
  kondisiKhusus:  z.array(z.string()).optional(),
  titikKumpulId:  z.string().min(1, 'Pilih titik kumpul'),
})
type FormData = z.infer<typeof schema>

interface TK { id: string; kode: string; nama: string; kapasitas: number; status: string }
interface Props {
  titikKumpulList: TK[]
  defaultTitikKumpulId?: string
}

export function TambahJamaahForm({ titikKumpulList, defaultTitikKumpulId }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [kondisiPilihan, setKondisiPilihan] = useState<string[]>([])

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      jumlahKeluarga: 1 as number,
      titikKumpulId: defaultTitikKumpulId ?? '',
    },
  })

  function toggleKondisi(val: string) {
    setKondisiPilihan(prev =>
      prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]
    )
  }

  async function onSubmit(data: FormData) {
    setLoading(true)
    try {
      const res = await fetch('/api/jamaah', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, kondisiKhusus: kondisiPilihan }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Gagal menyimpan')
      toast.success(`Jamaah ${json.nama} berhasil didaftarkan`)
      reset()
      setKondisiPilihan([])
      router.push('/dashboard/jamaah')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardContent className="p-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Titik kumpul */}
          {!defaultTitikKumpulId && (
            <div className="space-y-1">
              <Label>Titik Kumpul *</Label>
              <Controller
                name="titikKumpulId"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className={errors.titikKumpulId ? 'border-red-400' : ''}>
                      <SelectValue placeholder="Pilih titik kumpul" />
                    </SelectTrigger>
                    <SelectContent>
                      {titikKumpulList.map(tk => (
                        <SelectItem key={tk.id} value={tk.id}>
                          {tk.kode} — {tk.nama}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.titikKumpulId && (
                <p className="text-xs text-red-500">{errors.titikKumpulId.message}</p>
              )}
            </div>
          )}

          {/* Nama */}
          <div className="space-y-1">
            <Label htmlFor="nama">Nama Lengkap *</Label>
            <Input id="nama" {...register('nama')} placeholder="Nama lengkap jamaah" />
            {errors.nama && <p className="text-xs text-red-500">{errors.nama.message}</p>}
          </div>

          {/* NIK + HP */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="nik">NIK</Label>
              <Input id="nik" {...register('nik')} placeholder="16 digit NIK" maxLength={16} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="hp">No HP</Label>
              <Input id="hp" {...register('hp')} placeholder="08xx..." type="tel" />
            </div>
          </div>

          {/* RT/RW */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="asalRT">RT</Label>
              <Input id="asalRT" {...register('asalRT')} placeholder="001" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="asalRW">RW</Label>
              <Input id="asalRW" {...register('asalRW')} placeholder="005" />
            </div>
          </div>

          {/* Jumlah keluarga */}
          <div className="space-y-1">
            <Label htmlFor="jumlahKeluarga">Jumlah Anggota Keluarga</Label>
            <Input
              id="jumlahKeluarga"
              type="number"
              min={1} max={50}
              {...register('jumlahKeluarga', { valueAsNumber: true })}
            />
          </div>

          {/* Kondisi khusus */}
          <div className="space-y-2">
            <Label>Kondisi Khusus</Label>
            <div className="flex flex-wrap gap-2">
              {KONDISI_KHUSUS.map(k => (
                <button
                  key={k.value}
                  type="button"
                  onClick={() => toggleKondisi(k.value)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    kondisiPilihan.includes(k.value)
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'border-gray-300 text-gray-600 hover:border-orange-400'
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full bg-emerald-700 hover:bg-emerald-800" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Daftarkan Jamaah
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
