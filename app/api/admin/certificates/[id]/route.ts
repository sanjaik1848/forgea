import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { deleteCertificate, updateCertificate } from '@/lib/adminService'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const certificate = updateCertificate(params.id, body)
  if (!certificate) {
    return NextResponse.json({ message: 'Certificate not found' }, { status: 404 })
  }

  return NextResponse.json({ certificate })
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const success = deleteCertificate(params.id)
  if (!success) {
    return NextResponse.json({ message: 'Certificate not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
