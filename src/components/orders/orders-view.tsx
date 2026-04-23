"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import {
  ShoppingCart,
  Plus,
  Search,
  Trash2,
  Eye,
  MoreHorizontal,
  Filter,
  Loader2,
  X,
  Clock,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCcw,
  Banknote,
  CreditCard,
  Phone,
  DollarSign,
  MapPin,
  Weight,
  Send,
  ChevronDown,
  ClipboardList,
  BadgeCheck,
  User,
  LayoutGrid,
  List,
  GripVertical,
  Download,
  CheckCircle,
  PackageCheck,
  Printer,
  MessageSquare,
  CalendarDays,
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Copy as CopyIcon, History } from "lucide-react"

// ── Types ──────────────────────────────────────────────────────

interface OrderProduct {
  id: string
  name: string
  price: number
  currency: string
}

interface Order {
  id: string
  customerName: string
  customerPhone: string
  customerAddress: string
  productId: string | null
  quantity: number
  totalPrice: number
  currency: string
  status: string
  paymentStatus: string
  paymentMethod: string | null
  paymentNote: string | null
  note: string | null
  createdAt: string
  updatedAt: string
  product?: OrderProduct | null
}

interface OrderFormData {
  customerName: string
  customerPhone: string
  customerAddress: string
  productId: string
  quantity: string
  unitPrice: string
  note: string
  paymentMethod: string
  paymentNote: string
}

interface CourierFormData {
  deliveryAddress: string
  deliveryArea: string
  deliveryCity: string
  codAmount: string
  weight: string
}

interface ConfirmPaymentData {
  amount: string
  method: string
}

const EMPTY_ORDER_FORM: OrderFormData = {
  customerName: "",
  customerPhone: "",
  customerAddress: "",
  productId: "",
  quantity: "1",
  unitPrice: "0",
  note: "",
  paymentMethod: "cod",
  paymentNote: "",
}

const EMPTY_COURIER_FORM: CourierFormData = {
  deliveryAddress: "",
  deliveryArea: "",
  deliveryCity: "",
  codAmount: "0",
  weight: "0.5",
}

const EMPTY_PAYMENT_DATA: ConfirmPaymentData = {
  amount: "0",
  method: "",
}

type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled"
type PaymentStatusType = "pending" | "paid" | "confirmed" | "partial"

const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
]

const PAYMENT_METHODS = [
  { value: "bkash", label: "bKash" },
  { value: "nagad", label: "Nagad" },
  { value: "cod", label: "Cash on Delivery" },
  { value: "bank", label: "Bank Transfer" },
]

const CURRENCY_SYMBOLS: Record<string, string> = {
  BDT: "\u09F3",
  USD: "$",
  EUR: "\u20AC",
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

function formatCurrency(amount: number, currency: string = "BDT"): string {
  const symbol = CURRENCY_SYMBOLS[currency] || currency
  return `${symbol}${amount.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function truncateId(id: string): string {
  return id.length > 8 ? `${id.slice(0, 8)}...` : id
}

function orderStatusConfig(status: string) {
  switch (status) {
    case "pending":
      return {
        label: "Pending",
        className: "bg-amber-500/15 text-amber-400 border-amber-500/25",
        icon: Clock,
      }
    case "confirmed":
      return {
        label: "Confirmed",
        className: "bg-sky-500/15 text-sky-400 border-sky-500/25",
        icon: CheckCircle2,
      }
    case "processing":
      return {
        label: "Processing",
        className: "bg-violet-500/15 text-violet-400 border-violet-500/25",
        icon: RefreshCcw,
      }
    case "shipped":
      return {
        label: "Shipped",
        className: "bg-blue-500/15 text-blue-400 border-blue-500/25",
        icon: Truck,
      }
    case "delivered":
      return {
        label: "Delivered",
        className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
        icon: CheckCircle2,
      }
    case "cancelled":
      return {
        label: "Cancelled",
        className: "bg-rose-500/15 text-rose-400 border-rose-500/25",
        icon: XCircle,
      }
    default:
      return {
        label: status,
        className: "bg-muted/50 text-muted-foreground border-border/50",
        icon: AlertCircle,
      }
  }
}

function paymentStatusConfig(status: string) {
  switch (status) {
    case "pending":
      return {
        label: "Pending",
        className: "bg-amber-500/15 text-amber-400 border-amber-500/25",
      }
    case "paid":
      return {
        label: "Paid",
        className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
      }
    case "confirmed":
      return {
        label: "Confirmed",
        className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
      }
    case "partial":
      return {
        label: "Partial",
        className: "bg-orange-500/15 text-orange-400 border-orange-500/25",
      }
    default:
      return {
        label: status,
        className: "bg-muted/50 text-muted-foreground border-border/50",
      }
  }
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

function paymentMethodLabel(method: string | null): string {
  switch (method) {
    case "bkash":
      return "bKash"
    case "nagad":
      return "Nagad"
    case "cod":
      return "Cash on Delivery"
    case "bank":
      return "Bank Transfer"
    default:
      return method || "N/A"
  }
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
            <Skeleton className="h-7 w-12" />
          </div>
        </div>
      ))}
    </div>
  )
}

function FilterBarSkeleton() {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <Skeleton className="h-9 flex-1 rounded-md" />
      <Skeleton className="h-9 w-40 rounded-md" />
      <Skeleton className="h-9 w-40 rounded-md" />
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
              <Skeleton className="h-4 w-20 shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-5 w-16 rounded-md" />
              <Skeleton className="h-5 w-16 rounded-md" />
              <Skeleton className="h-3 w-20" />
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
  orders: Order[]
}

function StatsRow({ orders }: StatsRowProps) {
  const stats = useMemo(() => {
    const pending = orders.filter((o) => o.status === "pending").length
    const processing = orders.filter((o) => o.status === "processing" || o.status === "confirmed").length
    const shipped = orders.filter((o) => o.status === "shipped").length
    const delivered = orders.filter((o) => o.status === "delivered").length
    return { pending, processing, shipped, delivered }
  }, [orders])

  const cards = [
    {
      title: "Pending",
      value: stats.pending,
      icon: Clock,
      iconBgClass: "bg-amber-500/10 text-amber-400",
    },
    {
      title: "Processing",
      value: stats.processing,
      icon: RefreshCcw,
      iconBgClass: "bg-violet-500/10 text-violet-400",
    },
    {
      title: "Shipped",
      value: stats.shipped,
      icon: Truck,
      iconBgClass: "bg-blue-500/10 text-blue-400",
    },
    {
      title: "Delivered",
      value: stats.delivered,
      icon: CheckCircle2,
      iconBgClass: "bg-emerald-500/10 text-emerald-400",
    },
  ]

  return (
    <motion.div variants={itemVariants}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title} className="group gap-4 stat-shimmer card-lift hover:border-emerald-500/30 transition-colors duration-300 py-4">
              <CardHeader className="flex flex-row items-center justify-between pb-0 space-y-0 card-header-accent">
                <CardDescription className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {card.title}
                </CardDescription>
                <div
                  className={`flex items-center justify-center h-9 w-9 rounded-lg shrink-0 transition-transform duration-200 group-hover:scale-110 ${card.iconBgClass}`}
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

function useSearchHistory() {
  const STORAGE_KEY = "socialsell_order_search_history"

  const getHistory = useCallback((): string[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  }, [])

  const saveHistory = useCallback((term: string) => {
    if (!term.trim()) return
    const history = getHistory().filter((h) => h.toLowerCase() !== term.toLowerCase())
    history.unshift(term)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 5)))
  }, [getHistory])

  const clearHistory = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  return { getHistory, saveHistory, clearHistory }
}

interface OrderFilterBarProps {
  searchQuery: string
  setSearchQuery: (q: string) => void
  statusFilter: string
  setStatusFilter: (s: string) => void
  paymentFilter: string
  setPaymentFilter: (s: string) => void
  dateFilter: string
  setDateFilter: (d: string) => void
  customDateFrom: string
  setCustomDateFrom: (d: string) => void
  customDateTo: string
  setCustomDateTo: (d: string) => void
  totalOrders: number
  filteredCount: number
}

function OrderFilterBar({
  searchQuery,
  setSearchQuery,
 statusFilter,
  setStatusFilter,
  paymentFilter,
  setPaymentFilter,
  dateFilter,
  setDateFilter,
  customDateFrom,
  setCustomDateFrom,
  customDateTo,
  setCustomDateTo,
  totalOrders,
  filteredCount,
}: OrderFilterBarProps) {
  const { getHistory, saveHistory, clearHistory } = useSearchHistory()
  const [searchFocused, setSearchFocused] = useState(false)

  // Save search to history on blur
  const handleSearchBlur = useCallback(() => {
    setSearchFocused(false)
    if (searchQuery.trim()) {
      saveHistory(searchQuery.trim())
    }
  }, [searchQuery, saveHistory])

  // Auto-fill from history when selecting
  const handleHistorySelect = useCallback((term: string) => {
    setSearchQuery(term)
    setSearchFocused(false)
  }, [setSearchQuery])

  return (
    <motion.div variants={itemVariants}>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search orders by name, phone, ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={handleSearchBlur}
            className="pl-9 bg-background/50 h-9"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
              onClick={() => setSearchQuery("")}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
          {searchFocused && !searchQuery && getHistory().length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 z-50 rounded-lg border border-border/50 bg-popover/95 backdrop-blur-xl shadow-lg p-1">
              <div className="px-2 py-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                Recent Searches
              </div>
              {getHistory().map((term) => (
                <button
                  key={term}
                  className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-xs text-left hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => handleHistorySelect(term)}
                >
                  <History className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="flex-1 truncate text-foreground">{term}</span>
                </button>
              ))}
              <div className="border-t border-border/50 mt-1 pt-1">
                <button
                  className="flex items-center gap-1.5 w-full px-2 py-1 rounded-md text-[10px] text-muted-foreground hover:text-rose-400 transition-colors cursor-pointer"
                  onClick={() => { clearHistory(); setSearchFocused(false) }}
                >
                  <X className="h-3 w-3" />
                  Clear history
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-44 pl-9 bg-background/50 input-glow h-9">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {ORDER_STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="relative">
          <Banknote className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Select value={paymentFilter} onValueChange={setPaymentFilter}>
            <SelectTrigger className="w-full sm:w-44 pl-9 bg-background/50 input-glow h-9">
              <SelectValue placeholder="All Payments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Payments</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="partial">Partial</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {/* Date Range Filter */}
        <div className="relative">
          <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Select value={dateFilter} onValueChange={(val) => { setDateFilter(val); if (val !== "custom") { setCustomDateFrom(""); setCustomDateTo("") } }}>
            <SelectTrigger className="w-full sm:w-40 pl-9 bg-background/50 input-glow h-9">
              <SelectValue placeholder="All Time" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="this_week">This Week</SelectItem>
              <SelectItem value="this_month">This Month</SelectItem>
              <SelectItem value="this_year">This Year</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      {/* Custom Date Range Inputs */}
      <AnimatePresence>
        {dateFilter === "custom" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap gap-3 mt-2 p-3 rounded-lg bg-muted/30 border border-border/50">
              <div className="flex items-center gap-2">
                <Label htmlFor="dateFrom" className="text-xs text-muted-foreground whitespace-nowrap">From:</Label>
                <Input
                  id="dateFrom"
                  type="date"
                  value={customDateFrom}
                  onChange={(e) => setCustomDateFrom(e.target.value)}
                  className="h-8 w-36 text-xs"
                />
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="dateTo" className="text-xs text-muted-foreground whitespace-nowrap">To:</Label>
                <Input
                  id="dateTo"
                  type="date"
                  value={customDateTo}
                  onChange={(e) => setCustomDateTo(e.target.value)}
                  className="h-8 w-36 text-xs"
                />
              </div>
              {(customDateFrom || customDateTo) && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs text-muted-foreground hover:text-rose-400"
                  onClick={() => { setCustomDateFrom(""); setCustomDateTo(""); setDateFilter("all") }}
                >
                  <X className="h-3 w-3 mr-1" />
                  Clear
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {searchQuery || statusFilter !== "all" || paymentFilter !== "all" || dateFilter !== "all" ? (
        <p className="text-xs text-muted-foreground mt-2">
          Showing {filteredCount} of {totalOrders} orders
        </p>
      ) : null}
      {/* Status Badge Click Filters */}
      <div className="flex flex-wrap gap-1.5 mt-2">
        {ORDER_STATUSES.map((s) => {
          const isActive = statusFilter === s.value
          const cfg = orderStatusConfig(s.value)
          const StatusIcon = cfg.icon
          const count = totalOrders > 0 ? null : null
          return (
            <motion.button
              key={s.value}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setStatusFilter(isActive ? "all" : s.value)}
              className={`
                inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium border transition-all duration-200 cursor-pointer
                ${isActive
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-500/30"
                  : `${cfg.className} hover:opacity-80`
                }
              `}
            >
              <StatusIcon className="h-3 w-3" />
              {s.label}
            </motion.button>
          )
        })}
      </div>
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
            <ShoppingCart className="h-8 w-8 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">
              No orders yet
            </h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
              Start managing your sales by creating your first order. Track every order from placement to delivery.
            </p>
          </div>
          <Button
            onClick={onAdd}
            className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Create Your First Order
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}

interface NoResultsProps {
  onClear: () => void
}

function NoResults({ onClear }: NoResultsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      <Card className="py-12 px-6">
        <CardContent className="flex flex-col items-center gap-4 text-center">
          <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-muted/50 border border-border/50">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">
              No orders found
            </h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
              Try adjusting your search or filter criteria to find what you&apos;re looking for.
            </p>
          </div>
          <Button variant="outline" onClick={onClear} className="mt-2">
            <X className="h-4 w-4" />
            Clear Filters
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── New Order Dialog ───────────────────────────────────────────

interface NewOrderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  formData: OrderFormData
  setFormData: React.Dispatch<React.SetStateAction<OrderFormData>>
  onSubmit: () => void
  saving: boolean
  products: OrderProduct[]
}

function NewOrderDialog({
  open,
  onOpenChange,
  formData,
  setFormData,
  onSubmit,
  saving,
  products,
}: NewOrderDialogProps) {
  const update = (field: keyof OrderFormData, value: string) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value }
      // Auto-fill unit price when product selected
      if (field === "productId" && value) {
        const product = products.find((p) => p.id === value)
        if (product) {
          next.unitPrice = String(product.price)
        }
      }
      return next
    })
  }

  const totalPrice =
    (parseFloat(formData.unitPrice) || 0) * (parseInt(formData.quantity, 10) || 1)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Plus className="h-4 w-4" />
            </div>
            New Order
          </DialogTitle>
          <DialogDescription>
            Create a new order with customer details and product information.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          {/* Customer Name */}
          <div className="grid gap-2">
            <Label htmlFor="customerName">
              Customer Name <span className="text-rose-400">*</span>
            </Label>
            <Input
              id="customerName"
              placeholder="Enter customer name"
              value={formData.customerName}
              onChange={(e) => update("customerName", e.target.value)}
              className="bg-background/50 input-glow"
            />
          </div>

          {/* Customer Phone */}
          <div className="grid gap-2">
            <Label htmlFor="customerPhone">
              Customer Phone <span className="text-rose-400">*</span>
            </Label>
            <Input
              id="customerPhone"
              placeholder="01XXXXXXXXX"
              value={formData.customerPhone}
              onChange={(e) => update("customerPhone", e.target.value)}
              className="bg-background/50 input-glow"
            />
          </div>

          {/* Customer Address */}
          <div className="grid gap-2">
            <Label htmlFor="customerAddress">
              Customer Address <span className="text-rose-400">*</span>
            </Label>
            <Textarea
              id="customerAddress"
              placeholder="Full delivery address"
              value={formData.customerAddress}
              onChange={(e) => update("customerAddress", e.target.value)}
              rows={2}
              className="bg-background/50 resize-none input-glow"
            />
          </div>

          <hr className="card-section-divider" />

          {/* Select Product */}
          <div className="grid gap-2">
            <Label htmlFor="productId">Select Product</Label>
            <Select value={formData.productId} onValueChange={(v) => update("productId", v)}>
              <SelectTrigger className="bg-background/50 input-glow input-glow input-glow w-full">
                <SelectValue placeholder="Choose a product..." />
              </SelectTrigger>
              <SelectContent>
                {products.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} — {formatCurrency(p.price, p.currency)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Quantity + Unit Price */}
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                step="1"
                placeholder="1"
                value={formData.quantity}
                onChange={(e) => update("quantity", e.target.value)}
                className="bg-background/50 input-glow"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="unitPrice">Unit Price</Label>
              <Input
                id="unitPrice"
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={formData.unitPrice}
                onChange={(e) => update("unitPrice", e.target.value)}
                className="bg-background/50 input-glow"
              />
            </div>
          </div>

          {/* Total Price (auto-calculated) */}
          <div className="grid gap-2">
            <Label>Total Price</Label>
            <div className="flex items-center h-9 px-3 rounded-md border border-border/50 bg-emerald-500/5">
              <span className="text-sm font-bold text-emerald-400">
                {formatCurrency(totalPrice)}
              </span>
            </div>
          </div>

          <hr className="card-section-divider" />

          {/* Note */}
          <div className="grid gap-2">
            <Label htmlFor="note">Note</Label>
            <Textarea
              id="note"
              placeholder="Order notes or special instructions..."
              value={formData.note}
              onChange={(e) => update("note", e.target.value)}
              rows={2}
              className="bg-background/50 resize-none input-glow"
            />
          </div>

          {/* Payment Method */}
          <div className="grid gap-2">
            <Label>Payment Method</Label>
            <Select value={formData.paymentMethod} onValueChange={(v) => update("paymentMethod", v)}>
              <SelectTrigger className="bg-background/50 input-glow input-glow input-glow w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((m) => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Payment Note */}
          <div className="grid gap-2">
            <Label htmlFor="paymentNote">Payment Note</Label>
            <Input
              id="paymentNote"
              placeholder="Transaction ID or reference..."
              value={formData.paymentNote}
              onChange={(e) => update("paymentNote", e.target.value)}
              className="bg-background/50 input-glow"
            />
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
            disabled={
              saving ||
              !formData.customerName.trim() ||
              !formData.customerPhone.trim() ||
              !formData.customerAddress.trim()
            }
            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              "Create Order"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Order Detail Dialog ────────────────────────────────────────

interface OrderDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  order: Order | null
}

function handlePrintInvoice(order: Order) {
    const unitPrice = order.quantity > 0 ? order.totalPrice / order.quantity : order.totalPrice
    const printWindow = window.open("", "_blank", "width=800,height=900")
    if (!printWindow) {
      toast.error("Please allow popups to print invoices")
      return
    }
    printWindow.document.write(`
<!DOCTYPE html>
<html><head><title>Invoice - Order ${order.id.slice(0, 8)}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #1a1a1a; padding: 40px; max-width: 700px; margin: 0 auto; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; padding-bottom: 24px; border-bottom: 3px solid #10b981; }
  .brand h1 { font-size: 24px; font-weight: 700; color: #10b981; }
  .brand p { font-size: 12px; color: #888; margin-top: 4px; }
  .invoice-meta { text-align: right; }
  .invoice-meta h2 { font-size: 20px; font-weight: 600; }
  .invoice-meta p { font-size: 12px; color: #888; margin-top: 2px; }
  .section { margin-bottom: 28px; }
  .section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #888; margin-bottom: 12px; }
  .info-grid { display: grid; gap: 8px; }
  .info-row { display: flex; justify-content: space-between; font-size: 14px; }
  .info-row .label { color: #888; }
  .info-row .value { font-weight: 500; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 28px; }
  th { text-align: left; padding: 10px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #888; background: #f7f7f7; border-bottom: 2px solid #eee; }
  td { padding: 10px 12px; font-size: 14px; border-bottom: 1px solid #eee; }
  .text-right { text-align: right; }
  .total-row td { font-size: 16px; font-weight: 700; border-bottom: none; border-top: 2px solid #eee; color: #10b981; }
  .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #eee; text-align: center; font-size: 12px; color: #aaa; }
  .status-badge { display: inline-block; padding: 3px 10px; border-radius: 12px; font-size: 11px; font-weight: 600; }
  @media print { body { padding: 20px; } }
</style></head><body>
<div class="header">
  <div class="brand">
    <h1>SocialSell</h1>
    <p>Facebook Automation Sales System</p>
  </div>
  <div class="invoice-meta">
    <h2>INVOICE</h2>
    <p>Order #${order.id.slice(0, 8)}</p>
    <p>${formatDateTime(order.createdAt)}</p>
  </div>
</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:32px;">
  <div class="section">
    <div class="section-title">Customer Details</div>
    <div class="info-grid">
      <div class="info-row"><span class="label">Name</span><span class="value">${order.customerName}</span></div>
      <div class="info-row"><span class="label">Phone</span><span class="value">${order.customerPhone}</span></div>
      <div class="info-row"><span class="label">Address</span><span class="value">${order.customerAddress}</span></div>
    </div>
  </div>
  <div class="section">
    <div class="section-title">Order Summary</div>
    <div class="info-grid">
      <div class="info-row"><span class="label">Status</span><span class="value">${orderStatusConfig(order.status).label}</span></div>
      <div class="info-row"><span class="label">Payment</span><span class="value">${paymentMethodLabel(order.paymentMethod)}</span></div>
      <div class="info-row"><span class="label">Payment Status</span><span class="value">${paymentStatusConfig(order.paymentStatus).label}</span></div>
    </div>
  </div>
</div>
<table>
  <thead><tr><th>Item</th><th class="text-right">Qty</th><th class="text-right">Unit Price</th><th class="text-right">Total</th></tr></thead>
  <tbody>
    <tr><td>${order.product?.name || "N/A"}</td><td class="text-right">${order.quantity}</td><td class="text-right">${formatCurrency(unitPrice, order.currency)}</td><td class="text-right">${formatCurrency(order.totalPrice, order.currency)}</td></tr>
    <tr class="total-row"><td colspan="3">Total</td><td class="text-right">${formatCurrency(order.totalPrice, order.currency)}</td></tr>
  </tbody>
</table>
${order.note ? `<div class="section"><div class="section-title">Notes</div><p style="font-size:14px;color:#555;">${order.note}</p></div>` : ""}
<div class="footer">Thank you for your business! — SocialSell</div>
</body></html>`)
    printWindow.document.close()
    setTimeout(() => { printWindow.print() }, 300)
  }

function nameToAvatarColor(name: string): string {
  const colors = [
    "bg-emerald-500/20 text-emerald-400",
    "bg-sky-500/20 text-sky-400",
    "bg-violet-500/20 text-violet-400",
    "bg-amber-500/20 text-amber-400",
    "bg-rose-500/20 text-rose-400",
    "bg-teal-500/20 text-teal-400",
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

function OrderDetailDialog({ open, onOpenChange, order }: OrderDetailDialogProps) {
  const statusConfig = order ? orderStatusConfig(order.status) : null
  const StatusIcon = statusConfig?.icon
  const paymentConfig = order ? paymentStatusConfig(order.paymentStatus) : null
  const isCancelled = order?.status === "cancelled"
  const [orderNotes, setOrderNotes] = useState("")

  // Timeline steps for the order journey
  const timelineSteps = useMemo(() => {
    if (!order) return []

    const steps = [
      {
        key: "pending",
        label: "Pending",
        description: "Order placed, awaiting confirmation",
        icon: Clock,
      },
      {
        key: "confirmed",
        label: "Confirmed",
        description: "Order verified and confirmed",
        icon: CheckCircle,
      },
      {
        key: "processing",
        label: "Processing",
        description: "Order is being prepared",
        icon: Package,
      },
      {
        key: "shipped",
        label: "Shipped",
        description: "Order dispatched for delivery",
        icon: Truck,
      },
      {
        key: "delivered",
        label: "Delivered",
        description: "Order successfully delivered",
        icon: PackageCheck,
      },
    ]

    const statusOrder = ["pending", "confirmed", "processing", "shipped", "delivered"]
    const currentIndex = isCancelled ? -1 : statusOrder.indexOf(order.status)

    return steps.map((step, index) => ({
      ...step,
      state: isCancelled
        ? index === 0
          ? "cancelled-current"
          : "cancelled-future"
        : index < currentIndex
          ? "completed"
          : index === currentIndex
            ? "current"
            : "future",
    }))
  }, [order, isCancelled])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {!order ? null : (
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400">
              <ClipboardList className="h-4 w-4" />
            </div>
            Order Details
          </DialogTitle>
          <DialogDescription>
            Order {order.id}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Status Row */}
          <div className="flex items-center gap-3">
            <Badge
              variant="outline"
              className={`text-[10px] font-medium gap-1 ${statusConfig.className}`}
            >
              <StatusIcon className="h-3 w-3" />
              {statusConfig.label}
            </Badge>
            <Badge
              variant="outline"
              className={`text-[10px] font-medium ${paymentConfig.className}`}
            >
              {paymentConfig.label}
            </Badge>
          </div>

          <Separator />

          {/* Customer Info */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Customer Information
            </h4>
            <div className="grid gap-2.5">
              <div className="flex items-center gap-2.5">
                <Avatar className="h-7 w-7">
                  <AvatarFallback className={`${nameToAvatarColor(order.customerName)} text-[11px] font-semibold`}>
                    {order.customerName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{order.customerName}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-sm font-medium text-foreground">{order.customerPhone}</span>
                <div className="ml-auto flex items-center gap-1">
                  <button
                    className="p-1 rounded-md hover:bg-muted/50 transition-colors"
                    onClick={() => {
                      navigator.clipboard.writeText(order.customerPhone)
                      toast.success("Phone number copied!")
                    }}
                    title="Copy phone number"
                  >
                    <CopyIcon className="h-3.5 w-3.5 text-muted-foreground hover:text-emerald-400" />
                  </button>
                  <button
                    className="p-1 rounded-md hover:bg-sky-500/10 transition-colors"
                    onClick={() => toast.info("SMS feature coming soon!")}
                    title="Send SMS"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-muted-foreground hover:text-sky-400" />
                  </button>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                <span className="text-sm">{order.customerAddress}</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Order Info */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Order Information
            </h4>
            <div className="grid gap-2">
              {order.product && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Product</span>
                  <span className="text-sm font-medium">{order.product.name}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Quantity</span>
                <span className="text-sm font-medium">{order.quantity}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Price</span>
                <span className="text-sm font-bold text-emerald-400">
                  {formatCurrency(order.totalPrice, order.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Payment Method</span>
                <span className="text-sm">{paymentMethodLabel(order.paymentMethod)}</span>
              </div>
              {order.paymentNote && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Payment Note</span>
                  <span className="text-sm">{order.paymentNote}</span>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Order Timeline */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Order Timeline
            </h4>
            <div className="relative pl-5">
              {/* Vertical connecting line */}
              <div
                className={`absolute left-[9px] top-2 bottom-2 w-px ${
                  isCancelled
                    ? "bg-rose-500/30"
                    : "bg-gradient-to-b from-emerald-500/60 via-emerald-500/30 to-muted-foreground/15"
                }`}
              />

              <div className="space-y-0">
                {timelineSteps.map((step, index) => {
                  const StepIcon = step.icon
                  const isLast = index === timelineSteps.length - 1

                  return (
                    <motion.div
                      key={step.key}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: index * 0.08,
                        type: "spring",
                        stiffness: 300,
                        damping: 24,
                      }}
                      className="relative flex items-start gap-3 pb-4 last:pb-0"
                    >
                      {/* Timeline dot */}
                      <div className="relative z-10 -ml-5 mt-0.5">
                        {step.state === "completed" ? (
                          <div className="flex items-center justify-center h-[18px] w-[18px] rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]">
                            <CheckCircle2 className="h-3 w-3 text-white" />
                          </div>
                        ) : step.state === "current" ? (
                          <div className="relative flex items-center justify-center">
                            <div className="absolute h-[18px] w-[18px] rounded-full bg-emerald-500/30 animate-ping" />
                            <div className="relative flex items-center justify-center h-[18px] w-[18px] rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]">
                              <StepIcon className="h-3 w-3 text-white" />
                            </div>
                          </div>
                        ) : step.state === "cancelled-current" ? (
                          <div className="relative flex items-center justify-center">
                            <div className="absolute h-[18px] w-[18px] rounded-full bg-rose-500/30 animate-ping" />
                            <div className="relative flex items-center justify-center h-[18px] w-[18px] rounded-full bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.4)]">
                              <XCircle className="h-3 w-3 text-white" />
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center h-[18px] w-[18px] rounded-full border-2 border-muted-foreground/25 bg-background">
                            <StepIcon className={`h-3 w-3 ${step.state === "cancelled-future" ? "text-rose-400/40" : "text-muted-foreground/40"}`} />
                          </div>
                        )}
                      </div>

                      {/* Step content */}
                      <div className="flex-1 min-w-0 pt-[-1px]">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-sm font-semibold ${
                              step.state === "completed"
                                ? "text-emerald-400"
                                : step.state === "current"
                                  ? "text-emerald-400"
                                  : step.state === "cancelled-current"
                                    ? "text-rose-400"
                                    : "text-muted-foreground/50"
                            }`}
                          >
                            {step.label}
                          </span>
                          {step.state === "current" && (
                            <span className="text-[10px] font-medium text-emerald-400/70 bg-emerald-500/10 px-1.5 py-0.5 rounded-full">
                              Current
                            </span>
                          )}
                          {step.state === "cancelled-current" && (
                            <span className="text-[10px] font-medium text-rose-400/70 bg-rose-500/10 px-1.5 py-0.5 rounded-full">
                              Cancelled
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-xs mt-0.5 ${
                            step.state === "completed" || step.state === "current"
                              ? "text-muted-foreground"
                              : "text-muted-foreground/40"
                          }`}
                        >
                          {step.description}
                        </p>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </div>

          {order.note && (
            <>
              <Separator />
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Note
                </h4>
                <p className="text-sm text-foreground/80">{order.note}</p>
              </div>
            </>
          )}

          <Separator />

          {/* Order Notes */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Order Notes
            </h4>
            <Textarea
              placeholder="Add notes about this order..."
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              rows={3}
              className="bg-background/50 resize-none input-glow text-sm"
 />
          </div>

          <Separator />

          {/* Dates */}
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Created</span>
              <span className="text-xs">{formatDateTime(order.createdAt)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Updated</span>
              <span className="text-xs">{formatDateTime(order.updatedAt)}</span>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => handlePrintInvoice(order)}
            className="dark:bg-input/30 dark:border-input dark:hover:bg-input/50"
          >
            <Printer className="h-4 w-4" />
            Print Invoice
          </Button>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="dark:bg-input/30 dark:border-input dark:hover:bg-input/50"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
      )}
    </Dialog>
  )
}

// ── Create Courier Dialog ──────────────────────────────────────

interface CreateCourierDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  order: Order | null
  formData: CourierFormData
  setFormData: React.Dispatch<React.SetStateAction<CourierFormData>>
  onSubmit: () => void
  saving: boolean
}

function CreateCourierDialog({
  open,
  onOpenChange,
  order,
  formData,
  setFormData,
  onSubmit,
  saving,
}: CreateCourierDialogProps) {
  const update = (field: keyof CourierFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-blue-500/10 text-blue-400">
              <Truck className="h-4 w-4" />
            </div>
            Create Courier Order
          </DialogTitle>
          <DialogDescription>
            Create a Steadfast courier delivery order for this shipment.
          </DialogDescription>
        </DialogHeader>

        {order && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 text-sm">
            <span className="text-muted-foreground">Order:</span>
            <span className="font-medium">{order.customerName}</span>
            <span className="text-muted-foreground mx-1">|</span>
            <span className="text-emerald-400 font-semibold">
              {formatCurrency(order.totalPrice, order.currency)}
            </span>
          </div>
        )}

        <div className="grid gap-4 py-2">
          {/* Delivery Address */}
          <div className="grid gap-2">
            <Label htmlFor="courierAddress">
              Delivery Address <span className="text-rose-400">*</span>
            </Label>
            <Textarea
              id="courierAddress"
              placeholder="Full delivery address"
              value={formData.deliveryAddress}
              onChange={(e) => update("deliveryAddress", e.target.value)}
              rows={2}
              className="bg-background/50 resize-none input-glow"
            />
          </div>

          {/* Area + City */}
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="courierArea">Delivery Area</Label>
              <Input
                id="courierArea"
                placeholder="e.g. Mirpur"
                value={formData.deliveryArea}
                onChange={(e) => update("deliveryArea", e.target.value)}
                className="bg-background/50 input-glow"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="courierCity">Delivery City</Label>
              <Input
                id="courierCity"
                placeholder="e.g. Dhaka"
                value={formData.deliveryCity}
                onChange={(e) => update("deliveryCity", e.target.value)}
                className="bg-background/50 input-glow"
              />
            </div>
          </div>

          {/* COD Amount + Weight */}
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="codAmount">COD Amount</Label>
              <Input
                id="codAmount"
                type="number"
                min="0"
                step="0.01"
                value={formData.codAmount}
                onChange={(e) => update("codAmount", e.target.value)}
                className="bg-background/50 input-glow"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="weight">Weight (kg)</Label>
              <Input
                id="weight"
                type="number"
                min="0"
                step="0.1"
                value={formData.weight}
                onChange={(e) => update("weight", e.target.value)}
                className="bg-background/50 input-glow"
              />
            </div>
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
            disabled={saving || !formData.deliveryAddress.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Create Steadfast Order
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Confirm Payment Dialog ─────────────────────────────────────

interface ConfirmPaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  order: Order | null
  formData: ConfirmPaymentData
  setFormData: React.Dispatch<React.SetStateAction<ConfirmPaymentData>>
  onSubmit: () => void
  saving: boolean
}

function ConfirmPaymentDialog({
  open,
  onOpenChange,
  order,
  formData,
  setFormData,
  onSubmit,
  saving,
}: ConfirmPaymentDialogProps) {
  const update = (field: keyof ConfirmPaymentData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400">
              <BadgeCheck className="h-4 w-4" />
            </div>
            Confirm Payment
          </DialogTitle>
          <DialogDescription>
            {order
              ? `Confirm payment for order by ${order.customerName}`
              : "Confirm payment for this order."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          {order && (
            <div className="px-3 py-2 rounded-lg bg-muted/50 text-sm">
              <span className="text-muted-foreground">Order Total:</span>{" "}
              <span className="font-bold text-emerald-400">
                {formatCurrency(order.totalPrice, order.currency)}
              </span>
            </div>
          )}

          {/* Amount */}
          <div className="grid gap-2">
            <Label htmlFor="paymentAmount">Amount</Label>
            <Input
              id="paymentAmount"
              type="number"
              min="0"
              step="0.01"
              placeholder="0"
              value={formData.amount}
              onChange={(e) => update("amount", e.target.value)}
              className="bg-background/50 input-glow"
            />
          </div>

          {/* Payment Method */}
          <div className="grid gap-2">
            <Label>Payment Method</Label>
            <Select value={formData.method} onValueChange={(v) => update("method", v)}>
              <SelectTrigger className="bg-background/50 input-glow input-glow input-glow w-full">
                <SelectValue placeholder="Select method..." />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((m) => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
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
            disabled={saving || !formData.amount || !formData.method}
            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Confirming...
              </>
            ) : (
              "Confirm Payment"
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
  order: Order | null
  onConfirm: () => void
  deleting: boolean
}

function DeleteDialog({
  open,
  onOpenChange,
  order,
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
            Delete Order
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete the order for{" "}
            <span className="font-semibold text-foreground">
              &quot;{order?.customerName}&quot;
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

// ── Update Status Dialog ───────────────────────────────────────

interface UpdateStatusDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  order: Order | null
  onSubmit: (status: string) => void
  saving: boolean
}

function UpdateStatusDialog({
  open,
  onOpenChange,
  order,
  onSubmit,
  saving,
}: UpdateStatusDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-violet-500/10 text-violet-400">
              <RefreshCcw className="h-4 w-4" />
            </div>
            Update Order Status
          </DialogTitle>
          <DialogDescription>
            Change the status for order by{" "}
            <span className="font-semibold text-foreground">{order?.customerName}</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2 py-2">
          {ORDER_STATUSES.map((s) => {
            const config = orderStatusConfig(s.value)
            return (
              <Button
                key={s.value}
                variant="outline"
                className={`justify-start h-11 gap-3 transition-colors ${
                  order?.status === s.value ? "ring-1 ring-emerald-500/50 bg-emerald-500/5" : ""
                }`}
                onClick={() => onSubmit(s.value)}
                disabled={saving}
              >
                <Badge
                  variant="outline"
                  className={`text-[10px] font-medium gap-1 shrink-0 ${config.className}`}
                >
                  {s.label}
                </Badge>
                {order?.status === s.value && (
                  <span className="text-[10px] text-muted-foreground ml-auto">Current</span>
                )}
              </Button>
            )
          })}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="dark:bg-input/30 dark:border-input dark:hover:bg-input/50"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Pipeline (Kanban) View ─────────────────────────────────────

const PIPELINE_COLUMNS: { status: OrderStatus; label: string; color: string; borderClass: string; bgClass: string }[] = [
  { status: "pending", label: "Pending", color: "text-amber-400", borderClass: "border-t-amber-500", bgClass: "bg-amber-500/[0.03]" },
  { status: "confirmed", label: "Confirmed", color: "text-sky-400", borderClass: "border-t-sky-500", bgClass: "bg-sky-500/[0.03]" },
  { status: "processing", label: "Processing", color: "text-violet-400", borderClass: "border-t-violet-500", bgClass: "bg-violet-500/[0.03]" },
  { status: "shipped", label: "Shipped", color: "text-blue-400", borderClass: "border-t-blue-500", bgClass: "bg-blue-500/[0.03]" },
  { status: "delivered", label: "Delivered", color: "text-emerald-400", borderClass: "border-t-emerald-500", bgClass: "bg-emerald-500/[0.03]" },
  { status: "cancelled", label: "Cancelled", color: "text-rose-400", borderClass: "border-t-rose-500", bgClass: "bg-rose-500/[0.03]" },
]

function paymentMethodBadgeClass(method: string | null): string {
  switch (method) {
    case "bkash":
      return "bg-pink-500/15 text-pink-400 border-pink-500/25"
    case "nagad":
      return "bg-orange-500/15 text-orange-400 border-orange-500/25"
    case "cod":
      return "bg-emerald-500/15 text-emerald-400 border-emerald-500/25"
    case "bank":
      return "bg-sky-500/15 text-sky-400 border-sky-500/25"
    default:
      return "bg-muted/50 text-muted-foreground border-border/50"
  }
}

function paymentMethodShortLabel(method: string | null): string {
  switch (method) {
    case "bkash":
      return "bKash"
    case "nagad":
      return "Nagad"
    case "cod":
      return "COD"
    case "bank":
      return "Bank"
    default:
      return method || "N/A"
  }
}

const pipelineCardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, type: "spring", stiffness: 320, damping: 22 },
  }),
}

interface PipelineViewProps {
  orders: Order[]
  onView: (order: Order) => void
}

function PipelineView({ orders, onView }: PipelineViewProps) {
  return (
    <motion.div variants={itemVariants}>
      <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-thin">
        {PIPELINE_COLUMNS.map((col) => {
          const colOrders = orders.filter((o) => o.status === col.status)
          const statusCfg = orderStatusConfig(col.status)
          const ColIcon = statusCfg.icon

          return (
            <div
              key={col.status}
              className={`flex flex-col min-w-[280px] w-[280px] lg:min-w-0 lg:flex-1 rounded-xl border border-t-2 ${col.borderClass} ${col.bgClass} border-border/50 overflow-hidden shrink-0 snap-start`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border/30">
                <div className="flex items-center gap-2">
                  <ColIcon className={`h-4 w-4 ${col.color}`} />
                  <span className="text-sm font-semibold text-foreground">{col.label}</span>
                </div>
                <span
                  className={`inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full text-[10px] font-bold ${col.color} bg-current/10`}
                  style={{ color: "inherit" }}
                >
                  <span className={`${col.color} opacity-80`}>{colOrders.length}</span>
                </span>
              </div>

              {/* Cards */}
              <div className="flex-1 p-3 space-y-2.5 max-h-[420px] overflow-y-auto custom-scrollbar">
                {colOrders.length === 0 ? (
                  <div className="flex items-center justify-center py-8 text-xs text-muted-foreground/60">
                    No orders
                  </div>
                ) : (
                  colOrders.map((order, i) => (
                    <motion.div
                      key={order.id}
                      custom={i}
                      variants={pipelineCardVariants}
                      initial="hidden"
                      animate="visible"
                      className="group glass-card rounded-lg border border-border/40 hover:border-emerald-500/30 pipeline-card-hover p-0 cursor-pointer relative overflow-hidden"
                      onClick={() => onView(order)}
                      whileHover={{ y: -2, scale: 1.01 }}
                    >
                      {/* Status-colored top bar */}
                      <div className={`h-1 w-full bg-gradient-to-r ${col.status === "pending" ? "from-amber-500/60 to-amber-400/20" : col.status === "confirmed" ? "from-sky-500/60 to-sky-400/20" : col.status === "processing" ? "from-violet-500/60 to-violet-400/20" : col.status === "shipped" ? "from-blue-500/60 to-blue-400/20" : col.status === "delivered" ? "from-emerald-500/60 to-emerald-400/20" : "from-rose-500/60 to-rose-400/20"}`} />

                      <div className="p-3">
                      {/* Customer row */}
                      <div className="flex items-start gap-2.5 mb-2.5">
                        <div
                          className={`flex items-center justify-center h-7 w-7 rounded-full text-[11px] font-bold shrink-0 ${col.color} bg-current/10`}
                          style={{ color: "inherit" }}
                        >
                          <span className={`${col.color}`}>{order.customerName.charAt(0).toUpperCase()}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {order.customerName}
                          </p>
                          <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                            <Clock className="h-3 w-3" />
                            {timeAgo(order.createdAt)}
                          </p>
                        </div>
                        <GripVertical className="h-4 w-4 text-muted-foreground/30 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>

                      {/* Product name */}
                      {order.product && (
                        <p className="text-xs text-muted-foreground truncate mb-2 px-0.5">
                          {order.product.name}
                        </p>
                      )}

                      {/* Amount and payment */}
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-emerald-400">
                          {formatCurrency(order.totalPrice, order.currency)}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[9px] font-semibold px-1.5 py-0 ${paymentMethodBadgeClass(order.paymentMethod)}`}
                        >
                          {paymentMethodShortLabel(order.paymentMethod)}
                        </Badge>
                      </div>

                      {/* View button on hover */}
                      <div className="mt-2.5 pt-2 border-t border-border/20 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-emerald-400 transition-colors"
                          onClick={(e) => {
                            e.stopPropagation()
                            onView(order)
                          }}
                        >
                          <Eye className="h-3 w-3" />
                          View details
                        </button>
                      </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}

// ── Orders Table ───────────────────────────────────────────────

interface OrdersTableProps {
  orders: Order[]
  onView: (order: Order) => void
  onClone: (order: Order) => void
  onDelete: (order: Order) => void
  onUpdateStatus: (order: Order) => void
  onCreateCourier: (order: Order) => void
  onConfirmPayment: (order: Order) => void
  selectedIds: Set<string>
  onToggleSelect: (id: string) => void
  onToggleSelectAll: () => void
}

// ── Floating Bulk Action Bar ────────────────────────────────

interface BulkActionBarProps {
  selectedCount: number
  onClearSelection: () => void
  onBulkStatusUpdate: (status: string) => void
  updating: boolean
}

function BulkActionBar({ selectedCount, onClearSelection, onBulkStatusUpdate, updating }: BulkActionBarProps) {
  return (
    <AnimatePresence>
      {selectedCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border border-border/60 bg-background/95 backdrop-blur-xl shadow-2xl shadow-black/30"
        >
          <div className="flex items-center gap-2 pr-3 border-r border-border/40">
            <div className="flex items-center justify-center h-7 w-7 rounded-full bg-emerald-500/15">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            <span className="text-sm font-semibold text-foreground">
              {selectedCount} selected
            </span>
          </div>
          <Select onValueChange={onBulkStatusUpdate} disabled={updating}>
            <SelectTrigger className="w-[180px] h-9 bg-muted/50 text-sm">
              <SelectValue placeholder={updating ? "Updating..." : "Change Status"} />
            </SelectTrigger>
            <SelectContent>
              {ORDER_STATUSES.map((s) => {
                const cfg = orderStatusConfig(s.value)
                return (
                  <SelectItem key={s.value} value={s.value}>
                    <span className="flex items-center gap-2">
                      {s.label}
                    </span>
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 hover:bg-muted/70"
            onClick={onClearSelection}
          >
            <X className="h-4 w-4" />
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function OrdersTable({
  orders,
  onView,
  onClone,
  onDelete,
  onUpdateStatus,
  onCreateCourier,
  onConfirmPayment,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
}: OrdersTableProps) {
  return (
    <motion.div variants={itemVariants}>
      <Card className="gap-0 overflow-hidden table-striped">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent bg-muted/30">
                  <TableHead className="text-xs text-muted-foreground font-medium w-10">
                    <Checkbox
                      checked={orders.length > 0 && selectedIds.size === orders.length}
                      onCheckedChange={onToggleSelectAll}
                      className="h-4 w-4"
                    />
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Order ID
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Customer
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Product
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Qty &times; Price
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Status
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Payment
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Date
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence mode="popLayout">
                  {orders.map((order, i) => {
                    const statusCfg = orderStatusConfig(order.status)
                    const StatusIcon = statusCfg.icon
                    const paymentCfg = paymentStatusConfig(order.paymentStatus)

                    return (
                      <motion.tr
                        key={order.id}
                        custom={i}
                        variants={rowVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className={`border-b border-border/30 table-row-hover ${selectedIds.has(order.id) ? "bg-emerald-500/[0.04]" : ""}`}
                      >
                        {/* Checkbox */}
                        <TableCell className="w-10">
                          <Checkbox
                            checked={selectedIds.has(order.id)}
                            onCheckedChange={() => onToggleSelect(order.id)}
                            className="h-4 w-4"
                          />
                        </TableCell>
                        {/* Order ID */}
                        <TableCell>
                          <span className="text-xs font-mono text-muted-foreground" title={order.id}>
                            {truncateId(order.id)}
                          </span>
                        </TableCell>

                        {/* Customer */}
                        <TableCell>
                          <div className="min-w-[140px]">
                            <p className="text-sm font-medium text-foreground truncate">
                              {order.customerName}
                            </p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Phone className="h-3 w-3" />
                              {order.customerPhone}
                            </p>
                          </div>
                        </TableCell>

                        {/* Product */}
                        <TableCell>
                          <span className="text-sm text-muted-foreground truncate max-w-[160px] block">
                            {order.product?.name || "N/A"}
                          </span>
                        </TableCell>

                        {/* Qty x Price = Total */}
                        <TableCell>
                          <div className="space-y-0.5">
                            <p className="text-xs text-muted-foreground">
                              {order.quantity} &times; {formatCurrency(order.totalPrice / Math.max(order.quantity, 1), order.currency)}
                            </p>
                            <p className="text-sm font-bold text-emerald-400">
                              {formatCurrency(order.totalPrice, order.currency)}
                            </p>
                          </div>
                        </TableCell>

                        {/* Order Status */}
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`text-[10px] font-medium gap-1 ${statusCfg.className}`}
                          >
                            <StatusIcon className="h-3 w-3" />
                            {statusCfg.label}
                          </Badge>
                        </TableCell>

                        {/* Payment Status */}
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`text-[10px] font-medium ${paymentCfg.className}`}
                          >
                            {paymentCfg.label}
                          </Badge>
                        </TableCell>

                        {/* Date */}
                        <TableCell>
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {formatDate(order.createdAt)}
                          </span>
                        </TableCell>

                        {/* Actions */}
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
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem
                                onClick={() => onView(order)}
                                className="gap-2 cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => onClone(order)}
                                className="gap-2 cursor-pointer"
                              >
                                <CopyIcon className="h-3.5 w-3.5" />
                                Clone
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => onUpdateStatus(order)}
                                className="gap-2 cursor-pointer"
                              >
                                <RefreshCcw className="h-3.5 w-3.5" />
                                Update Status
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => onCreateCourier(order)}
                                className="gap-2 cursor-pointer"
                              >
                                <Truck className="h-3.5 w-3.5" />
                                Create Courier
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => onConfirmPayment(order)}
                                className="gap-2 cursor-pointer"
                              >
                                <Banknote className="h-3.5 w-3.5" />
                                Confirm Payment
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => onDelete(order)}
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

export function OrdersView() {
  const [orders, setOrders] = useState<Order[]>([])
  const [products, setProducts] = useState<OrderProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [paymentFilter, setPaymentFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState("all") // all, today, this_week, this_month, this_year, custom
  const [customDateFrom, setCustomDateFrom] = useState("")
  const [customDateTo, setCustomDateTo] = useState("")

  // Dialog states
  const [newOrderDialogOpen, setNewOrderDialogOpen] = useState(false)
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [updateStatusDialogOpen, setUpdateStatusDialogOpen] = useState(false)
  const [courierDialogOpen, setCourierDialogOpen] = useState(false)
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [deletingOrder, setDeletingOrder] = useState<Order | null>(null)
  const [orderFormData, setOrderFormData] = useState<OrderFormData>(EMPTY_ORDER_FORM)
  const [courierFormData, setCourierFormData] = useState<CourierFormData>(EMPTY_COURIER_FORM)
  const [paymentData, setPaymentData] = useState<ConfirmPaymentData>(EMPTY_PAYMENT_DATA)

  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [viewMode, setViewMode] = useState<"table" | "pipeline">("table")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [bulkUpdating, setBulkUpdating] = useState(false)

  // ── Fetch orders ────────────────────────────────────────────
  const fetchOrders = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/orders")
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      const data = await res.json()
      setOrders(Array.isArray(data) ? data : data.orders || [])
    } catch (err) {
      console.error("Failed to fetch orders:", err)
      toast.error("Failed to load orders")
    } finally {
      setLoading(false)
    }
  }, [])

  // ── Fetch products for dropdown ─────────────────────────────
  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products")
      if (!res.ok) return
      const data = await res.json()
      const list = Array.isArray(data) ? data : data.products || []
      setProducts(
        list.map((p: { id: string; name: string; price: number; currency: string }) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          currency: p.currency || "BDT",
        }))
      )
    } catch (err) {
      console.error("Failed to fetch products:", err)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
    fetchProducts()
  }, [fetchOrders, fetchProducts])

  // ── Quick Stats Chips ────────────────────────────────────────
  const quickStats = useMemo(() => {
    const total = orders.length
    const pending = orders.filter((o) => o.status === "pending").length
    const delivered = orders.filter((o) => o.status === "delivered").length
    const totalRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0)
    return { total, pending, delivered, totalRevenue }
  }, [orders])

  // ── Derived data ─────────────────────────────────────────────
  const filteredOrders = useMemo(() => {
    let result = orders
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (o) =>
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.toLowerCase().includes(q) ||
          o.id.toLowerCase().includes(q) ||
          o.product?.name.toLowerCase().includes(q)
      )
    }
    if (statusFilter !== "all") {
      result = result.filter((o) => o.status === statusFilter)
    }
    if (paymentFilter !== "all") {
      result = result.filter((o) => o.paymentStatus === paymentFilter)
    }
    // Date filtering
    if (dateFilter !== "all") {
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      let fromDate: Date | null = null
      let toDate: Date | null = new Date(now.getTime() + 86400000) // end of today

      switch (dateFilter) {
        case "today":
          fromDate = today
          break
        case "this_week": {
          const dayOfWeek = today.getDay()
          fromDate = new Date(today.getTime() - dayOfWeek * 86400000)
          break
        }
        case "this_month":
          fromDate = new Date(now.getFullYear(), now.getMonth(), 1)
          break
        case "this_year":
          fromDate = new Date(now.getFullYear(), 0, 1)
          break
        case "custom":
          if (customDateFrom) fromDate = new Date(customDateFrom)
          if (customDateTo) toDate = new Date(new Date(customDateTo).getTime() + 86400000)
          break
      }

      if (fromDate) {
        result = result.filter((o) => {
          const d = new Date(o.createdAt)
          return d >= fromDate && (!toDate || d < toDate)
        })
      }
    }
    // Sort by newest first
    return result.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [orders, searchQuery, statusFilter, paymentFilter, dateFilter, customDateFrom, customDateTo])

  // ── Handlers ─────────────────────────────────────────────────
  const handleOpenNewOrder = () => {
    setOrderFormData(EMPTY_ORDER_FORM)
    setNewOrderDialogOpen(true)
  }

  const handleCloneOrder = (order: Order) => {
    const unitPrice = order.quantity > 0 ? order.totalPrice / order.quantity : 0
    setOrderFormData({
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerAddress: order.customerAddress,
      productId: order.productId || "",
      quantity: String(order.quantity),
      unitPrice: String(unitPrice),
      note: order.note || "",
      paymentMethod: order.paymentMethod || "cod",
      paymentNote: "",
    })
    setNewOrderDialogOpen(true)
    toast.success("Order duplicated — review and create")
  }

  const handleCreateOrder = async () => {
    const f = orderFormData
    if (!f.customerName.trim() || !f.customerPhone.trim() || !f.customerAddress.trim()) return

    setSaving(true)
    try {
      const qty = parseInt(f.quantity, 10) || 1
      const unitPrice = parseFloat(f.unitPrice) || 0
      const body = {
        customerName: f.customerName.trim(),
        customerPhone: f.customerPhone.trim(),
        customerAddress: f.customerAddress.trim(),
        productId: f.productId || null,
        quantity: qty,
        unitPrice,
        totalPrice: unitPrice * qty,
        note: f.note.trim() || null,
        paymentMethod: f.paymentMethod || null,
        paymentNote: f.paymentNote.trim() || null,
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error("Failed to create order")
      toast.success("Order created successfully")
      setNewOrderDialogOpen(false)
      setOrderFormData(EMPTY_ORDER_FORM)
      fetchOrders()
    } catch (err) {
      console.error("Failed to create order:", err)
      toast.error("Failed to create order")
    } finally {
      setSaving(false)
    }
  }

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order)
    setDetailDialogOpen(true)
  }

  const handleDeleteOrder = (order: Order) => {
    setDeletingOrder(order)
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!deletingOrder) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/orders?id=${deletingOrder.id}`, {
        method: "DELETE",
      })
      if (!res.ok) throw new Error("Failed to delete order")
      toast.success("Order deleted successfully")
      setDeleteDialogOpen(false)
      setDeletingOrder(null)
      fetchOrders()
    } catch (err) {
      console.error("Failed to delete order:", err)
      toast.error("Failed to delete order")
    } finally {
      setDeleting(false)
    }
  }

  const handleUpdateStatus = (order: Order) => {
    setSelectedOrder(order)
    setUpdateStatusDialogOpen(true)
  }

  const handleConfirmStatusUpdate = async (newStatus: string) => {
    if (!selectedOrder) return
    setSaving(true)
    try {
      const res = await fetch(`/api/orders?id=${selectedOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) throw new Error("Failed to update status")
      toast.success(`Order status updated to "${newStatus}"`)
      setUpdateStatusDialogOpen(false)
      setSelectedOrder(null)
      fetchOrders()
    } catch (err) {
      console.error("Failed to update status:", err)
      toast.error("Failed to update order status")
    } finally {
      setSaving(false)
    }
  }

  const handleCreateCourier = (order: Order) => {
    setSelectedOrder(order)
    setCourierFormData({
      deliveryAddress: order.customerAddress,
      deliveryArea: "",
      deliveryCity: "",
      codAmount: String(order.totalPrice),
      weight: "0.5",
    })
    setCourierDialogOpen(true)
  }

  const handleSubmitCourier = async () => {
    if (!selectedOrder || !courierFormData.deliveryAddress.trim()) return
    setSaving(true)
    try {
      const res = await fetch(`/api/orders?id=${selectedOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "processing",
          courier: {
            deliveryAddress: courierFormData.deliveryAddress.trim(),
            deliveryArea: courierFormData.deliveryArea.trim() || null,
            deliveryCity: courierFormData.deliveryCity.trim() || null,
            codAmount: parseFloat(courierFormData.codAmount) || 0,
            weight: parseFloat(courierFormData.weight) || 0.5,
          },
        }),
      })
      if (!res.ok) throw new Error("Failed to create courier order")
      toast.success("Courier order created successfully")
      setCourierDialogOpen(false)
      setSelectedOrder(null)
      fetchOrders()
    } catch (err) {
      console.error("Failed to create courier order:", err)
      toast.error("Failed to create courier order")
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmPayment = (order: Order) => {
    setSelectedOrder(order)
    setPaymentData({
      amount: String(order.totalPrice),
      method: order.paymentMethod || "",
    })
    setPaymentDialogOpen(true)
  }

  const handleSubmitPayment = async () => {
    if (!selectedOrder || !paymentData.amount || !paymentData.method) return
    setSaving(true)
    try {
      const res = await fetch(`/api/orders?id=${selectedOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentStatus: "confirmed",
          paymentMethod: paymentData.method,
        }),
      })
      if (!res.ok) throw new Error("Failed to confirm payment")
      toast.success("Payment confirmed successfully")
      setPaymentDialogOpen(false)
      setSelectedOrder(null)
      fetchOrders()
    } catch (err) {
      console.error("Failed to confirm payment:", err)
      toast.error("Failed to confirm payment")
    } finally {
      setSaving(false)
    }
  }

  const handleClearFilters = () => {
    setSearchQuery("")
    setStatusFilter("all")
    setPaymentFilter("all")
  }

  // ── Bulk selection handlers ──────────────────────────────────
  const handleToggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }, [])

  const handleToggleSelectAll = useCallback(() => {
    setSelectedIds((prev) => {
      if (prev.size === filteredOrders.length) {
        return new Set()
      }
      return new Set(filteredOrders.map((o) => o.id))
    })
  }, [filteredOrders])

  const handleClearSelection = useCallback(() => {
    setSelectedIds(new Set())
  }, [])

  const handleBulkStatusUpdate = useCallback(async (newStatus: string) => {
    if (selectedIds.size === 0) return
    setBulkUpdating(true)
    try {
      const ids = Array.from(selectedIds)
      const results = await Promise.allSettled(
        ids.map((id) =>
          fetch(`/api/orders?id=${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus }),
          })
        )
      )
      const succeeded = results.filter((r) => r.status === "fulfilled").length
      const failed = results.filter((r) => r.status === "rejected").length
      if (failed === 0) {
        toast.success(`Updated ${succeeded} orders to "${newStatus}"`)
      } else {
        toast.warning(`Updated ${succeeded} orders, ${failed} failed`)
      }
      setSelectedIds(new Set())
      fetchOrders()
    } catch {
      toast.error("Failed to update order statuses")
    } finally {
      setBulkUpdating(false)
    }
  }, [selectedIds, fetchOrders])

  // ── Loading state ────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-5 w-8 rounded-md" />
          </div>
          <Skeleton className="h-9 w-32 rounded-md" />
        </div>
        <StatsRowSkeleton />
        <FilterBarSkeleton />
        <TableSkeleton />
      </div>
    )
  }

  const hasNoOrders = orders.length === 0
  const hasNoResults = !hasNoOrders && filteredOrders.length === 0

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
            <ShoppingCart className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-balance">Orders</h1>
            <Badge
              variant="secondary"
              className="text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
            >
              {orders.length}
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* View Toggle */}
          {!hasNoOrders && (
            <div className="flex items-center rounded-lg border border-border/50 bg-muted/30 p-0.5">
              <button
                onClick={() => setViewMode("table")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
                  viewMode === "table"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Table
              </button>
              <button
                onClick={() => setViewMode("pipeline")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
                  viewMode === "pipeline"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Pipeline
              </button>
            </div>
          )}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={() => {
                const headers = [
                  "Order ID",
                  "Customer Name",
                  "Phone",
                  "Product",
                  "Quantity",
                  "Total Price",
                  "Status",
                  "Payment Status",
                  "Payment Method",
                  "Created Date",
                ]
                const rows = filteredOrders.map((order) => [
                  order.id.slice(0, 8) + "...",
                  order.customerName,
                  order.customerPhone,
                  order.product?.name || "N/A",
                  String(order.quantity),
                  String(order.totalPrice),
                  orderStatusConfig(order.status).label,
                  paymentStatusConfig(order.paymentStatus).label,
                  paymentMethodLabel(order.paymentMethod),
                  formatDate(order.createdAt),
                ])
                downloadCSV(headers, rows, "orders-export.csv")
                toast.success(`Exported ${filteredOrders.length} orders to CSV`)
              }}
              className="shrink-0"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export CSV</span>
            </Button>
            <Button
              onClick={handleOpenNewOrder}
              className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex-1 sm:flex-none btn-cta-shine"
            >
              <Plus className="h-4 w-4" />
              New Order
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Quick Stats Chips */}
      {!hasNoOrders && (
        <motion.div variants={itemVariants} className="flex flex-wrap gap-2">
          <Badge variant="outline" className="text-xs gap-1.5 px-2.5 py-1 bg-muted/30">
            <ShoppingCart className="h-3 w-3" />
            {quickStats.total} Orders
          </Badge>
          <Badge variant="outline" className="text-xs gap-1.5 px-2.5 py-1 bg-amber-500/8 text-amber-400 border-amber-500/25">
            <Clock className="h-3 w-3" />
            {quickStats.pending} Pending
          </Badge>
          <Badge variant="outline" className="text-xs gap-1.5 px-2.5 py-1 bg-emerald-500/8 text-emerald-400 border-emerald-500/25">
            <CheckCircle2 className="h-3 w-3" />
            {quickStats.delivered} Delivered
          </Badge>
          <Badge variant="outline" className="text-xs gap-1.5 px-2.5 py-1 bg-muted/30">
            <DollarSign className="h-3 w-3" />
            {formatCurrency(quickStats.totalRevenue)}
          </Badge>
        </motion.div>
      )}

      {/* Stats Row */}
      {!hasNoOrders && <StatsRow orders={orders} />}

      {/* Filter Bar */}
      {!hasNoOrders && (
        <OrderFilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          paymentFilter={paymentFilter}
          setPaymentFilter={setPaymentFilter}
          dateFilter={dateFilter}
          setDateFilter={setDateFilter}
          customDateFrom={customDateFrom}
          setCustomDateFrom={setCustomDateFrom}
          customDateTo={customDateTo}
          setCustomDateTo={setCustomDateTo}
          totalOrders={orders.length}
          filteredCount={filteredOrders.length}
        />
      )}

      {/* Empty State */}
      {hasNoOrders && <EmptyState onAdd={handleOpenNewOrder} />}

      {/* No Results */}
      {hasNoResults && <NoResults onClear={handleClearFilters} />}

      {/* Orders Table / Pipeline View */}
      {!hasNoOrders && !hasNoResults && viewMode === "table" && (
        <OrdersTable
          orders={filteredOrders}
          onView={handleViewOrder}
          onClone={handleCloneOrder}
          onDelete={handleDeleteOrder}
          onUpdateStatus={handleUpdateStatus}
          onCreateCourier={handleCreateCourier}
          onConfirmPayment={handleConfirmPayment}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAll={handleToggleSelectAll}
        />
      )}

      {/* Bulk Action Bar */}
      <BulkActionBar
        selectedCount={selectedIds.size}
        onClearSelection={handleClearSelection}
        onBulkStatusUpdate={handleBulkStatusUpdate}
        updating={bulkUpdating}
      />
      {!hasNoOrders && !hasNoResults && viewMode === "pipeline" && (
        <PipelineView
          orders={filteredOrders}
          onView={handleViewOrder}
        />
      )}

      {/* New Order Dialog */}
      <NewOrderDialog
        open={newOrderDialogOpen}
        onOpenChange={setNewOrderDialogOpen}
        formData={orderFormData}
        setFormData={setOrderFormData}
        onSubmit={handleCreateOrder}
        saving={saving}
        products={products}
      />

      {/* Order Detail Dialog */}
      <OrderDetailDialog
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        order={selectedOrder}
      />

      {/* Update Status Dialog */}
      <UpdateStatusDialog
        open={updateStatusDialogOpen}
        onOpenChange={setUpdateStatusDialogOpen}
        order={selectedOrder}
        onSubmit={handleConfirmStatusUpdate}
        saving={saving}
      />

      {/* Create Courier Dialog */}
      <CreateCourierDialog
        open={courierDialogOpen}
        onOpenChange={setCourierDialogOpen}
        order={selectedOrder}
        formData={courierFormData}
        setFormData={setCourierFormData}
        onSubmit={handleSubmitCourier}
        saving={saving}
      />

      {/* Confirm Payment Dialog */}
      <ConfirmPaymentDialog
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        order={selectedOrder}
        formData={paymentData}
        setFormData={setPaymentData}
        onSubmit={handleSubmitPayment}
        saving={saving}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        order={deletingOrder}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
      />
    </motion.div>
  )
}
