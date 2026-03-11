import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth'
import { createBlogPost, listBlogPosts } from '@/lib/adminService'

export async function GET() {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ posts: listBlogPosts() })
}

export async function POST(request: Request) {
  const admin = requireAdmin()
  if (!admin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { title, slug, status } = body

  if (!title || !slug || !status) {
    return NextResponse.json({ message: 'Title, slug, and status are required.' }, { status: 400 })
  }

  const post = createBlogPost({ title, slug, status })
  return NextResponse.json({ post }, { status: 201 })
}
