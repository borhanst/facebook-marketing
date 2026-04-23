"use client"

import { Zap, LayoutDashboard, Package, ShoppingCart, DollarSign, Settings } from "lucide-react"
import { useNavStore, type NavItem } from "@/stores/use-nav-store"

const quickLinks: { id: NavItem; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "revenue", label: "Revenue", icon: DollarSign },
  { id: "settings", label: "Settings", icon: Settings },
]

export function Footer() {
  const { setActiveNav } = useNavStore()

  const handleNavigate = (page: NavItem) => {
    window.dispatchEvent(new CustomEvent("navigate", { detail: page }))
  }

  return (
    <footer className="mt-auto border-t border-border/40 bg-background/60 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 md:px-6 py-4">
        {/* Desktop layout */}
        <div className="hidden md:flex items-center justify-between gap-6">
          {/* Branding */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md shadow-emerald-500/20">
              <Zap className="h-3.5 w-3.5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold tracking-tight text-foreground">
                SocialSell
              </span>
              <span className="text-[10px] text-muted-foreground">
                FB Automation Pro
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <nav className="flex items-center gap-1">
            {quickLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavigate(link.id)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/50 transition-colors duration-200"
              >
                <link.icon className="h-3.5 w-3.5" />
                <span>{link.label}</span>
              </button>
            ))}
          </nav>

          {/* Copyright */}
          <p className="text-[10px] text-muted-foreground/60">
            &copy; {new Date().getFullYear()} SocialSell. All rights reserved.
          </p>
        </div>

        {/* Mobile layout */}
        <div className="flex md:hidden flex-col items-center gap-3">
          {/* Branding */}
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-emerald-500 to-teal-600 shadow-sm shadow-emerald-500/20">
              <Zap className="h-3 w-3 text-white" />
            </div>
            <span className="text-xs font-bold text-foreground">SocialSell</span>
          </div>

          {/* Quick Links */}
          <nav className="flex items-center gap-2">
            {quickLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavigate(link.id)}
                className="flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors duration-200"
                title={link.label}
              >
                <link.icon className="h-4 w-4" />
              </button>
            ))}
          </nav>

          {/* Copyright */}
          <p className="text-[10px] text-muted-foreground/60">
            &copy; {new Date().getFullYear()} SocialSell
          </p>
        </div>
      </div>
    </footer>
  )
}
