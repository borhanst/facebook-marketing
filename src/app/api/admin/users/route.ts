import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '@/lib/session'
import { forbidden, notFound, parseWith, serverError, unauthorized } from '@/lib/api'

const userUpdate = z.object({
  userId: z.string().min(1),
  isActive: z.boolean().optional(),
  role: z.enum(['user', 'admin']).optional(),
})

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()
    if (user.role !== 'admin') return forbidden()

    const { searchParams } = new URL(request.url)
    const q = (searchParams.get('q') || '').trim()
    const page = Math.max(1, Number(searchParams.get('page')) || 1)
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit')) || 20))

    const where = q
      ? {
          OR: [
            { email: { contains: q, mode: 'insensitive' as const } },
            { name: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}

    const [users, total] = await Promise.all([
      db.user.findMany({
        where,
        select: {
          id: true, email: true, name: true, role: true, isActive: true,
          provider: true, createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.user.count({ where }),
    ])

    return NextResponse.json({ users, total, page, limit })
  } catch (error) {
    return serverError('Admin users GET', error)
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()
    if (user.role !== 'admin') return forbidden()

    const parsed = parseWith(userUpdate, await request.json())
    if (!parsed.success) return parsed.response
    const { userId, ...changes } = parsed.data

    if (userId === user.id) {
      return NextResponse.json(
        { error: 'You cannot change your own role or status' },
        { status: 400 }
      )
    }

    const updated = await db.user.update({
      where: { id: userId },
      data: changes,
      select: { id: true, email: true, name: true, role: true, isActive: true },
    })
    return NextResponse.json(updated)
  } catch (error) {
    if (typeof error === 'object' && error && 'code' in error && error.code === 'P2025') {
      return notFound('User')
    }
    return serverError('Admin users PATCH', error)
  }
}
