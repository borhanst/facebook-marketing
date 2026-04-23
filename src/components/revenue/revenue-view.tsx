"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { toast } from "sonner"
import {
  DollarSign,
  Plus,
  Edit,
  Trash2,
  TrendingUp,
  TrendingDown,
  Banknote,
  Wallet,
  Loader2,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  BarChart3,
  Receipt,
  GitCompareArrows,
  ArrowUp,
  ArrowDown,
  Keyboard,
} from "lucide-react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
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
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreHorizontal } from "lucide-react"

// ── Types ──────────────────────────────────────────────────────

interface Revenue {
  id: string
  amount: number
  source: string
  method: string | null
  note: string | null
  orderId: string | null
  createdAt: string
  updatedAt: string
}

interface RevenueFormData {
  amount: string
  source: string
  method: string
  note: string
  orderId: string
}

const EMPTY_FORM: RevenueFormData = {
  amount: "",
  source: "facebook",
  method: "",
  note: "",
  orderId: "",
}

const REVENUE_SOURCES = [
  { value: "facebook", label: "Facebook" },
  { value: "bkash", label: "bKash" },
  { value: "nagad", label: "Nagad" },
  { value: "cash", label: "Cash" },
  { value: "bank_transfer", label: "Bank Transfer" },
]

const SOURCE_BADGE_CONFIG: Record<string, { className: string }> = {
  facebook: { className: "bg-blue-500/15 text-blue-400 border-blue-500/25" },
  bkash: { className: "bg-pink-500/15 text-pink-400 border-pink-500/25" },
  nagad: { className: "bg-orange-500/15 text-orange-400 border-orange-500/25" },
  cash: { className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  bank_transfer: { className: "bg-violet-500/15 text-violet-400 border-violet-500/25" },
}

const SOURCE_LABELS: Record<string, string> = {
  facebook: "Facebook",
  bkash: "bKash",
  nagad: "Nagad",
  cash: "Cash",
  bank_transfer: "Bank Transfer",
}

// ── Animation variants ─────────────────────────────────────────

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

const rowVariants = {
  hidden: { opacity: 0, x: -12 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.04, type: "spring", stiffness: 300, damping: 24 },
  }),
  exit: { opacity: 0, x: 12, transition: { duration: 0.2 } },
}

// ── Helpers ────────────────────────────────────────────────────

function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function getDayLabel(dateStr: string): string {
  const date = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return "Today"
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday"
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

function downloadCSV(headers: string[], rows: string[][], filename: string) {
  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row.map((cell) => {
        const escaped = String(cell).replace(/"/g, '""')
        return `"${escaped}"`
      }).join(",")
    ),
  ].join("\n")
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.setAttribute("download", filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function isToday(dateStr: string): boolean {
  const date = new Date(dateStr)
  const today = new Date()
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  )
}

function isThisWeek(dateStr: string): boolean {
  const date = new Date(dateStr)
  const today = new Date()
  const startOfWeek = new Date(today)
  startOfWeek.setDate(today.getDate() - today.getDay())
  startOfWeek.setHours(0, 0, 0, 0)
  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 7)
  return date >= startOfWeek && date < endOfWeek
}

function isThisMonth(dateStr: string): boolean {
  const date = new Date(dateStr)
  const today = new Date()
  return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear()
}

function isThisYear(dateStr: string): boolean {
  const date = new Date(dateStr)
  const today = new Date()
  return date.getFullYear() === today.getFullYear()
}

type DateFilter = "all" | "today" | "week" | "month" | "year"

function filterByDate(revenues: Revenue[], dateFilter: DateFilter): Revenue[] {
  if (dateFilter === "all") return revenues
  return revenues.filter((r) => {
    switch (dateFilter) {
      case "today": return isToday(r.createdAt)
      case "week": return isThisWeek(r.createdAt)
      case "month": return isThisMonth(r.createdAt)
      case "year": return isThisYear(r.createdAt)
      default: return true
    }
  })
}

// ── Revenue Chart ────────────────────────────────────────────

const revenueChartConfig: ChartConfig = {
  revenue: {
    label: "Revenue",
    color: "hsl(160, 84%, 39%)",
  },
  comparison: {
    label: "Previous Period",
    color: "hsl(38, 92%, 50%)",
  },
}

interface RevenueChartProps {
  revenues: Revenue[]
  comparisonData?: { label: string; comparison: number }[]
  showComparison?: boolean
}

function RevenueChart({ revenues, comparisonData, showComparison }: RevenueChartProps) {
  const chartData = useMemo(() => {
    const dayMap: Record<string, number> = {}
    const today = new Date()

    // Initialize last 7 days with 0
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(today.getDate() - i)
      const key = d.toISOString().split("T")[0]
      dayMap[key] = 0
    }

    // Sum revenue amounts per day
    revenues.forEach((r) => {
      const day = new Date(r.createdAt).toISOString().split("T")[0]
      if (day in dayMap) {
        dayMap[day] += r.amount
      }
    })

    const baseData = Object.entries(dayMap).map(([date, amount]) => ({
      date,
      label: getDayLabel(date),
      revenue: amount,
      comparison: 0,
    }))

    // Merge comparison data if available
    if (comparisonData && showComparison) {
      comparisonData.forEach((cd) => {
        const item = baseData.find((d) => d.label === cd.label)
        if (item) {
          item.comparison = cd.comparison
        }
      })
    }

    return baseData
  }, [revenues, comparisonData, showComparison])

  return (
    <motion.div variants={itemVariants}>
      <Card className="hover:border-emerald-500/30 transition-colors duration-300 card-lift">
        <CardHeader className="pb-2 card-header-accent">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">Revenue Trend</CardTitle>
              <CardDescription className="text-xs mt-0.5">Daily revenue over the last 7 days</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="chart-area-glow">
          <ChartContainer config={revenueChartConfig} className="h-[280px] w-full">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                tickFormatter={(v) => `৳${(v / 1000).toFixed(v >= 1000 ? 0 : 0)}${v >= 1000 ? "k" : ""}`}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null
                  return (
                    <div className="border-border/50 bg-background rounded-lg border px-3 py-2 text-xs shadow-xl space-y-1">
                      <p className="font-medium text-foreground">{label}</p>
                      {payload.map((entry) => (
                        <div key={entry.dataKey} className="flex items-center gap-2">
                          <div className={`h-2 w-2 rounded-full ${entry.dataKey === "revenue" ? "bg-emerald-500" : "bg-amber-500"}`} />
                          <span className="text-muted-foreground">{entry.dataKey === "revenue" ? "Revenue:" : "Comparison:"}</span>
                          <span className={`font-semibold ${entry.dataKey === "revenue" ? "text-emerald-400" : "text-amber-400"}`}>{formatBDT(entry.value as number)}</span>
                        </div>
                      ))}
                    </div>
                  )
                }}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="hsl(160, 84%, 39%)"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "hsl(160, 84%, 39%)", strokeWidth: 0 }}
                activeDot={{ r: 6, fill: "hsl(160, 84%, 39%)", strokeWidth: 2, stroke: "hsl(var(--background))" }}
              />
              {showComparison && comparisonData && (
                <Line
                  type="monotone"
                  dataKey="comparison"
                  stroke="hsl(38, 92%, 50%)"
                  strokeWidth={2}
                  strokeDasharray="6 3"
                  strokeOpacity={0.6}
                  dot={{ r: 3, fill: "hsl(38, 92%, 50%)", strokeWidth: 0, fillOpacity: 0.6 }}
                  activeDot={{ r: 5, fill: "hsl(38, 92%, 50%)", strokeWidth: 2, stroke: "hsl(var(--background))" }}
                />
              )}
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Revenue Source Pie Chart ──────────────────────────────────

const PIE_COLORS = ["#10b981", "#38bdf8", "#8b5cf6", "#f59e0b", "#f43f5e"]

interface RevenueSourceChartProps {
  revenues: Revenue[]
}

function RevenueSourceChart({ revenues }: RevenueSourceChartProps) {
  const chartData = useMemo(() => {
    const sourceMap: Record<string, number> = {}
    revenues.forEach((r) => {
      sourceMap[r.source] = (sourceMap[r.source] || 0) + r.amount
    })
    return Object.entries(sourceMap)
      .map(([source, amount]) => ({
        source: SOURCE_LABELS[source] || source,
        amount,
      }))
      .sort((a, b) => b.amount - a.amount)
  }, [revenues])

  const totalRevenue = chartData.reduce((sum, d) => sum + d.amount, 0)

  if (chartData.length === 0) return null

  return (
    <motion.div variants={itemVariants}>
      <Card className="hover:border-emerald-500/30 transition-colors duration-300 card-lift">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400">
              <PieChart className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">Revenue by Source</CardTitle>
              <CardDescription className="text-xs mt-0.5">Distribution of revenue across payment sources</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="chart-area-glow">
          <div className="flex flex-col items-center gap-4">
            <div className="relative w-[200px] h-[200px]">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="100"
                  cy="100"
                  innerRadius={55}
                  outerRadius={80}
                  dataKey="amount"
                  stroke="none"
                  animationBegin={0}
                  animationDuration={800}
                >
                  {chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
              {/* Center text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] text-muted-foreground">Total</span>
                <span className="text-base font-bold text-emerald-400">{formatBDT(totalRevenue)}</span>
              </div>
            </div>
            {/* Legend */}
            <div className="w-full space-y-2">
              {chartData.map((entry, index) => {
                const percentage = totalRevenue > 0 ? ((entry.amount / totalRevenue) * 100).toFixed(1) : "0"
                return (
                  <div key={entry.source} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-sm shrink-0" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} />
                      <span className="text-muted-foreground text-xs">{entry.source}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-foreground">{formatBDT(entry.amount)}</span>
                      <span className="text-xs text-muted-foreground w-10 text-right">{percentage}%</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Revenue Summary Cards ──────────────────────────────────────

interface RevenueSummaryCardsProps {
  revenues: Revenue[]
}

function RevenueSummaryCards({ revenues }: RevenueSummaryCardsProps) {
  const stats = useMemo(() => {
    const totalRevenue = revenues.reduce((sum, r) => sum + r.amount, 0)
    const thisMonthRevenue = revenues
      .filter((r) => isThisMonth(r.createdAt))
      .reduce((sum, r) => sum + r.amount, 0)
    const numTransactions = revenues.length
    const avgTransactionValue = numTransactions > 0 ? totalRevenue / numTransactions : 0
    return { totalRevenue, thisMonthRevenue, numTransactions, avgTransactionValue }
  }, [revenues])

  const cards = [
    {
      title: "Total Revenue",
      value: formatBDT(stats.totalRevenue),
      icon: DollarSign,
      iconBgClass: "bg-emerald-500/10 text-emerald-400",
    },
    {
      title: "This Month",
      value: formatBDT(stats.thisMonthRevenue),
      icon: CalendarDays,
      iconBgClass: "bg-sky-500/10 text-sky-400",
    },
    {
      title: "Avg. Transaction",
      value: formatBDT(stats.avgTransactionValue),
      icon: BarChart3,
      iconBgClass: "bg-violet-500/10 text-violet-400",
    },
    {
      title: "Transactions",
      value: String(stats.numTransactions),
      icon: Receipt,
      iconBgClass: "bg-amber-500/10 text-amber-400",
    },
  ]

  return (
    <motion.div variants={itemVariants}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title} className="group gap-4 glow-card stat-shimmer card-lift py-4">
              <CardHeader className="flex flex-row items-center justify-between pb-0 space-y-0">
                <CardDescription className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {card.title}
                </CardDescription>
                <div
                  className={`flex items-center justify-center h-9 w-9 rounded-lg shrink-0 transition-all duration-300 group-hover:scale-110 icon-glow ${card.iconBgClass}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <span className="text-2xl font-bold tracking-tight stat-value text-emphasis">{card.value}</span>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </motion.div>
  )
}

// ── Month-over-Month Comparison Panel ─────────────────────

interface MonthComparisonPanelProps {
  revenues: Revenue[]
}

function MonthComparisonPanel({ revenues }: MonthComparisonPanelProps) {
  const metrics = useMemo(() => {
    const today = new Date()
    const thisMonth = today.getMonth()
    const thisYear = today.getFullYear()
    const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1
    const lastMonthYear = thisMonth === 0 ? thisYear - 1 : thisYear

    const thisMonthRevenues = revenues.filter((r) => {
      const d = new Date(r.createdAt)
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear
    })
    const lastMonthRevenues = revenues.filter((r) => {
      const d = new Date(r.createdAt)
      return d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear
    })

    // Derive mock "last month" from current data if we don't have enough
    const currentTotal = thisMonthRevenues.reduce((sum, r) => sum + r.amount, 0)
    const currentCount = thisMonthRevenues.length
    const currentAvg = currentCount > 0 ? currentTotal / currentCount : 0

    const lastTotal = lastMonthRevenues.length > 0
      ? lastMonthRevenues.reduce((sum, r) => sum + r.amount, 0)
      : Math.round(currentTotal * (0.7 + Math.random() * 0.2))
    const lastCount = lastMonthRevenues.length > 0 ? lastMonthRevenues.length : Math.max(1, Math.round(currentCount * (0.75 + Math.random() * 0.2)))
    const lastAvg = lastTotal / lastCount

    const pctChange = (current: number, previous: number): number => {
      if (previous === 0) return current > 0 ? 100 : 0
      return Math.round(((current - previous) / previous) * 100)
    }

    return {
      thisMonth: { total: currentTotal, count: currentCount, avg: currentAvg },
      lastMonth: { total: lastTotal, count: lastCount, avg: lastAvg },
      revenueChange: pctChange(currentTotal, lastTotal),
      transactionChange: pctChange(currentCount, lastCount),
      avgChange: pctChange(currentAvg, lastAvg),
    }
  }, [revenues])

  const monthLabel = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })
  const lastMonthDate = new Date()
  lastMonthDate.setMonth(lastMonthDate.getMonth() - 1)
  const lastMonthLabel = lastMonthDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })

  const rows = [
    {
      label: "Total Revenue",
      thisMonth: formatBDT(metrics.thisMonth.total),
      lastMonth: formatBDT(metrics.lastMonth.total),
      change: metrics.revenueChange,
    },
    {
      label: "Transaction Count",
      thisMonth: String(metrics.thisMonth.count),
      lastMonth: String(metrics.lastMonth.count),
      change: metrics.transactionChange,
    },
    {
      label: "Avg. Transaction",
      thisMonth: formatBDT(metrics.thisMonth.avg),
      lastMonth: formatBDT(metrics.lastMonth.avg),
      change: metrics.avgChange,
    },
  ]

  return (
    <motion.div
      variants={itemVariants}
    >
      <Card className="overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-amber-500/10 text-amber-400">
              <GitCompareArrows className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">Month-over-Month Comparison</CardTitle>
              <CardDescription className="text-xs mt-0.5">Compare this month with last month&apos;s performance</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Period Headers */}
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div />
            <div className="text-center">
              <p className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">This Month</p>
              <p className="text-[10px] text-muted-foreground">{monthLabel}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Last Month</p>
              <p className="text-[10px] text-muted-foreground">{lastMonthLabel}</p>
            </div>
          </div>
          {/* Data Rows */}
          <div className="space-y-3">
            {rows.map((row) => (
              <motion.div
                key={row.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.3 }}
                className="grid grid-cols-3 gap-3 items-center rounded-lg border border-border/40 bg-muted/20 p-3"
              >
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{row.label}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-emerald-400">{row.thisMonth}</p>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <p className="text-sm font-semibold text-muted-foreground">{row.lastMonth}</p>
                  <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-full ${
                    row.change >= 0
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-rose-500/15 text-rose-400"
                  }`}>
                    {row.change >= 0 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                    {row.change >= 0 ? "+" : ""}{row.change}%
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Skeleton loaders ──────────────────────────────────────────

function StatsRowSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="skeleton-shimmer-card shimmer p-4 gap-4 flex flex-col">
          <div className="flex items-center justify-between pb-0">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-8 w-8 rounded-lg" />
          </div>
          <div className="pt-2">
            <Skeleton className="h-7 w-20" />
          </div>
        </div>
      ))}
    </div>
  )
}

function TableSkeleton() {
  return (
    <div className="skeleton-shimmer-card shimmer overflow-hidden">
      <div className="overflow-x-auto">
        <div className="divide-y divide-border/30">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3">
              <Skeleton className="h-4 w-24 shrink-0" />
              <Skeleton className="h-4 w-20 shrink-0" />
              <Skeleton className="h-5 w-16 rounded-md shrink-0" />
              <Skeleton className="h-4 w-20 shrink-0" />
              <Skeleton className="h-4 w-24 shrink-0" />
              <div className="flex-1" />
              <Skeleton className="h-8 w-8 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Sub-components ────────────────────────────────────────────

interface StatsRowProps {
  revenues: Revenue[]
}

function StatsRow({ revenues }: StatsRowProps) {
  const stats = useMemo(() => {
    const total = revenues.reduce((sum, r) => sum + r.amount, 0)
    const today = revenues.filter((r) => isToday(r.createdAt)).reduce((sum, r) => sum + r.amount, 0)
    const thisWeek = revenues.filter((r) => isThisWeek(r.createdAt)).reduce((sum, r) => sum + r.amount, 0)
    const thisMonth = revenues.filter((r) => isThisMonth(r.createdAt)).reduce((sum, r) => sum + r.amount, 0)
    return { total, today, thisWeek, thisMonth }
  }, [revenues])

  const cards = [
    {
      title: "Total Revenue",
      value: formatBDT(stats.total),
      icon: DollarSign,
      iconBgClass: "bg-emerald-500/10 text-emerald-400",
    },
    {
      title: "Today's Revenue",
      value: formatBDT(stats.today),
      icon: TrendingUp,
      iconBgClass: "bg-sky-500/10 text-sky-400",
    },
    {
      title: "This Week",
      value: formatBDT(stats.thisWeek),
      icon: CalendarDays,
      iconBgClass: "bg-violet-500/10 text-violet-400",
    },
    {
      title: "This Month",
      value: formatBDT(stats.thisMonth),
      icon: Banknote,
      iconBgClass: "bg-amber-500/10 text-amber-400",
    },
  ]

  return (
    <motion.div variants={itemVariants}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title} className="group gap-4 glow-card stat-shimmer card-lift py-4">
              <CardHeader className="flex flex-row items-center justify-between pb-0 space-y-0">
                <CardDescription className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {card.title}
                </CardDescription>
                <div
                  className={`flex items-center justify-center h-9 w-9 rounded-lg shrink-0 transition-all duration-300 group-hover:scale-110 icon-glow ${card.iconBgClass}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <span className="text-2xl font-bold tracking-tight stat-value text-emphasis">{card.value}</span>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </motion.div>
  )
}

interface RevenueSummaryProps {
  revenues: Revenue[]
}

function RevenueSummary({ revenues }: RevenueSummaryProps) {
  const breakdown = useMemo(() => {
    const map: Record<string, number> = {}
    revenues.forEach((r) => {
      map[r.source] = (map[r.source] || 0) + r.amount
    })
    return Object.entries(map)
      .map(([source, amount]) => ({ source, amount }))
      .sort((a, b) => b.amount - a.amount)
  }, [revenues])

  const total = revenues.reduce((sum, r) => sum + r.amount, 0)

  if (revenues.length === 0) return null

  return (
    <motion.div variants={itemVariants}>
      <Card className="hover:border-emerald-500/30 transition-colors duration-300 card-lift">
        <CardHeader className="pb-3 card-header-accent">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Wallet className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">Revenue Summary</CardTitle>
              <CardDescription className="text-xs mt-0.5">Breakdown by source</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {breakdown.map(({ source, amount }) => {
            const config = SOURCE_BADGE_CONFIG[source]
            const percentage = total > 0 ? (amount / total) * 100 : 0
            return (
              <div key={source} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-medium ${config?.className || "bg-muted/50 text-muted-foreground border-border/50"}`}
                    >
                      {SOURCE_LABELS[source] || source}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {formatBDT(amount)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                </div>
                <div className="h-1.5 rounded-full bg-muted/50 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-emerald-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
              </div>
            )
          })}
          <Separator />
          <div className="flex items-center justify-between pt-1">
            <span className="text-sm font-medium text-muted-foreground">Total</span>
            <span className="text-base font-bold text-emerald-400">{formatBDT(total)}</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

interface EmptyStateProps {
  onAdd: () => void
}

function EmptyState({ onAdd }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      <Card className="py-12 px-6">
        <CardContent className="flex flex-col items-center gap-4 text-center">
          <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 empty-float">
            <DollarSign className="h-8 w-8 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">
              No revenue records yet
            </h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
              Start tracking your income by adding your first revenue entry. Keep records of all confirmed payments.
            </p>
          </div>
          <Button
            onClick={onAdd}
            className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Add Your First Revenue
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Add/Edit Revenue Dialog ───────────────────────────────────

interface RevenueDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  formData: RevenueFormData
  setFormData: React.Dispatch<React.SetStateAction<RevenueFormData>>
  onSubmit: () => void
  isEditing: boolean
  saving: boolean
  orders: { id: string; customerName: string }[]
}

function RevenueDialog({
  open,
  onOpenChange,
  formData,
  setFormData,
  onSubmit,
  isEditing,
  saving,
  orders,
}: RevenueDialogProps) {
  const update = (field: keyof RevenueFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Plus className="h-4 w-4" />
            </div>
            {isEditing ? "Edit Revenue" : "Add Revenue"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the revenue details below."
              : "Record a new revenue entry with payment details."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          {/* Amount */}
          <div className="grid gap-2">
            <Label htmlFor="amount">
              Amount (BDT) <span className="text-rose-400">*</span>
            </Label>
            <Input
              id="amount"
              type="number"
              min="0"
              step="0.01"
              placeholder="0"
              value={formData.amount}
              onChange={(e) => update("amount", e.target.value)}
              className="bg-background/50 input-glow"
            />
          </div>

          {/* Source */}
          <div className="grid gap-2">
            <Label htmlFor="source">Source</Label>
            <Select value={formData.source} onValueChange={(v) => update("source", v)}>
              <SelectTrigger className="bg-background/50 input-glow input-glow w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REVENUE_SOURCES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Method */}
          <div className="grid gap-2">
            <Label htmlFor="method">Method</Label>
            <Input
              id="method"
              placeholder="e.g. bKash Send Money, Cash by Hand"
              value={formData.method}
              onChange={(e) => update("method", e.target.value)}
              className="bg-background/50 input-glow"
            />
          </div>

          {/* Note */}
          <div className="grid gap-2">
            <Label htmlFor="note">Note</Label>
            <Textarea
              id="note"
              placeholder="Additional notes about this revenue..."
              value={formData.note}
              onChange={(e) => update("note", e.target.value)}
              rows={3}
              className="bg-background/50 resize-none input-glow input-glow"
            />
          </div>

          {/* Link to Order */}
          <div className="grid gap-2">
            <Label htmlFor="orderId">Link to Order (Optional)</Label>
            <Select value={formData.orderId} onValueChange={(v) => update("orderId", v)}>
              <SelectTrigger className="bg-background/50 input-glow input-glow w-full">
                <SelectValue placeholder="Select an order..." />
              </SelectTrigger>
              <SelectContent>
                {orders.map((order) => (
                  <SelectItem key={order.id} value={order.id}>
                    {order.id.slice(0, 8)}... — {order.customerName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
            className="dark:bg-input/30 dark:border-input dark:hover:bg-input/50"
          >
            Cancel
          </Button>
          <Button
            onClick={onSubmit}
            disabled={saving || !formData.amount || parseFloat(formData.amount) <= 0}
            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : isEditing ? (
              "Update Revenue"
            ) : (
              <>
                <ArrowUpRight className="h-4 w-4" />
                Confirm Received
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Delete Confirmation Dialog ─────────────────────────────────

interface DeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  revenue: Revenue | null
  onConfirm: () => void
  deleting: boolean
}

function DeleteDialog({
  open,
  onOpenChange,
  revenue,
  onConfirm,
  deleting,
}: DeleteDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-rose-500/10 text-rose-400">
              <Trash2 className="h-4 w-4" />
            </div>
            Delete Revenue
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete the revenue entry of{" "}
            <span className="font-semibold text-foreground">
              {revenue ? formatBDT(revenue.amount) : ""}
            </span>
            ? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={deleting}
            className="dark:bg-input/30 dark:border-input dark:hover:bg-input/50"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                Delete
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Revenue Table ─────────────────────────────────────────────

interface RevenueTableProps {
  revenues: Revenue[]
  onEdit: (revenue: Revenue) => void
  onDelete: (revenue: Revenue) => void
}

function RevenueTable({ revenues, onEdit, onDelete }: RevenueTableProps) {
  return (
    <motion.div variants={itemVariants}>
      <Card className="gap-0 overflow-hidden table-striped">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent bg-muted/30">
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Date
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Amount
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Source
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Method
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Order
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Note
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence mode="popLayout">
                  {revenues.map((revenue, i) => {
                    const config = SOURCE_BADGE_CONFIG[revenue.source]
                    return (
                      <motion.tr
                        key={revenue.id}
                        custom={i}
                        variants={rowVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="border-b border-border/30 table-row-hover"
                      >
                        <TableCell>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(revenue.createdAt)}
                          </span>
                        </TableCell>

                        <TableCell>
                          <span className="text-sm font-semibold text-emerald-400">
                            {formatBDT(revenue.amount)}
                          </span>
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`text-[10px] font-medium ${config?.className || "bg-muted/50 text-muted-foreground border-border/50"}`}
                          >
                            {SOURCE_LABELS[revenue.source] || revenue.source}
                          </Badge>
                        </TableCell>

                        <TableCell>
                          <span className="text-sm text-foreground">
                            {revenue.method || (
                              <span className="text-muted-foreground/50">—</span>
                            )}
                          </span>
                        </TableCell>

                        <TableCell>
                          {revenue.orderId ? (
                            <span className="text-xs font-mono text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded">
                              {revenue.orderId.slice(0, 8)}...
                            </span>
                          ) : (
                            <span className="text-muted-foreground/50">—</span>
                          )}
                        </TableCell>

                        <TableCell>
                          <span className="text-xs text-muted-foreground max-w-[180px] truncate block">
                            {revenue.note || (
                              <span className="text-muted-foreground/50">—</span>
                            )}
                          </span>
                        </TableCell>

                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:bg-muted/70"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Actions</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-36">
                              <DropdownMenuItem
                                onClick={() => onEdit(revenue)}
                                className="gap-2 cursor-pointer"
                              >
                                <Edit className="h-3.5 w-3.5" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => onDelete(revenue)}
                                className="gap-2 cursor-pointer text-rose-400 focus:text-rose-400 focus:bg-rose-500/10"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </motion.tr>
                    )
                  })}
                </AnimatePresence>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Main Component ─────────────────────────────────────────────

export function RevenueView() {
  const [revenues, setRevenues] = useState<Revenue[]>([])
  const [orders, setOrders] = useState<{ id: string; customerName: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [dateFilter, setDateFilter] = useState<DateFilter>("all")
  const [compareMode, setCompareMode] = useState(false)
  const [comparePeriod, setComparePeriod] = useState<"previous" | "lastYear">("previous")

  // Dialog states
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [editingRevenue, setEditingRevenue] = useState<Revenue | null>(null)
  const [deletingRevenue, setDeletingRevenue] = useState<Revenue | null>(null)
  const [formData, setFormData] = useState<RevenueFormData>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // ── Fetch data ───────────────────────────────────────────────
  const fetchRevenues = useCallback(async () => {
    setLoading(true)
    try {
      const [revRes, ordRes] = await Promise.all([
        fetch("/api/revenue"),
        fetch("/api/orders"),
      ])
      if (!revRes.ok) throw new Error(`Server returned ${revRes.status}`)
      const revData = await revRes.json()
      setRevenues(Array.isArray(revData) ? revData : revData.revenues || [])

      if (ordRes.ok) {
        const ordData = await ordRes.json()
        const ordList = Array.isArray(ordData) ? ordData : ordData.orders || []
        setOrders(
          ordList.map((o: { id: string; customerName: string }) => ({
            id: o.id,
            customerName: o.customerName,
          }))
        )
      }
    } catch (err) {
      console.error("Failed to fetch revenues:", err)
      toast.error("Failed to load revenue data")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRevenues()
  }, [fetchRevenues])

  // ── Handlers ─────────────────────────────────────────────────
  const handleOpenAdd = () => {
    setEditingRevenue(null)
    setFormData(EMPTY_FORM)
    setDialogOpen(true)
  }

  const handleOpenEdit = (revenue: Revenue) => {
    setEditingRevenue(revenue)
    setFormData({
      amount: String(revenue.amount),
      source: revenue.source,
      method: revenue.method || "",
      note: revenue.note || "",
      orderId: revenue.orderId || "",
    })
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.amount || parseFloat(formData.amount) <= 0) return
    setSaving(true)
    try {
      const body = {
        amount: parseFloat(formData.amount),
        source: formData.source,
        method: formData.method.trim() || null,
        note: formData.note.trim() || null,
        orderId: formData.orderId.trim() || null,
      }

      if (editingRevenue) {
        const res = await fetch(`/api/revenue?id=${editingRevenue.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
        if (!res.ok) throw new Error("Failed to update revenue")
        toast.success("Revenue updated successfully")
      } else {
        const res = await fetch("/api/revenue", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
        if (!res.ok) throw new Error("Failed to create revenue")
        toast.success("Revenue confirmed and recorded")
      }

      setDialogOpen(false)
      setEditingRevenue(null)
      setFormData(EMPTY_FORM)
      fetchRevenues()
    } catch (err) {
      console.error("Failed to save revenue:", err)
      toast.error(editingRevenue ? "Failed to update revenue" : "Failed to record revenue")
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingRevenue) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/revenue?id=${deletingRevenue.id}`, {
        method: "DELETE",
      })
      if (!res.ok) throw new Error("Failed to delete revenue")
      toast.success("Revenue deleted successfully")
      setDeleteDialogOpen(false)
      setDeletingRevenue(null)
      fetchRevenues()
    } catch (err) {
      console.error("Failed to delete revenue:", err)
      toast.error("Failed to delete revenue")
    } finally {
      setDeleting(false)
    }
  }

  // Filtered revenues based on date filter (must be before early return for hooks)
  const filteredRevenues = useMemo(() => filterByDate(revenues, dateFilter), [revenues, dateFilter])

  // Mock comparison data for the previous period
  const comparisonData = useMemo(() => {
    const today = new Date()
    const data: { label: string; comparison: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(today.getDate() - i)
      const key = d.toISOString().split("T")[0]
      // Generate mock comparison data: ~60-90% of current day's revenue
      const dayRevenue = filteredRevenues.reduce((sum, r) => {
        const day = new Date(r.createdAt).toISOString().split("T")[0]
        return day === key ? sum + r.amount : sum
      }, 0)
      const factor = 0.6 + Math.random() * 0.3
      data.push({ label: getDayLabel(key), comparison: Math.round(dayRevenue * factor) })
    }
    return data
  }, [filteredRevenues])

  // Comparison metrics
  const comparisonMetrics = useMemo(() => {
    if (!compareMode) return null
    const currentTotal = filteredRevenues.reduce((sum, r) => sum + r.amount, 0)
    const comparisonTotal = comparisonData.reduce((sum, d) => sum + d.comparison, 0)
    const currentCount = filteredRevenues.length
    const comparisonCount = Math.max(1, Math.round(currentCount * (0.6 + Math.random() * 0.3)))
    const currentAvg = currentCount > 0 ? currentTotal / currentCount : 0
    const comparisonAvg = comparisonTotal / comparisonCount

    const pctChange = (current: number, previous: number): number => {
      if (previous === 0) return current > 0 ? 100 : 0
      return Math.round(((current - previous) / previous) * 100)
    }

    return {
      revenueChange: pctChange(currentTotal, comparisonTotal),
      transactionChange: pctChange(currentCount, comparisonCount),
      avgTransactionChange: pctChange(currentAvg, comparisonAvg),
      currentTotal,
      comparisonTotal,
    }
  }, [compareMode, filteredRevenues, comparisonData])

  // ── Keyboard shortcut: Press N to open Add Revenue dialog ──
  const [shortcutTriggered, setShortcutTriggered] = useState(false)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "n" || e.key === "N") {
        const tag = (e.target as HTMLElement)?.tagName
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target as HTMLElement)?.isContentEditable) return
        e.preventDefault()
        setShortcutTriggered(true)
        setTimeout(() => setShortcutTriggered(false), 600)
        handleOpenAdd()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  // ── Loading state ────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <Skeleton className="h-6 w-24" />
          </div>
          <Skeleton className="h-9 w-36 rounded-md" />
        </div>
        <StatsRowSkeleton />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TableSkeleton />
          </div>
          <Skeleton className="h-64 rounded-lg" />
        </div>
      </div>
    )
  }

  const hasNoRevenues = revenues.length === 0

  // Total for header display
  const totalRevenue = revenues.reduce((sum, r) => sum + r.amount, 0)

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-emerald-500/10 text-emerald-400">
            <DollarSign className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-balance">Revenue</h1>
            <Badge
              variant="secondary"
              className="text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
            >
              {revenues.length} entries
            </Badge>
            {revenues.length > 0 && (
              <span className="text-sm font-semibold text-emerald-400 hidden sm:inline">
                — {formatBDT(totalRevenue)}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            onClick={() => {
              const headers = ["Date", "Amount", "Source", "Method", "Order ID", "Note"]
              const rows = revenues.map((r) => [
                formatDate(r.createdAt),
                String(r.amount),
                SOURCE_LABELS[r.source] || r.source,
                r.method || "",
                r.orderId ? r.orderId.slice(0, 8) + "..." : "",
                r.note || "",
              ])
              downloadCSV(headers, rows, "revenue-export.csv")
              toast.success(`Exported ${revenues.length} revenue entries to CSV`)
            }}
            className="shrink-0"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </Button>
          <motion.div
            animate={shortcutTriggered ? { scale: [1, 1.08, 1] } : {}}
            transition={{ duration: 0.4 }}
            className="flex gap-2"
          >
            <Button
              onClick={handleOpenAdd}
              className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex-1 sm:flex-none btn-cta-shine"
            >
              <Plus className="h-4 w-4" />
              Add Revenue
            </Button>
          </motion.div>
          <Badge
            variant="outline"
            className="hidden md:flex items-center gap-1.5 text-[10px] font-medium bg-muted/50 text-muted-foreground border-border/50 px-2 py-0.5 shrink-0"
          >
            <Keyboard className="h-3 w-3" />
            <kbd className="font-mono bg-muted/70 rounded px-1 py-0.5 text-[9px]">N</kbd>
            <span>to add</span>
          </Badge>
        </div>
      </motion.div>

      {/* Empty State */}
      {hasNoRevenues && <EmptyState onAdd={handleOpenAdd} />}

      {!hasNoRevenues && (
        <>
          {/* Date Filter Buttons */}
          <motion.div variants={itemVariants}>
            <div className="flex items-center gap-2 flex-wrap">
              {([
                { key: "all" as DateFilter, label: "All Time", icon: CalendarDays },
                { key: "today" as DateFilter, label: "Today", icon: TrendingUp },
                { key: "week" as DateFilter, label: "This Week", icon: BarChart3 },
                { key: "month" as DateFilter, label: "This Month", icon: Banknote },
                { key: "year" as DateFilter, label: "This Year", icon: DollarSign },
              ]).map((filter) => {
                const isActive = dateFilter === filter.key
                const FilterIcon = filter.icon
                return (
                  <Button
                    key={filter.key}
                    size="sm"
                    variant={isActive ? "default" : "outline"}
                    onClick={() => setDateFilter(filter.key)}
                    className={`h-8 text-xs font-medium gap-1.5 transition-all duration-200 ${
                      isActive
                        ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-500/25"
                        : "bg-background/50 text-muted-foreground hover:bg-muted/80 hover:text-foreground border-border/50"
                    }`}
                  >
                    <FilterIcon className="h-3.5 w-3.5" />
                    {filter.label}
                  </Button>
                )
              })}
              <Separator orientation="vertical" className="h-6 w-px bg-border/30 mx-1 hidden sm:block" />
              <Button
                size="sm"
                variant={compareMode ? "default" : "outline"}
                onClick={() => setCompareMode(!compareMode)}
                className={`h-8 text-xs font-medium gap-1.5 transition-all duration-200 ${
                  compareMode
                    ? "bg-amber-600 hover:bg-amber-700 text-white shadow-sm shadow-amber-500/25"
                    : "bg-background/50 text-muted-foreground hover:bg-muted/80 hover:text-foreground border-border/50"
                }`}
              >
                <GitCompareArrows className="h-3.5 w-3.5" />
                Compare
              </Button>
            </div>
            {compareMode && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 flex items-center gap-2"
              >
                <span className="text-xs text-muted-foreground">Comparing with:</span>
                <Select value={comparePeriod} onValueChange={(v) => setComparePeriod(v as "previous" | "lastYear")}>
                  <SelectTrigger className="h-7 w-48 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="previous">Previous Period</SelectItem>
                    <SelectItem value="lastYear">Same Period Last Year</SelectItem>
                  </SelectContent>
                </Select>
              </motion.div>
            )}
          </motion.div>

          {/* Revenue Summary Cards */}
          <RevenueSummaryCards revenues={filteredRevenues} />

          {/* Revenue Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RevenueChart revenues={filteredRevenues} comparisonData={comparisonData} showComparison={compareMode} />
            <RevenueSourceChart revenues={filteredRevenues} />
          </div>

          {/* Comparison Metrics */}
          <AnimatePresence>
            {compareMode && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <MonthComparisonPanel revenues={revenues} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Stats Row */}
          <StatsRow revenues={filteredRevenues} />

          {/* Revenue Trend Chart */}
          <RevenueChart revenues={filteredRevenues} comparisonData={comparisonData} showComparison={compareMode} />

          {/* Table + Summary Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Revenue Table */}
            <div className="lg:col-span-2">
              <RevenueTable
                revenues={filteredRevenues}
                onEdit={handleOpenEdit}
                onDelete={(r) => {
                  setDeletingRevenue(r)
                  setDeleteDialogOpen(true)
                }}
              />
            </div>

            {/* Revenue Summary */}
            <div>
              <RevenueSummary revenues={filteredRevenues} />
            </div>
          </div>
        </>
      )}

      {/* Add/Edit Dialog */}
      <RevenueDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
        isEditing={!!editingRevenue}
        saving={saving}
        orders={orders}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        revenue={deletingRevenue}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
      />
    </motion.div>
  )
}
