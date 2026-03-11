'use client'

import { useEffect, useMemo, useState } from 'react'
import { ClipboardList, Loader2, Pencil, Trash2 } from 'lucide-react'
import { Service } from '@/lib/types'

const statusOptions: Service['status'][] = ['active', 'archived']

const defaultForm: Omit<Service, 'id' | 'createdAt'> = {
  name: '',
  description: '',
  price: 0,
  status: 'active',
}

type FormState = typeof defaultForm & { id?: string }

type FetchState<T> = {
  data: T
  loading: boolean
  error: string
}

export default function ServicesManager() {
  const [servicesState, setServicesState] = useState<FetchState<Service[]>>({ data: [], loading: true, error: '' })
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | Service['status']>('all')
  const [formState, setFormState] = useState<FormState>(defaultForm)
  const [showForm, setShowForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchServices = async () => {
    try {
      setServicesState(prev => ({ ...prev, loading: true, error: '' }))
      const response = await fetch('/api/admin/services', { cache: 'no-store' })
      if (!response.ok) {
        throw new Error('Failed to load services')
      }
      const data = await response.json()
      setServicesState({ data: data.services, loading: false, error: '' })
    } catch (error: any) {
      setServicesState(prev => ({ ...prev, loading: false, error: error.message || 'Unable to load services' }))
    }
  }

  useEffect(() => {
    fetchServices()
  }, [])

  const filteredServices = useMemo(() => {
    const term = search.trim().toLowerCase()
    return servicesState.data.filter(service => {
      const matchesStatus = statusFilter === 'all' || service.status === statusFilter
      const matchesSearch = term
        ? service.name.toLowerCase().includes(term) || service.description.toLowerCase().includes(term) || service.id.toLowerCase().includes(term)
        : true
      return matchesStatus && matchesSearch
    })
  }, [servicesState.data, search, statusFilter])

  const handleOpenCreate = () => {
    setFormState(defaultForm)
    setShowForm(true)
  }

  const handleOpenEdit = (service: Service) => {
    setFormState({ id: service.id, name: service.name, description: service.description, price: service.price, status: service.status })
    setShowForm(true)
  }

  const handleDelete = async (service: Service) => {
    if (!confirm(`Delete ${service.name}? This action cannot be undone.`)) {
      return
    }
    try {
      const response = await fetch(`/api/admin/services/${service.id}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('Failed to delete service')
      }
      fetchServices()
    } catch (error: any) {
      alert(error.message)
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      const payload = { name: formState.name, description: formState.description, price: Number(formState.price), status: formState.status }
      const url = formState.id ? `/api/admin/services/${formState.id}` : '/api/admin/services'
      const method = formState.id ? 'PATCH' : 'POST'
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to save service')
      }
      setShowForm(false)
      fetchServices()
    } catch (error: any) {
      alert(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Services</h1>
          <p className="text-sm text-text-muted">Define deliverables, pricing, and visibility for your services.</p>
        </div>
        <button onClick={handleOpenCreate} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary text-dark-100 px-5 py-3 text-sm font-semibold">
          <ClipboardList size={16} />
          Add Service
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <input
            type="search"
            placeholder="Search by service name or description"
            value={search}
            onChange={event => setSearch(event.target.value)}
            className="w-full rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={event => setStatusFilter(event.target.value as any)}
          className="rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
        >
          <option value="all">All Statuses</option>
          {statusOptions.map(option => (
            <option key={option} value={option}>
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-primary/20 bg-dark-200">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-widest text-text-muted">
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {servicesState.loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-text-muted">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin" size={18} />
                      Loading services...
                    </div>
                  </td>
                </tr>
              ) : filteredServices.length ? (
                filteredServices.map(service => (
                  <tr key={service.id} className="text-text-muted/90">
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span className="text-text-primary font-medium">{service.name}</span>
                        <span className="text-xs text-text-muted line-clamp-2">{service.description}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">${service.price.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${service.status === 'active' ? 'bg-green-500/15 text-green-400' : 'bg-orange-500/15 text-orange-400'}`}>
                        {service.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">{new Date(service.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenEdit(service)} className="rounded-full border border-primary/30 px-3 py-1 text-xs text-primary hover:bg-primary/10 flex items-center gap-1">
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button onClick={() => handleDelete(service)} className="rounded-full border border-red-500/30 px-3 py-1 text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-1">
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-text-muted">
                    No services match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {servicesState.error ? <div className="px-4 py-3 text-sm text-red-400">{servicesState.error}</div> : null}
      </div>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-2xl rounded-3xl border border-primary/20 bg-dark-200 p-8 shadow-2xl space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-text-primary">{formState.id ? 'Update Service' : 'Create Service'}</h2>
              <p className="text-sm text-text-muted">Describe your service offering and configure availability.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Service Name</span>
                <input
                  value={formState.name}
                  onChange={event => setFormState(prev => ({ ...prev, name: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  required
                />
              </label>
              <label className="block space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Description</span>
                <textarea
                  value={formState.description}
                  onChange={event => setFormState(prev => ({ ...prev, description: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none min-h-[120px]"
                  required
                />
              </label>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Price</span>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={formState.price}
                    onChange={event => setFormState(prev => ({ ...prev, price: Number(event.target.value) }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                    required
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Status</span>
                  <select
                    value={formState.status}
                    onChange={event => setFormState(prev => ({ ...prev, status: event.target.value as Service['status'] }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  >
                    {statusOptions.map(option => (
                      <option key={option} value={option}>
                        {option.charAt(0).toUpperCase() + option.slice(1)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-full border border-primary/20 px-5 py-2 text-sm text-text-muted hover:text-text-primary">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="rounded-full bg-gradient-to-r from-primary to-secondary px-6 py-2 text-sm font-semibold text-dark-100 disabled:opacity-70 flex items-center gap-2">
                  {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : null}
                  {formState.id ? 'Update Service' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
