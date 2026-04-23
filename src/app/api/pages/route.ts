import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const user = await db.user.findFirst({ where: { email: 'admin@socialsell.com' } })
    if (!user) {
      return NextResponse.json([])
    }
    const pages = await db.fbPage.findMany({
      where: { userId: user.id },
      orderBy: { connectedAt: 'desc' },
    })
    return NextResponse.json(pages)
  } catch (error) {
    console.error('Pages GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch pages' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { pageName, pageId, accessToken, category } = body

    if (!pageName || !pageId || !accessToken) {
      return NextResponse.json({ error: 'Page name, page ID, and access token are required' }, { status: 400 })
    }

    let user = await db.user.findFirst({ where: { email: 'admin@socialsell.com' } })
    if (!user) {
      user = await db.user.create({ data: { email: 'admin@socialsell.com', name: 'Admin User' } })
    }

    const page = await db.fbPage.create({
      data: {
        userId: user.id,
        pageId,
        pageName,
        accessToken,
        category: category || 'Other',
        fanCount: Math.floor(Math.random() * 50000) + 1000,
        isActive: true,
      },
    })

    return NextResponse.json(page, { status: 201 })
  } catch (error) {
    console.error('Pages POST error:', error)
    return NextResponse.json({ error: 'Failed to connect page' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const body = await request.json()
    const page = await db.fbPage.update({
      where: { id },
      data: body,
    })
    return NextResponse.json(page)
  } catch (error) {
    console.error('Pages PATCH error:', error)
    return NextResponse.json({ error: 'Failed to update page' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    await db.fbPage.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Pages DELETE error:', error)
    return NextResponse.json({ error: 'Failed to delete page' }, { status: 500 })
  }
}
