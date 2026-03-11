import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { filterOrders, listOrders } from '@/lib/adminService'

export async function GET(request: Request) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status') as any
  const userId = searchParams.get('userId') || undefined
  const productId = searchParams.get('productId') || undefined

  if (!status && !userId && !productId) {
    return NextResponse.json({ orders: listOrders() })
  }

  const orders = filterOrders({ status, userId, productId })
  return NextResponse.json({ orders })
}
