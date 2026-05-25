'use client'

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'
import { STATUS_DEMPLOT } from '@/lib/utils'

interface DataPoint { status: string; label: string; jumlah: number; color: string }

const STATUS_WARNA: Record<string, string> = {
  persiapan: '#9ca3af',
  tanam:     '#3b82f6',
  perawatan: '#eab308',
  panen:     '#22c55e',
  istirahat: '#a855f7',
}

export function DemplotChart({ data }: { data: DataPoint[] }) {
  const hasData = data.some((d) => d.jumlah > 0)
  if (!hasData) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
        Belum ada data demplot
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={130}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
          formatter={(v) => [v, 'Demplot']}
        />
        <Bar dataKey="jumlah" radius={[4, 4, 0, 0]} maxBarSize={32}>
          {data.map((entry, i) => (
            <Cell key={i} fill={STATUS_WARNA[entry.status] ?? '#9ca3af'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
