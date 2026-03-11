'use client'

import { useEffect, useMemo, useState } from 'react'
import { Plus, Loader2, PencilLine, Trash2 } from 'lucide-react'
import { UserAccount } from '@/lib/types'

const statusOptions: UserAccount['status'][] = ['active', 'inactive', 'pending']

const emptyForm: Omit<UserAccount, 'id' | 'createdAt' | 'lastActiveAt'> = {
  email: '',
  name: '',
  status: 'active',
}

type FormState = typeof emptyForm & { id?: string }

type FetchState<T> = {
  data: T
  loading: boolean
  error: string
}

export default function UsersManager() {
  const [usersState, setUsersState] = useState<FetchState<UserAccount[]>>({ data: [], loading: true, error: '' })
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | UserAccount['status']>('all')
  const [formState, setFormState] = useState<FormState>(emptyForm)
  const [showForm, setShowForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchUsers = async () => {
    try {
      setUsersState(prev => ({ ...prev, loading: true, error: '' }))
      const response = await fetch('/api/admin/users', { cache: 'no-store' })
      if (!response.ok) {
        throw new Error('Failed to load users')
      }
      const data = await response.json()
      setUsersState({ data: data.users, loading: false, error: '' })
    } catch (error: any) {
      setUsersState(prev => ({ ...prev, loading: false, error: error.message || 'Unable to load users' }))
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase()
    return usersState.data.filter(user => {
      const matchesStatus = statusFilter === 'all' || user.status === statusFilter
      const matchesSearch = term
        ? user.name.toLowerCase().includes(term) || user.email.toLowerCase().includes(term) || user.id.toLowerCase().includes(term)
        : true
      return matchesStatus && matchesSearch
    })
  }, [usersState.data, search, statusFilter])

  const handleOpenCreate = () => {
    setFormState(emptyForm)
    setShowForm(true)
  }

  const handleOpenEdit = (user: UserAccount) => {
    setFormState({ id: user.id, email: user.email, name: user.name, status: user.status })
    setShowForm(true)
  }

  const handleDelete = async (user: UserAccount) => {
    if (!confirm(`Delete ${user.name}? This action cannot be undone.`)) {
      return
    }
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('Failed to delete user')
      }
      fetchUsers()
    } catch (error: any) {
      alert(error.message)
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      const payload = { email: formState.email, name: formState.name, status: formState.status }
      const url = formState.id ? `/api/admin/users/${formState.id}` : '/api/admin/users'
      const method = formState.id ? 'PATCH' : 'POST'
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to save user')
      }
      setShowForm(false)
      fetchUsers()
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
          <h1 className="text-2xl font-semibold text-text-primary">User Management</h1>
          <p className="text-sm text-text-muted">View, search, and manage registered users.</p>
        </div>
        <button onClick={handleOpenCreate} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary text-dark-100 px-5 py-3 text-sm font-semibold">
          <Plus size={16} />
          Invite New User
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <input
            type="search"
            placeholder="Search by name, email, or ID"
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
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 font-medium">Last Active</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {usersState.loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-text-muted">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin" size={18} />
                      Loading users...
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length ? (
                filteredUsers.map(user => (
                  <tr key={user.id} className="text-text-muted/90">
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-text-primary font-medium">{user.name}</span>
                        <span className="text-xs text-text-muted">{user.email}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        user.status === 'active' ? 'bg-green-500/15 text-green-400' : user.status === 'pending' ? 'bg-yellow-500/15 text-yellow-400' : 'bg-red-500/15 text-red-400'
                      }`}
                      >
                        {user.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-xs">{new Date(user.lastActiveAt).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenEdit(user)} className="rounded-full border border-primary/30 px-3 py-1 text-xs text-primary hover:bg-primary/10 flex items-center gap-1">
                          <PencilLine size={14} />
                          Edit
                        </button>
                        <button onClick={() => handleDelete(user)} className="rounded-full border border-red-500/30 px-3 py-1 text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-1">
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
                    No users found for the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {usersState.error ? <div className="px-4 py-3 text-sm text-red-400">{usersState.error}</div> : null}
      </div>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-lg rounded-3xl border border-primary/20 bg-dark-200 p-8 shadow-2xl space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-text-primary">{formState.id ? 'Update User' : 'Add New User'}</h2>
              <p className="text-sm text-text-muted">Provide user details and assign a status.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Full Name</span>
                <input
                  value={formState.name}
                  onChange={event => setFormState(prev => ({ ...prev, name: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  required
                />
              </label>
              <label className="block space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Email Address</span>
                <input
                  type="email"
                  value={formState.email}
                  onChange={event => setFormState(prev => ({ ...prev, email: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  required
                />
              </label>
              <label className="block space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Status</span>
                <select
                  value={formState.status}
                  onChange={event => setFormState(prev => ({ ...prev, status: event.target.value as UserAccount['status'] }))}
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
                  {formState.id ? 'Update User' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
