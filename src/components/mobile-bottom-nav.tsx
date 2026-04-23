"use client"

import { useNavStore, type NavItem } from "@/stores/use-nav-store"
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  MessageSquare,
  Settings,
} from "lucide-react"
import { motion } from "framer-motion"

const navItems: { key: NavItem; icon: React.ElementType; label: string }[] = [
  { key: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { key: "products", icon: Package, label: "Products" },
  { key: "orders", icon: ShoppingCart, label: "Orders" },
  { key: "comments", icon: MessageSquare, label: "Comments" },
  { key: "settings", icon: Settings, label: "Settings" },
]

export function MobileBottomNav() {
  const { activeNav, setActiveNav } = useNavStore()

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <nav className="mx-2 mb-2 rounded-2xl border border-border/50 bg-background/80 backdrop-blur-xl shadow-lg shadow-black/10">
        <div className="flex items-center justify-around py-1">
          {navItems.map((item) => {
            const isActive = activeNav === item.key
            const Icon = item.icon
            return (
              <button
                key={item.key}
                onClick={() => setActiveNav(item.key)}
                className="flex flex-col items-center justify-center gap-0.5 py-2 px-3 relative min-w-[56px] transition-colors"
              >
                {isActive && (
                  <motion.div
                    layoutId="mobile-nav-indicator"
                    className="absolute inset-x-2 -top-1 h-0.5 rounded-full bg-emerald-500"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon
                  className={`h-5 w-5 transition-colors duration-200 ${
                    isActive
                      ? "text-emerald-500"
                      : "text-muted-foreground"
                  }`}
                />
                <span
                  className={`text-[10px] font-medium transition-colors duration-200 ${
                    isActive
                      ? "text-emerald-500"
                      : "text-muted-foreground/70"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
