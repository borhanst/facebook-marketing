"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from "framer-motion"
import {
  Package,
  Facebook,
  ShoppingCart,
  DollarSign,
  MessageSquare,
  Link2,
  Plus,
  Wand2,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  User,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Truck,
  TrendingUp,
  Sparkles,
  RefreshCw,
  CircleDot,
  FileText,
  PieChart,
  Gauge,
  CalendarDays,
  Activity,
  ChevronUp,
  ChevronDown,
  Percent,
  MessageCircle,
  Zap,
  Trophy,
} from "lucide-react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Bar,
  BarChart,
  XAxis,
  YAxis,
  Line,
  LineChart,
  CartesianGrid,
  Cell,
} from "recharts"
// ── Types matching the actual API response ──────────────────

interface DashboardStats {
  totalProducts: number
  activePages: number
  ordersToday: number
  revenueToday: number
  totalComments: number
  totalOrders: number
  totalRevenue: number
}

interface OrderProduct {
  id: string
  name: string
}

interface RecentOrder {
  id: string
  customerName: string
  customerPhone: string
  quantity: number
  totalPrice: number
  currency: string
  status: string
  paymentStatus: string
  createdAt: string
  product: OrderProduct | null
}

interface ActivityItem {
  type: string
  title: string
  description: string
  time: string
}

interface DashboardData {
  stats: DashboardStats
  recentOrders: RecentOrder[]
  recentComments: Array<Record<string, unknown>>
  recentPosts: Array<Record<string, unknown>>
  activities: ActivityItem[]
}

// ── Animation variants ────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.05 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 340, damping: 24 },
  },
}

// ── Helpers ───────────────────────────────────────────────────

function formatCurrency(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`
}

function statusConfig(status: string) {
  const configs: Record<string, { label: string; className: string; icon: React.ElementType }> = {
    delivered: {
      label: "Delivered",
      className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
      icon: CheckCircle2,
    },
    completed: {
      label: "Completed",
      className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
      icon: CheckCircle2,
    },
    shipped: {
      label: "Shipped",
      className: "bg-sky-500/15 text-sky-400 border-sky-500/25",
      icon: Truck,
    },
    processing: {
      label: "Processing",
      className: "bg-violet-500/15 text-violet-400 border-violet-500/25",
      icon: RefreshCw,
    },
    confirmed: {
      label: "Confirmed",
      className: "bg-blue-500/15 text-blue-400 border-blue-500/25",
      icon: CheckCircle2,
    },
    pending: {
      label: "Pending",
      className: "bg-amber-500/15 text-amber-400 border-amber-500/25",
      icon: Clock,
    },
    cancelled: {
      label: "Cancelled",
      className: "bg-rose-500/15 text-rose-400 border-rose-500/25",
      icon: XCircle,
    },
  }
  return configs[status] || {
    label: status,
    className: "bg-muted/50 text-muted-foreground border-border/50",
    icon: CircleDot,
  }
}

function activityIcon(type: string) {
  const icons: Record<string, React.ElementType> = {
    order: ShoppingCart,
    comment: MessageSquare,
    post: FileText,
    page: Facebook,
    product: Package,
  }
  return icons[type] || AlertCircle
}

function activityColor(type: string) {
  const colors: Record<string, string> = {
    order: "bg-emerald-500/15 text-emerald-400",
    comment: "bg-sky-500/15 text-sky-400",
    post: "bg-violet-500/15 text-violet-400",
    page: "bg-blue-500/15 text-blue-400",
    product: "bg-amber-500/15 text-amber-400",
  }
  return colors[type] || "bg-muted text-muted-foreground"
}

function timeAgo(dateStr: string): string {
  const now = new Date()
  const date = new Date(dateStr)
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)
  if (seconds < 60) return "just now"
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

// ── Skeleton loaders ──────────────────────────────────────────

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="skeleton-shimmer-card shimmer p-4 gap-4 flex flex-col">
          <div className="flex items-center justify-between pb-0">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-8 rounded-lg" />
          </div>
          <div className="pt-2">
            <Skeleton className="h-8 w-20 mb-2" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      ))}
    </div>
  )
}

function BannerSkeleton() {
  return <div className="skeleton-shimmer-card shimmer h-36 w-full rounded-xl"><Skeleton className="h-full w-full rounded-xl" /></div>
}

function QuickActionsSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="skeleton-shimmer-card shimmer h-24 rounded-lg"><Skeleton className="h-full w-full rounded-lg" /></div>
      ))}
    </div>
  )
}

function OrdersTableSkeleton() {
  return (
    <div className="skeleton-shimmer-card shimmer gap-4 flex flex-col p-6">
      <div className="gap-1 flex flex-col">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-3 w-48 mt-1" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="h-8 w-8 rounded-full shrink-0" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-20 flex-1" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-5 w-20 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  )
}

function ActivitySkeleton() {
  return (
    <div className="skeleton-shimmer-card shimmer gap-4 flex flex-col p-6">
      <div className="gap-1 flex flex-col">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-3 w-44 mt-1" />
      </div>
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-start gap-3">
            <Skeleton className="h-8 w-8 rounded-lg shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <Skeleton className="h-3.5 w-full max-w-xs" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Sub-components ────────────────────────────────────────────

// ── CountUp Number Component ──────────────────────────────

function CountUpNumber({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const motionVal = useMotionValue(0)
  const display = useTransform(motionVal, (latest) => {
    return `৳${Math.round(latest).toLocaleString("en-BD")}`
  })
  const rounded = useTransform(display, (v) => parseFloat(v.replace(/[^0-9.-]/g, "")) || 0)

  useEffect(() => {
    if (!ref.current) return
    const unsubscribe = rounded.on("change", (v) => {
      if (ref.current) ref.current.textContent = `৳${Math.round(v).toLocaleString("en-BD")}`
    })
    return unsubscribe
  }, [rounded])

  useEffect(() => {
    const controls = animate(motionVal, value, {
      duration: 1.2,
      ease: "easeOut",
      delay: 0.3,
    })
    return controls.stop
  }, [motionVal, value])

  return <span ref={ref} className={className}>৳0</span>
}

function CountUpNumberFormatted({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const motionVal = useMotionValue(0)

  useEffect(() => {
    if (!ref.current) return
    const unsubscribe = motionVal.on("change", (v) => {
      if (ref.current) ref.current.textContent = Math.round(v).toLocaleString("en-US")
    })
    return unsubscribe
  }, [motionVal])

  useEffect(() => {
    const controls = animate(motionVal, value, {
      duration: 1.2,
      ease: "easeOut",
      delay: 0.3,
    })
    return controls.stop
  }, [motionVal, value])

  return <span ref={ref} className={className}>0</span>
}

interface StatCardProps {
  title: string
  value: string | number
  icon: React.ElementType
  trend?: string
  iconBgClass: string
  numericValue?: number
  isCurrency?: boolean
}

function StatCard({ title, value, icon: Icon, trend, iconBgClass, numericValue, isCurrency }: StatCardProps) {
  return (
    <motion.div variants={itemVariants}>
      <Card className="group gap-4 glow-card stat-shimmer card-lift py-4">
        <CardHeader className="flex flex-row items-center justify-between pb-0 space-y-0">
          <CardDescription className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {title}
          </CardDescription>
          <div
            className={`flex items-center justify-center h-9 w-9 rounded-lg shrink-0 transition-all duration-300 group-hover:scale-110 icon-glow ${iconBgClass}`}
          >
            <Icon className="h-4.5 w-4.5" />
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-baseline gap-2">
            {numericValue !== undefined ? (
              isCurrency ? (
                <span className="text-2xl font-bold tracking-tight stat-value">
                  <CountUpNumber value={numericValue} />
                </span>
              ) : (
                <span className="text-2xl font-bold tracking-tight stat-value">
                  <CountUpNumberFormatted value={numericValue} />
                </span>
              )
            ) : (
              <span className="text-2xl font-bold tracking-tight stat-value">{value}</span>
            )}
            {trend && (
              <span className="text-xs font-medium text-emerald-400 flex items-center gap-0.5">
                <TrendingUp className="h-3 w-3" />
                {trend}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

interface WelcomeBannerProps {
  stats: DashboardStats
}

function WelcomeBanner({ stats }: WelcomeBannerProps) {
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const hour = currentTime.getHours()
  const greeting =
    hour >= 5 && hour < 12
      ? "Good morning"
      : hour >= 12 && hour < 17
        ? "Good afternoon"
        : hour >= 17 && hour < 21
          ? "Good evening"
          : "Good night"

  const subText =
    hour >= 5 && hour < 12
      ? "Let's boost your sales today!"
      : hour >= 12 && hour < 17
        ? "Let's check your performance"
        : hour >= 17 && hour < 21
          ? "Time to review today's progress"
          : "Here's your daily summary"

  const todayDate = currentTime.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  const timeStr = currentTime.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  })

  const [timeHours, timeSep1, timeMinutes, timeSep2, timeSeconds, timeAmPm] = (() => {
    const parts = timeStr.match(/^(\d{1,2})(:\d{2})(:\d{2})\s*(AM|PM)$/i)
    if (!parts) return [timeStr, "", "", "", "", ""]
    return [parts[1], parts[2], parts[3].slice(1), parts[4], parts[4].slice(1), parts[5]]
  })()

  // Sparkle positions for the animated particles
  const sparkles = [
    { top: "12%", left: "8%", delay: "0s", size: "h-1.5 w-1.5" },
    { top: "25%", left: "82%", delay: "0.8s", size: "h-1 w-1" },
    { top: "70%", left: "15%", delay: "1.6s", size: "h-2 w-2" },
    { top: "18%", left: "55%", delay: "0.4s", size: "h-1 w-1" },
    { top: "60%", left: "75%", delay: "1.2s", size: "h-1.5 w-1.5" },
    { top: "80%", left: "45%", delay: "2s", size: "h-1 w-1" },
    { top: "35%", left: "92%", delay: "0.6s", size: "h-1.5 w-1.5" },
    { top: "50%", left: "30%", delay: "1.4s", size: "h-1 w-1" },
    { top: "8%", left: "40%", delay: "2.4s", size: "h-1 w-1" },
    { top: "88%", left: "65%", delay: "1.8s", size: "h-1.5 w-1.5" },
    { top: "42%", left: "5%", delay: "0.2s", size: "h-1 w-1" },
    { top: "65%", left: "92%", delay: "2.8s", size: "h-1 w-1" },
  ]

  return (
    <motion.div variants={itemVariants}>
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-6 md:p-8 border-animate">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-emerald-500/20 blur-2xl" />
        <div className="absolute -left-6 -bottom-6 h-32 w-32 rounded-full bg-teal-400/15 blur-xl" />
        <div className="absolute right-1/4 top-1/3 h-20 w-20 rounded-full bg-emerald-400/10 blur-lg" />

        {/* Animated sparkle particles */}
        {sparkles.map((s, i) => (
          <span
            key={i}
            className={`absolute ${s.size} rounded-full bg-white/60 pointer-events-none`}
            style={{
              top: s.top,
              left: s.left,
              animation: `sparkle-float 3s ease-in-out ${s.delay} infinite`,
            }}
          />
        ))}

        <div className="relative z-10 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-emerald-200">
            <Sparkles className="h-5 w-5" />
            <span className="text-sm font-medium text-gradient-emerald text-shadow-glow">SocialSell Dashboard</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white text-balance">
            {greeting}! 👋
          </h1>
          <p className="text-emerald-200/90 text-sm font-medium">
            {subText}
          </p>
          <p className="text-emerald-300/60 text-xs mt-0.5 flex items-center gap-2">
            <span>{todayDate}</span>
            <span className="inline-flex items-center gap-0 bg-white/10 rounded-md px-1.5 py-0.5 font-mono text-[11px] text-emerald-200/80 tabular-nums">
              <span>{timeHours}</span>
              <motion.span
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
              >{timeSep1}</motion.span>
              <span>{timeMinutes}</span>
              <motion.span
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
              >{timeSep2}</motion.span>
              <span>{timeSeconds}</span>
              <span className="text-emerald-300/60 text-[10px] ml-0.5">{timeAmPm}</span>
            </span>
          </p>
          <p className="text-emerald-100/80 text-sm md:text-base max-w-lg mt-1">
            You have{" "}
            <span className="font-semibold text-white text-emphasis">
              {stats.ordersToday} new order{stats.ordersToday !== 1 && "s"}
            </span>{" "}
            today and{" "}
            <span className="font-semibold text-white text-emphasis">
              {formatCurrency(stats.revenueToday)}
            </span>{" "}
            in revenue. Keep up the great work!
          </p>
        </div>
      </div>
    </motion.div>
  )
}

const quickActions = [
  {
    label: "Connect Page",
    icon: Link2,
    description: "Link a Facebook page",
    color: "bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border-blue-500/20",
  },
  {
    label: "Add Product",
    icon: Plus,
    description: "Create a new product",
    color: "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/20",
  },
  {
    label: "Generate Post",
    icon: Wand2,
    description: "AI-powered content",
    color: "bg-violet-500/10 text-violet-400 hover:bg-violet-500/20 border-violet-500/20",
  },
  {
    label: "Marketing Plan",
    icon: Target,
    description: "Plan your campaigns",
    color: "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border-amber-500/20",
  },
]

function QuickActions({ onNavigate }: { onNavigate: (nav: string) => void }) {
  const navMap: Record<string, string> = {
    "Connect Page": "pages",
    "Add Product": "products",
    "Generate Post": "posts",
    "Marketing Plan": "marketing",
  }

  return (
    <motion.div variants={itemVariants}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {quickActions.map((action) => {
          const Icon = action.icon
          return (
            <Button
              key={action.label}
              variant="outline"
              className={`h-auto flex flex-col items-center gap-2 py-4 px-3 rounded-lg border transition-all duration-200 group cursor-pointer ${action.color}`}
              onClick={() => onNavigate(navMap[action.label])}
            >
              <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-background/50 group-hover:scale-110 transition-transform">
                <Icon className="h-5 w-5" />
              </div>
              <div className="text-center">
                <span className="text-xs font-semibold block">{action.label}</span>
                <span className="text-[10px] text-muted-foreground block mt-0.5">
                  {action.description}
                </span>
              </div>
            </Button>
          )
        })}
      </div>
    </motion.div>
  )
}

interface RecentOrdersProps {
  orders: RecentOrder[]
}

function RecentOrders({ orders }: RecentOrdersProps) {
  if (orders.length === 0) {
    return (
      <motion.div variants={itemVariants}>
        <Card className="gap-4">
          <CardHeader>
            <CardTitle className="text-base">Recent Orders</CardTitle>
            <CardDescription className="mt-1">Latest transactions across your pages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="h-12 w-12 rounded-full bg-muted/50 flex items-center justify-center mb-3 empty-float">
                <ShoppingCart className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">No orders yet</p>
              <p className="text-xs text-muted-foreground mt-1">Orders will appear here once customers place them</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    )
  }

  return (
    <motion.div variants={itemVariants}>
      <Card className="gap-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent Orders</CardTitle>
              <CardDescription className="mt-1">
                Latest transactions across your pages
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="text-xs text-muted-foreground font-medium">Customer</TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium">Product</TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium">Amount</TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium">Status</TableHead>
                <TableHead className="text-xs text-muted-foreground font-medium text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => {
                const config = statusConfig(order.status)
                const StatusIcon = config.icon
                return (
                  <TableRow key={order.id} className="border-border/30">
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="bg-muted/70 text-[10px] font-medium text-muted-foreground">
                            {order.customerName
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()
                              .slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">{order.customerName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {order.product?.name || "N/A"}
                    </TableCell>
                    <TableCell className="text-sm font-semibold">
                      {formatCurrency(order.totalPrice)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-medium gap-1 ${config.className}`}
                      >
                        <StatusIcon className="h-3 w-3" />
                        {config.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {timeAgo(order.createdAt)}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </motion.div>
  )
}

interface ActivityFeedProps {
  activities: ActivityItem[]
}

function ActivityFeed({ activities }: ActivityFeedProps) {
  const INITIAL_COUNT = 5
  const [showAll, setShowAll] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const displayedActivities = showAll ? activities : activities.slice(0, INITIAL_COUNT)
  const hasMore = activities.length > INITIAL_COUNT

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true)
    // Simulate a refresh by re-fetching dashboard data via a custom event
    await new Promise((resolve) => setTimeout(resolve, 800))
    window.dispatchEvent(new CustomEvent("refresh-dashboard"))
    setIsRefreshing(false)
    toast.success("Activity feed refreshed!")
  }, [])

  if (activities.length === 0) {
    return (
      <motion.div variants={itemVariants}>
        <Card className="gap-4 glow-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              Recent Activity
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
            </CardTitle>
            <CardDescription className="mt-1">Your latest actions and updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative flex flex-col items-center justify-center py-12 text-center">
              <div className="empty-state-glow">
                <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-muted/50 mb-4 empty-float">
                  <Activity className="h-8 w-8 text-muted-foreground/40" />
                </div>
              </div>
              <p className="text-sm font-medium text-muted-foreground">No recent activity</p>
              <p className="text-xs text-muted-foreground/60 mt-1">
                Start by creating orders, posts, or connecting pages
              </p>
              {/* Decorative sparkle particles */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1.5 h-1.5 rounded-full bg-emerald-500/20 sparkle-float"
                    style={{
                      left: `${20 + i * 20}%`,
                      top: `${15 + (i % 3) * 25}%`,
                      animationDelay: `${i * 0.5}s`,
                      animationDuration: `${3 + i * 0.5}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    )
  }

  return (
    <motion.div variants={itemVariants}>
      <Card className="gap-4 glow-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                Recent Activity
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
              </CardTitle>
              <CardDescription className="mt-1">
                Your latest actions and updates
              </CardDescription>
            </div>
            <div className="flex items-center gap-1.5">
              <motion.button
                className="p-1.5 rounded-lg hover:bg-muted/50 transition-colors"
                onClick={handleRefresh}
                title="Refresh activity feed"
                whileTap={{ scale: 0.9 }}
              >
                <motion.div
                  animate={isRefreshing ? { rotate: 360 } : { rotate: 0 }}
                  transition={isRefreshing ? { duration: 0.8, repeat: Infinity, ease: "linear" } : { duration: 0 }}
                >
                  <RefreshCw className="h-3.5 w-3.5 text-muted-foreground hover:text-emerald-400 transition-colors" />
                </motion.div>
              </motion.button>
              <Badge variant="secondary" className="text-[10px] font-normal badge-animate">
                {activities.length} events
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-1 max-h-80 overflow-y-auto pr-1 custom-scrollbar scroll-area-smooth">
            <AnimatePresence initial={false}>
              {displayedActivities.map((activity, index) => {
                const Icon = activityIcon(activity.type)
                const colorClass = activityColor(activity.type)
                return (
                  <motion.div
                    key={`${activity.type}-${activity.time}-${index}`}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8, height: 0, overflow: "hidden" }}
                    transition={{ delay: index * 0.03, duration: 0.2 }}
                  >
                    <div className="flex items-start gap-3 py-2.5 group">
                      <div
                        className={`flex items-center justify-center h-8 w-8 rounded-lg shrink-0 mt-0.5 transition-transform group-hover:scale-110 ${colorClass}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground/90 leading-snug">
                          {activity.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {timeAgo(activity.time)}
                        </p>
                      </div>
                    </div>
                    {index < displayedActivities.length - 1 && <Separator />}
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
          {hasMore && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-3 pt-2 border-t border-border/50"
            >
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-xs text-muted-foreground hover:text-emerald-400 h-8"
                onClick={() => setShowAll(!showAll)}
              >
                {showAll ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5 mr-1" />
                    Show Less
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5 mr-1" />
                    Show {activities.length - INITIAL_COUNT} More
                  </>
                )}
              </Button>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Customer Insights ──────────────────────────────────────

function nameToColor(name: string): string {
  const colors = [
    "bg-emerald-500/20 text-emerald-400",
    "bg-sky-500/20 text-sky-400",
    "bg-violet-500/20 text-violet-400",
    "bg-amber-500/20 text-amber-400",
    "bg-rose-500/20 text-rose-400",
    "bg-teal-500/20 text-teal-400",
    "bg-orange-500/20 text-orange-400",
    "bg-pink-500/20 text-pink-400",
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

const PAYMENT_METHOD_MOCK = [
  { method: "COD", count: 12, color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  { method: "bKash", count: 8, color: "bg-pink-500/15 text-pink-400 border-pink-500/25" },
  { method: "Nagad", count: 5, color: "bg-orange-500/15 text-orange-400 border-orange-500/25" },
  { method: "Bank Transfer", count: 2, color: "bg-violet-500/15 text-violet-400 border-violet-500/25" },
]

interface CustomerInsightsProps {
  recentOrders: RecentOrder[]
}

function CustomerInsights({ recentOrders }: CustomerInsightsProps) {
  // Derive top customers from recent orders
  const customerMap = new Map<string, { name: string; totalSpent: number; orderCount: number }>()
  recentOrders.forEach((order) => {
    const existing = customerMap.get(order.customerName)
    if (existing) {
      existing.totalSpent += order.totalPrice
      existing.orderCount += 1
    } else {
      customerMap.set(order.customerName, {
        name: order.customerName,
        totalSpent: order.totalPrice,
        orderCount: 1,
      })
    }
  })

  const topCustomers = Array.from(customerMap.values())
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 5)

  const totalRevenue = recentOrders.reduce((sum, o) => sum + o.totalPrice, 0)

  return (
    <motion.div variants={itemVariants}>
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Customer Insights
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Customers */}
          <Card className="gap-4 card-lift">
            <CardHeader className="card-header-accent">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Top Customers</CardTitle>
                  <CardDescription className="mt-1">
                    By total order value
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="text-[10px] font-normal">
                  {topCustomers.length} customers
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {topCustomers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <User className="h-8 w-8 text-muted-foreground/40 mb-2" />
                  <p className="text-xs text-muted-foreground">No customer data yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {topCustomers.map((customer, index) => {
                    const colorClass = nameToColor(customer.name)
                    const initials = customer.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)
                    const percentage = totalRevenue > 0 ? (customer.totalSpent / totalRevenue) * 100 : 0

                    return (
                      <div key={customer.name} className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground/60 w-4 text-right font-mono">
                          {index + 1}
                        </span>
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className={`${colorClass} text-[10px] font-semibold`}>
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium truncate mr-2">
                              {customer.name}
                            </span>
                            <span className="text-sm font-semibold text-emerald-400 shrink-0">
                              {formatCurrency(customer.totalSpent)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Progress value={percentage} className="h-1.5 flex-1" />
                            <span className="text-[10px] text-muted-foreground shrink-0">
                              {customer.orderCount} order{customer.orderCount !== 1 ? "s" : ""}
                            </span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Order Distribution */}
          <Card className="gap-4 card-lift">
            <CardHeader className="card-header-accent">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Payment Distribution</CardTitle>
                  <CardDescription className="mt-1">
                    Order payment methods breakdown
                  </CardDescription>
                </div>
                <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-violet-500/10 text-violet-400">
                  <PieChart className="h-4 w-4" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {PAYMENT_METHOD_MOCK.map((pm) => (
                    <Badge
                      key={pm.method}
                      variant="outline"
                      className={`text-xs font-medium ${pm.color}`}
                    >
                      {pm.method}
                      <span className="ml-1 opacity-70">({pm.count})</span>
                    </Badge>
                  ))}
                </div>

                <Separator />

                <div className="space-y-2.5">
                  {PAYMENT_METHOD_MOCK.map((pm) => {
                    const total = PAYMENT_METHOD_MOCK.reduce((s, p) => s + p.count, 0)
                    const pct = (pm.count / total) * 100
                    return (
                      <div key={pm.method} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{pm.method}</span>
                          <span className="font-medium">{pct.toFixed(0)}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted/50 overflow-hidden">
                          <motion.div
                            className={`h-full rounded-full ${pm.method === "COD" ? "bg-emerald-500" : pm.method === "bKash" ? "bg-pink-500" : pm.method === "Nagad" ? "bg-orange-500" : "bg-violet-500"}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>

                <Separator />

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Total orders analyzed</span>
                  <span className="font-medium">{PAYMENT_METHOD_MOCK.reduce((s, p) => s + p.count, 0)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  )
}

// ── Weekly Summary ──────────────────────────────────────────

const WEEKLY_DATA = [
  { day: "Sat", orders: 2, revenue: 2100 },
  { day: "Sun", orders: 3, revenue: 3200 },
  { day: "Mon", orders: 4, revenue: 3800 },
  { day: "Tue", orders: 5, revenue: 4200 },
  { day: "Wed", orders: 3, revenue: 3600 },
  { day: "Thu", orders: 4, revenue: 4100 },
  { day: "Today", orders: 3, revenue: 3500 },
]

function WeeklySummary() {
  const thisWeekOrders = 24
  const lastWeekOrders = 18
  const orderChange = (((thisWeekOrders - lastWeekOrders) / lastWeekOrders) * 100).toFixed(0)
  const thisWeekRevenue = 24500
  const lastWeekRevenue = 18200
  const revenueChange = (((thisWeekRevenue - lastWeekRevenue) / lastWeekRevenue) * 100).toFixed(1)
  const maxOrders = Math.max(...WEEKLY_DATA.map((d) => d.orders))

  return (
    <motion.div variants={itemVariants}>
      <Card className="gap-6 card-lift">
        <CardHeader className="pb-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400 icon-glow">
                <CalendarDays className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-base">Weekly Summary</CardTitle>
                <CardDescription className="mt-0.5 text-xs">
                  Performance overview for this week
                </CardDescription>
              </div>
            </div>
            <Badge variant="secondary" className="text-[10px] font-normal bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
              This Week
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {/* Orders comparison */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Orders</span>
                <div className="flex items-center gap-1">
                  {Number(orderChange) >= 0 ? (
                    <ArrowUpRight className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 text-rose-400" />
                  )}
                  <span className={`text-xs font-semibold ${Number(orderChange) >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {Number(orderChange) >= 0 ? "+" : ""}{orderChange}%
                  </span>
                </div>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold stat-value">{thisWeekOrders}</span>
                <span className="text-xs text-muted-foreground">vs {lastWeekOrders}</span>
              </div>
            </div>

            {/* Revenue comparison */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Revenue</span>
                <div className="flex items-center gap-1">
                  {Number(revenueChange) >= 0 ? (
                    <ArrowUpRight className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 text-rose-400" />
                  )}
                  <span className={`text-xs font-semibold ${Number(revenueChange) >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {Number(revenueChange) >= 0 ? "+" : ""}{revenueChange}%
                  </span>
                </div>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold stat-value">{formatCurrency(thisWeekRevenue)}</span>
              </div>
              <span className="text-[10px] text-muted-foreground">
                Last week: {formatCurrency(lastWeekRevenue)}
              </span>
            </div>
          </div>

          {/* Mini sparkline bar chart */}
          <div className="mt-4 pt-4 border-t border-border/50">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-3">
              Daily orders this week
            </p>
            <div className="flex items-end justify-between gap-2 h-16">
              {WEEKLY_DATA.map((d, i) => (
                <div key={d.day} className="flex flex-col items-center gap-1 flex-1">
                  <motion.div
                    className={`w-full rounded-sm ${d.day === "Today" ? "bg-emerald-500" : "bg-emerald-500/30"}`}
                    initial={{ height: 0 }}
                    animate={{ height: `${(d.orders / maxOrders) * 100}%` }}
                    transition={{ duration: 0.6, ease: "easeOut", delay: i * 0.08 }}
                    style={{ minHeight: "4px" }}
                  />
                  <span className={`text-[9px] ${d.day === "Today" ? "text-emerald-400 font-semibold" : "text-muted-foreground"}`}>
                    {d.day.slice(0, 3)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Mock chart data ──────────────────────────────────────────

const orderStatusData = [
  { name: "Pending", value: 8, fill: "var(--color-amber-400)" },
  { name: "Confirmed", value: 5, fill: "var(--color-sky-400)" },
  { name: "Processing", value: 12, fill: "var(--color-violet-400)" },
  { name: "Shipped", value: 15, fill: "var(--color-blue-400)" },
  { name: "Delivered", value: 45, fill: "var(--color-emerald-400)" },
]

const revenueTrendData = [
  { day: "Mon", revenue: 4500 },
  { day: "Tue", revenue: 3200 },
  { day: "Wed", revenue: 5800 },
  { day: "Thu", revenue: 4100 },
  { day: "Fri", revenue: 7200 },
  { day: "Sat", revenue: 6300 },
  { day: "Today", revenue: 2499 },
]

const orderStatusChartConfig = {
  value: {
    label: "Orders",
  },
  pending: { label: "Pending", color: "hsl(var(--chart-1))" },
  confirmed: { label: "Confirmed", color: "hsl(var(--chart-2))" },
  processing: { label: "Processing", color: "hsl(var(--chart-3))" },
  shipped: { label: "Shipped", color: "hsl(var(--chart-4))" },
  delivered: { label: "Delivered", color: "hsl(var(--chart-5))" },
} satisfies ChartConfig

const revenueChartConfig = {
  revenue: {
    label: "Revenue",
    color: "hsl(160, 84%, 39%)",
  },
} satisfies ChartConfig

// ── Performance Score Component ──────────────────────────────

interface PerformanceScoreProps {
  recentOrders: RecentOrder[]
  revenueToday: number
  totalComments: number
}

function PerformanceScore({ recentOrders, revenueToday, totalComments }: PerformanceScoreProps) {
  const scoreRef = useRef<HTMLSpanElement>(null)
  const scoreMotion = useMotionValue(0)

  // Calculate sub-metrics
  const totalOrders = recentOrders.length
  const deliveredOrders = recentOrders.filter((o) => o.status === "delivered" || o.status === "completed").length
  const deliveryRate = totalOrders > 0 ? deliveredOrders / totalOrders : 0
  const engagement = totalOrders > 0 ? Math.min(totalComments / Math.max(totalOrders, 1), 1) : 0
  const revenueHealth = revenueToday > 1000 ? 1 : revenueToday > 0 ? 0.5 : 0

  const deliveryPoints = deliveryRate * 40
  const engagementPoints = engagement * 30
  const revenuePoints = revenueHealth * 30
  const totalScore = Math.round(deliveryPoints + engagementPoints + revenuePoints)

  const scoreColor = totalScore >= 80 ? "text-emerald-400" : totalScore >= 60 ? "text-amber-400" : "text-rose-400"
  const scoreStroke = totalScore >= 80 ? "stroke-emerald-400" : totalScore >= 60 ? "stroke-amber-400" : "stroke-rose-400"
  const scoreLabel = totalScore >= 80 ? "Excellent" : totalScore >= 60 ? "Good" : totalScore < 40 ? "Needs Work" : "Fair"

  const circumference = 2 * Math.PI * 60

  useEffect(() => {
    if (!scoreRef.current) return
    const unsub = scoreMotion.on("change", (v) => {
      if (scoreRef.current) scoreRef.current.textContent = Math.round(v).toString()
    })
    return unsub
  }, [scoreMotion])

  useEffect(() => {
    const controls = animate(scoreMotion, totalScore, {
      duration: 1.5,
      ease: "easeOut",
      delay: 0.5,
    })
    return controls.stop
  }, [scoreMotion, totalScore])

  const metrics = [
    { label: "Delivery Rate", value: `${(deliveryRate * 100).toFixed(0)}%`, points: deliveryPoints, maxPoints: 40, color: "bg-emerald-500" },
    { label: "Engagement", value: `${(engagement * 100).toFixed(0)}%`, points: engagementPoints, maxPoints: 30, color: "bg-sky-500" },
    { label: "Revenue Health", value: revenueToday > 1000 ? "Strong" : revenueToday > 0 ? "Low" : "None", points: revenuePoints, maxPoints: 30, color: "bg-amber-500" },
  ]

  return (
    <motion.div variants={itemVariants}>
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Store Performance
        </h2>
        <Card className="gap-6 card-lift">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* Circular Gauge */}
              <div className="relative flex-shrink-0">
                <svg width="160" height="160" viewBox="0 0 160 160" className="-rotate-90">
                  {/* Background circle */}
                  <circle
                    cx="80"
                    cy="80"
                    r="60"
                    fill="none"
                    stroke="currentColor"
                    className="text-muted/20"
                    strokeWidth="10"
                  />
                  {/* Score arc */}
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="60"
                    fill="none"
                    strokeWidth="10"
                    strokeLinecap="round"
                    className={scoreStroke}
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: circumference - (totalScore / 100) * circumference }}
                    transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
                  />
                </svg>
                {/* Center text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span ref={scoreRef} className={`text-3xl font-bold ${scoreColor}`}>
                    0
                  </span>
                  <span className="text-[10px] text-muted-foreground mt-0.5">/ 100</span>
                </div>
              </div>

              {/* Score details */}
              <div className="flex-1 w-full space-y-4">
                <div className="flex items-center gap-2">
                  <div className={`flex items-center justify-center h-7 w-7 rounded-md ${totalScore >= 80 ? "bg-emerald-500/15 text-emerald-400" : totalScore >= 60 ? "bg-amber-500/15 text-amber-400" : "bg-rose-500/15 text-rose-400"}`}>
                    <Gauge className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{scoreLabel}</p>
                    <p className="text-xs text-muted-foreground">Overall store performance score</p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {metrics.map((m) => (
                    <div key={m.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">{m.label}</span>
                        <span className="font-medium">{m.value}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 rounded-full bg-muted/30 overflow-hidden">
                          <motion.div
                            className={`h-full rounded-full ${m.color}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${m.maxPoints > 0 ? (m.points / m.maxPoints) * 100 : 0}%` }}
                            transition={{ duration: 1, ease: "easeOut", delay: 0.6 }}
                          />
                        </div>
                        <span className="text-[10px] text-muted-foreground w-8 text-right">
                          {Math.round(m.points)}/{m.maxPoints}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  )
}

// ── DashboardCharts component ──────────────────────────────────

function DashboardCharts() {
  return (
    <motion.div variants={itemVariants}>
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Analytics Overview
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Order Status Breakdown */}
          <Card className="gap-4 card-lift">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Order Status Breakdown</CardTitle>
                  <CardDescription className="mt-1">
                    Current orders by status
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="text-[10px] font-normal chip-glow">
                  {orderStatusData.reduce((sum, d) => sum + d.value, 0)} total
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="chart-area-glow">
              <ChartContainer config={orderStatusChartConfig} className="h-[260px] w-full">
                <BarChart
                  data={orderStatusData}
                  layout="vertical"
                  margin={{ left: 10, right: 20, top: 5, bottom: 5 }}
                >
                  <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                  <YAxis
                    dataKey="name"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    width={80}
                    tick={{ fontSize: 12 }}
                  />
                  <XAxis
                    type="number"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11 }}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                  />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={20}>
                    {orderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Revenue Trend */}
          <Card className="gap-4 card-lift">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Revenue Trend</CardTitle>
                  <CardDescription className="mt-1">
                    Last 7 days performance
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="text-[10px] font-normal chip-glow">
                  ৳{revenueTrendData.reduce((sum, d) => sum + d.revenue, 0).toLocaleString("en-BD")}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="chart-area-glow">
              <ChartContainer config={revenueChartConfig} className="h-[260px] w-full">
                <LineChart
                  data={revenueTrendData}
                  margin={{ left: 10, right: 20, top: 5, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value) => (
                          <span>৳{Number(value).toLocaleString("en-BD")}</span>
                        )}
                      />
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="var(--color-emerald-400)"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "var(--color-emerald-400)" }}
                    activeDot={{ r: 6, strokeWidth: 2 }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  )
}

// ── Revenue Target Tracker ──────────────────────────────

function RevenueTargetTracker({ stats }: { stats: DashboardStats }) {
  const [target, setTarget] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("revenue-target")
      return saved ? parseInt(saved, 10) : 50000
    }
    return 50000
  })
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(target.toString())

  const currentRevenue = stats.totalRevenue || 0
  const progress = Math.min((currentRevenue / target) * 100, 100)
  const remaining = Math.max(target - currentRevenue, 0)
  const isAchieved = currentRevenue >= target

  const circumference = 2 * Math.PI * 42
  const strokeDashoffset = circumference - (progress / 100) * circumference

  const handleSave = () => {
    const val = parseInt(editValue, 10)
    if (val && val > 0) {
      setTarget(val)
      localStorage.setItem("revenue-target", val.toString())
      setIsEditing(false)
    }
  }

  const dailyAvg = currentRevenue > 0 ? Math.round(currentRevenue / Math.max(new Date().getDate(), 1)) : 0
  const projectedMonthly = dailyAvg * 30

  return (
    <motion.div variants={itemVariants}>
      <Card className="glow-card overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-amber-500/10 flex items-center justify-center icon-glow">
                <Trophy className="h-4 w-4 text-amber-400" />
              </div>
              <div>
                <CardTitle className="text-sm">Monthly Revenue Target</CardTitle>
                <CardDescription className="text-xs">
                  Track your monthly goal
                </CardDescription>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-muted-foreground hover:text-emerald-400"
              onClick={() => { setEditValue(target.toString()); setIsEditing(true) }}
            >
              Edit
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Circular Progress */}
          <div className="flex items-center justify-center relative">
            <svg width="110" height="110" className="transform -rotate-90">
              <circle
                cx="55" cy="55" r="42"
                fill="none"
                stroke="oklch(0.85 0 0 / 15%)"
                strokeWidth="8"
              />
              <circle
                cx="55" cy="55" r="42"
                fill="none"
                stroke={isAchieved ? "oklch(0.65 0.2 165)" : "url(#target-gradient)"}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-1000 ease-out"
              />
              <defs>
                <linearGradient id="target-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="oklch(0.65 0.2 165)" />
                  <stop offset="100%" stopColor="oklch(0.55 0.15 195)" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-xl font-bold tracking-tight stat-value ${isAchieved ? "text-emerald-400" : "text-foreground"}`}>
                {Math.round(progress)}%
              </span>
              <span className="text-[10px] text-muted-foreground">
                {isAchieved ? "Achieved!" : "of target"}
              </span>
            </div>
          </div>

          {/* Target Amount */}
          <div className="text-center">
            {isEditing ? (
              <div className="flex items-center justify-center gap-2">
                <span className="text-sm text-muted-foreground">৳</span>
                <input
                  type="number"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-28 text-center text-sm font-semibold bg-transparent border-b border-emerald-500/50 focus:outline-none input-glow rounded-none px-1"
                  autoFocus
                  onKeyDown={(e) => e.key === "Enter" && handleSave()}
                />
                <Button size="sm" className="h-6 text-xs px-2" onClick={handleSave}>
                  Save
                </Button>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">
                Target: <span className="font-semibold text-foreground">৳{target.toLocaleString("en-BD")}</span>
              </div>
            )}
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center p-2 rounded-lg bg-muted/30">
              <p className="text-[10px] text-muted-foreground">Earned</p>
              <p className="text-xs font-bold text-emerald-400 stat-value">৳{currentRevenue.toLocaleString("en-BD")}</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-muted/30">
              <p className="text-[10px] text-muted-foreground">Remaining</p>
              <p className={`text-xs font-bold stat-value ${remaining > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                {remaining > 0 ? `৳${remaining.toLocaleString("en-BD")}` : "Done!"}
              </p>
            </div>
            <div className="text-center p-2 rounded-lg bg-muted/30">
              <p className="text-[10px] text-muted-foreground">Projected</p>
              <p className="text-xs font-bold text-sky-400 stat-value">৳{projectedMonthly.toLocaleString("en-BD")}</p>
            </div>
          </div>

          {/* Achievement Banner */}
          {isAchieved && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center justify-center gap-2 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20"
            >
              <Trophy className="h-4 w-4 text-emerald-400" />
              <span className="text-xs font-semibold text-emerald-400">
                Target achieved! Consider setting a higher goal
              </span>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Store Setup Progress ──────────────────────────────────

const SETUP_STEPS = [
  { key: "products", label: "Add Products", description: "Add at least 3 products to your catalog", threshold: 3, icon: Package },
  { key: "pages", label: "Connect FB Page", description: "Connect at least 1 Facebook page", threshold: 1, icon: Facebook },
  { key: "orders", label: "First Order", description: "Receive your first order", threshold: 1, icon: ShoppingCart },
  { key: "revenue", label: "Earn Revenue", description: "Generate at least ৳1,000 in revenue", threshold: 1000, icon: DollarSign },
  { key: "posts", label: "Create Posts", description: "Generate at least 2 AI posts", threshold: 2, icon: Sparkles },
]

function StoreSetupProgress({ stats }: { stats: DashboardStats }) {
  // Derive completion from stats — we use the available data to estimate setup progress
  const steps = [
    { ...SETUP_STEPS[0], completed: stats.totalProducts >= SETUP_STEPS[0].threshold },
    { ...SETUP_STEPS[1], completed: stats.activePages >= SETUP_STEPS[1].threshold },
    { ...SETUP_STEPS[2], completed: stats.totalOrders >= SETUP_STEPS[2].threshold },
    { ...SETUP_STEPS[3], completed: stats.totalRevenue >= SETUP_STEPS[3].threshold },
    { ...SETUP_STEPS[4], completed: false }, // Posts not in dashboard stats — default to not completed
  ]
  const completedCount = steps.filter((s) => s.completed).length
  const progress = (completedCount / steps.length) * 100
  const isComplete = completedCount === steps.length

  return (
    <motion.div variants={itemVariants}>
      <Card className="glow-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-500/10 icon-glow">
                <Gauge className="h-4 w-4 text-emerald-400" />
              </div>
              <div>
                <CardTitle className="text-sm">Store Setup Progress</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  {isComplete ? "All done! Your store is fully set up" : `${steps.length - completedCount} step${steps.length - completedCount > 1 ? "s" : ""} remaining`}
                </CardDescription>
              </div>
            </div>
            <Badge
              variant="secondary"
              className={`text-xs font-semibold badge-animate ${isComplete ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" : ""}`}
            >
              {completedCount}/{steps.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Progress bar */}
          <div className="relative h-2 rounded-full bg-muted/50 overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            />
            {isComplete && (
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400"
                initial={{ x: "-100%" }}
                animate={{ x: "200%" }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear", delay: 1 }}
                style={{ width: "50%" }}
              />
            )}
          </div>
          {/* Steps */}
          <div className="space-y-2">
            {steps.map((step, index) => {
              const StepIcon = step.icon
              return (
                <motion.div
                  key={step.key}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.08, duration: 0.25 }}
                  className={`flex items-center gap-3 p-2.5 rounded-lg transition-colors ${step.completed ? "bg-emerald-500/5" : "bg-muted/20"}`}
                >
                  <div
                    className={`flex items-center justify-center h-7 w-7 rounded-full shrink-0 transition-all ${step.completed ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/30" : "bg-muted/50 text-muted-foreground"}`}
                  >
                    {step.completed ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <StepIcon className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-medium ${step.completed ? "text-emerald-400" : "text-foreground/80"}`}>
                      {step.label}
                    </p>
                    <p className="text-[10px] text-muted-foreground truncate">{step.description}</p>
                  </div>
                  {step.completed && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 400, delay: 0.4 + index * 0.05 }}
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    </motion.span>
                  )}
                </motion.div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── KPI Scorecard ──────────────────────────────────────────

interface KPIScorecardProps {
  recentOrders: RecentOrder[]
  stats: DashboardStats
  recentComments: Array<Record<string, unknown>>
}

function KPIScorecard({ recentOrders, stats, recentComments }: KPIScorecardProps) {
  // Fulfillment Rate: (delivered + shipped) / total orders * 100
  const totalOrders = stats.totalOrders || 1
  const fulfilledOrders = recentOrders.filter(
    (o) => o.status === "delivered" || o.status === "completed" || o.status === "shipped"
  ).length
  const fulfillmentRate = stats.totalOrders > 0 ? Math.round((fulfilledOrders / totalOrders) * 100) : 0

  // Avg Order Value: totalRevenue / totalOrders
  const avgOrderValue = stats.totalOrders > 0 ? Math.round(stats.totalRevenue / stats.totalOrders) : 0

  // Response Rate: (replied comments / total comments) * 100
  const repliedComments = recentComments.filter((c: Record<string, unknown>) => c.isAutoReplied === true).length
  const totalComments = recentComments.length || 1
  const responseRate = recentComments.length > 0 ? Math.round((repliedComments / totalComments) * 100) : 0

  // Growth Indicator: average of trends (+12%, +8%, +23%, +5%) = 12%
  const trends = [12, 8, 23, 5]
  const growthIndicator = Math.round(trends.reduce((a, b) => a + b, 0) / trends.length)

  const circumference = 2 * Math.PI * 28
  const fulfillmentOffset = circumference - (fulfillmentRate / 100) * circumference

  const kpis = [
    {
      label: "Fulfillment Rate",
      value: `${fulfillmentRate}%`,
      icon: CheckCircle2,
      iconBgClass: "bg-emerald-500/10 text-emerald-400",
      isPositive: fulfillmentRate >= 70,
      sparkBars: [65, 72, 68, 78, fulfillmentRate],
      ringProgress: fulfillmentRate,
      ringOffset: fulfillmentOffset,
    },
    {
      label: "Avg Order Value",
      value: `৳${avgOrderValue.toLocaleString("en-BD")}`,
      icon: DollarSign,
      iconBgClass: "bg-sky-500/10 text-sky-400",
      isPositive: avgOrderValue > 0,
      sparkBars: [850, 920, 1100, 980, avgOrderValue],
      ringProgress: null,
      ringOffset: null,
    },
    {
      label: "Response Rate",
      value: `${responseRate}%`,
      icon: MessageCircle,
      iconBgClass: "bg-violet-500/10 text-violet-400",
      isPositive: responseRate >= 50,
      sparkBars: [30, 45, 55, 60, responseRate],
      ringProgress: responseRate,
      ringOffset: circumference - (responseRate / 100) * circumference,
    },
    {
      label: "Growth Indicator",
      value: `+${growthIndicator}%`,
      icon: Zap,
      iconBgClass: growthIndicator >= 10 ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400",
      isPositive: growthIndicator >= 0,
      sparkBars: [8, 10, 15, 18, growthIndicator],
      ringProgress: null,
      ringOffset: null,
    },
  ]

  return (
    <motion.div variants={itemVariants}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon
          const maxBar = Math.max(...kpi.sparkBars, 1)
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                type: "spring",
                stiffness: 340,
                damping: 24,
                delay: 0.2 + index * 0.1,
              }}
            >
              <Card className="glow-card group hover:border-emerald-500/30 transition-colors duration-300 p-4 gap-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-1">
                      {kpi.label}
                    </p>
                    <p className={`text-xl font-bold tracking-tight ${kpi.isPositive ? "text-emerald-400" : "text-rose-400"}`}>
                      {kpi.value}
                    </p>
                  </div>
                  <div className="relative flex items-center justify-center h-12 w-12 shrink-0">
                    {/* Mini ring for percentage KPIs */}
                    {kpi.ringProgress !== null && kpi.ringOffset !== null && (
                      <svg width="48" height="48" viewBox="0 0 64 64" className="-rotate-90">
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          fill="none"
                          stroke="currentColor"
                          className="text-muted/15"
                          strokeWidth="5"
                        />
                        <motion.circle
                          cx="32"
                          cy="32"
                          r="28"
                          fill="none"
                          strokeWidth="5"
                          strokeLinecap="round"
                          className={kpi.isPositive ? "stroke-emerald-400" : "stroke-rose-400"}
                          strokeDasharray={circumference}
                          initial={{ strokeDashoffset: circumference }}
                          animate={{ strokeDashoffset: kpi.ringOffset }}
                          transition={{ duration: 1.2, ease: "easeOut", delay: 0.5 + index * 0.1 }}
                        />
                      </svg>
                    )}
                    {/* Icon overlay */}
                    <div
                      className={`absolute inset-0 flex items-center justify-center rounded-full icon-glow ${kpi.iconBgClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                </div>
                {/* Sparkline bars */}
                <div className="flex items-end justify-between gap-1.5 h-8 mt-1">
                  {kpi.sparkBars.map((val, barIdx) => (
                    <motion.div
                      key={barIdx}
                      className={`flex-1 rounded-sm ${barIdx === kpi.sparkBars.length - 1 ? "bg-emerald-500" : "bg-muted/40"}`}
                      initial={{ height: 0 }}
                      animate={{ height: `${(val / maxBar) * 100}%` }}
                      transition={{ duration: 0.5, ease: "easeOut", delay: 0.4 + index * 0.1 + barIdx * 0.06 }}
                      style={{ minHeight: "3px" }}
                    />
                  ))}
                </div>
              </Card>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}

// ── Main component ────────────────────────────────────────────

export function DashboardView() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchDashboard = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/dashboard")
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      const json = await res.json()
      setData(json)
    } catch (err) {
      console.error("Failed to fetch dashboard:", err)
      setError("Unable to load dashboard data. Please try again later.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboard()
  }, [fetchDashboard])

  // Handle quick action navigation
  const handleNavigate = useCallback((nav: string) => {
    // Dispatch a custom event that the main page can listen to
    window.dispatchEvent(new CustomEvent("navigate", { detail: nav }))
  }, [])

  // ── Error state ────────────────────────────────────────────
  if (error && !data) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center min-h-[400px] gap-4"
      >
        <div className="flex items-center justify-center h-14 w-14 rounded-full bg-rose-500/10">
          <AlertCircle className="h-7 w-7 text-rose-400" />
        </div>
        <div className="text-center">
          <h3 className="text-sm font-semibold text-foreground">Something went wrong</h3>
          <p className="text-sm text-muted-foreground mt-1">{error}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchDashboard}
          className="mt-2"
        >
          <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
          Retry
        </Button>
      </motion.div>
    )
  }

  // ── Loading state ──────────────────────────────────────────
  if (loading || !data) {
    return (
      <div className="space-y-6">
        <BannerSkeleton />
        <StatsSkeleton />
        <QuickActionsSkeleton />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <OrdersTableSkeleton />
          </div>
          <div className="lg:col-span-2">
            <ActivitySkeleton />
          </div>
        </div>
      </div>
    )
  }

  const { stats, recentOrders, activities } = data

  const statsCards: StatCardProps[] = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      numericValue: stats.totalProducts,
      icon: Package,
      trend: "+12%",
      iconBgClass: "bg-emerald-500/10 text-emerald-400",
    },
    {
      title: "Active Pages",
      value: stats.activePages,
      numericValue: stats.activePages,
      icon: Facebook,
      iconBgClass: "bg-blue-500/10 text-blue-400",
    },
    {
      title: "Orders Today",
      value: stats.ordersToday,
      numericValue: stats.ordersToday,
      icon: ShoppingCart,
      trend: "+8%",
      iconBgClass: "bg-amber-500/10 text-amber-400",
    },
    {
      title: "Revenue Today",
      value: formatCurrency(stats.revenueToday),
      numericValue: stats.revenueToday,
      isCurrency: true,
      icon: DollarSign,
      trend: "+23%",
      iconBgClass: "bg-teal-500/10 text-teal-400",
    },
    {
      title: "Total Comments",
      value: stats.totalComments,
      numericValue: stats.totalComments,
      icon: MessageSquare,
      trend: "+5%",
      iconBgClass: "bg-violet-500/10 text-violet-400",
    },
  ]

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <WelcomeBanner stats={stats} />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {statsCards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </div>

      {/* KPI Scorecard */}
      <KPIScorecard
        recentOrders={recentOrders}
        stats={stats}
        recentComments={data.recentComments}
      />

      {/* Store Setup Progress */}
      <StoreSetupProgress stats={stats} />

      {/* Revenue Target Tracker */}
      <RevenueTargetTracker stats={stats} />

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Quick Actions
        </h2>
        <QuickActions onNavigate={handleNavigate} />
      </div>

      {/* Analytics Charts */}
      <DashboardCharts />

      {/* Weekly Summary */}
      <WeeklySummary />

      {/* Store Performance Score */}
      <PerformanceScore
        recentOrders={recentOrders}
        revenueToday={stats.revenueToday}
        totalComments={stats.totalComments}
      />

      {/* Customer Insights */}
      <CustomerInsights recentOrders={recentOrders} />

      {/* Bottom Section: Orders + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3">
          <RecentOrders orders={recentOrders} />
        </div>
        <div className="lg:col-span-2">
          <ActivityFeed activities={activities} />
        </div>
      </div>
    </motion.div>
  )
}
