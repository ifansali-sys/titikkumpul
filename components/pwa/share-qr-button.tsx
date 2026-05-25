'use client'

import { Button } from '@/components/ui/button'
import { Share2 } from 'lucide-react'
import { toast } from 'sonner'

interface Props {
  qrCode: string
  nama: string
}

export function ShareQRButton({ qrCode, nama }: Props) {
  async function share() {
    const url = `${window.location.origin}/checkin/konfirmasi/${encodeURIComponent(qrCode)}`
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'QR Check-in Titik Kumpul Jatayu',
          text: `QR Code check-in untuk ${nama}`,
          url,
        })
      } catch {
        // User cancel — tidak perlu toast
      }
    } else {
      await navigator.clipboard.writeText(url)
      toast.success('Link disalin ke clipboard')
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={share}
      className="gap-2 border-emerald-300 text-emerald-700 hover:bg-emerald-50 h-11"
    >
      <Share2 className="w-4 h-4" />
      Bagikan / Simpan Link QR
    </Button>
  )
}
