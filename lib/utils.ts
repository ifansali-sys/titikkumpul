import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatTanggal(date: Date | string, withTime = false): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...(withTime && { hour: '2-digit', minute: '2-digit' }),
  })
}

export function generateQRCodeValue(jamaahId: string): string {
  return `TK3-${jamaahId}-${Date.now()}`
}

export const KAPASITAS_AMAN = 120
export const BATAS_PERINGATAN = 96

export const LABEL_ZONA = {
  hijau: 'Zona Aman',
  kuning: 'Zona Siaga',
  merah: 'Zona Larangan',
} as const

export const WARNA_ZONA = {
  hijau: '#22c55e',
  kuning: '#eab308',
  merah: '#ef4444',
} as const

export const LABEL_URGENSI = {
  rendah: 'Rendah',
  sedang: 'Sedang',
  tinggi: 'Tinggi',
} as const

export const LABEL_STATUS_LAPORAN = {
  baru: 'Baru',
  diverifikasi: 'Diverifikasi',
  ditangani: 'Ditangani',
  dipantau: 'Dipantau',
  selesai: 'Selesai',
} as const

export const JENIS_LAPORAN = [
  { value: 'retakan', label: 'Retakan Tanah' },
  { value: 'amblesan', label: 'Amblesan' },
  { value: 'rembesan', label: 'Rembesan' },
  { value: 'ponding', label: 'Genangan Air (Ponding)' },
  { value: 'banjir', label: 'Banjir' },
  { value: 'longsoran', label: 'Longsoran' },
  { value: 'bangunanRetak', label: 'Bangunan Retak' },
  { value: 'gemuruh', label: 'Suara Gemuruh' },
  { value: 'lainnya', label: 'Lainnya' },
] as const

export const STATUS_DEMPLOT = [
  { value: 'persiapan', label: 'Persiapan Lahan' },
  { value: 'tanam', label: 'Sudah Ditanam' },
  { value: 'perawatan', label: 'Perawatan' },
  { value: 'panen', label: 'Siap Panen' },
  { value: 'istirahat', label: 'Istirahat Lahan' },
] as const

export const SOP_EVAKUASI = [
  { langkah: 1, judul: 'Hentikan Semua Kegiatan', isi: 'Segera hentikan seluruh aktivitas dan kumpulkan jamaah di titik kumpul utama' },
  { langkah: 2, judul: 'Arahkan ke Jalur Naik', isi: 'Ikuti jalur evakuasi yang sudah ditandai menuju titik kumpul tinggian di lereng Kawi' },
  { langkah: 3, judul: 'Jauhi Sungai dan Parit', isi: 'Hindari semua alur sungai, saluran irigasi, dan parit — bahaya debris flow dan banjir bandang' },
  { langkah: 4, judul: 'Absen Ulang di Tinggian', isi: 'Lakukan absensi ulang di titik kumpul tinggian — pastikan semua anggota keluarga hadir' },
  { langkah: 5, judul: 'Lapor ke Petugas Desa', isi: 'Koordinator melaporkan situasi dan jumlah jamaah ke petugas desa/BPBD setempat' },
] as const
