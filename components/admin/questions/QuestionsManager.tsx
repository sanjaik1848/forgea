'use client'

import { useEffect, useMemo, useState } from 'react'
import { Loader2, Plus, Pencil, Trash2, RefreshCw, X, AlertTriangle } from 'lucide-react'
import { QuestionItem, QuestionType } from '@/lib/types'

const difficulties: QuestionItem['difficulty'][] = ['Easy', 'Medium', 'Hard']
const questionTypes: QuestionType[] = ['MCQ', 'Coding']

interface FetchState<T> {
  data: T
  loading: boolean
  error: string
}

interface QuestionFormState {
  id?: string
  type: QuestionType
  question: string
  options: string[]
  correctAnswer: string
  solution: string
  inputExample: string
  outputExample: string
  constraints: string
  languages: string
  difficulty: QuestionItem['difficulty']
  category: string
}

const defaultForm: QuestionFormState = {
  type: 'MCQ',
  question: '',
  options: ['Option 1', 'Option 2', 'Option 3'],
  correctAnswer: '',
  solution: '',
  inputExample: '',
  outputExample: '',
  constraints: '',
  languages: 'Python, JavaScript, C++',
  difficulty: 'Easy',
  category: '',
}

export default function QuestionsManager() {
  const [questionsState, setQuestionsState] = useState<FetchState<QuestionItem[]>>({ data: [], loading: true, error: '' })
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | QuestionType>('all')
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | QuestionItem['difficulty']>('all')
  const [categoryFilter, setCategoryFilter] = useState<'all' | string>('all')
  const [formState, setFormState] = useState<QuestionFormState>(defaultForm)
  const [showForm, setShowForm] = useState(false)
  const [showDeleteId, setShowDeleteId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const fetchQuestions = async () => {
    try {
      setQuestionsState(prev => ({ ...prev, loading: true, error: '' }))
      const response = await fetch('/api/admin/questions', { cache: 'no-store' })
      if (!response.ok) {
        throw new Error('Failed to load questions')
      }
      const data = await response.json()
      setQuestionsState({ data: data.questions, loading: false, error: '' })
    } catch (error: any) {
      setQuestionsState(prev => ({ ...prev, loading: false, error: error.message || 'Unable to load questions' }))
    }
  }

  useEffect(() => {
    fetchQuestions()
  }, [])

  const categories = useMemo(() => {
    const values = new Set<string>()
    questionsState.data.forEach(item => {
      if (item.category) {
        values.add(item.category)
      }
    })
    return Array.from(values)
  }, [questionsState.data])

  const filteredQuestions = useMemo(() => {
    const term = search.trim().toLowerCase()
    return questionsState.data.filter(question => {
      const matchesType = typeFilter === 'all' || question.type === typeFilter
      const matchesDifficulty = difficultyFilter === 'all' || question.difficulty === difficultyFilter
      const matchesCategory = categoryFilter === 'all' || question.category === categoryFilter
      const matchesSearch = term
        ? question.question.toLowerCase().includes(term) || question.category.toLowerCase().includes(term)
        : true
      return matchesType && matchesDifficulty && matchesCategory && matchesSearch
    })
  }, [questionsState.data, search, typeFilter, difficultyFilter, categoryFilter])

  const handleTypeChange = (value: QuestionType) => {
    setFormState(prev => {
      if (value === 'MCQ') {
        const nextOptions = prev.options.length >= 3 ? prev.options.slice(0, 5) : ['Option 1', 'Option 2', 'Option 3']
        return {
          ...prev,
          type: value,
          options: nextOptions,
          correctAnswer: nextOptions[0] || '',
          solution: '',
          inputExample: '',
          outputExample: '',
          constraints: '',
          languages: '',
        }
      }

      return {
        ...prev,
        type: value,
        options: [],
        correctAnswer: '',
        solution: prev.solution || '',
        inputExample: prev.inputExample || '',
        outputExample: prev.outputExample || '',
        constraints: prev.constraints || '',
        languages: prev.languages || 'Python, JavaScript, C++',
      }
    })
  }

  const handleOpenCreate = () => {
    setFormState(defaultForm)
    setShowForm(true)
  }

  const handleOpenEdit = (question: QuestionItem) => {
    setFormState({
      id: question.id,
      type: question.type,
      question: question.question,
      options: question.type === 'MCQ' && question.options.length ? question.options : ['Option 1', 'Option 2', 'Option 3'],
      correctAnswer: question.correctAnswer || '',
      solution: question.solution || '',
      inputExample: question.inputExample || '',
      outputExample: question.outputExample || '',
      constraints: question.constraints || '',
      languages: question.languages.join(', '),
      difficulty: question.difficulty,
      category: question.category,
    })
    setShowForm(true)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      const payload = {
        type: formState.type,
        question: formState.question,
        options: formState.type === 'MCQ' ? formState.options : [],
        correctAnswer: formState.type === 'MCQ' ? formState.correctAnswer : null,
        solution: formState.type === 'Coding' ? formState.solution : null,
        inputExample: formState.type === 'Coding' ? formState.inputExample : null,
        outputExample: formState.type === 'Coding' ? formState.outputExample : null,
        constraints: formState.type === 'Coding' ? formState.constraints : null,
        languages: formState.type === 'Coding'
          ? formState.languages.split(',').map(lang => lang.trim()).filter(Boolean)
          : [],
        difficulty: formState.difficulty,
        category: formState.category,
      }

      const url = formState.id ? `/api/admin/questions/${formState.id}` : '/api/admin/questions'
      const method = formState.id ? 'PUT' : 'POST'
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to save question')
      }

      await fetchQuestions()
      setShowForm(false)
      setFormState(defaultForm)
    } catch (error: any) {
      alert(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!showDeleteId) {
      return
    }
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/admin/questions/${showDeleteId}`, { method: 'DELETE' })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Unable to delete question')
      }
      await fetchQuestions()
      setShowDeleteId(null)
    } catch (error: any) {
      alert(error.message)
    } finally {
      setIsDeleting(false)
    }
  }

  const addOption = () => {
    setFormState(prev => {
      if (prev.options.length >= 5) {
        return prev
      }
      return { ...prev, options: [...prev.options, `Option ${prev.options.length + 1}`] }
    })
  }

  const removeOption = (index: number) => {
    setFormState(prev => {
      if (prev.options.length <= 3) {
        return prev
      }
      const next = prev.options.filter((_, i) => i !== index)
      return { ...prev, options: next }
    })
  }

  const updateOption = (index: number, value: string) => {
    setFormState(prev => {
      const next = [...prev.options]
      next[index] = value
      return { ...prev, options: next }
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Practice Questions</h1>
          <p className="text-sm text-text-muted">Manage MCQs and coding problems displayed on the practice page.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchQuestions}
            className="flex items-center gap-2 rounded-full border border-primary/30 px-5 py-2 text-sm text-primary hover:bg-primary/10"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary text-dark-100 px-5 py-3 text-sm font-semibold"
          >
            <Plus size={16} />
            New Question
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="md:col-span-2">
          <input
            type="search"
            placeholder="Search by question or category"
            value={search}
            onChange={event => setSearch(event.target.value)}
            className="w-full rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
          />
        </div>
        <select
          value={typeFilter}
          onChange={event => setTypeFilter(event.target.value as QuestionType | 'all')}
          className="rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
        >
          <option value="all">All Types</option>
          {questionTypes.map(type => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <select
          value={difficultyFilter}
          onChange={event => setDifficultyFilter(event.target.value as QuestionItem['difficulty'] | 'all')}
          className="rounded-xl border border-primary/20 bg-dark-200 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
        >
          <option value="all">All Difficulties</option>
          {difficulties.map(difficulty => (
            <option key={difficulty} value={difficulty}>
              {difficulty}
            </option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={event => setCategoryFilter(event.target.value || 'all')}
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
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Difficulty</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {questionsState.loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-text-muted">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin" size={18} />
                      Loading questions...
                    </div>
                  </td>
                </tr>
              ) : filteredQuestions.length ? (
                filteredQuestions.map(question => (
                  <tr key={question.id} className="text-text-muted/90">
                    <td className="px-4 py-3 font-mono text-xs text-text-muted">{question.id}</td>
                    <td className="px-4 py-3 font-semibold text-text-primary">{question.type}</td>
                    <td className="px-4 py-3">{question.difficulty}</td>
                    <td className="px-4 py-3">{question.category}</td>
                    <td className="px-4 py-3 text-xs">{new Date(question.updatedAt).toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(question)}
                          className="rounded-full border border-primary/30 px-3 py-1 text-xs text-primary hover:bg-primary/10 flex items-center gap-1"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button
                          onClick={() => setShowDeleteId(question.id)}
                          className="rounded-full border border-red-500/30 px-3 py-1 text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-1"
                        >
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
                    No questions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {questionsState.error ? (
          <div className="border-t border-primary/10 px-4 py-3 text-sm text-red-400">{questionsState.error}</div>
        ) : null}
      </div>

      {showForm ? (
        <QuestionFormDialog
          formState={formState}
          setFormState={setFormState}
          onClose={() => {
            setShowForm(false)
            setFormState(defaultForm)
          }}
          onSubmit={handleSubmit}
          addOption={addOption}
          removeOption={removeOption}
          updateOption={updateOption}
          onTypeChange={handleTypeChange}
          isSubmitting={isSubmitting}
        />
      ) : null}

      {showDeleteId ? (
        <ConfirmationDialog
          title="Delete Question"
          description="This action will permanently remove the question from the practice page."
          onCancel={() => setShowDeleteId(null)}
          onConfirm={handleDelete}
          loading={isDeleting}
        />
      ) : null}
    </div>
  )
}

interface QuestionFormDialogProps {
  formState: QuestionFormState
  setFormState: React.Dispatch<React.SetStateAction<QuestionFormState>>
  onClose: () => void
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  addOption: () => void
  removeOption: (index: number) => void
  updateOption: (index: number, value: string) => void
  onTypeChange: (value: QuestionType) => void
  isSubmitting: boolean
}

const QuestionFormDialog = ({
  formState,
  setFormState,
  onClose,
  onSubmit,
  addOption,
  removeOption,
  updateOption,
  onTypeChange,
  isSubmitting,
}: QuestionFormDialogProps) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-3xl rounded-3xl border border-primary/20 bg-dark-200 p-8 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-text-primary">{formState.id ? 'Edit Question' : 'New Question'}</h2>
            <p className="text-sm text-text-muted">Capture structured data for MCQs and coding problems.</p>
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-primary">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-xs uppercase tracking-widest text-text-muted">Type</span>
              <select
                value={formState.type}
                onChange={event => onTypeChange(event.target.value as QuestionType)}
                className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
              >
                {questionTypes.map(type => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-xs uppercase tracking-widest text-text-muted">Difficulty</span>
              <select
                value={formState.difficulty}
                onChange={event => setFormState(prev => ({ ...prev, difficulty: event.target.value as QuestionItem['difficulty'] }))}
                className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
              >
                {difficulties.map(difficulty => (
                  <option key={difficulty} value={difficulty}>
                    {difficulty}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="space-y-2">
            <span className="text-xs uppercase tracking-widest text-text-muted">Category</span>
            <input
              value={formState.category}
              onChange={event => setFormState(prev => ({ ...prev, category: event.target.value }))}
              className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
              placeholder="e.g. Arrays, Strings, Graphs"
              required
            />
          </label>

          <label className="space-y-2">
            <span className="text-xs uppercase tracking-widest text-text-muted">Question</span>
            <textarea
              value={formState.question}
              onChange={event => setFormState(prev => ({ ...prev, question: event.target.value }))}
              className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none min-h-[120px]"
              required
            />
          </label>

          {formState.type === 'MCQ' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest text-text-muted">Options</span>
                <button
                  type="button"
                  onClick={addOption}
                  className="text-xs font-semibold text-primary hover:text-secondary"
                  disabled={formState.options.length >= 5}
                >
                  Add option
                </button>
              </div>
              <div className="space-y-2">
                {formState.options.map((option, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      value={option}
                      onChange={event => updateOption(index, event.target.value)}
                      className="flex-1 rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                      required
                    />
                    {formState.options.length > 3 ? (
                      <button
                        type="button"
                        onClick={() => removeOption(index)}
                        className="text-xs text-red-400 hover:text-red-300"
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>

              <label className="space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Correct Answer</span>
                <select
                  value={formState.correctAnswer}
                  onChange={event => setFormState(prev => ({ ...prev, correctAnswer: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  required
                >
                  <option value="" disabled>
                    Select correct option
                  </option>
                  {formState.options.map(option => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 md:col-span-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Solution Placeholder</span>
                <textarea
                  value={formState.solution}
                  onChange={event => setFormState(prev => ({ ...prev, solution: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none min-h-[120px]"
                  placeholder="Provide hints or a reference solution"
                />
              </label>
              <label className="space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Input Example</span>
                <textarea
                  value={formState.inputExample}
                  onChange={event => setFormState(prev => ({ ...prev, inputExample: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none min-h-[80px]"
                />
              </label>
              <label className="space-y-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Output Example</span>
                <textarea
                  value={formState.outputExample}
                  onChange={event => setFormState(prev => ({ ...prev, outputExample: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none min-h-[80px]"
                />
              </label>
              <label className="space-y-2 md:col-span-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Constraints</span>
                <textarea
                  value={formState.constraints}
                  onChange={event => setFormState(prev => ({ ...prev, constraints: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none min-h-[80px]"
                />
              </label>
              <label className="space-y-2 md:col-span-2">
                <span className="text-xs uppercase tracking-widest text-text-muted">Supported Languages</span>
                <input
                  value={formState.languages}
                  onChange={event => setFormState(prev => ({ ...prev, languages: event.target.value }))}
                  className="w-full rounded-xl border border-primary/20 bg-dark-100 px-4 py-3 text-sm text-text-primary focus:border-primary outline-none"
                  placeholder="Comma separated languages (e.g. Python, JavaScript, C++)"
                  required
                />
              </label>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-primary/20 px-5 py-2 text-sm text-text-muted hover:text-text-primary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary px-6 py-2 text-sm font-semibold text-dark-100 disabled:opacity-70"
            >
              {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : null}
              {formState.id ? 'Update Question' : 'Create Question'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

interface ConfirmationDialogProps {
  title: string
  description: string
  onCancel: () => void
  onConfirm: () => void
  loading?: boolean
}

const ConfirmationDialog = ({ title, description, onCancel, onConfirm, loading }: ConfirmationDialogProps) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md rounded-3xl border border-primary/20 bg-dark-200 p-8 shadow-2xl space-y-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-1 text-red-400" size={24} />
          <div>
            <h2 className="text-xl font-semibold text-text-primary">{title}</h2>
            <p className="text-sm text-text-muted">{description}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-primary/20 px-5 py-2 text-sm text-text-muted hover:text-text-primary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex items-center gap-2 rounded-full bg-red-500/90 px-6 py-2 text-sm font-semibold text-dark-100 disabled:opacity-70"
          >
            {loading ? <Loader2 className="animate-spin" size={16} /> : null}
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
