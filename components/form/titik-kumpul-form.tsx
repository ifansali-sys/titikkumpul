'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'

const schema = z.object({
  kode:      z.string().min(3, 'Kode minimal 3 karakter'),
  nama:      z.string().min(3, 'Nama minimal 3 karakter'),
  alamat:    z.string().optional(),
  lat:       z.string().optional(),
  lng:       z.string().optional(),
  kapasitas: z.string().min(1),
  status:    z.enum(['aktif', 'tidak_aktif', 'siaga']),
  deskripsi: z.string().optional(),
})
type FormData = z.infer<typeof schema>

interface Props {
  mode: 'tambah' | 'edit'
  defaultValues?: Partial<FormData> & { id?: string }
}

export function TitikKumpulForm({ mode, defaultValues }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [statusVal, setStatusVal] = useState<string>(defaultValues?.status ?? 'aktif')

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      status: 'aktif',
      kapasitas: '120',
      ...defaultValues,
    },
  })

  async function onSubmit(data: FormData) {
    setLoading(true)
    const payload = {
      ...data,
      kode: data.kode.toUpperCase(),
      lat: data.lat ? parseFloat(data.lat) : undefined,
      lng: data.lng ? parseFloat(data.lng) : undefined,
      kapasitas: parseInt(data.kapasitas),
    }

    const url = mode === 'tambah'
      ? '/api/titik-kumpul'
      : `/api/titik-kumpul/${defaultValues?.id}`
    const method = mode === 'tambah' ? 'POST' : 'PATCH'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    setLoading(false)

    if (res.ok) {
      toast.success(mode === 'tambah' ? 'Titik kumpul berhasil ditambahkan' : 'Perubahan disimpan')
      router.push('/dashboard/titik-kumpul')
      router.refresh()
    } else {
      const err = await res.json()
      toast.error(err.error ?? 'Gagal menyimpan data')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-xl">
      <Card>
        <CardContent className="p-4 space-y-4">
          <h3 className="font-semibold text-sm text-gray-700">Identitas Lokasi</h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-sm">Kode <span className="text-red-500">*</span></Label>
              <Input
                placeholder="TK-JATAYU-02"
                className="uppercase h-11"
                {...register('kode')}
                disabled={mode === 'edit'}
              />
              {errors.kode && <p className="text-xs text-red-500">{errors.kode.message}</p>}
            </div>

            <div className="space-y-1">
              <Label className="text-sm">Status <span className="text-red-500">*</span></Label>
              <Select
                value={statusVal}
                onValueChange={(v) => {
                  const val = v ?? 'aktif'
                  setStatusVal(val)
                  setValue('status', val as FormData['status'])
                }}
              >
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="aktif">Aktif</SelectItem>
                  <SelectItem value="siaga">Siaga</SelectItem>
                  <SelectItem value="tidak_aktif">Tidak Aktif</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-sm">Nama Lokasi <span className="text-red-500">*</span></Label>
            <Input placeholder="Titik Kumpul Jatayu — Pos Utama" className="h-11" {...register('nama')} />
            {errors.nama && <p className="text-xs text-red-500">{errors.nama.message}</p>}
          </div>

          <div className="space-y-1">
            <Label className="text-sm">Alamat Lengkap</Label>
            <Textarea
              placeholder="Jl. ..., RT X/RW Y, Kelurahan, Kecamatan, Kabupaten"
              rows={2}
              {...register('alamat')}
            />
          </div>

          <div className="space-y-1">
            <Label className="text-sm">Kapasitas (orang)</Label>
            <Input type="number" min={10} max={10000} className="h-11" {...register('kapasitas')} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-4">
          <div>
            <h3 className="font-semibold text-sm text-gray-700">Koordinat GPS</h3>
            <p className="text-xs text-gray-400 mt-0.5">Opsional — bisa diatur lewat editor peta setelah dibuat.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-sm">Latitude</Label>
              <Input placeholder="-8.18000" className="h-11" {...register('lat')} />
            </div>
            <div className="space-y-1">
              <Label className="text-sm">Longitude</Label>
              <Input placeholder="112.42000" className="h-11" {...register('lng')} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-3">
          <h3 className="font-semibold text-sm text-gray-700">Keterangan Tambahan</h3>
          <Textarea
            placeholder="Informasi penting tentang lokasi ini..."
            rows={3}
            {...register('deskripsi')}
          />
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()} className="flex-1 h-11">
          Batal
        </Button>
        <Button
          type="submit"
          disabled={loading}
          className="flex-1 h-11 bg-emerald-700 hover:bg-emerald-800 text-white"
        >
          {loading ? 'Menyimpan...' : mode === 'tambah' ? 'Tambah Lokasi' : 'Simpan Perubahan'}
        </Button>
      </div>
    </form>
  )
}
