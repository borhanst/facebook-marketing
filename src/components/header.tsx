"use client"

import { useNavStore } from "@/stores/use-nav-store"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from "@/components/ui/breadcrumb"
import { Bell, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const navLabels: Record<string, string> = {
  dashboard: "Dashboard",
  pages: "Facebook Pages",
  products: "Products",
  posts: "AI Post Generator",
  marketing: "Marketing Plans",
  comments: "Comments",
  orders: "Orders",
  revenue: "Revenue",
  settings: "Settings",
}

export function Header() {
  const { activeNav } = useNavStore()

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border/50 px-4 md:px-6 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage className="text-sm font-medium text-foreground">
              {navLabels[activeNav] || "Dashboard"}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex items-center gap-2">
        <div className="relative hidden md:block">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search..."
            className="w-56 lg:w-64 h-9 pl-9 text-sm bg-muted/50 border-border/50 focus:bg-background"
          />
        </div>
        <Button variant="ghost" size="icon" className="h-9 w-9 relative">
          <Bell className="h-4 w-4" />
          <span className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-rose-500 text-[8px] text-white flex items-center justify-center font-bold">
            3
          </span>
        </Button>
      </div>
    </header>
  )
}
