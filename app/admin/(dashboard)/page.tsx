import { DollarSign, Users as UsersIcon, ShoppingBag, Activity } from 'lucide-react'
import DashboardSummaryCards from '@/components/admin/DashboardSummaryCards'
import RevenueChart from '@/components/admin/RevenueChart'
import RecentActivityTable from '@/components/admin/RecentActivityTable'
import { getDashboardSummary, getRecentOrders, getRecentUsers, getRevenueByDay, getRevenueByWeek, getRevenueByMonth, getRevenueByYear } from '@/lib/adminAnalytics'

export default function AdminDashboardPage() {
  const summary = getDashboardSummary()
  const revenue = {
    byDay: getRevenueByDay(),
    byWeek: getRevenueByWeek(),
    byMonth: getRevenueByMonth(),
    byYear: getRevenueByYear(),
  }
  const recentOrders = getRecentOrders()
  const recentUsers = getRecentUsers()

  return (
    <div className="space-y-6">
      <DashboardSummaryCards
        cards={[
          {
            title: 'Total Revenue',
            value: `$${summary.totalRevenue.toLocaleString()}`,
            icon: <DollarSign size={20} />,
            trend: '+12% vs last month',
          },
          {
            title: 'Total Sales',
            value: summary.totalSales.toString(),
            icon: <ShoppingBag size={20} />,
            trend: '+8% vs last month',
          },
          {
            title: 'Total Users',
            value: summary.totalUsers.toString(),
            icon: <UsersIcon size={20} />,
            trend: '+15 new this week',
          },
          {
            title: 'Active Users',
            value: summary.activeUsers.toString(),
            icon: <Activity size={20} />,
            trend: `${summary.pendingOrders} pending orders`,
          },
        ]}
      />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 h-full">
          <RevenueChart data={revenue} />
        </div>
        <RecentActivityTable variant="orders" items={recentOrders} title="Recent Orders" />
      </div>
      <RecentActivityTable variant="users" items={recentUsers} title="New Users" highlightColor="text-secondary" />
    </div>
  )
}
