import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { deleteProduct, updateProduct } from '@/lib/adminService'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const product = updateProduct(params.id, body)
  if (!product) {
    return NextResponse.json({ message: 'Product not found' }, { status: 404 })
  }

  return NextResponse.json({ product })
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const success = deleteProduct(params.id)
  if (!success) {
    return NextResponse.json({ message: 'Product not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
