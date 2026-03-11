import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { createService, listServices } from '@/lib/adminService'

export async function GET() {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ services: listServices() })
}

export async function POST(request: Request) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { name, description, price, status } = body

  if (!name || !description || typeof price !== 'number' || !status) {
    return NextResponse.json({ message: 'Name, description, price, and status are required.' }, { status: 400 })
  }

  const service = createService({ name, description, price, status })
  return NextResponse.json({ service }, { status: 201 })
}
