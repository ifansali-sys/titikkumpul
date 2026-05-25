'use client'

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, ReferenceLine,
} from 'recharts'

interface DataPoint {
  kode: string
  nama: string
  jumlah: number
  kapasitas: number
  persen: number
}

export function KapasitasChart({ data }: { data: DataPoint[] }) {
  if (data.length === 0) return null

  function warna(persen: number) {
    if (persen >= 100) return '#ef4444'
    if (persen >= 80)  return '#eab308'
    return '#16a34a'
  }

  return (
    <ResponsiveContainer width="100%" height={Math.max(120, data.length * 44)}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 36, left: 0, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
        <YAxis
          type="category"
          dataKey="kode"
          tick={{ fontSize: 10, fill: '#6b7280' }}
          tickLine={false}
          axisLine={false}
          width={56}
        />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
          formatter={(v, _, entry: any) => [
            `${v} / ${entry.payload.kapasitas} (${entry.payload.persen}%)`,
            'Jamaah',
          ]}
          labelFormatter={(label) => data.find((d) => d.kode === label)?.nama ?? label}
        />
        <Bar dataKey="jumlah" radius={[0, 4, 4, 0]} maxBarSize={20}>
          {data.map((entry, i) => (
            <Cell key={i} fill={warna(entry.persen)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
