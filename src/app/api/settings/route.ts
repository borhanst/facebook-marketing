import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getCurrentUser } from '@/lib/session'
import { parseWith, serverError, unauthorized } from '@/lib/api'

const settingsInput = z.record(
  z.string().min(1).max(100),
  z.union([z.string(), z.number(), z.boolean()])
)

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const settings = await db.appSettings.findMany({ where: { userId: user.id } })
    const settingsMap: Record<string, string> = {}
    for (const s of settings) settingsMap[s.key] = s.value
    return NextResponse.json(settingsMap)
  } catch (error) {
    return serverError('Settings GET', error)
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const parsed = parseWith(settingsInput, await request.json())
    if (!parsed.success) return parsed.response

    for (const [key, value] of Object.entries(parsed.data)) {
      await db.appSettings.upsert({
        where: { userId_key: { userId: user.id, key } },
        update: { value: String(value) },
        create: { userId: user.id, key, value: String(value) },
      })
    }

    return NextResponse.json({ success: true, message: 'Settings saved successfully' })
  } catch (error) {
    return serverError('Settings POST', error)
  }
}
