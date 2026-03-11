'use client'

import { useEffect, useMemo, useState } from 'react'
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { MediaAsset } from '@/lib/types'

const mediaTypes: MediaAsset['type'][] = ['image', 'video', 'icon']
const pages: MediaAsset['page'][] = ['home', 'practice', 'courses', 'internships', 'services', 'guide']

type FetchState<T> = {
  data: T
  loading: boolean
  error: string
}

type FormState = Omit<MediaAsset, 'id' | 'uploadedAt'> & { id?: string }

const defaultForm: FormState = {
  type: 'image',
  label: '',
  url: '',
  page: 'home',
  sectionKey: '',
  visible: true,
}

export default function MediaManager() {
  const [mediaState, setMediaState] = useState<FetchState<MediaAsset[]>>({ data: [], loading: true, error: '' })
  const [search, setSearch] = useState('')
  const [pageFilter, setPageFilter] = useState<'all' | MediaAsset['page']>('all')
  const [typeFilter, setTypeFilter] = useState<'all' | MediaAsset['type']>('all')
  const [showForm, setShowForm] = useState(false)
  const [formState, setFormState] = useState<FormState>(defaultForm)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchMedia = async () => {
    try {
      setMediaState(prev => ({ ...prev, loading: true, error: '' }))
      const response = await fetch('/api/admin/media', { cache: 'no-store' })
      if (!response.ok) {
        throw new Error('Failed to load media assets')
      }
      const data = await response.json()
      setMediaState({ data: data.media, loading: false, error: '' })
    } catch (error: any) {
      setMediaState(prev => ({ ...prev, loading: false, error: error.message || 'Unable to load media assets' }))
    }
  }

  useEffect(() => {
    fetchMedia()
  }, [])

  const filteredMedia = useMemo(() => {
    const term = search.trim().toLowerCase()
    return mediaState.data.filter(asset => {
      const matchesPage = pageFilter === 'all' || asset.page === pageFilter
      const matchesType = typeFilter === 'all' || asset.type === typeFilter
      const matchesSearch = term
        ? asset.label.toLowerCase().includes(term) || asset.sectionKey.toLowerCase().includes(term)
        : true
      return matchesPage && matchesType && matchesSearch
    })
  }, [mediaState.data, pageFilter, typeFilter, search])

  const handleOpenCreate = () => {
    setFormState(defaultForm)
    setShowForm(true)
  }

  const handleOpenEdit = (asset: MediaAsset) => {
    setFormState({ ...asset })
    setShowForm(true)
  }

  const handleDelete = async (asset: MediaAsset) => {
    if (!confirm(`Delete media asset "${asset.label}"? This action cannot be undone.`)) {
      return
    }
    try {
      const response = await fetch(`/api/admin/media/${asset.id}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('Failed to delete media asset')
      }
      fetchMedia()
    } catch (error: any) {
      alert(error.message)
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      const payload = {
        type: formState.type,
        label: formState.label,
        url: formState.url,
        page: formState.page,
        sectionKey: formState.sectionKey,
        visible: formState.visible,
      }
      const url = formState.id ? `/api/admin/media/${formState.id}` : '/api/admin/media'
      const method = formState.id ? 'PATCH' : 'POST'
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to save media asset')
      }
      setShowForm(false)
      fetchMedia()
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
          <h1 className="text-2xl font-semibold text-text-primary">Media Library</h1>
          <p className="text-sm text-text-muted">Manage hero images, gallery assets, icons, and media visibility.</p>
        </div>
        <button onClick={handleOpenCreate} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary text-dark-100 px-5 py-3 text-sm font-semibold">
          <Plus size={16} />
          Upload Asset
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="md:col-span-2">
          <input
            type="search"
            placeholder="Search by label or section key"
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
          {pages.map(page => (
            <option key={page} value={page}>
              {page.toUpperCase()}
            </option>
          ))}
        </select>
        <select
          value={typeFilter}
          onChange={event => setTypeFilter(event.target.value as any)}
          className="rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
        >
          <option value="all">All Types</option>
          {mediaTypes.map(type => (
            <option key={type} value={type}>
              {type.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-primary/20 bg-dark-200">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-widest text-text-muted">
                <th className="px-4 py-3 font-medium">Label</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Page</th>
                <th className="px-4 py-3 font-medium">Section</th>
                <th className="px-4 py-3 font-medium">URL</th>
                <th className="px-4 py-3 font-medium">Visible</th>
                <th className="px-4 py-3 font-medium">Uploaded</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {mediaState.loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-text-muted">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin" size={18} />
                      Loading media assets...
                    </div>
                  </td>
                </tr>
              ) : filteredMedia.length ? (
                filteredMedia.map(asset => (
                  <tr key={asset.id} className="text-text-muted/90">
                    <td className="px-4 py-3 text-text-primary font-medium">{asset.label}</td>
                    <td className="px-4 py-3 text-xs uppercase">{asset.type}</td>
                    <td className="px-4 py-3 text-xs uppercase">{asset.page}</td>
                    <td className="px-4 py-3 text-xs">{asset.sectionKey}</td>
                    <td className="px-4 py-3 text-xs truncate max-w-[180px]">
                      <a href={asset.url} className="text-primary hover:underline" target="_blank" rel="noreferrer">
                        {asset.url}
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${asset.visible ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
                        {asset.visible ? 'VISIBLE' : 'HIDDEN'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">{new Date(asset.uploadedAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenEdit(asset)} className="rounded-full border border-primary/30 px-3 py-1 text-xs text-primary hover:bg-primary/10 flex items-center gap-1">
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button onClick={() => handleDelete(asset)} className="rounded-full border border-red-500/30 px-3 py-1 text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-1">
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-text-muted">
                    No media assets match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {mediaState.error ? <div className="px-4 py-3 text-sm text-red-400">{mediaState.error}</div> : null}
      </div>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-xl rounded-3xl border border-primary/20 bg-dark-200 p-8 shadow-2xl space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-text-primary">{formState.id ? 'Update Asset' : 'Upload Asset'}</h2>
              <p className="text-sm text-text-muted">Control hero images, gallery assets, icons, and more.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Label</span>
                <input
                  value={formState.label}
                  onChange={event => setFormState(prev => ({ ...prev, label: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  required
                />
              </label>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Type</span>
                  <select
                    value={formState.type}
                    onChange={event => setFormState(prev => ({ ...prev, type: event.target.value as MediaAsset['type'] }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  >
                    {mediaTypes.map(type => (
                      <option key={type} value={type}>
                        {type.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Page</span>
                  <select
                    value={formState.page}
                    onChange={event => setFormState(prev => ({ ...prev, page: event.target.value as MediaAsset['page'] }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  >
                    {pages.map(page => (
                      <option key={page} value={page}>
                        {page.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Section Key</span>
                  <input
                    value={formState.sectionKey}
                    onChange={event => setFormState(prev => ({ ...prev, sectionKey: event.target.value }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                    placeholder="e.g. hero, testimonials"
                    required
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Asset URL</span>
                  <input
                    value={formState.url}
                    onChange={event => setFormState(prev => ({ ...prev, url: event.target.value }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                    placeholder="https://..."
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
                Visible on site
              </label>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-full border border-primary/20 px-5 py-2 text-sm text-text-muted hover:text-text-primary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-full bg-gradient-to-r from-primary to-secondary px-6 py-2 text-sm font-semibold text-dark-100 disabled:opacity-70 flex items-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : null}
                  {formState.id ? 'Update Asset' : 'Upload Asset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
