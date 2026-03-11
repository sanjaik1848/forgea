'use client'

import { useEffect, useMemo, useState } from 'react'
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { ContentSection } from '@/lib/types'

const pageOptions: ContentSection['page'][] = ['home', 'about', 'services', 'events', 'contact']

type FetchState<T> = {
  data: T
  loading: boolean
  error: string
}

type FormState = Omit<ContentSection, 'id'> & { id?: string }

const defaultForm: FormState = {
  page: 'home',
  sectionKey: '',
  title: '',
  body: '',
  mediaUrl: '',
  order: 1,
  visible: true,
}

export default function ContentManager() {
  const [sectionsState, setSectionsState] = useState<FetchState<ContentSection[]>>({ data: [], loading: true, error: '' })
  const [pageFilter, setPageFilter] = useState<ContentSection['page'] | 'all'>('all')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formState, setFormState] = useState<FormState>(defaultForm)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchSections = async () => {
    try {
      setSectionsState(prev => ({ ...prev, loading: true, error: '' }))
      const response = await fetch('/api/admin/content', { cache: 'no-store' })
      if (!response.ok) {
        throw new Error('Failed to load content sections')
      }
      const data = await response.json()
      setSectionsState({ data: data.sections, loading: false, error: '' })
    } catch (error: any) {
      setSectionsState(prev => ({ ...prev, loading: false, error: error.message || 'Unable to load content' }))
    }
  }

  useEffect(() => {
    fetchSections()
  }, [])

  const filteredSections = useMemo(() => {
    const term = search.trim().toLowerCase()
    return sectionsState.data.filter(section => {
      const matchesPage = pageFilter === 'all' || section.page === pageFilter
      const matchesSearch = term
        ? section.title.toLowerCase().includes(term) || section.sectionKey.toLowerCase().includes(term) || section.body.toLowerCase().includes(term)
        : true
      return matchesPage && matchesSearch
    })
  }, [sectionsState.data, pageFilter, search])

  const handleOpenCreate = () => {
    setFormState(defaultForm)
    setShowForm(true)
  }

  const handleOpenEdit = (section: ContentSection) => {
    setFormState({ ...section })
    setShowForm(true)
  }

  const handleDelete = async (section: ContentSection) => {
    if (!confirm(`Delete section "${section.title}"? This action cannot be undone.`)) {
      return
    }
    try {
      const response = await fetch(`/api/admin/content/${section.id}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('Failed to delete section')
      }
      fetchSections()
    } catch (error: any) {
      alert(error.message)
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      const payload = {
        page: formState.page,
        sectionKey: formState.sectionKey,
        title: formState.title,
        body: formState.body,
        mediaUrl: formState.mediaUrl || null,
        order: Number(formState.order),
        visible: formState.visible,
      }
      const url = formState.id ? `/api/admin/content/${formState.id}` : '/api/admin/content'
      const method = formState.id ? 'PATCH' : 'POST'
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to save section')
      }
      setShowForm(false)
      fetchSections()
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
          <h1 className="text-2xl font-semibold text-text-primary">Content Management</h1>
          <p className="text-sm text-text-muted">Edit website sections, copy, media, and visibility.</p>
        </div>
        <button onClick={handleOpenCreate} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary text-dark-100 px-5 py-3 text-sm font-semibold">
          <Plus size={16} />
          Add Section
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <input
            type="search"
            placeholder="Search by title, key, or content"
            value={search}
            onChange={event => setSearch(event.target.value)}
            className="w-full rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
          />
        </div>
        <select
          value={pageFilter}
          onChange={event => setPageFilter(event.target.value as any)}
          className="rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
        >
          <option value="all">All Pages</option>
          {pageOptions.map(page => (
            <option key={page} value={page}>
              {page.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-primary/20 bg-dark-200">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-widest text-text-muted">
                <th className="px-4 py-3 font-medium">Page</th>
                <th className="px-4 py-3 font-medium">Section</th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Visible</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {sectionsState.loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-text-muted">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin" size={18} />
                      Loading content...
                    </div>
                  </td>
                </tr>
              ) : filteredSections.length ? (
                filteredSections.map(section => (
                  <tr key={section.id} className="text-text-muted/90">
                    <td className="px-4 py-3 text-xs">{section.page.toUpperCase()}</td>
                    <td className="px-4 py-3 text-xs">{section.sectionKey}</td>
                    <td className="px-4 py-3 text-text-primary font-medium">{section.title}</td>
                    <td className="px-4 py-3 text-xs">{section.order}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${section.visible ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
                        {section.visible ? 'VISIBLE' : 'HIDDEN'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenEdit(section)} className="rounded-full border border-primary/30 px-3 py-1 text-xs text-primary hover:bg-primary/10 flex items-center gap-1">
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button onClick={() => handleDelete(section)} className="rounded-full border border-red-500/30 px-3 py-1 text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-1">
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
                    No sections found for the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {sectionsState.error ? <div className="px-4 py-3 text-sm text-red-400">{sectionsState.error}</div> : null}
      </div>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-3xl rounded-3xl border border-primary/20 bg-dark-200 p-8 shadow-2xl space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-text-primary">{formState.id ? 'Update Section' : 'Create Section'}</h2>
              <p className="text-sm text-text-muted">Configure section placement, copy, and visibility.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Page</span>
                  <select
                    value={formState.page}
                    onChange={event => setFormState(prev => ({ ...prev, page: event.target.value as ContentSection['page'] }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  >
                    {pageOptions.map(page => (
                      <option key={page} value={page}>
                        {page.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Section Key</span>
                  <input
                    value={formState.sectionKey}
                    onChange={event => setFormState(prev => ({ ...prev, sectionKey: event.target.value }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                    required
                  />
                </label>
              </div>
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
                <span className="text-xs uppercase tracking-widest text-text-muted">Body</span>
                <textarea
                  value={formState.body}
                  onChange={event => setFormState(prev => ({ ...prev, body: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none min-h-[140px]"
                  required
                />
              </label>
              <div className="grid gap-4 md:grid-cols-3">
                <label className="block space-y-2 md:col-span-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Media URL</span>
                  <input
                    value={formState.mediaUrl || ''}
                    onChange={event => setFormState(prev => ({ ...prev, mediaUrl: event.target.value }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                    placeholder="https://"
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Order</span>
                  <input
                    type="number"
                    min={1}
                    value={formState.order}
                    onChange={event => setFormState(prev => ({ ...prev, order: Number(event.target.value) }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                    required
                  />
                </label>
              </div>
              <label className="flex items-center gap-3 text-sm text-text-primary">
                <input
                  type="checkbox"
                  checked={formState.visible}
                  onChange={event => setFormState(prev => ({ ...prev, visible: event.target.checked }))}
                  className="h-4 w-4 rounded border-primary/40"
                />
                Visible on website
              </label>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-full border border-primary/20 px-5 py-2 text-sm text-text-muted hover:text-text-primary">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="rounded-full bg-gradient-to-r from-primary to-secondary px-6 py-2 text-sm font-semibold text-dark-100 disabled:opacity-70 flex items-center gap-2">
                  {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : null}
                  {formState.id ? 'Update Section' : 'Create Section'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
