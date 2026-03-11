import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { deleteMediaAsset, updateMediaAsset } from '@/lib/adminService'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const media = updateMediaAsset(params.id, body)
  if (!media) {
    return NextResponse.json({ message: 'Media asset not found' }, { status: 404 })
  }

  return NextResponse.json({ media })
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const success = deleteMediaAsset(params.id)
  if (!success) {
    return NextResponse.json({ message: 'Media asset not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
