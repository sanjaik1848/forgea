import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { createCertificate, listCertificates } from '@/lib/adminService'

export async function GET() {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ certificates: listCertificates() })
}

export async function POST(request: Request) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { name, issuedTo, course, issueDate, status } = body

  if (!name || !issuedTo || !course || !issueDate || !status) {
    return NextResponse.json({ message: 'Invalid payload.' }, { status: 400 })
  }

  const certificate = createCertificate({ name, issuedTo, course, issueDate, status })
  return NextResponse.json({ certificate }, { status: 201 })
}
