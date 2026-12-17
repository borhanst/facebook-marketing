import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '@/lib/session'
import { isNotFoundError, notFound, parseWith, serverError, unauthorized } from '@/lib/api'

const productInput = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().max(5000).nullish(),
  price: z.coerce.number().min(0),
  currency: z.string().trim().min(1).max(8).optional(),
  category: z.string().max(100).nullish(),
  imageUrl: z.string().max(2000).nullish(),
  stockQuantity: z.coerce.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
})

const productUpdate = productInput.partial()

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const products = await db.product.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(products)
  } catch (error) {
    return serverError('Products GET', error)
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const parsed = parseWith(productInput, await request.json())
    if (!parsed.success) return parsed.response

    const product = await db.product.create({
      data: { ...parsed.data, userId: user.id },
    })
    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    return serverError('Products POST', error)
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

    const parsed = parseWith(productUpdate, await request.json())
    if (!parsed.success) return parsed.response

    const product = await db.product.update({
      where: { id, userId: user.id },
      data: parsed.data,
    })
    return NextResponse.json(product)
  } catch (error) {
    if (isNotFoundError(error)) return notFound('Product')
    return serverError('Products PATCH', error)
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

    const result = await db.product.deleteMany({ where: { id, userId: user.id } })
    if (result.count === 0) return notFound('Product')
    return NextResponse.json({ success: true })
  } catch (error) {
    return serverError('Products DELETE', error)
  }
}
