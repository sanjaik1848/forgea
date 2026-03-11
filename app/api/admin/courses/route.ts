import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { createCourse, listCourses } from '@/lib/adminService'

export async function GET() {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ courses: listCourses() })
}

export async function POST(request: Request) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { title, category, instructor, duration, level, rating, price, status } = body

  if (!title || !category || !instructor || !duration || !level || typeof price !== 'number' || !status) {
    return NextResponse.json({ message: 'Invalid payload.' }, { status: 400 })
  }

  const course = createCourse({ title, category, instructor, duration, level, rating, price, status })
  return NextResponse.json({ course }, { status: 201 })
}
