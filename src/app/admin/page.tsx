import { getCurrentUser } from "@/lib/session"
import { AdminApp } from "@/components/admin/admin-app"

export const metadata = {
  title: "SocialSell Admin",
}

export default async function AdminPage() {
  const user = await getCurrentUser()
  if (!user || user.role !== "admin") return null

  return (
    <AdminApp
      admin={{ id: user.id, email: user.email, name: user.name }}
    />
  )
}
