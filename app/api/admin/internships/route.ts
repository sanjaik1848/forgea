import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { createInternship, listInternships } from '@/lib/adminService'

export async function GET() {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ internships: listInternships() })
}

export async function POST(request: Request) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { title, type, domain, duration, mode, difficulty, stipend, description, mentor, status } = body

  if (!title || !type || !domain || !duration || !mode || !difficulty || !description || !mentor || !status) {
    return NextResponse.json({ message: 'Invalid payload.' }, { status: 400 })
  }

  const internship = createInternship({ title, type, domain, duration, mode, difficulty, stipend, description, mentor, status })
  return NextResponse.json({ internship }, { status: 201 })
}
