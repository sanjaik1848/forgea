import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { listNotifications } from '@/lib/adminService'

export async function GET() {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ notifications: listNotifications() })
}
