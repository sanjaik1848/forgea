import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { createAssessment, listAssessments } from '@/lib/adminService'

export async function GET() {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ assessments: listAssessments() })
}

export async function POST(request: Request) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { title, difficulty, tags, status } = body

  if (!title || !difficulty || !status) {
    return NextResponse.json({ message: 'Invalid payload.' }, { status: 400 })
  }

  const assessment = createAssessment({ title, difficulty, tags: Array.isArray(tags) ? tags : [], status })
  return NextResponse.json({ assessment }, { status: 201 })
}
