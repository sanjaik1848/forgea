import { NextResponse } from 'next/server'
import { authenticateAdmin, createAdminToken, setAdminSession } from '@/lib/auth'

export async function POST(request: Request) {
  const body = await request.json()
  const { email, password } = body

  if (!email || !password) {
    return NextResponse.json({ message: 'Email and password are required.' }, { status: 400 })
  }

  const admin = await authenticateAdmin(email, password)
  if (!admin) {
    return NextResponse.json({ message: 'Invalid credentials.' }, { status: 401 })
  }

  const token = createAdminToken(admin)
  setAdminSession(token)

  return NextResponse.json({
    success: true,
    admin: {
      id: admin.id,
      email: admin.email,
      name: admin.name,
    },
  })
}
