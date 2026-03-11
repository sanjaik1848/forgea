import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { deleteAssessment, updateAssessment } from '@/lib/adminService'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const assessment = updateAssessment(params.id, body)
  if (!assessment) {
    return NextResponse.json({ message: 'Assessment not found' }, { status: 404 })
  }

  return NextResponse.json({ assessment })
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const success = deleteAssessment(params.id)
  if (!success) {
    return NextResponse.json({ message: 'Assessment not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
