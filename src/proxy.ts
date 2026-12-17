import { getToken } from "next-auth/jwt"
import { NextResponse, type NextRequest } from "next/server"

/**
 * Optimistic auth gate for API routes. Real authorization still happens in
 * each route handler via getCurrentUser() and per-user query scoping.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Sign-in/out and registration must stay reachable without a session.
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next()
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  })

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/api/:path*"],
}
