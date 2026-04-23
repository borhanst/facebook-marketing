"use client"

import { Toaster } from "@/components/ui/sonner"
import { AppSidebar } from "@/components/app-sidebar"
import { useNavStore, type NavItem } from "@/stores/use-nav-store"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { ThemeProvider } from "next-themes"
import { useEffect } from "react"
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

function MainContent() {
  const { activeNav, setActiveNav } = useNavStore()

  useEffect(() => {
    const handler = (e: CustomEvent) => {
      setActiveNav(e.detail as NavItem)
    }
    window.addEventListener("navigate", handler)
    return () => window.removeEventListener("navigate", handler)
  }, [setActiveNav])

  switch (activeNav) {
    case "dashboard":
      return <DashboardView />
    case "pages":
      return <PagesView />
    case "products":
      return <ProductsView />
    case "posts":
      return <PostsView />
    case "marketing":
      return <MarketingView />
    case "comments":
      return <CommentsView />
    case "orders":
      return <OrdersView />
    case "revenue":
      return <RevenueView />
    case "settings":
      return <SettingsView />
    default:
      return <DashboardView />
  }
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
        <CommandPalette />
        <Toaster position="top-right" richColors />
      </div>
    </ThemeProvider>
  )
}
