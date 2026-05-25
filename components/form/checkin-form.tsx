'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MapPin, Loader2, AlertTriangle, Users } from 'lucide-react'

const KONDISI_KHUSUS = [
  { value: 'lansia', label: '🧓 Lansia (>60 thn)' },
  { value: 'hamil', label: '🤰 Ibu Hamil' },
  { value: 'balita', label: '👶 Balita (<5 thn)' },
  { value: 'sakit', label: '🏥 Sakit / Butuh Bantuan Medis' },
  { value: 'disabilitas', label: '♿ Disabilitas' },
]

const schema = z.object({
  nama:           z.string().min(2, 'Nama minimal 2 karakter'),
  nik:            z.string().optional(),
  asalRT:         z.string().optional(),
  asalRW:         z.string().optional(),
  jumlahKeluarga: z.number().int().min(1, 'Minimal 1 orang').max(50),
  kondisiKhusus:  z.array(z.string()).optional(),
  hp:             z.string().optional(),
  titikKumpulId:  z.string().min(1, 'Pilih titik kumpul terlebih dahulu'),
})
type FormData = z.infer<typeof schema>

interface TitikKumpul {
  id: string
  kode: string
  nama: string
  alamat: string | null
  kapasitas: number
  status: string
}

interface Props {
  titikKumpulList: TitikKumpul[]
  jamaahCount: Record<string, number>
}

export function CheckinForm({ titikKumpulList, jamaahCount }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [kondisiDipilih, setKondisiDipilih] = useState<string[]>([])
  const [gpsLoading, setGpsLoading] = useState(false)
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [selectedTKId, setSelectedTKId] = useState('')

  const { register, handleSubmit, setValue, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { jumlahKeluarga: 1, kondisiKhusus: [] },
  })

  // Auto-pilih jika hanya 1 titik kumpul
  useEffect(() => {
    if (titikKumpulList.length === 1) {
      const tk = titikKumpulList[0]
      setSelectedTKId(tk.id)
      setValue('titikKumpulId', tk.id)
    }
  }, [titikKumpulList, setValue])

  function toggleKondisi(val: string) {
    const updated = kondisiDipilih.includes(val)
      ? kondisiDipilih.filter((v) => v !== val)
      : [...kondisiDipilih, val]
    setKondisiDipilih(updated)
    setValue('kondisiKhusus', updated)
  }

  function requestGPS() {
    if (!navigator.geolocation) {
      toast.error('GPS tidak didukung di perangkat ini')
      return
    }
    setGpsLoading(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setGpsLoading(false)
        toast.success('Koordinat GPS berhasil didapat')
      },
      () => {
        setGpsLoading(false)
        toast.error('Tidak bisa mendapatkan GPS — lanjutkan tanpa koordinat')
      },
      { timeout: 10000 }
    )
  }

  async function onSubmit(data: FormData) {
    setLoading(true)
    const res = await fetch('/api/jamaah', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, ...coords }),
    })
    setLoading(false)

    if (res.ok) {
      const result = await res.json()
      router.push(`/checkin/konfirmasi/${encodeURIComponent(result.qrCode)}`)
    } else {
      const err = await res.json()
      const msg = typeof err.error === 'string' ? err.error : 'Pendaftaran gagal, coba lagi'
      toast.error(msg)
    }
  }

  const selectedTK = titikKumpulList.find((tk) => tk.id === selectedTKId)
  const jumlahHadir = selectedTKId ? (jamaahCount[selectedTKId] ?? 0) : 0
  const kapasitasPersen = selectedTK ? Math.round((jumlahHadir / selectedTK.kapasitas) * 100) : 0

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Pilih Titik Kumpul */}
      {titikKumpulList.length > 1 && (
        <Card className="border-emerald-200">
          <CardContent className="p-4 space-y-2">
            <Label className="text-sm font-semibold text-gray-700">
              Pilih Titik Kumpul <span className="text-red-500">*</span>
            </Label>
            <Controller
              name="titikKumpulId"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(v) => {
                    const val = v ?? ''
                    field.onChange(val)
                    setSelectedTKId(val)
                  }}
                >
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="-- Pilih lokasi --" />
                  </SelectTrigger>
                  <SelectContent>
                    {titikKumpulList.map((tk) => {
                      const hadir = jamaahCount[tk.id] ?? 0
                      const penuh = hadir >= tk.kapasitas
                      return (
                        <SelectItem key={tk.id} value={tk.id} disabled={penuh}>
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${tk.status === 'aktif' ? 'bg-emerald-500' : 'bg-yellow-500'}`} />
                            <span>{tk.nama}</span>
                            {penuh && <Badge className="text-[10px] bg-red-100 text-red-700 ml-1">Penuh</Badge>}
                          </div>
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.titikKumpulId && (
              <p className="text-xs text-red-500">{errors.titikKumpulId.message}</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Info kapasitas */}
      {selectedTK && (
        <Card className={`${kapasitasPersen >= 80 ? 'border-yellow-300 bg-yellow-50' : 'border-emerald-200 bg-emerald-50'}`}>
          <CardContent className="p-3">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                <span className="font-medium text-gray-800">{selectedTK.nama}</span>
              </div>
              <span className={`text-xs font-semibold ${kapasitasPersen >= 100 ? 'text-red-600' : kapasitasPersen >= 80 ? 'text-yellow-700' : 'text-emerald-700'}`}>
                {jumlahHadir}/{selectedTK.kapasitas}
              </span>
            </div>
            <div className="w-full bg-white/60 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${kapasitasPersen >= 100 ? 'bg-red-500' : kapasitasPersen >= 80 ? 'bg-yellow-500' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min(kapasitasPersen, 100)}%` }}
              />
            </div>
            {kapasitasPersen >= 80 && (
              <p className="text-xs text-yellow-700 mt-1 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                Kapasitas hampir penuh — segera daftar
              </p>
            )}
            {selectedTK.alamat && (
              <p className="text-xs text-gray-500 mt-1">{selectedTK.alamat}</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Data diri */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <h3 className="font-semibold text-sm text-gray-700">Data Diri</h3>

          <div className="space-y-1">
            <Label className="text-sm">Nama Lengkap <span className="text-red-500">*</span></Label>
            <Input placeholder="Masukkan nama lengkap" className="h-12" {...register('nama')} />
            {errors.nama && <p className="text-xs text-red-500">{errors.nama.message}</p>}
          </div>

          <div className="space-y-1">
            <Label className="text-sm">NIK <span className="text-gray-400 font-normal">(opsional)</span></Label>
            <Input
              placeholder="16 digit NIK"
              maxLength={16}
              inputMode="numeric"
              className="h-12"
              {...register('nik')}
            />
          </div>

          <div className="space-y-1">
            <Label className="text-sm">Nomor HP <span className="text-gray-400 font-normal">(opsional)</span></Label>
            <Input
              placeholder="08xxxxxxxxxx"
              type="tel"
              inputMode="tel"
              className="h-12"
              {...register('hp')}
            />
          </div>
        </CardContent>
      </Card>

      {/* Asal */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <h3 className="font-semibold text-sm text-gray-700">Asal Wilayah</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-sm">RT</Label>
              <Input placeholder="001" maxLength={5} className="h-12" {...register('asalRT')} />
            </div>
            <div className="space-y-1">
              <Label className="text-sm">RW</Label>
              <Input placeholder="002" maxLength={5} className="h-12" {...register('asalRW')} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Keluarga */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <h3 className="font-semibold text-sm text-gray-700 flex items-center gap-2">
            <Users className="w-4 h-4" />
            Jumlah Anggota Keluarga
          </h3>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              className="w-12 h-12 text-xl font-bold"
              onClick={() => {
                const cur = parseInt((document.getElementById('jmlKel') as HTMLInputElement)?.value ?? '1')
                if (cur > 1) setValue('jumlahKeluarga', cur - 1)
              }}
            >−</Button>
            <Input
              id="jmlKel"
              type="number"
              min={1}
              max={50}
              className="h-12 text-center text-lg font-bold"
              {...register('jumlahKeluarga', { valueAsNumber: true })}
            />
            <Button
              type="button"
              variant="outline"
              className="w-12 h-12 text-xl font-bold"
              onClick={() => {
                const cur = parseInt((document.getElementById('jmlKel') as HTMLInputElement)?.value ?? '1')
                if (cur < 50) setValue('jumlahKeluarga', cur + 1)
              }}
            >+</Button>
          </div>
          {errors.jumlahKeluarga && (
            <p className="text-xs text-red-500">{errors.jumlahKeluarga.message}</p>
          )}
        </CardContent>
      </Card>

      {/* Kondisi Khusus */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <h3 className="font-semibold text-sm text-gray-700">
            Kondisi Khusus <span className="text-gray-400 font-normal">(pilih semua yang berlaku)</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {KONDISI_KHUSUS.map(({ value, label }) => {
              const aktif = kondisiDipilih.includes(value)
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => toggleKondisi(value)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all min-h-[44px] ${
                    aktif
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-emerald-400'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* GPS */}
      <Card className="border-blue-200">
        <CardContent className="p-4 space-y-2">
          <h3 className="font-semibold text-sm text-gray-700">Lokasi GPS <span className="text-gray-400 font-normal">(opsional)</span></h3>
          <p className="text-xs text-gray-500">Membantu koordinator mengetahui posisi Anda saat ini.</p>
          {coords ? (
            <div className="text-xs text-emerald-700 bg-emerald-50 p-2 rounded-lg">
              ✓ GPS didapat: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={requestGPS}
              disabled={gpsLoading}
              className="w-full h-11 gap-2 border-blue-300 text-blue-700 hover:bg-blue-50"
            >
              {gpsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
              {gpsLoading ? 'Mendapatkan GPS...' : 'Izinkan Akses GPS'}
            </Button>
          )}
        </CardContent>
      </Card>

      <Button
        type="submit"
        disabled={loading}
        className="w-full h-14 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-base gap-2"
      >
        {loading ? (
          <><Loader2 className="w-5 h-5 animate-spin" /> Mendaftarkan...</>
        ) : (
          'Daftar & Dapatkan QR Code'
        )}
      </Button>

      <p className="text-center text-xs text-gray-400">
        Simpan QR code yang diberikan untuk check-in ulang yang lebih cepat
      </p>
    </form>
  )
}
