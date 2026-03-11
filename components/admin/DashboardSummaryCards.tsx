import { ReactNode } from 'react'

interface SummaryCardProps {
  title: string
  value: string
  icon: ReactNode
  trend?: string
}

const SummaryCard = ({ title, value, icon, trend }: SummaryCardProps) => (
  <div className="rounded-2xl border border-primary/20 bg-dark-200 p-6 flex items-center justify-between">
    <div className="space-y-2">
      <p className="text-sm text-text-muted uppercase tracking-widest">{title}</p>
      <p className="text-3xl font-semibold text-text-primary">{value}</p>
      {trend ? <p className="text-xs text-secondary">{trend}</p> : null}
    </div>
    <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center text-primary">
      {icon}
    </div>
  </div>
)

interface DashboardSummaryCardsProps {
  cards: SummaryCardProps[]
}

export default function DashboardSummaryCards({ cards }: DashboardSummaryCardsProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {cards.map(card => (
        <SummaryCard key={card.title} {...card} />
      ))}
    </div>
  )
}
