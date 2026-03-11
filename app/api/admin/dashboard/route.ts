import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { getDashboardSummary, getRecentOrders, getRecentUsers, getRevenueByDay, getRevenueByMonth, getRevenueByWeek, getRevenueByYear } from '@/lib/adminAnalytics'

export async function GET() {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({
    summary: getDashboardSummary(),
    revenue: {
      byDay: getRevenueByDay(),
      byWeek: getRevenueByWeek(),
      byMonth: getRevenueByMonth(),
      byYear: getRevenueByYear(),
    },
    recentOrders: getRecentOrders(),
    recentUsers: getRecentUsers(),
  })
}
