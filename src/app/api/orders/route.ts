import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '@/lib/session'
import { isNotFoundError, notFound, parseWith, serverError, unauthorized } from '@/lib/api'

const orderInput = z.object({
  customerName: z.string().trim().min(1).max(200),
  customerPhone: z.string().trim().min(1).max(50),
  customerAddress: z.string().trim().min(1).max(1000),
  productId: z.string().optional().nullable(),
  commentId: z.string().optional().nullable(),
  quantity: z.coerce.number().int().positive().optional(),
  totalPrice: z.coerce.number().min(0).optional(),
  note: z.string().max(2000).nullish(),
  paymentMethod: z.string().max(100).nullish(),
  paymentNote: z.string().max(2000).nullish(),
  paymentStatus: z.string().max(50).optional(),
  status: z.string().max(50).optional(),
})

const orderUpdate = z.object({
  customerName: z.string().trim().min(1).max(200).optional(),
  customerPhone: z.string().trim().min(1).max(50).optional(),
  customerAddress: z.string().trim().min(1).max(1000).optional(),
  quantity: z.coerce.number().int().positive().optional(),
  totalPrice: z.coerce.number().min(0).optional(),
  note: z.string().max(2000).nullish(),
  status: z.string().max(50).optional(),
  paymentStatus: z.string().max(50).optional(),
  paymentMethod: z.string().max(100).nullish(),
  paymentNote: z.string().max(2000).nullish(),
  // action flags
  createCourier: z.boolean().optional(),
  confirmPayment: z.boolean().optional(),
  deliveryAddress: z.string().max(1000).optional(),
  deliveryArea: z.string().max(200).optional(),
  deliveryCity: z.string().max(200).optional(),
  codAmount: z.coerce.number().min(0).optional(),
  weight: z.coerce.number().min(0).optional(),
  amount: z.coerce.number().min(0).optional(),
})

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const orders = await db.order.findMany({
      where: { userId: user.id },
      include: { product: true, comment: true, courierOrders: true },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(orders)
  } catch (error) {
    return serverError('Orders GET', error)
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const parsed = parseWith(orderInput, await request.json())
    if (!parsed.success) return parsed.response
    const data = parsed.data

    // Related records must belong to the same tenant.
    if (data.productId) {
      const product = await db.product.findFirst({ where: { id: data.productId, userId: user.id } })
      if (!product) return notFound('Product')
    }
    if (data.commentId) {
      const comment = await db.fbComment.findFirst({
        where: { id: data.commentId, page: { userId: user.id } },
      })
      if (!comment) return notFound('Comment')
    }

    // Auto-calculate price from product if not provided
    let finalTotalPrice = data.totalPrice ?? 0
    if (data.productId && data.totalPrice === undefined) {
      const product = await db.product.findFirst({ where: { id: data.productId, userId: user.id } })
      if (product) finalTotalPrice = product.price * (data.quantity ?? 1)
    }

    const order = await db.order.create({
      data: {
        userId: user.id,
        productId: data.productId ?? null,
        commentId: data.commentId ?? null,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerAddress: data.customerAddress,
        quantity: data.quantity ?? 1,
        totalPrice: finalTotalPrice,
        status: data.status ?? 'pending',
        paymentStatus: data.paymentStatus ?? 'pending',
        paymentMethod: data.paymentMethod ?? 'Cash on Delivery',
        paymentNote: data.paymentNote ?? null,
        note: data.note ?? null,
      },
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    return serverError('Orders POST', error)
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

    const parsed = parseWith(orderUpdate, await request.json())
    if (!parsed.success) return parsed.response
    const body = parsed.data

    const order = await db.order.findFirst({ where: { id, userId: user.id } })
    if (!order) return notFound('Order')

    // Handle courier order creation
    if (body.createCourier) {
      const courierOrder = await db.courierOrder.create({
        data: {
          orderId: order.id,
          trackingId: `SF${Date.now().toString(36).toUpperCase()}`,
          courierName: 'Steadfast',
          status: 'pending',
          deliveryAddress: body.deliveryAddress || order.customerAddress,
          deliveryArea: body.deliveryArea || '',
          deliveryCity: body.deliveryCity || 'Dhaka',
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          codAmount: body.codAmount ?? order.totalPrice,
          weight: body.weight ?? 0.5,
        },
      })

      await db.order.update({ where: { id: order.id }, data: { status: 'shipped' } })
      return NextResponse.json({ order, courier: courierOrder })
    }

    // Handle payment confirmation
    if (body.confirmPayment) {
      const updated = await db.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: 'confirmed',
          paymentMethod: body.paymentMethod ?? order.paymentMethod,
          paymentNote: body.paymentNote ?? null,
        },
      })

      await db.revenue.create({
        data: {
          userId: order.userId,
          orderId: order.id,
          amount: body.amount ?? order.totalPrice,
          currency: 'BDT',
          source: body.paymentMethod || order.paymentMethod || 'Cash on Delivery',
          method: body.paymentMethod || order.paymentMethod,
          note: body.paymentNote || 'Payment confirmed for order',
        },
      })

      return NextResponse.json(updated)
    }

    // Regular update (only whitelisted fields)
    const updated = await db.order.update({
      where: { id: order.id },
      data: {
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        customerAddress: body.customerAddress,
        quantity: body.quantity,
        totalPrice: body.totalPrice,
        note: body.note,
        status: body.status,
        paymentStatus: body.paymentStatus,
        paymentMethod: body.paymentMethod,
        paymentNote: body.paymentNote,
      },
    })
    return NextResponse.json(updated)
  } catch (error) {
    if (isNotFoundError(error)) return notFound('Order')
    return serverError('Orders PATCH', error)
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

    const result = await db.order.deleteMany({ where: { id, userId: user.id } })
    if (result.count === 0) return notFound('Order')
    return NextResponse.json({ success: true })
  } catch (error) {
    return serverError('Orders DELETE', error)
  }
}
