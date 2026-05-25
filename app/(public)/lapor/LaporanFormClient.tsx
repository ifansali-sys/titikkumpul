'use client'

import { useState } from 'react'
import { LaporanForm } from '@/components/form/laporan-form'
import { CheckCircle } from 'lucide-react'

interface TitikKumpulOption {
  id: string
  kode: string
  nama: string
}

export function LaporanFormClient({ titikKumpulList }: { titikKumpulList: TitikKumpulOption[] }) {
  const [done, setDone] = useState(false)

  if (done) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4 text-center">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
          <CheckCircle className="w-9 h-9 text-emerald-600" />
        </div>
        <h2 className="text-lg font-bold text-gray-900">Laporan Terkirim!</h2>
        <p className="text-sm text-gray-500 max-w-xs">
          Laporan Anda sudah kami terima dan akan segera diverifikasi oleh koordinator.
        </p>
        <button
          onClick={() => setDone(false)}
          className="mt-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700"
        >
          Kirim Laporan Lain
        </button>
      </div>
    )
  }

  return <LaporanForm titikKumpulList={titikKumpulList} onSuccess={() => setDone(true)} />
}
