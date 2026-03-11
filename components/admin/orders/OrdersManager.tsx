'use client'

import { useEffect, useMemo, useState } from 'react'
import { FileDown, Filter, Loader2, RefreshCw } from 'lucide-react'
import { Order } from '@/lib/types'

const statusOptions: Array<Order['status'] | 'all'> = ['all', 'paid', 'pending', 'refunded']

type FetchState<T> = {
  data: T
  loading: boolean
  error: string
}

const formatCurrency = (value: number) => `$${value.toFixed(2)}`

const buildQuery = (filters: { status: string; search: string }) => {
  const params = new URLSearchParams()
  if (filters.status !== 'all') {
    params.set('status', filters.status)
  }
  if (filters.search) {
    const term = filters.search.trim()
    if (term.startsWith('user:')) {
      params.set('userId', term.replace('user:', '').trim())
    } else if (term.startsWith('product:')) {
      params.set('productId', term.replace('product:', '').trim())
    }
  }
  return params.toString()
}

const exportToCsv = (orders: Order[]) => {
  const header = ['Order ID', 'User ID', 'Product ID', 'Service ID', 'Total', 'Status', 'Created At']
  const rows = orders.map(order => [order.id, order.userId, order.productId, order.serviceId || '-', order.total.toFixed(2), order.status, order.createdAt])
  const csv = [header, ...rows].map(row => row.map(value => `"${value}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `orders-${Date.now()}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export default function OrdersManager() {
  const [ordersState, setOrdersState] = useState<FetchState<Order[]>>({ data: [], loading: true, error: '' })
  const [filters, setFilters] = useState({ status: 'all', search: '' })
  const [isUpdating, setIsUpdating] = useState<string>('')

  const fetchOrders = async (nextFilters = filters) => {
    try {
      setOrdersState(prev => ({ ...prev, loading: true, error: '' }))
      const query = buildQuery(nextFilters)
      const response = await fetch(`/api/admin/orders${query ? `?${query}` : ''}`, { cache: 'no-store' })
      if (!response.ok) {
        throw new Error('Failed to load orders')
      }
      const data = await response.json()
      setOrdersState({ data: data.orders, loading: false, error: '' })
    } catch (error: any) {
      setOrdersState(prev => ({ ...prev, loading: false, error: error.message || 'Unable to load orders' }))
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  useEffect(() => {
    fetchOrders(filters)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status])

  const totalRevenue = useMemo(() => ordersState.data.reduce((sum, order) => (order.status === 'paid' ? sum + order.total : sum), 0), [ordersState.data])

  const handleStatusChange = async (orderId: string, status: Order['status']) => {
    setIsUpdating(orderId)
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to update order')
      }
      fetchOrders(filters)
    } catch (error: any) {
      alert(error.message)
    } finally {
      setIsUpdating('')
    }
  }

  const filteredOrders = useMemo(() => {
    if (!filters.search.trim() || filters.search.trim().startsWith('user:') || filters.search.trim().startsWith('product:')) {
      return ordersState.data
    }
    const term = filters.search.trim().toLowerCase()
    return ordersState.data.filter(order => order.id.toLowerCase().includes(term))
  }, [ordersState.data, filters.search])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Sales & Orders</h1>
          <p className="text-sm text-text-muted">Track transactions, update statuses, and export revenue data.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => fetchOrders(filters)} className="flex items-center gap-2 rounded-full border border-primary/30 px-5 py-2 text-sm text-primary hover:bg-primary/10">
            <RefreshCw size={16} />
            Refresh
          </button>
          <button onClick={() => exportToCsv(filteredOrders)} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary px-5 py-2 text-sm font-semibold text-dark-100">
            <FileDown size={16} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-12">
        <div className="md:col-span-6">
          <label className="block text-xs uppercase tracking-widest text-text-muted mb-2">Search & Filters</label>
          <div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-dark-200 px-4 py-3">
            <Filter size={16} className="text-text-muted" />
            <input
              value={filters.search}
              onChange={event => setFilters(prev => ({ ...prev, search: event.target.value }))}
              className="w-full bg-transparent text-sm text-text-primary outline-none"
              placeholder="Search by order ID or enter user:USER_ID / product:PRODUCT_ID"
            />
          </div>
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs uppercase tracking-widest text-text-muted mb-2">Status</label>
          <select
            value={filters.status}
            onChange={event => setFilters(prev => ({ ...prev, status: event.target.value }))}
            className="w-full rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
          >
            {statusOptions.map(status => (
              <option key={status} value={status}>
                {status === 'all' ? 'All Statuses' : status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs uppercase tracking-widest text-text-muted mb-2">Revenue (paid)</label>
          <div className="rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary">
            {formatCurrency(totalRevenue)}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-primary/20 bg-dark-200">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-widest text-text-muted">
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Product / Service</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {ordersState.loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-text-muted">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin" size={18} />
                      Loading orders...
                    </div>
                  </td>
                </tr>
              ) : filteredOrders.length ? (
                filteredOrders.map(order => (
                  <tr key={order.id} className="text-text-muted/90">
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-text-primary font-medium">{order.id}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">{order.userId}</td>
                    <td className="px-4 py-3 text-xs">
                      <div className="flex flex-col">
                        <span>{order.productId}</span>
                        {order.serviceId ? <span className="text-text-muted">Service: {order.serviceId}</span> : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">{formatCurrency(order.total)}</td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={event => handleStatusChange(order.id, event.target.value as Order['status'])}
                        className="rounded-full border border-primary/20 bg-dark-100 px-3 py-1 text-xs font-semibold"
                        disabled={isUpdating === order.id}
                      >
                        <option value="paid">Paid</option>
                        <option value="pending">Pending</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs">{new Date(order.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">
                      {isUpdating === order.id ? <Loader2 className="animate-spin inline-block" size={16} /> : null}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-text-muted">
                    No orders match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {ordersState.error ? <div className="px-4 py-3 text-sm text-red-400">{ordersState.error}</div> : null}
      </div>
    </div>
  )
}
