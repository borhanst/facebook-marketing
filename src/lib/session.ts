import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

/**
 * The authenticated user for the current request, or null when there is no
 * valid session. Every API route must go through this before touching data.
 */
export async function getCurrentUser() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null
  return db.user.findUnique({ where: { id: session.user.id } })
}

/**
 * The authenticated user only if they are a platform admin. Used by the
 * owner dashboard routes; regular tenants get null.
 */
export async function getCurrentAdmin() {
  const user = await getCurrentUser()
  if (!user || user.role !== "admin") return null
  return user
}
