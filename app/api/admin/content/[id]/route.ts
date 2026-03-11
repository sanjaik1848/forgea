import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { deleteContentSection, updateContentSection } from '@/lib/adminService'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const section = updateContentSection(params.id, body)
  if (!section) {
    return NextResponse.json({ message: 'Section not found' }, { status: 404 })
  }

  return NextResponse.json({ section })
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const success = deleteContentSection(params.id)
  if (!success) {
    return NextResponse.json({ message: 'Section not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
