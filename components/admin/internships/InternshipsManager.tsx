'use client'

import { useEffect, useMemo, useState } from 'react'
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { InternshipOpportunity } from '@/lib/types'

const types: InternshipOpportunity['type'][] = ['free', 'paid']
const difficulties: InternshipOpportunity['difficulty'][] = ['beginner', 'intermediate', 'advanced']
const modes: InternshipOpportunity['mode'][] = ['remote', 'hybrid', 'onsite']

const defaultForm: Omit<InternshipOpportunity, 'id' | 'createdAt'> & { id?: string } = {
  title: '',
  type: 'free',
  domain: '',
  duration: '',
  mode: 'remote',
  difficulty: 'beginner',
  stipend: null,
  description: '',
  mentor: '',
  status: 'open',
}

type FetchState<T> = {
  data: T
  loading: boolean
  error: string
}

export default function InternshipsManager() {
  const [internshipsState, setInternshipsState] = useState<FetchState<InternshipOpportunity[]>>({ data: [], loading: true, error: '' })
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | InternshipOpportunity['type']>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | InternshipOpportunity['status']>('all')
  const [showForm, setShowForm] = useState(false)
  const [formState, setFormState] = useState(defaultForm)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchInternships = async () => {
    try {
      setInternshipsState(prev => ({ ...prev, loading: true, error: '' }))
      const response = await fetch('/api/admin/internships', { cache: 'no-store' })
      if (!response.ok) {
        throw new Error('Failed to load internships')
      }
      const data = await response.json()
      setInternshipsState({ data: data.internships, loading: false, error: '' })
    } catch (error: any) {
      setInternshipsState(prev => ({ ...prev, loading: false, error: error.message || 'Unable to load internships' }))
    }
  }

  useEffect(() => {
    fetchInternships()
  }, [])

  const filteredInternships = useMemo(() => {
    const term = search.trim().toLowerCase()
    return internshipsState.data.filter(internship => {
      const matchesType = typeFilter === 'all' || internship.type === typeFilter
      const matchesStatus = statusFilter === 'all' || internship.status === statusFilter
      const matchesSearch = term
        ? internship.title.toLowerCase().includes(term) || internship.domain.toLowerCase().includes(term)
        : true
      return matchesType && matchesStatus && matchesSearch
    })
  }, [internshipsState.data, search, typeFilter, statusFilter])

  const handleOpenCreate = () => {
    setFormState(defaultForm)
    setShowForm(true)
  }

  const handleOpenEdit = (internship: InternshipOpportunity) => {
    setFormState({ ...internship })
    setShowForm(true)
  }

  const handleDelete = async (internship: InternshipOpportunity) => {
    if (!confirm(`Delete internship "${internship.title}"? This action cannot be undone.`)) {
      return
    }
    try {
      const response = await fetch(`/api/admin/internships/${internship.id}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('Failed to delete internship')
      }
      fetchInternships()
    } catch (error: any) {
      alert(error.message)
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      const payload = {
        title: formState.title,
        type: formState.type,
        domain: formState.domain,
        duration: formState.duration,
        mode: formState.mode,
        difficulty: formState.difficulty,
        stipend: formState.stipend ? Number(formState.stipend) : null,
        description: formState.description,
        mentor: formState.mentor,
        status: formState.status,
      }
      const url = formState.id ? `/api/admin/internships/${formState.id}` : '/api/admin/internships'
      const method = formState.id ? 'PATCH' : 'POST'
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to save internship')
      }
      setShowForm(false)
      fetchInternships()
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
          <h1 className="text-2xl font-semibold text-text-primary">Internships & Projects</h1>
          <p className="text-sm text-text-muted">Manage free and paid opportunities, mentors, and descriptions.</p>
        </div>
        <button onClick={handleOpenCreate} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary text-dark-100 px-5 py-3 text-sm font-semibold">
          <Plus size={16} />
          New Opportunity
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="md:col-span-2">
          <input
            type="search"
            placeholder="Search by title or domain"
            value={search}
            onChange={event => setSearch(event.target.value)}
            className="w-full rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
          />
        </div>
        <select
          value={typeFilter}
          onChange={event => setTypeFilter(event.target.value as any)}
          className="rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
        >
          <option value="all">All Types</option>
          {types.map(type => (
            <option key={type} value={type}>
              {type.toUpperCase()}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={event => setStatusFilter(event.target.value as any)}
          className="rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <div className="rounded-2xl border border-primary/20 bg-dark-200">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-widest text-text-muted">
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Domain</th>
                <th className="px-4 py-3 font-medium">Duration</th>
                <th className="px-4 py-3 font-medium">Mode</th>
                <th className="px-4 py-3 font-medium">Difficulty</th>
                <th className="px-4 py-3 font-medium">Stipend</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {internshipsState.loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-text-muted">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin" size={18} />
                      Loading internships...
                    </div>
                  </td>
                </tr>
              ) : filteredInternships.length ? (
                filteredInternships.map(internship => (
                  <tr key={internship.id} className="text-text-muted/90">
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-text-primary font-medium">{internship.title}</span>
                        <span className="text-xs text-text-muted">Mentor: {internship.mentor}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs uppercase">{internship.type}</td>
                    <td className="px-4 py-3 text-xs">{internship.domain}</td>
                    <td className="px-4 py-3 text-xs">{internship.duration}</td>
                    <td className="px-4 py-3 text-xs uppercase">{internship.mode}</td>
                    <td className="px-4 py-3 text-xs capitalize">{internship.difficulty}</td>
                    <td className="px-4 py-3">{internship.stipend ? `$${internship.stipend.toFixed(2)}` : '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${internship.status === 'open' ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
                        {internship.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenEdit(internship)} className="rounded-full border border-primary/30 px-3 py-1 text-xs text-primary hover:bg-primary/10 flex items-center gap-1">
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button onClick={() => handleDelete(internship)} className="rounded-full border border-red-500/30 px-3 py-1 text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-1">
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-text-muted">
                    No internships match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {internshipsState.error ? <div className="px-4 py-3 text-sm text-red-400">{internshipsState.error}</div> : null}
      </div>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-3xl rounded-3xl border border-primary/20 bg-dark-200 p-8 shadow-2xl space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-text-primary">{formState.id ? 'Update Opportunity' : 'Create Opportunity'}</h2>
              <p className="text-sm text-text-muted">Describe the role, mentor, and expectations for applicants.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Title</span>
                  <input
                    value={formState.title}
                    onChange={event => setFormState(prev => ({ ...prev, title: event.target.value }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                    required
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Type</span>
                  <select
                    value={formState.type}
                    onChange={event => setFormState(prev => ({ ...prev, type: event.target.value as InternshipOpportunity['type'] }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  >
                    {types.map(type => (
                      <option key={type} value={type}>
                        {type.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Domain</span>
                  <input
                    value={formState.domain}
                    onChange={event => setFormState(prev => ({ ...prev, domain: event.target.value }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                    required
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Duration</span>
                  <input
                    value={formState.duration}
                    onChange={event => setFormState(prev => ({ ...prev, duration: event.target.value }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                    placeholder="e.g. 6 weeks"
                    required
                  />
                </label>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Mode</span>
                  <select
                    value={formState.mode}
                    onChange={event => setFormState(prev => ({ ...prev, mode: event.target.value as InternshipOpportunity['mode'] }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  >
                    {modes.map(mode => (
                      <option key={mode} value={mode}>
                        {mode.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Difficulty</span>
                  <select
                    value={formState.difficulty}
                    onChange={event => setFormState(prev => ({ ...prev, difficulty: event.target.value as InternshipOpportunity['difficulty'] }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  >
                    {difficulties.map(difficulty => (
                      <option key={difficulty} value={difficulty}>
                        {difficulty}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Stipend (USD)</span>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={formState.stipend ?? ''}
                    onChange={event => setFormState(prev => ({ ...prev, stipend: event.target.value ? Number(event.target.value) : null }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                    placeholder="Leave blank if unpaid"
                  />
                </label>
              </div>
              <label className="block space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Description</span>
                <textarea
                  value={formState.description}
                  onChange={event => setFormState(prev => ({ ...prev, description: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none min-h-[140px]"
                  required
                />
              </label>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Mentor</span>
                  <input
                    value={formState.mentor}
                    onChange={event => setFormState(prev => ({ ...prev, mentor: event.target.value }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                    required
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Status</span>
                  <select
                    value={formState.status}
                    onChange={event => setFormState(prev => ({ ...prev, status: event.target.value as InternshipOpportunity['status'] }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  >
                    <option value="open">Open</option>
                    <option value="closed">Closed</option>
                  </select>
                </label>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-full border border-primary/20 px-5 py-2 text-sm text-text-muted hover:text-text-primary">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="rounded-full bg-gradient-to-r from-primary to-secondary px-6 py-2 text-sm font-semibold text-dark-100 disabled:opacity-70 flex items-left gap-2">
                  {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : null}
                  {formState.id ? 'Update Opportunity' : 'Create Opportunity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
