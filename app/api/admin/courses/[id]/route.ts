import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { deleteCourse, updateCourse } from '@/lib/adminService'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const course = updateCourse(params.id, body)
  if (!course) {
    return NextResponse.json({ message: 'Course not found' }, { status: 404 })
  }

  return NextResponse.json({ course })
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const success = deleteCourse(params.id)
  if (!success) {
    return NextResponse.json({ message: 'Course not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
