import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const user = await db.user.findFirst({ where: { email: 'admin@socialsell.com' } })
    if (!user) {
      return NextResponse.json([])
    }
    const orders = await db.order.findMany({
      where: { userId: user.id },
      include: { product: true, comment: true, courierOrders: true },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(orders)
  } catch (error) {
    console.error('Orders GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      customerName, customerPhone, customerAddress,
      productId, quantity, totalPrice, note,
      paymentMethod, paymentNote, paymentStatus, status,
      commentId,
    } = body

    if (!customerName || !customerPhone || !customerAddress) {
      return NextResponse.json(
        { error: 'Customer name, phone, and address are required' },
        { status: 400 }
      )
    }

    let user = await db.user.findFirst({ where: { email: 'admin@socialsell.com' } })
    if (!user) {
      user = await db.user.create({ data: { email: 'admin@socialsell.com', name: 'Admin User' } })
    }

    // Auto-calculate price from product if not provided
    let finalTotalPrice = totalPrice || 0
    if (productId && !totalPrice) {
      const product = await db.product.findUnique({ where: { id: productId } })
      if (product) {
        finalTotalPrice = product.price * (quantity || 1)
      }
    }

    const order = await db.order.create({
      data: {
        userId: user.id,
        productId,
        commentId,
        customerName,
        customerPhone,
        customerAddress,
        quantity: quantity || 1,
        totalPrice: finalTotalPrice,
        status: status || 'pending',
        paymentStatus: paymentStatus || 'pending',
        paymentMethod: paymentMethod || 'Cash on Delivery',
        paymentNote,
        note,
      },
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('Orders POST error:', error)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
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

    // Handle courier order creation
    if (body.createCourier) {
      const order = await db.order.findUnique({
        where: { id },
        include: { courierOrders: true },
      })

      if (!order) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 })
      }

      const courierOrder = await db.courierOrder.create({
        data: {
          orderId: id,
          trackingId: `SF${Date.now().toString(36).toUpperCase()}`,
          courierName: 'Steadfast',
          status: 'pending',
          deliveryAddress: body.deliveryAddress || order.customerAddress,
          deliveryArea: body.deliveryArea || '',
          deliveryCity: body.deliveryCity || 'Dhaka',
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          codAmount: body.codAmount || order.totalPrice,
          weight: body.weight || 0.5,
        },
      })

      // Update order status to shipped
      await db.order.update({
        where: { id },
        data: { status: 'shipped' },
      })

      return NextResponse.json({ order: order, courier: courierOrder })
    }

    // Handle payment confirmation
    if (body.confirmPayment) {
      const order = await db.order.update({
        where: { id },
        data: {
          paymentStatus: 'confirmed',
          paymentMethod: body.paymentMethod,
          paymentNote: body.paymentNote,
        },
      })

      // Create revenue entry
      await db.revenue.create({
        data: {
          userId: order.userId,
          orderId: id,
          amount: body.amount || order.totalPrice,
          currency: 'BDT',
          source: body.paymentMethod || order.paymentMethod || 'Cash on Delivery',
          method: body.paymentMethod || order.paymentMethod,
          note: body.paymentNote || `Payment confirmed for order`,
        },
      })

      return NextResponse.json(order)
    }

    // Regular update
    const order = await db.order.update({
      where: { id },
      data: body,
    })
    return NextResponse.json(order)
  } catch (error) {
    console.error('Orders PATCH error:', error)
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    await db.order.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Orders DELETE error:', error)
    return NextResponse.json({ error: 'Failed to delete order' }, { status: 500 })
  }
}
