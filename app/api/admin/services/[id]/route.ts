import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { deleteService, updateService } from '@/lib/adminService'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const service = updateService(params.id, body)
  if (!service) {
    return NextResponse.json({ message: 'Service not found' }, { status: 404 })
  }

  return NextResponse.json({ service })
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const success = deleteService(params.id)
  if (!success) {
    return NextResponse.json({ message: 'Service not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
