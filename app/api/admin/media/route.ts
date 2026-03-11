import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { createMediaAsset, listMediaAssets } from '@/lib/adminService'

export async function GET() {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ media: listMediaAssets() })
}

export async function POST(request: Request) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { type, label, url, page, sectionKey, visible } = body

  if (!type || !label || !url || !page || !sectionKey || typeof visible !== 'boolean') {
    return NextResponse.json({ message: 'Invalid payload.' }, { status: 400 })
  }

  const media = createMediaAsset({ type, label, url, page, sectionKey, visible })
  return NextResponse.json({ media }, { status: 201 })
}
