import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/session'
import { serverError, unauthorized } from '@/lib/api'

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const userId = user.id

    const [
      totalProducts,
      activePages,
      commentsCount,
      ordersToday,
      revenueToday,
      totalOrders,
      totalRevenue,
    ] = await Promise.all([
      db.product.count({ where: { userId, isActive: true } }),
      db.fbPage.count({ where: { userId, isActive: true } }),
      db.fbComment.count({ where: { page: { userId } } }),
      db.order.count({
        where: {
          userId,
          createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
      }),
      db.revenue.aggregate({
        where: {
          userId,
          confirmedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
        _sum: { amount: true },
      }),
      db.order.count({ where: { userId } }),
      db.revenue.aggregate({
        where: { userId },
        _sum: { amount: true },
      }),
    ])

    const recentOrders = await db.order.findMany({
      where: { userId },
      include: { product: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
    })

    const recentComments = await db.fbComment.findMany({
      where: { page: { userId } },
      include: { post: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
    })

    const recentPosts = await db.generatedPost.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
    })

    const activities = [
      ...recentOrders.map(o => ({
        type: 'order',
        title: `New order from ${o.customerName}`,
        description: `${o.product?.name || 'Product'} - ৳${o.totalPrice}`,
        time: o.createdAt,
      })),
      ...recentComments.map(c => ({
        type: 'comment',
        title: `Comment from ${c.authorName}`,
        description: c.content.substring(0, 50) + (c.content.length > 50 ? '...' : ''),
        time: c.createdAt,
      })),
      ...recentPosts.map(p => ({
        type: 'post',
        title: `Post: ${p.title}`,
        description: p.status === 'published' ? 'Published successfully' : `Status: ${p.status}`,
        time: p.createdAt,
      })),
    ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 10)

    return NextResponse.json({
      stats: {
        totalProducts,
        activePages,
        totalComments: commentsCount,
        ordersToday,
        revenueToday: revenueToday._sum.amount || 0,
        totalOrders,
        totalRevenue: totalRevenue._sum.amount || 0,
      },
      recentOrders,
      recentComments,
      recentPosts,
      activities,
    })
  } catch (error) {
    return serverError('Dashboard API', error)
  }
}
