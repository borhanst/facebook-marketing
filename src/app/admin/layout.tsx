import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/session"

/**
 * Owner console gate. Lives at /admin inside the same Next.js server as the
 * seller app, but is a separate experience with its own layout.
 */
export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser()
  if (!user || user.role !== "admin") redirect("/")

  return (
    <div className="dark min-h-screen bg-background text-foreground">
      {children}
    </div>
  )
}
