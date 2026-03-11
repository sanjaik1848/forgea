'use client'

import { useEffect, useMemo, useState } from 'react'
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { AssessmentItem } from '@/lib/types'

const difficulties: AssessmentItem['difficulty'][] = ['easy', 'medium', 'hard']
const statusOptions: AssessmentItem['status'][] = ['draft', 'published']

type FetchState<T> = {
  data: T
  loading: boolean
  error: string
}

type FormState = Omit<AssessmentItem, 'id' | 'createdAt'> & { id?: string }

const defaultForm: FormState = {
  title: '',
  difficulty: 'easy',
  tags: [],
  status: 'draft',
}

const parseTags = (value: string) => value.split(',').map(tag => tag.trim()).filter(Boolean)

export default function AssessmentsManager() {
  const [assessmentsState, setAssessmentsState] = useState<FetchState<AssessmentItem[]>>({ data: [], loading: true, error: '' })
  const [search, setSearch] = useState('')
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | AssessmentItem['difficulty']>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | AssessmentItem['status']>('all')
  const [showForm, setShowForm] = useState(false)
  const [formState, setFormState] = useState<FormState>(defaultForm)
  const [tagsInput, setTagsInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchAssessments = async () => {
    try {
      setAssessmentsState(prev => ({ ...prev, loading: true, error: '' }))
      const response = await fetch('/api/admin/assessments', { cache: 'no-store' })
      if (!response.ok) {
        throw new Error('Failed to load assessments')
      }
      const data = await response.json()
      setAssessmentsState({ data: data.assessments, loading: false, error: '' })
    } catch (error: any) {
      setAssessmentsState(prev => ({ ...prev, loading: false, error: error.message || 'Unable to load assessments' }))
    }
  }

  useEffect(() => {
    fetchAssessments()
  }, [])

  const filteredAssessments = useMemo(() => {
    const term = search.trim().toLowerCase()
    return assessmentsState.data.filter(assessment => {
      const matchesDifficulty = difficultyFilter === 'all' || assessment.difficulty === difficultyFilter
      const matchesStatus = statusFilter === 'all' || assessment.status === statusFilter
      const matchesSearch = term
        ? assessment.title.toLowerCase().includes(term) || assessment.tags.some(tag => tag.toLowerCase().includes(term))
        : true
      return matchesDifficulty && matchesStatus && matchesSearch
    })
  }, [assessmentsState.data, search, difficultyFilter, statusFilter])

  const handleOpenCreate = () => {
    setFormState(defaultForm)
    setTagsInput('')
    setShowForm(true)
  }

  const handleOpenEdit = (assessment: AssessmentItem) => {
    setFormState({ id: assessment.id, title: assessment.title, difficulty: assessment.difficulty, status: assessment.status, tags: assessment.tags })
    setTagsInput(assessment.tags.join(', '))
    setShowForm(true)
  }

  const handleDelete = async (assessment: AssessmentItem) => {
    if (!confirm(`Delete assessment "${assessment.title}"? This action cannot be undone.`)) {
      return
    }
    try {
      const response = await fetch(`/api/admin/assessments/${assessment.id}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('Failed to delete assessment')
      }
      fetchAssessments()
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
        difficulty: formState.difficulty,
        status: formState.status,
        tags: parseTags(tagsInput),
      }
      const url = formState.id ? `/api/admin/assessments/${formState.id}` : '/api/admin/assessments'
      const method = formState.id ? 'PATCH' : 'POST'
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to save assessment')
      }
      setShowForm(false)
      fetchAssessments()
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
          <h1 className="text-2xl font-semibold text-text-primary">Assessments</h1>
          <p className="text-sm text-text-muted">Manage coding challenges, difficulty, and publishing status.</p>
        </div>
        <button onClick={handleOpenCreate} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary text-dark-100 px-5 py-3 text-sm font-semibold">
          <Plus size={16} />
          New Assessment
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="md:col-span-2">
          <input
            type="search"
            placeholder="Search by title or tag"
            value={search}
            onChange={event => setSearch(event.target.value)}
            className="w-full rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
          />
        </div>
        <select
          value={difficultyFilter}
          onChange={event => setDifficultyFilter(event.target.value as any)}
          className="rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
        >
          <option value="all">All Difficulty</option>
          {difficulties.map(difficulty => (
            <option key={difficulty} value={difficulty}>
              {difficulty.toUpperCase()}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={event => setStatusFilter(event.target.value as any)}
          className="rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
        >
          <option value="all">All Statuses</option>
          {statusOptions.map(status => (
            <option key={status} value={status}>
              {status.toUpperCase()}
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
                <th className="px-4 py-3 font-medium">Difficulty</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Tags</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {assessmentsState.loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-text-muted">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin" size={18} />
                      Loading assessments...
                    </div>
                  </td>
                </tr>
              ) : filteredAssessments.length ? (
                filteredAssessments.map(assessment => (
                  <tr key={assessment.id} className="text-text-muted/90">
                    <td className="px-4 py-3 text-text-primary font-medium">{assessment.title}</td>
                    <td className="px-4 py-3 text-xs uppercase">{assessment.difficulty}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${assessment.status === 'published' ? 'bg-green-500/15 text-green-400' : 'bg-yellow-500/15 text-yellow-400'}`}>
                        {assessment.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">{assessment.tags.join(', ') || '—'}</td>
                    <td className="px-4 py-3 text-xs">{new Date(assessment.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenEdit(assessment)} className="rounded-full border border-primary/30 px-3 py-1 text-xs text-primary hover:bg-primary/10 flex items-center gap-1">
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button onClick={() => handleDelete(assessment)} className="rounded-full border border-red-500/30 px-3 py-1 text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-1">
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
                    No assessments match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {assessmentsState.error ? <div className="px-4 py-3 text-sm text-red-400">{assessmentsState.error}</div> : null}
      </div>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-xl rounded-3xl border border-primary/20 bg-dark-200 p-8 shadow-2xl space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-text-primary">{formState.id ? 'Update Assessment' : 'Create Assessment'}</h2>
              <p className="text-sm text-text-muted">Define coding challenges for practice or assessments.</p>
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
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Difficulty</span>
                  <select
                    value={formState.difficulty}
                    onChange={event => setFormState(prev => ({ ...prev, difficulty: event.target.value as AssessmentItem['difficulty'] }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  >
                    {difficulties.map(difficulty => (
                      <option key={difficulty} value={difficulty}>
                        {difficulty.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Status</span>
                  <select
                    value={formState.status}
                    onChange={event => setFormState(prev => ({ ...prev, status: event.target.value as AssessmentItem['status'] }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  >
                    {statusOptions.map(status => (
                      <option key={status} value={status}>
                        {status.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Tags</span>
                <input
                  value={tagsInput}
                  onChange={event => setTagsInput(event.target.value)}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  placeholder="Comma-separated tags"
                />
              </label>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-full border border-primary/20 px-5 py-2 text-sm text-text-muted hover:text-text-primary">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="rounded-full bg-gradient-to-r from-primary to-secondary px-6 py-2 text-sm font-semibold text-dark-100 disabled:opacity-70 flex items-center gap-2">
                  {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : null}
                  {formState.id ? 'Update Assessment' : 'Create Assessment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
