"use client"

import { Toaster } from "@/components/ui/sonner"
import { AppSidebar } from "@/components/app-sidebar"
import { useNavStore, type NavItem } from "@/stores/use-nav-store"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { ThemeProvider } from "next-themes"
import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  DashboardView,
} from "@/components/dashboard/dashboard-view"
import {
  PagesView,
} from "@/components/pages/pages-view"
import {
  ProductsView,
} from "@/components/products/products-view"
import {
  PostsView,
} from "@/components/posts/posts-view"
import {
  MarketingView,
} from "@/components/marketing/marketing-view"
import {
  CommentsView,
} from "@/components/comments/comments-view"
import {
  OrdersView,
} from "@/components/orders/orders-view"
import {
  RevenueView,
} from "@/components/revenue/revenue-view"
import {
  SettingsView,
} from "@/components/settings/settings-view"
import { Header } from "@/components/header"
import { CommandPalette } from "@/components/command-palette"
import { MobileBottomNav } from "@/components/mobile-bottom-nav"

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 380, damping: 30, mass: 0.8 },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.15, ease: "easeIn" as const },
  },
}

const viewMap: Record<string, React.ComponentType> = {
  dashboard: DashboardView,
  pages: PagesView,
  products: ProductsView,
  posts: PostsView,
  marketing: MarketingView,
  comments: CommentsView,
  orders: OrdersView,
  revenue: RevenueView,
  settings: SettingsView,
}

function MainContent() {
  const { activeNav, setActiveNav } = useNavStore()
  const [isTransitioning, setIsTransitioning] = useState(false)

  useEffect(() => {
    const handler = ((e: CustomEvent) => {
      setIsTransitioning(true)
      setTimeout(() => setIsTransitioning(false), 600)
      setActiveNav(e.detail as NavItem)
    }) as EventListener
    window.addEventListener("navigate", handler)
    return () => window.removeEventListener("navigate", handler)
  }, [setActiveNav])

  const ViewComponent = viewMap[activeNav] || DashboardView

  return (
    <div className={isTransitioning ? "loading-bar" : ""}>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeNav}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <ViewComponent />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function AppContent() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <Header />
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <MainContent />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function Home() {
  useEffect(() => {
    document.documentElement.classList.add("dark")
  }, [])

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <div className="min-h-screen flex flex-col">
        <AppContent />
        <MobileBottomNav />
        <CommandPalette />
        <Toaster position="top-right" richColors />
      </div>
    </ThemeProvider>
  )
}
