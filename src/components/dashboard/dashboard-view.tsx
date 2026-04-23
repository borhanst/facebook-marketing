"use client"

import { useEffect, useState, useCallback } from "react"
import { motion } from "framer-motion"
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
  Clock,
  User,
  CheckCircle2,
  AlertCircle,
  XCircle,
  TrendingUp,
  Sparkles,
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
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

// ── Inline types ──────────────────────────────────────────────

interface DashboardStats {
  totalProducts: number
  activePages: number
  ordersToday: number
  revenueToday: number
  totalComments: number
}

interface RecentOrder {
  id: string
  customer: string
  product: string
  amount: number
  status: "completed" | "pending" | "cancelled"
  date: string
}

interface ActivityItem {
  id: string
  type: "order" | "comment" | "post" | "page" | "product"
  message: string
  timestamp: string
}

interface DashboardData {
  stats: DashboardStats
  recentOrders: RecentOrder[]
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
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount)
}

function statusConfig(status: RecentOrder["status"]) {
  switch (status) {
    case "completed":
      return {
        label: "Completed",
        className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
        icon: CheckCircle2,
      }
    case "pending":
      return {
        label: "Pending",
        className: "bg-amber-500/15 text-amber-400 border-amber-500/25",
        icon: Clock,
      }
    case "cancelled":
      return {
        label: "Cancelled",
        className: "bg-rose-500/15 text-rose-400 border-rose-500/25",
        icon: XCircle,
      }
  }
}

function activityIcon(type: ActivityItem["type"]) {
  switch (type) {
    case "order":
      return ShoppingCart
    case "comment":
      return MessageSquare
    case "post":
      return Wand2
    case "page":
      return Facebook
    case "product":
      return Package
  }
}

function activityColor(type: ActivityItem["type"]) {
  switch (type) {
    case "order":
      return "bg-emerald-500/15 text-emerald-400"
    case "comment":
      return "bg-sky-500/15 text-sky-400"
    case "post":
      return "bg-violet-500/15 text-violet-400"
    case "page":
      return "bg-blue-500/15 text-blue-400"
    case "product":
      return "bg-amber-500/15 text-amber-400"
  }
}

// ── Skeleton loaders ──────────────────────────────────────────

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <Card key={i} className="gap-4">
          <CardHeader className="flex flex-row items-center justify-between pb-0 space-y-0">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-8 rounded-lg" />
          </CardHeader>
          <CardContent className="pt-0">
            <Skeleton className="h-8 w-20 mb-2" />
            <Skeleton className="h-3 w-16" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function BannerSkeleton() {
  return (
    <Skeleton className="h-32 w-full rounded-xl" />
  )
}

function QuickActionsSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-20 rounded-lg" />
      ))}
    </div>
  )
}

function OrdersTableSkeleton() {
  return (
    <Card className="gap-4">
      <CardHeader>
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-3 w-48 mt-1" />
      </CardHeader>
      <CardContent>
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
      </CardContent>
    </Card>
  )
}

function ActivitySkeleton() {
  return (
    <Card className="gap-4">
      <CardHeader>
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-3 w-44 mt-1" />
      </CardHeader>
      <CardContent>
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
      </CardContent>
    </Card>
  )
}

// ── Sub-components ────────────────────────────────────────────

interface StatCardProps {
  title: string
  value: string | number
  icon: React.ElementType
  trend?: string
  iconBgClass: string
}

function StatCard({ title, value, icon: Icon, trend, iconBgClass }: StatCardProps) {
  return (
    <motion.div variants={itemVariants}>
      <Card className="group gap-4 hover:border-emerald-500/30 transition-colors duration-300 py-4">
        <CardHeader className="flex flex-row items-center justify-between pb-0 space-y-0">
          <CardDescription className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {title}
          </CardDescription>
          <div
            className={`flex items-center justify-center h-9 w-9 rounded-lg shrink-0 transition-transform duration-200 group-hover:scale-110 ${iconBgClass}`}
          >
            <Icon className="h-4.5 w-4.5" />
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight">{value}</span>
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
  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"

  return (
    <motion.div variants={itemVariants}>
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-6 md:p-8">
        {/* Decorative background elements */}
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-emerald-500/20 blur-2xl" />
        <div className="absolute -left-6 -bottom-6 h-32 w-32 rounded-full bg-teal-400/15 blur-xl" />
        <div className="absolute right-1/4 top-1/3 h-20 w-20 rounded-full bg-emerald-400/10 blur-lg" />

        <div className="relative z-10 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-emerald-200">
            <Sparkles className="h-5 w-5" />
            <span className="text-sm font-medium">SocialSell Dashboard</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            {greeting}! 👋
          </h1>
          <p className="text-emerald-100/80 text-sm md:text-base max-w-lg">
            You have{" "}
            <span className="font-semibold text-white">
              {stats.ordersToday} new order{stats.ordersToday !== 1 && "s"}
            </span>{" "}
            today and{" "}
            <span className="font-semibold text-white">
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

function QuickActions() {
  return (
    <motion.div variants={itemVariants}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {quickActions.map((action) => {
          const Icon = action.icon
          return (
            <Button
              key={action.label}
              variant="outline"
              className={`h-auto flex flex-col items-center gap-2 py-4 px-3 rounded-lg border transition-all duration-200 group ${action.color}`}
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
            <Button variant="ghost" size="sm" className="text-emerald-400 hover:text-emerald-300 text-xs gap-1">
              View All
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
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
                            {order.customer
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()
                              .slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">{order.customer}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {order.product}
                    </TableCell>
                    <TableCell className="text-sm font-semibold">
                      {formatCurrency(order.amount)}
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
                      {order.date}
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
  return (
    <motion.div variants={itemVariants}>
      <Card className="gap-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent Activity</CardTitle>
              <CardDescription className="mt-1">
                Your latest actions and updates
              </CardDescription>
            </div>
            <Badge variant="secondary" className="text-[10px] font-normal">
              {activities.length} events
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-1 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
            {activities.map((activity, index) => {
              const Icon = activityIcon(activity.type)
              const colorClass = activityColor(activity.type)
              return (
                <div key={activity.id}>
                  <div className="flex items-start gap-3 py-2.5 group">
                    <div
                      className={`flex items-center justify-center h-8 w-8 rounded-lg shrink-0 mt-0.5 transition-transform group-hover:scale-110 ${colorClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground/90 leading-snug">
                        {activity.message}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {activity.timestamp}
                      </p>
                    </div>
                  </div>
                  {index < activities.length - 1 && <Separator />}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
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
      icon: Package,
      trend: "+12%",
      iconBgClass: "bg-emerald-500/10 text-emerald-400",
    },
    {
      title: "Active Pages",
      value: stats.activePages,
      icon: Facebook,
      iconBgClass: "bg-blue-500/10 text-blue-400",
    },
    {
      title: "Orders Today",
      value: stats.ordersToday,
      icon: ShoppingCart,
      trend: "+8%",
      iconBgClass: "bg-amber-500/10 text-amber-400",
    },
    {
      title: "Revenue Today",
      value: formatCurrency(stats.revenueToday),
      icon: DollarSign,
      trend: "+23%",
      iconBgClass: "bg-teal-500/10 text-teal-400",
    },
    {
      title: "Total Comments",
      value: stats.totalComments,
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

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Quick Actions
        </h2>
        <QuickActions />
      </div>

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
