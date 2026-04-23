"use client"

import { useNavStore } from "@/stores/use-nav-store"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from "@/components/ui/breadcrumb"
import { Bell, Search, ShoppingCart, MessageSquare, CreditCard, Truck, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"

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

const notifications = [
  { id: 1, type: "order", title: "New order from Sakib Hasan", time: "2 min ago", unread: true },
  { id: 2, type: "comment", title: "New comment on T-Shirt post", time: "15 min ago", unread: true },
  { id: 3, type: "payment", title: "Payment confirmed - ৳2,499", time: "1 hour ago", unread: true },
  { id: 4, type: "delivery", title: "Order shipped via Steadfast", time: "3 hours ago", unread: false },
]

function notificationIcon(type: string) {
  const icons: Record<string, React.ElementType> = {
    order: ShoppingCart,
    comment: MessageSquare,
    payment: CreditCard,
    delivery: Truck,
  }
  return icons[type] || Bell
}

function notificationIconColor(type: string) {
  const colors: Record<string, string> = {
    order: "bg-emerald-500/15 text-emerald-400",
    comment: "bg-sky-500/15 text-sky-400",
    payment: "bg-violet-500/15 text-violet-400",
    delivery: "bg-amber-500/15 text-amber-400",
  }
  return colors[type] || "bg-muted text-muted-foreground"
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
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground/60" />
          <Input
            type="search"
            placeholder="Search..."
            className="w-56 lg:w-64 h-9 pl-9 pr-12 text-sm bg-muted/40 border-border/40 backdrop-blur-md shadow-[0_1px_8px_oklch(0_0_0/6%)] hover:bg-muted/50 hover:border-border/60 focus:bg-background/80 focus:border-emerald-500/30 focus:shadow-[0_0_0_1px_oklch(0.6_0.15_165/20%),0_1px_12px_oklch(0_0_0/8%)] transition-all duration-200"
          />
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none hidden lg:inline-flex h-5 items-center gap-0.5 rounded border border-border/40 bg-muted/50 px-1.5 font-mono text-[10px] font-medium text-muted-foreground/60">
            <span className="text-xs">⌘</span>K
          </kbd>
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9 relative cursor-pointer">
              <Bell className="h-4 w-4" />
              <span className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-rose-500 text-[8px] text-white flex items-center justify-center font-bold">
                3
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-0">
            <div className="flex items-center justify-between border-b border-border/50 px-4 py-3">
              <h3 className="text-sm font-semibold text-foreground">Notifications</h3>
              <span className="text-[11px] font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
                3 new
              </span>
            </div>
            <ScrollArea className="max-h-72">
              <div className="py-1">
                {notifications.map((notification) => {
                  const Icon = notificationIcon(notification.type)
                  const iconColor = notificationIconColor(notification.type)
                  return (
                    <button
                      key={notification.id}
                      className="flex items-start gap-3 w-full px-4 py-3 text-left hover:bg-muted/50 transition-colors cursor-pointer"
                    >
                      <div className={`flex items-center justify-center h-8 w-8 rounded-lg shrink-0 mt-0.5 ${iconColor}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-foreground/90 leading-snug truncate">
                            {notification.title}
                          </p>
                          {notification.unread && (
                            <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {notification.time}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </ScrollArea>
            <div className="border-t border-border/50 px-4 py-2.5">
              <button className="flex items-center justify-center gap-1.5 w-full text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                View All Notifications
                <ExternalLink className="h-3 w-3" />
              </button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </header>
  )
}
