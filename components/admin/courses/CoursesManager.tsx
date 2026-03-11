'use client'

import { useEffect, useMemo, useState } from 'react'
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { CourseItem } from '@/lib/types'

const categories: CourseItem['category'][] = ['Web Development', 'Data Science', 'Mobile Development', 'DevOps', 'AI/ML', 'Design', 'Business']
const levels: CourseItem['level'][] = ['Beginner', 'Intermediate', 'Advanced']

const defaultForm: Omit<CourseItem, 'id' | 'createdAt' | 'rating'> & { id?: string; rating?: number } = {
  title: '',
  category: 'Web Development',
  instructor: '',
  duration: '',
  level: 'Beginner',
  rating: 4.5,
  price: 0,
  status: 'active',
}

type FetchState<T> = {
  data: T
  loading: boolean
  error: string
}

export default function CoursesManager() {
  const [coursesState, setCoursesState] = useState<FetchState<CourseItem[]>>({ data: [], loading: true, error: '' })
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | CourseItem['status']>('all')
  const [categoryFilter, setCategoryFilter] = useState<'all' | CourseItem['category']>('all')
  const [showForm, setShowForm] = useState(false)
  const [formState, setFormState] = useState(defaultForm)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchCourses = async () => {
    try {
      setCoursesState(prev => ({ ...prev, loading: true, error: '' }))
      const response = await fetch('/api/admin/courses', { cache: 'no-store' })
      if (!response.ok) {
        throw new Error('Failed to load courses')
      }
      const data = await response.json()
      setCoursesState({ data: data.courses, loading: false, error: '' })
    } catch (error: any) {
      setCoursesState(prev => ({ ...prev, loading: false, error: error.message || 'Unable to load courses' }))
    }
  }

  useEffect(() => {
    fetchCourses()
  }, [])

  const filteredCourses = useMemo(() => {
    const term = search.trim().toLowerCase()
    return coursesState.data.filter(course => {
      const matchesStatus = statusFilter === 'all' || course.status === statusFilter
      const matchesCategory = categoryFilter === 'all' || course.category === categoryFilter
      const matchesSearch = term
        ? course.title.toLowerCase().includes(term) || course.instructor.toLowerCase().includes(term)
        : true
      return matchesStatus && matchesCategory && matchesSearch
    })
  }, [coursesState.data, search, statusFilter, categoryFilter])

  const handleOpenCreate = () => {
    setFormState(defaultForm)
    setShowForm(true)
  }

  const handleOpenEdit = (course: CourseItem) => {
    setFormState({ ...course })
    setShowForm(true)
  }

  const handleDelete = async (course: CourseItem) => {
    if (!confirm(`Delete course "${course.title}"? This action cannot be undone.`)) {
      return
    }
    try {
      const response = await fetch(`/api/admin/courses/${course.id}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('Failed to delete course')
      }
      fetchCourses()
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
        category: formState.category,
        instructor: formState.instructor,
        duration: formState.duration,
        level: formState.level,
        rating: Number(formState.rating ?? 4.5),
        price: Number(formState.price),
        status: formState.status,
      }
      const url = formState.id ? `/api/admin/courses/${formState.id}` : '/api/admin/courses'
      const method = formState.id ? 'PATCH' : 'POST'
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to save course')
      }
      setShowForm(false)
      fetchCourses()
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
          <h1 className="text-2xl font-semibold text-text-primary">Courses</h1>
          <p className="text-sm text-text-muted">Manage course catalog, instructors, and pricing.</p>
        </div>
        <button onClick={handleOpenCreate} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary text-dark-100 px-5 py-3 text-sm font-semibold">
          <Plus size={16} />
          New Course
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="md:col-span-2">
          <input
            type="search"
            placeholder="Search by title or instructor"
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
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>
        <select
          value={categoryFilter}
          onChange={event => setCategoryFilter(event.target.value as any)}
          className="rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
        >
          <option value="all">All Categories</option>
          {categories.map(category => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-primary/20 bg-dark-200">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-widest text-text-muted">
                <th className="px-4 py-3 font-medium">Course</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Level</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Rating</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {coursesState.loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-text-muted">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin" size={18} />
                      Loading courses...
                    </div>
                  </td>
                </tr>
              ) : filteredCourses.length ? (
                filteredCourses.map(course => (
                  <tr key={course.id} className="text-text-muted/90">
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-text-primary font-medium">{course.title}</span>
                        <span className="text-xs text-text-muted">{course.instructor}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">{course.category}</td>
                    <td className="px-4 py-3 text-xs">{course.level}</td>
                    <td className="px-4 py-3">${course.price.toFixed(2)}</td>
                    <td className="px-4 py-3">{course.rating.toFixed(1)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${course.status === 'active' ? 'bg-green-500/15 text-green-400' : 'bg-orange-500/15 text-orange-400'}`}>
                        {course.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenEdit(course)} className="rounded-full border border-primary/30 px-3 py-1 text-xs text-primary hover:bg-primary/10 flex items-center gap-1">
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button onClick={() => handleDelete(course)} className="rounded-full border border-red-500/30 px-3 py-1 text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-1">
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-text-muted">
                    No courses match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {coursesState.error ? <div className="px-4 py-3 text-sm text-red-400">{coursesState.error}</div> : null}
      </div>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-2xl rounded-3xl border border-primary/20 bg-dark-200 p-8 shadow-2xl space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-text-primary">{formState.id ? 'Update Course' : 'Create Course'}</h2>
              <p className="text-sm text-text-muted">Set curriculum details, pricing, and instructor info.</p>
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
                  <span className="text-xs uppercase tracking-widest text-text-muted">Category</span>
                  <select
                    value={formState.category}
                    onChange={event => setFormState(prev => ({ ...prev, category: event.target.value as CourseItem['category'] }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Level</span>
                  <select
                    value={formState.level}
                    onChange={event => setFormState(prev => ({ ...prev, level: event.target.value as CourseItem['level'] }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  >
                    {levels.map(level => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Instructor</span>
                  <input
                    value={formState.instructor}
                    onChange={event => setFormState(prev => ({ ...prev, instructor: event.target.value }))}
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
                    placeholder="e.g. 12 weeks"
                    required
                  />
                </label>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Price (USD)</span>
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
                  <span className="text-xs uppercase tracking-widest text-text-muted">Rating</span>
                  <input
                    type="number"
                    step="0.1"
                    min={1}
                    max={5}
                    value={formState.rating}
                    onChange={event => setFormState(prev => ({ ...prev, rating: Number(event.target.value) }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-xs uppercase tracking-widest text-text-muted">Status</span>
                  <select
                    value={formState.status}
                    onChange={event => setFormState(prev => ({ ...prev, status: event.target.value as CourseItem['status'] }))}
                    className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  >
                    <option value="active">Active</option>
                    <option value="archived">Archived</option>
                  </select>
                </label>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-full border border-primary/20 px-5 py-2 text-sm text-text-muted hover:text-text-primary">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="rounded-full bg-gradient-to-r from-primary to-secondary px-6 py-2 text-sm font-semibold text-dark-100 disabled:opacity-70 flex items-center gap-2">
                  {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : null}
                  {formState.id ? 'Update Course' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
