import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '@/lib/session'
import { notFound, parseWith, serverError, unauthorized } from '@/lib/api'

const revenueInput = z.object({
  amount: z.coerce.number().positive(),
  source: z.string().max(100).optional(),
  method: z.string().max(100).nullish(),
  note: z.string().max(2000).nullish(),
  orderId: z.string().optional().nullable(),
})

const revenueUpdate = z.object({
  amount: z.coerce.number().positive().optional(),
  source: z.string().max(100).optional(),
  method: z.string().max(100).nullish(),
  note: z.string().max(2000).nullish(),
})

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const revenues = await db.revenue.findMany({
      where: { userId: user.id },
      include: { order: true },
      orderBy: { confirmedAt: 'desc' },
    })
    return NextResponse.json(revenues)
  } catch (error) {
    return serverError('Revenue GET', error)
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const parsed = parseWith(revenueInput, await request.json())
    if (!parsed.success) return parsed.response
    const body = parsed.data

    if (body.orderId) {
      const order = await db.order.findFirst({ where: { id: body.orderId, userId: user.id } })
      if (!order) return notFound('Order')
    }

    const revenue = await db.revenue.create({
      data: {
        userId: user.id,
        orderId: body.orderId ?? null,
        amount: body.amount,
        currency: 'BDT',
        source: body.source || 'Cash',
        method: body.method ?? null,
        note: body.note ?? null,
      },
    })

    return NextResponse.json(revenue, { status: 201 })
  } catch (error) {
    return serverError('Revenue POST', error)
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

    const parsed = parseWith(revenueUpdate, await request.json())
    if (!parsed.success) return parsed.response

    const result = await db.revenue.updateMany({
      where: { id, userId: user.id },
      data: parsed.data,
    })
    if (result.count === 0) return notFound('Revenue entry')

    const revenue = await db.revenue.findFirst({ where: { id, userId: user.id } })
    return NextResponse.json(revenue)
  } catch (error) {
    return serverError('Revenue PATCH', error)
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

    const result = await db.revenue.deleteMany({ where: { id, userId: user.id } })
    if (result.count === 0) return notFound('Revenue entry')
    return NextResponse.json({ success: true })
  } catch (error) {
    return serverError('Revenue DELETE', error)
  }
}
