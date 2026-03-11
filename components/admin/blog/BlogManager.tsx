'use client'

import { useEffect, useMemo, useState } from 'react'
import { BookMarked, Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { BlogPost } from '@/lib/types'

const statusOptions: BlogPost['status'][] = ['draft', 'published']

const defaultForm: Omit<BlogPost, 'id' | 'createdAt'> & { id?: string } = {
  title: '',
  slug: '',
  status: 'draft',
  publishedAt: null,
  createdAt: '',
}

type FetchState<T> = {
  data: T
  loading: boolean
  error: string
}

export default function BlogManager() {
  const [postsState, setPostsState] = useState<FetchState<BlogPost[]>>({ data: [], loading: true, error: '' })
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | BlogPost['status']>('all')
  const [showForm, setShowForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formState, setFormState] = useState(defaultForm)

  const fetchPosts = async () => {
    try {
      setPostsState(prev => ({ ...prev, loading: true, error: '' }))
      const response = await fetch('/api/admin/blog', { cache: 'no-store' })
      if (!response.ok) {
        throw new Error('Failed to load blog posts')
      }
      const data = await response.json()
      setPostsState({ data: data.posts, loading: false, error: '' })
    } catch (error: any) {
      setPostsState(prev => ({ ...prev, loading: false, error: error.message || 'Unable to load blog posts' }))
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [])

  const filteredPosts = useMemo(() => {
    const term = search.trim().toLowerCase()
    return postsState.data.filter(post => {
      const matchesStatus = statusFilter === 'all' || post.status === statusFilter
      const matchesSearch = term
        ? post.title.toLowerCase().includes(term) || post.slug.toLowerCase().includes(term)
        : true
      return matchesStatus && matchesSearch
    })
  }, [postsState.data, search, statusFilter])

  const handleOpenCreate = () => {
    setFormState(defaultForm)
    setShowForm(true)
  }

  const handleOpenEdit = (post: BlogPost) => {
    setFormState({ ...post })
    setShowForm(true)
  }

  const handleDelete = async (post: BlogPost) => {
    if (!confirm(`Delete post "${post.title}"? This action cannot be undone.`)) {
      return
    }
    try {
      const response = await fetch(`/api/admin/blog/${post.id}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('Failed to delete blog post')
      }
      fetchPosts()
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
        slug: formState.slug,
        status: formState.status,
      }
      const url = formState.id ? `/api/admin/blog/${formState.id}` : '/api/admin/blog'
      const method = formState.id ? 'PATCH' : 'POST'
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to save blog post')
      }
      setShowForm(false)
      fetchPosts()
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
          <h1 className="text-2xl font-semibold text-text-primary">Blog Posts</h1>
          <p className="text-sm text-text-muted">Publish updates, insights, and announcements.</p>
        </div>
        <button onClick={handleOpenCreate} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary text-dark-100 px-5 py-3 text-sm font-semibold">
          <Plus size={16} />
          New Post
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <input
            type="search"
            placeholder="Search by title or slug"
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
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Published</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {postsState.loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-text-muted">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin" size={18} />
                      Loading posts...
                    </div>
                  </td>
                </tr>
              ) : filteredPosts.length ? (
                filteredPosts.map(post => (
                  <tr key={post.id} className="text-text-muted/90">
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-text-primary font-medium">{post.title}</span>
                        <span className="text-xs text-text-muted">Created {new Date(post.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">{post.slug}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${post.status === 'published' ? 'bg-green-500/15 text-green-400' : 'bg-yellow-500/15 text-yellow-400'}`}>
                        {post.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">{post.publishedAt ? new Date(post.publishedAt).toLocaleString() : '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenEdit(post)} className="rounded-full border border-primary/30 px-3 py-1 text-xs text-primary hover:bg-primary/10 flex items-center gap-1">
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button onClick={() => handleDelete(post)} className="rounded-full border border-red-500/30 px-3 py-1 text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-1">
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
                    No posts match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {postsState.error ? <div className="px-4 py-3 text-sm text-red-400">{postsState.error}</div> : null}
      </div>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-2xl rounded-3xl border border-primary/20 bg-dark-200 p-8 shadow-2xl space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-text-primary">{formState.id ? 'Update Post' : 'Create Post'}</h2>
              <p className="text-sm text-text-muted">Craft compelling content to share with your audience.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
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
                <span className="text-xs uppercase tracking-widest text-text-muted">Slug</span>
                <input
                  value={formState.slug}
                  onChange={event => setFormState(prev => ({ ...prev, slug: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  required
                />
              </label>
              <label className="block space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Status</span>
                <select
                  value={formState.status}
                  onChange={event => setFormState(prev => ({ ...prev, status: event.target.value as BlogPost['status'] }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                >
                  {statusOptions.map(option => (
                    <option key={option} value={option}>
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-full border border-primary/20 px-5 py-2 text-sm text-text-muted hover:text-text-primary">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="rounded-full bg-gradient-to-r from-primary to-secondary px-6 py-2 text-sm font-semibold text-dark-100 disabled:opacity-70 flex items-center gap-2">
                  {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : null}
                  {formState.id ? 'Update Post' : 'Publish Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
