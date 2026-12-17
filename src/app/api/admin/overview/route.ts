import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/session'
import { forbidden, serverError, unauthorized } from '@/lib/api'

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

/**
 * Account-level platform metrics only. This endpoint must never expose a
 * customer's products, orders, comments or revenue.
 */
export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()
    if (user.role !== 'admin') return forbidden()

    const now = new Date()
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    const [totalUsers, activeUsers, adminUsers, newUsers7d, newUsers30d] = await Promise.all([
      db.user.count(),
      db.user.count({ where: { isActive: true } }),
      db.user.count({ where: { role: 'admin' } }),
      db.user.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      db.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    ])

    // Signups for the last 6 months
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)
    const signupDates = await db.user.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true },
    })
    const buckets = new Map<string, number>()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      buckets.set(monthKey(d), 0)
    }
    for (const { createdAt } of signupDates) {
      const key = monthKey(createdAt)
      buckets.set(key, (buckets.get(key) || 0) + 1)
    }
    const signups = [...buckets.entries()].map(([month, count]) => ({ month, count }))

    return NextResponse.json({
      stats: { totalUsers, activeUsers, adminUsers, newUsers7d, newUsers30d },
      signups,
    })
  } catch (error) {
    return serverError('Admin overview', error)
  }
}
