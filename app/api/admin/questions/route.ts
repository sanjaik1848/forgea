import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { createQuestion, listQuestions } from '@/lib/adminService'

export async function GET() {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ questions: listQuestions() })
}

export async function POST(request: Request) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const {
    type,
    question,
    options = [],
    correctAnswer = null,
    solution = null,
    inputExample = null,
    outputExample = null,
    constraints = null,
    languages = [],
    difficulty,
    category,
  } = body

  if (!type || !question || !difficulty || !category) {
    return NextResponse.json({ message: 'Invalid payload.' }, { status: 400 })
  }

  if (type === 'MCQ') {
    if (!Array.isArray(options) || options.length < 3 || !correctAnswer) {
      return NextResponse.json({ message: 'MCQ questions require 3-5 options and a correct answer.' }, { status: 400 })
    }
  }

  const normalizedLanguages = Array.isArray(languages) ? languages : []

  const questionItem = createQuestion({
    type,
    question,
    options,
    correctAnswer,
    solution,
    inputExample,
    outputExample,
    constraints,
    languages: normalizedLanguages,
    difficulty,
    category,
  })

  return NextResponse.json({ question: questionItem }, { status: 201 })
}
