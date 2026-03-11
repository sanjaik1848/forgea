import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { createEvent, listEvents } from '@/lib/adminService'

export async function GET() {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ events: listEvents() })
}

export async function POST(request: Request) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { title, startDate, endDate, location, status } = body

  if (!title || !startDate || !endDate || !location || !status) {
    return NextResponse.json({ message: 'Title, dates, location, and status are required.' }, { status: 400 })
  }

  const event = createEvent({ title, startDate, endDate, location, status })
  return NextResponse.json({ event }, { status: 201 })
}
