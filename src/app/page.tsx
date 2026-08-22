"use client"

import { Toaster } from "@/components/ui/sonner"
import { AppSidebar } from "@/components/app-sidebar"
import { useNavStore, type NavItem } from "@/stores/use-nav-store"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { ThemeProvider } from "next-themes"
import { SessionProvider, useSession } from "next-auth/react"
import { useEffect, useState, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowUp, Loader2 } from "lucide-react"
import { Footer } from "@/components/footer"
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
import { LoginPage } from "@/components/auth/login-page"
import { AIAssistant } from "@/components/ai-chat/ai-assistant"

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

  // Global keyboard shortcuts: ⌘1-⌘9 for page navigation
  useEffect(() => {
    const pageMap: Record<string, NavItem> = {
      "1": "dashboard",
      "2": "pages",
      "3": "products",
      "4": "posts",
      "5": "marketing",
      "6": "comments",
      "7": "orders",
      "8": "revenue",
      "9": "settings",
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase()
      if (tag === "input" || tag === "textarea" || tag === "select") return
      if ((e.target as HTMLElement)?.isContentEditable) return

      if ((e.metaKey || e.ctrlKey) && e.key >= "1" && e.key <= "9") {
        e.preventDefault()
        const page = pageMap[e.key]
        if (page) {
          setIsTransitioning(true)
          setTimeout(() => setIsTransitioning(false), 600)
          setActiveNav(page)
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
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

function BackToTopButton() {
  const [visible, setVisible] = useState(false)
  const mainRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    mainRef.current = document.querySelector("main.overflow-auto")
    if (!mainRef.current) return

    const handleScroll = () => {
      if (mainRef.current) {
        setVisible(mainRef.current.scrollTop > 300)
      }
    }

    mainRef.current.addEventListener("scroll", handleScroll, { passive: true })
    return () => {
      mainRef.current?.removeEventListener("scroll", handleScroll)
    }
  }, [])

  const scrollToTop = useCallback(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: "smooth" })
    }
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 10 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          onClick={scrollToTop}
          className="fixed bottom-20 right-6 z-40 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-500/30 hover:bg-emerald-500 hover:shadow-emerald-500/40 transition-colors duration-200 btn-press"
          aria-label="Back to top"
        >
          <ArrowUp className="h-4 w-4" />
        </motion.button>
      )}
    </AnimatePresence>
  )
}

function AuthLoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-4"
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <Loader2 className="w-8 h-8 text-white" />
          </motion.div>
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-foreground">Loading SocialSell...</p>
          <p className="text-xs text-muted-foreground mt-1">Please wait a moment</p>
        </div>
      </motion.div>
    </div>
  )
}

function AuthenticatedApp() {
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

/** Renders the correct view based on session, and controls shell chrome */
function SessionAwareApp() {
  const { data: session, status } = useSession()

  useEffect(() => {
    document.documentElement.classList.add("dark")
  }, [])

  if (status === "loading") {
    return <AuthLoadingScreen />
  }

  if (!session) {
    return (
      <>
        <LoginPage />
        <Toaster position="top-right" richColors />
      </>
    )
  }

  return (
    <>
      <AuthenticatedApp />
      <AIAssistant />
      <Footer />
      <MobileBottomNav />
      <BackToTopButton />
      <CommandPalette />
      <Toaster position="top-right" richColors />
    </>
  )
}

export default function Home() {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <SessionProvider>
        <div className="min-h-screen flex flex-col">
          <SessionAwareApp />
        </div>
      </SessionProvider>
    </ThemeProvider>
  )
}
