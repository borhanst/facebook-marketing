"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useTheme } from "next-themes"
import { useNavStore } from "@/stores/use-nav-store"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { useSession, signOut } from "next-auth/react"
import { Bell, Search, ShoppingCart, MessageSquare, CreditCard, Truck, ExternalLink, Check, CheckCheck, Sun, Moon, Home, LogOut, Settings, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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

interface Notification {
  id: number
  type: string
  title: string
  time: string
  unread: boolean
}

const initialNotifications: Notification[] = [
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

function formatTimestamp(timeStr: string): string {
  return timeStr
}

export function Header() {
  const { activeNav } = useNavStore()
  const { theme, setTheme } = useTheme()
  const { data: session } = useSession()
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications)
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  const unreadCount = notifications.filter((n) => n.unread).length

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  const handleViewAll = () => {
    setOpen(false)
    window.dispatchEvent(new CustomEvent("navigate", { detail: "orders" }))
  }

  // Check if there's a transition from unread to read in the list
  const lastUnreadIndex = notifications.reduce(
    (lastIdx, n, idx) => (n.unread ? idx : lastIdx),
    -1
  )

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border/50 px-4 md:px-6 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />
      <Breadcrumb>
        <BreadcrumbList className="items-center">
          <BreadcrumbItem className="hidden sm:block">
            <BreadcrumbPage className="text-xs font-medium text-muted-foreground/60 hover:text-muted-foreground transition-colors cursor-default">
              <Home className="h-3 w-3 inline mr-1" />
              Home
            </BreadcrumbPage>
          </BreadcrumbItem>
          <BreadcrumbItem className="hidden sm:block">
            <BreadcrumbSeparator className="text-muted-foreground/30" />
          </BreadcrumbItem>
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
            className="w-56 lg:w-64 h-9 pl-9 pr-12 text-sm bg-muted/40 border-border/40 backdrop-blur-md shadow-[0_1px_8px_oklch(0_0_0/6%)] hover:bg-muted/50 hover:border-border/60 focus:bg-background/80 focus:border-emerald-500/30 focus:shadow-[0_0_0_1px_oklch(0.6_0.15_165/20%),0_1px_12px_oklch(0_0_0/8%)] transition-all duration-200 focus-ring-animated"
          />
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none hidden lg:inline-flex h-5 items-center gap-0.5 rounded border border-border/40 bg-muted/50 px-1.5 font-mono text-[10px] font-medium text-muted-foreground/60">
            <span className="text-xs">⌘</span>K
          </kbd>
        </div>

        {mounted && (
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 relative cursor-pointer"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme === "dark" ? "sun" : "moon"}
                initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.2 }}
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </motion.span>
            </AnimatePresence>
          </Button>
        )}

        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9 relative cursor-pointer">
              <Bell className="h-4 w-4" />
              <AnimatePresence>
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 25 }}
                    className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-rose-500 text-[8px] text-white flex items-center justify-center font-bold"
                  >
                    {unreadCount}
                    <motion.span
                      className="absolute inset-0 rounded-full bg-rose-500"
                      animate={{ scale: [1, 1.8, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    />
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-0 notification-gradient-border rounded-lg overflow-hidden">
            {/* Gradient top */}
            <div className="notification-dropdown-gradient" />

            <div className="flex items-center justify-between border-b border-border/50 px-4 py-3">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-foreground">Notifications</h3>
                {unreadCount > 0 && (
                  <motion.span
                    key={unreadCount}
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    className="text-[11px] font-medium text-rose-400 bg-rose-500/10 border border-rose-500/20 px-1.5 py-0.5 rounded-full"
                  >
                    {unreadCount} new
                  </motion.span>
                )}
              </div>
              {unreadCount > 0 && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleMarkAllRead}
                  className="mark-all-read-btn flex items-center gap-1 text-[11px] font-medium px-2 py-1 cursor-pointer"
                >
                  <CheckCheck className="h-3 w-3" />
                  Mark all as read
                </motion.button>
              )}
            </div>
            <ScrollArea className="max-h-72">
              <div className="py-1">
                <AnimatePresence initial={false}>
                  {notifications.map((notification, index) => {
                    const Icon = notificationIcon(notification.type)
                    const iconColor = notificationIconColor(notification.type)
                    const isLastUnread = notification.unread && (
                      index === notifications.length - 1 || !notifications[index + 1]?.unread
                    )
                    return (
                      <div key={notification.id}>
                        <motion.button
                          layout
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 8 }}
                          transition={{ delay: index * 0.03, type: "spring", stiffness: 300, damping: 25 }}
                          whileHover={{ backgroundColor: "hsl(var(--muted) / 0.5)", x: 2 }}
                          className={`flex items-start gap-3 w-full px-4 py-3 text-left transition-colors cursor-pointer ${notification.unread ? "notification-item-unread" : "notification-item-read"}`}
                        >
                          <div className={`flex items-center justify-center h-8 w-8 rounded-lg shrink-0 mt-0.5 ${iconColor}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className={`text-sm leading-snug truncate ${notification.unread ? "text-foreground font-medium" : "text-foreground/80"}`}>
                                {notification.title}
                              </p>
                              {notification.unread && (
                                <motion.span
                                  layoutId={`unread-${notification.id}`}
                                  className="h-2 w-2 rounded-full bg-emerald-500 shrink-0"
                                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                                />
                              )}
                            </div>
                            <p className="notification-timestamp mt-0.5">
                              {formatTimestamp(notification.time)}
                            </p>
                          </div>
                        </motion.button>
                        {/* Divider between unread and read */}
                        {isLastUnread && index < notifications.length - 1 && (
                          <div className="notification-divider" />
                        )}
                      </div>
                    )
                  })}
                </AnimatePresence>
              </div>
            </ScrollArea>
            <div className="border-t border-border/50 px-4 py-2.5">
              <motion.button
                whileHover={{ scale: 1.02, x: 2 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleViewAll}
                className="flex items-center justify-center gap-1.5 w-full text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                View All Notifications
                <ExternalLink className="h-3 w-3" />
              </motion.button>
            </div>
          </PopoverContent>
        </Popover>

        {/* User Avatar Menu */}
        {session?.user && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative h-9 w-9 rounded-full p-0 hover:bg-muted/50 transition-colors ml-1"
              >
                <Avatar className="h-8 w-8 border-2 border-emerald-500/30 hover:border-emerald-500/60 transition-colors">
                  <AvatarImage src={session.user.image || ""} alt={session.user.name || ""} />
                  <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-xs font-bold">
                    {session.user.name
                      ? session.user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)
                      : session.user.email?.[0]?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-56 glass-card border border-border/50"
              align="end"
              forceMount
            >
              <div className="flex flex-col space-y-1 p-2">
                <p className="text-sm font-medium leading-none">
                  {session.user.name || "User"}
                </p>
                <p className="text-xs text-muted-foreground leading-none">
                  {session.user.email}
                </p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("navigate", { detail: "settings" }))
                }
              >
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer text-rose-500 focus:text-rose-500 focus:bg-rose-500/10"
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  )
}
