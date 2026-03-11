import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { createContentSection, listContentSections } from '@/lib/adminService'

export async function GET() {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ sections: listContentSections() })
}

export async function POST(request: Request) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { page, sectionKey, title, body: contentBody, mediaUrl, order, visible } = body

  if (!page || !sectionKey || !title || typeof order !== 'number' || typeof visible !== 'boolean') {
    return NextResponse.json({ message: 'Invalid payload.' }, { status: 400 })
  }

  const section = createContentSection({ page, sectionKey, title, body: contentBody || '', mediaUrl: mediaUrl || null, order, visible })
  return NextResponse.json({ section }, { status: 201 })
}
