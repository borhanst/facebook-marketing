import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '@/lib/session'
import { notFound, parseWith, serverError, unauthorized } from '@/lib/api'
import { encryptToken } from '@/lib/crypto'

const pageInput = z.object({
  pageName: z.string().trim().min(1).max(200),
  pageId: z.string().trim().min(1).max(100),
  accessToken: z.string().trim().min(1).max(5000),
  category: z.string().max(100).optional(),
})

const pageUpdate = z.object({
  pageName: z.string().trim().min(1).max(200).optional(),
  category: z.string().max(100).nullable().optional(),
  isActive: z.boolean().optional(),
  accessToken: z.string().trim().min(1).max(5000).optional(),
})

/** Never send the stored Facebook token to the client. */
function publicPage<T extends { accessToken: string }>(page: T) {
  const { accessToken: _accessToken, ...rest } = page
  return rest
}

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const pages = await db.fbPage.findMany({
      where: { userId: user.id },
      orderBy: { connectedAt: 'desc' },
    })
    return NextResponse.json(pages.map(publicPage))
  } catch (error) {
    return serverError('Pages GET', error)
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const parsed = parseWith(pageInput, await request.json())
    if (!parsed.success) return parsed.response
    const { accessToken, ...data } = parsed.data

    const page = await db.fbPage.create({
      data: {
        ...data,
        userId: user.id,
        accessToken: encryptToken(accessToken),
        category: data.category || 'Other',
        fanCount: 0,
        isActive: true,
      },
    })

    return NextResponse.json(publicPage(page), { status: 201 })
  } catch (error) {
    return serverError('Pages POST', error)
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

    const parsed = parseWith(pageUpdate, await request.json())
    if (!parsed.success) return parsed.response
    const { accessToken, ...data } = parsed.data

    const owned = await db.fbPage.findFirst({ where: { id, userId: user.id } })
    if (!owned) return notFound('Page')

    const page = await db.fbPage.update({
      where: { id: owned.id },
      data: {
        ...data,
        ...(accessToken ? { accessToken: encryptToken(accessToken) } : {}),
      },
    })
    return NextResponse.json(publicPage(page))
  } catch (error) {
    return serverError('Pages PATCH', error)
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

    const result = await db.fbPage.deleteMany({ where: { id, userId: user.id } })
    if (result.count === 0) return notFound('Page')
    return NextResponse.json({ success: true })
  } catch (error) {
    return serverError('Pages DELETE', error)
  }
}
