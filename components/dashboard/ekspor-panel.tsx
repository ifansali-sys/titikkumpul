'use client'

import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EksporPanelProps {
  endpoint: string
  label: string
  isAdmin: boolean
  titikKumpulId?: string
}

export function EksporPanel({ endpoint, label, isAdmin, titikKumpulId }: EksporPanelProps) {
  const [loading, setLoading] = useState(false)

  async function handleDownload() {
    setLoading(true)
    try {
      const url = new URL(endpoint, window.location.origin)
      if (isAdmin === false && titikKumpulId) {
        url.searchParams.set('titikKumpulId', titikKumpulId)
      }
      const res = await fetch(url.toString())
      if (!res.ok) throw new Error('Gagal mengunduh')
      const blob = await res.blob()
      const disposition = res.headers.get('Content-Disposition') ?? ''
      const match = disposition.match(/filename="([^"]+)"/)
      const filename = match?.[1] ?? 'ekspor.csv'
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = filename
      a.click()
      URL.revokeObjectURL(a.href)
    } catch {
      alert('Gagal mengunduh file')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant="outline"
      className="w-full gap-2"
      onClick={handleDownload}
      disabled={loading}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      {label}
    </Button>
  )
}
