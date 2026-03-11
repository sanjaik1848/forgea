import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { createUser, listUsers } from '@/lib/adminService'

export async function GET() {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ users: listUsers() })
}

export async function POST(request: Request) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { email, name, status } = body

  if (!email || !name || !status) {
    return NextResponse.json({ message: 'Email, name, and status are required.' }, { status: 400 })
  }

  const user = createUser({ email, name, status })
  return NextResponse.json({ user }, { status: 201 })
}
