'use client'

import { useEffect, useMemo, useState } from 'react'
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { CertificateRecord } from '@/lib/types'

const statusOptions: CertificateRecord['status'][] = ['active', 'revoked']

type FetchState<T> = {
  data: T
  loading: boolean
  error: string
}

type FormState = Omit<CertificateRecord, 'id'> & { id?: string }

const defaultForm: FormState = {
  name: '',
  issuedTo: '',
  course: '',
  issueDate: new Date().toISOString().slice(0, 10),
  status: 'active',
}

export default function CertificatesManager() {
  const [certificatesState, setCertificatesState] = useState<FetchState<CertificateRecord[]>>({ data: [], loading: true, error: '' })
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | CertificateRecord['status']>('all')
  const [showForm, setShowForm] = useState(false)
  const [formState, setFormState] = useState<FormState>(defaultForm)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchCertificates = async () => {
    try {
      setCertificatesState(prev => ({ ...prev, loading: true, error: '' }))
      const response = await fetch('/api/admin/certificates', { cache: 'no-store' })
      if (!response.ok) {
        throw new Error('Failed to load certificates')
      }
      const data = await response.json()
      setCertificatesState({ data: data.certificates, loading: false, error: '' })
    } catch (error: any) {
      setCertificatesState(prev => ({ ...prev, loading: false, error: error.message || 'Unable to load certificates' }))
    }
  }

  useEffect(() => {
    fetchCertificates()
  }, [])

  const filteredCertificates = useMemo(() => {
    const term = search.trim().toLowerCase()
    return certificatesState.data.filter(certificate => {
      const matchesStatus = statusFilter === 'all' || certificate.status === statusFilter
      const matchesSearch = term
        ? certificate.name.toLowerCase().includes(term) || certificate.issuedTo.toLowerCase().includes(term) || certificate.course.toLowerCase().includes(term)
        : true
      return matchesStatus && matchesSearch
    })
  }, [certificatesState.data, search, statusFilter])

  const handleOpenCreate = () => {
    setFormState(defaultForm)
    setShowForm(true)
  }

  const handleOpenEdit = (certificate: CertificateRecord) => {
    setFormState({
      ...certificate,
      issueDate: certificate.issueDate.slice(0, 10),
    })
    setShowForm(true)
  }

  const handleDelete = async (certificate: CertificateRecord) => {
    if (!confirm(`Delete certificate "${certificate.name}" for ${certificate.issuedTo}? This action cannot be undone.`)) {
      return
    }
    try {
      const response = await fetch(`/api/admin/certificates/${certificate.id}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('Failed to delete certificate')
      }
      fetchCertificates()
    } catch (error: any) {
      alert(error.message)
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      const payload = {
        name: formState.name,
        issuedTo: formState.issuedTo,
        course: formState.course,
        issueDate: formState.issueDate,
        status: formState.status,
      }
      const url = formState.id ? `/api/admin/certificates/${formState.id}` : '/api/admin/certificates'
      const method = formState.id ? 'PATCH' : 'POST'
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to save certificate')
      }
      setShowForm(false)
      fetchCertificates()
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
          <h1 className="text-2xl font-semibold text-text-primary">Certificates</h1>
          <p className="text-sm text-text-muted">Manage issued certificates, recipients, and status.</p>
        </div>
        <button onClick={handleOpenCreate} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary text-dark-100 px-5 py-3 text-sm font-semibold">
          <Plus size={16} />
          New Certificate
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <input
            type="search"
            placeholder="Search by recipient, course, or certificate"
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
              {option.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-primary/20 bg-dark-200">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-widest text-text-muted">
                <th className="px-4 py-3 font-medium">Certificate</th>
                <th className="px-4 py-3 font-medium">Recipient</th>
                <th className="px-4 py-3 font-medium">Course</th>
                <th className="px-4 py-3 font-medium">Issued</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {certificatesState.loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-text-muted">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin" size={18} />
                      Loading certificates...
                    </div>
                  </td>
                </tr>
              ) : filteredCertificates.length ? (
                filteredCertificates.map(certificate => (
                  <tr key={certificate.id} className="text-text-muted/90">
                    <td className="px-4 py-3 text-text-primary font-medium">{certificate.name}</td>
                    <td className="px-4 py-3 text-xs">{certificate.issuedTo}</td>
                    <td className="px-4 py-3 text-xs">{certificate.course}</td>
                    <td className="px-4 py-3 text-xs">{new Date(certificate.issueDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${certificate.status === 'active' ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
                        {certificate.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenEdit(certificate)} className="rounded-full border border-primary/30 px-3 py-1 text-xs text-primary hover:bg-primary/10 flex items-center gap-1">
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button onClick={() => handleDelete(certificate)} className="rounded-full border border-red-500/30 px-3 py-1 text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-1">
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-text-muted">
                    No certificates match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {certificatesState.error ? <div className="px-4 py-3 text-sm text-red-400">{certificatesState.error}</div> : null}
      </div>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-xl rounded-3xl border border-primary/20 bg-dark-200 p-8 shadow-2xl space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-text-primary">{formState.id ? 'Update Certificate' : 'Create Certificate'}</h2>
              <p className="text-sm text-text-muted">Issue or revise certificates for completed programs.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Certificate Name</span>
                <input
                  value={formState.name}
                  onChange={event => setFormState(prev => ({ ...prev, name: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  required
                />
              </label>
              <label className="block space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Recipient</span>
                <input
                  value={formState.issuedTo}
                  onChange={event => setFormState(prev => ({ ...prev, issuedTo: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  required
                />
              </label>
              <label className="block space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Course</span>
                <input
                  value={formState.course}
                  onChange={event => setFormState(prev => ({ ...prev, course: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  required
                />
              </label>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Issue Date</span>
                  <input
                    type="date"
                    value={formState.issueDate}
                    onChange={event => setFormState(prev => ({ ...prev, issueDate: event.target.value }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                    required
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Status</span>
                  <select
                    value={formState.status}
                    onChange={event => setFormState(prev => ({ ...prev, status: event.target.value as CertificateRecord['status'] }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  >
                    {statusOptions.map(option => (
                      <option key={option} value={option}>
                        {option.toUpperCase()}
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
                  {formState.id ? 'Update Certificate' : 'Create Certificate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
