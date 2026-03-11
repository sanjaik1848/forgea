import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { deleteQuestion, findQuestion, updateQuestion } from '@/lib/adminService'

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const question = findQuestion(params.id)
  if (!question) {
    return NextResponse.json({ message: 'Question not found' }, { status: 404 })
  }

  return NextResponse.json({ question })
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()

  if (body.type === 'MCQ') {
    if (!Array.isArray(body.options) || body.options.length < 3 || body.options.length > 5 || !body.correctAnswer) {
      return NextResponse.json({ message: 'MCQ questions require 3-5 options and a correct answer.' }, { status: 400 })
    }
  }

  if (body.type === 'Coding') {
    if (!Array.isArray(body.languages) || body.languages.length === 0) {
      return NextResponse.json({ message: 'Coding questions require at least one language.' }, { status: 400 })
    }
  }

  const question = updateQuestion(params.id, body)
  if (!question) {
    return NextResponse.json({ message: 'Question not found' }, { status: 404 })
  }

  return NextResponse.json({ question })
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const success = deleteQuestion(params.id)
  if (!success) {
    return NextResponse.json({ message: 'Question not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
