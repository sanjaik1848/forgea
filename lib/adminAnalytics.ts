import { format, parseISO, startOfDay, subDays, eachDayOfInterval, startOfWeek, eachWeekOfInterval, startOfMonth, eachMonthOfInterval, startOfYear, eachYearOfInterval } from 'date-fns'
import { orders, userAccounts } from './db'

const paidOrders = () => orders.filter(order => order.status === 'paid')

export const getDashboardSummary = () => {
  const paid = paidOrders()
  const totalRevenue = paid.reduce((sum, order) => sum + order.total, 0)
  const totalSales = paid.length
  const totalUsers = userAccounts.length
  const activeUsers = userAccounts.filter(user => user.status === 'active').length
  const pendingOrders = orders.filter(order => order.status === 'pending').length
  return {
    totalRevenue,
    totalSales,
    totalUsers,
    activeUsers,
    pendingOrders,
  }
}

const aggregate = <T extends string>(dates: Date[], formatter: (date: Date) => T) => {
  return dates.reduce<Record<T, number>>((acc, date) => {
    const key = formatter(date)
    acc[key] = acc[key] || 0
    return acc
  }, {} as Record<T, number>)
}

const accumulateOrders = <T extends string>(interval: Date[], formatter: (date: Date) => T) => {
  const buckets = aggregate(interval, formatter)
  const paid = paidOrders()
  paid.forEach(order => {
    const date = startOfDay(parseISO(order.createdAt))
    const key = formatter(date)
    if (key in buckets) {
      buckets[key] += order.total
    }
  })
  return Object.entries(buckets).map(([label, total]) => ({ label, total }))
}

export const getRevenueByDay = (days = 7) => {
  const end = startOfDay(new Date())
  const start = subDays(end, days - 1)
  const interval = eachDayOfInterval({ start, end })
  return accumulateOrders(interval, date => format(date, 'MMM d'))
}

export const getRevenueByWeek = (weeks = 8) => {
  const end = startOfWeek(new Date(), { weekStartsOn: 1 })
  const start = subDays(end, weeks * 7 - 7)
  const interval = eachWeekOfInterval({ start, end }, { weekStartsOn: 1 })
  return accumulateOrders(interval, date => format(date, 'MMM d'))
}

export const getRevenueByMonth = (months = 6) => {
  const end = startOfMonth(new Date())
  const start = subDays(end, months * 30 - 30)
  const interval = eachMonthOfInterval({ start, end })
  return accumulateOrders(interval, date => format(date, 'MMM'))
}

export const getRevenueByYear = (years = 4) => {
  const end = startOfYear(new Date())
  const start = subDays(end, years * 365 - 365)
  const interval = eachYearOfInterval({ start, end })
  return accumulateOrders(interval, date => format(date, 'yyyy'))
}

export const getRecentOrders = (limit = 5) => {
  return orders
    .slice()
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, limit)
}

export const getRecentUsers = (limit = 5) => {
  return userAccounts
    .slice()
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, limit)
}
