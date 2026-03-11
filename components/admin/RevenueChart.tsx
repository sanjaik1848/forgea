'use client'

import { useMemo, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

type RevenuePoint = {
  label: string
  total: number
}

type RevenueData = {
  byDay: RevenuePoint[]
  byWeek: RevenuePoint[]
  byMonth: RevenuePoint[]
  byYear: RevenuePoint[]
}

const periodLabels: Record<string, string> = {
  byDay: 'Last 7 Days',
  byWeek: 'Last 8 Weeks',
  byMonth: 'Last 6 Months',
  byYear: 'Last 4 Years',
}

const options = {
  responsive: true,
  plugins: {
    legend: { display: false },
    tooltip: { mode: 'index' as const, intersect: false },
  },
  interaction: {
    mode: 'index' as const,
    intersect: false,
  },
  scales: {
    x: {
      ticks: { color: '#bac1c9' },
      grid: { color: 'rgba(255,255,255,0.05)' },
    },
    y: {
      ticks: { color: '#bac1c9', callback: (value: number | string) => `$${value}` },
      grid: { color: 'rgba(255,255,255,0.05)' },
    },
  },
}

interface RevenueChartProps {
  data: RevenueData
}

const periods: Array<keyof RevenueData> = ['byDay', 'byWeek', 'byMonth', 'byYear']

export default function RevenueChart({ data }: RevenueChartProps) {
  const [activePeriod, setActivePeriod] = useState<keyof RevenueData>('byDay')

  const chartData = useMemo(() => {
    const series = data[activePeriod]
    return {
      labels: series.map(point => point.label),
      datasets: [
        {
          label: 'Revenue',
          data: series.map(point => point.total),
          fill: true,
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139,92,246,0.15)',
          tension: 0.3,
          pointRadius: 3,
        },
      ],
    }
  }, [data, activePeriod])

  return (
    <div className="rounded-2xl border border-primary/20 bg-dark-200 p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-text-primary">Revenue Trend</h3>
          <p className="text-xs uppercase tracking-widest text-text-muted">{periodLabels[activePeriod]}</p>
        </div>
        <div className="flex gap-2">
          {periods.map(period => (
            <button
              key={period}
              onClick={() => setActivePeriod(period)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border ${activePeriod === period ? 'border-primary text-primary' : 'border-primary/20 text-text-muted'}`}
            >
              {period.replace('by', '')}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1">
        <Line options={options as any} data={chartData} />
      </div>
    </div>
  )
}
