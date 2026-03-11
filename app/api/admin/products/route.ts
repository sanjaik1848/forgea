import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { createProduct, listProducts } from '@/lib/adminService'

export async function GET() {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }
  return NextResponse.json({ products: listProducts() })
}

export async function POST(request: Request) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { name, price, status } = body

  if (!name || typeof price !== 'number' || !status) {
    return NextResponse.json({ message: 'Name, price, and status are required.' }, { status: 400 })
  }

  const product = createProduct({ name, price, status })
  return NextResponse.json({ product }, { status: 201 })
}
