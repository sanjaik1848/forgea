import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { markNotificationRead } from '@/lib/adminService'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const notification = markNotificationRead(params.id)
  if (!notification) {
    return NextResponse.json({ message: 'Notification not found' }, { status: 404 })
  }

  return NextResponse.json({ notification })
}
