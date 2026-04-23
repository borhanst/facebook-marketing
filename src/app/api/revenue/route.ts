import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const user = await db.user.findFirst({ where: { email: 'admin@socialsell.com' } })
    if (!user) {
      return NextResponse.json([])
    }
    const revenues = await db.revenue.findMany({
      where: { userId: user.id },
      include: { order: true },
      orderBy: { confirmedAt: 'desc' },
    })
    return NextResponse.json(revenues)
  } catch (error) {
    console.error('Revenue GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch revenue data' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { amount, source, method, note, orderId } = body

    if (!amount) {
      return NextResponse.json({ error: 'Amount is required' }, { status: 400 })
    }

    let user = await db.user.findFirst({ where: { email: 'admin@socialsell.com' } })
    if (!user) {
      user = await db.user.create({ data: { email: 'admin@socialsell.com', name: 'Admin User' } })
    }

    const revenue = await db.revenue.create({
      data: {
        userId: user.id,
        orderId,
        amount: parseFloat(amount),
        currency: 'BDT',
        source: source || 'Cash',
        method,
        note,
      },
    })

    return NextResponse.json(revenue, { status: 201 })
  } catch (error) {
    console.error('Revenue POST error:', error)
    return NextResponse.json({ error: 'Failed to add revenue' }, { status: 500 })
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
    const revenue = await db.revenue.update({
      where: { id },
      data: body,
    })
    return NextResponse.json(revenue)
  } catch (error) {
    console.error('Revenue PATCH error:', error)
    return NextResponse.json({ error: 'Failed to update revenue' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    await db.revenue.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Revenue DELETE error:', error)
    return NextResponse.json({ error: 'Failed to delete revenue' }, { status: 500 })
  }
}
