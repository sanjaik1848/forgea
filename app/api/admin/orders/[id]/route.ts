import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { updateOrder } from '@/lib/adminService'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const order = updateOrder(params.id, body)
  if (!order) {
    return NextResponse.json({ message: 'Order not found' }, { status: 404 })
  }

  return NextResponse.json({ order })
}
