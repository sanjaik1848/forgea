'use client'

import { useMemo } from 'react'
import { format } from 'date-fns'

type TableVariant = 'orders' | 'users'

type Order = {
  id: string
  userId: string
  total: number
  status: string
  createdAt: string
}

type User = {
  id: string
  email: string
  name: string
  status: string
  createdAt: string
}

interface RecentActivityTableProps {
  variant: TableVariant
  items: Order[] | User[]
  title: string
  highlightColor?: string
}

export default function RecentActivityTable({ variant, items, title, highlightColor = 'text-primary' }: RecentActivityTableProps) {
  const columns = useMemo(() => {
    if (variant === 'orders') {
      return [
        { key: 'id', label: 'Order ID' },
        { key: 'userId', label: 'User' },
        { key: 'total', label: 'Total' },
        { key: 'status', label: 'Status' },
        { key: 'createdAt', label: 'Date' },
      ]
    }
    return [
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' },
      { key: 'status', label: 'Status' },
      { key: 'createdAt', label: 'Joined' },
    ]
  }, [variant])

  return (
    <div className="rounded-2xl border border-primary/20 bg-dark-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
        <button className={`text-xs uppercase tracking-widest ${highlightColor}`}>View All</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-widest text-text-muted">
              {columns.map(column => (
                <th key={column.key} className="pb-3 font-medium">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-primary/10">
            {(items as Array<Order | User>).map(item => (
              <tr key={item.id} className="text-text-muted/90">
                {columns.map(column => {
                  let value = (item as any)[column.key]
                  if (column.key === 'total') {
                    value = `$${value.toFixed(2)}`
                  }
                  if (column.key === 'createdAt') {
                    value = format(new Date(value), 'MMM d, yyyy')
                  }
                  return (
                    <td key={column.key} className="py-3">
                      {value}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
