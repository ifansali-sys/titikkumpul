'use client'

import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'

interface Props {
  value: string
  size?: number
  label?: string
}

export function QRDisplay({ value, size = 220, label }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [dataUrl, setDataUrl] = useState<string>('')

  useEffect(() => {
    QRCode.toDataURL(value, {
      width: size,
      margin: 2,
      color: { dark: '#1a3a2a', light: '#ffffff' },
    }).then(setDataUrl)
  }, [value, size])

  if (!dataUrl) {
    return (
      <div
        className="flex items-center justify-center bg-gray-100 rounded-xl animate-pulse"
        style={{ width: size, height: size }}
      >
        <span className="text-xs text-gray-400">Membuat QR...</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="p-3 bg-white rounded-2xl shadow-md border border-gray-100">
        <img src={dataUrl} alt="QR Code" width={size} height={size} className="block" />
      </div>
      {label && (
        <p className="text-xs text-gray-500 font-mono bg-gray-100 px-3 py-1 rounded-lg tracking-wider">
          {label}
        </p>
      )}
    </div>
  )
}
