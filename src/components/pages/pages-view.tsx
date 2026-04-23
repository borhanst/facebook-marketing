"use client"

import { useEffect, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Facebook,
  Plus,
  Trash2,
  Power,
  Link2,
  Users,
  Clock,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  Globe,
  Tag,
  Building2,
  Sparkles,
  Layers,
} from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"

// ── Types ────────────────────────────────────────────────────

interface FacebookPage {
  id: string
  name: string
  pageId: string
  category: string
  fanCount: number
  isActive: boolean
  connectedAt: string
  accessToken?: string
}

// ── Animation variants ───────────────────────────────────────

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

const cardHover = {
  rest: { scale: 1 },
  hover: { scale: 1.015, transition: { duration: 0.2, ease: "easeOut" } },
}

// ── Helpers ──────────────────────────────────────────────────

function formatFanCount(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1)}M`
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1)}K`
  }
  return count.toLocaleString()
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function categoryColor(category: string) {
  switch (category) {
    case "E-commerce":
      return "bg-emerald-500/15 text-emerald-400 border-emerald-500/25"
    case "Local Business":
      return "bg-sky-500/15 text-sky-400 border-sky-500/25"
    case "Brand":
      return "bg-amber-500/15 text-amber-400 border-amber-500/25"
    case "Entertainment":
      return "bg-violet-500/15 text-violet-400 border-violet-500/25"
    default:
      return "bg-muted/50 text-muted-foreground border-border/50"
  }
}

const PAGE_CATEGORIES = [
  { value: "E-commerce", label: "E-commerce" },
  { value: "Local Business", label: "Local Business" },
  { value: "Brand", label: "Brand" },
  { value: "Entertainment", label: "Entertainment" },
  { value: "Other", label: "Other" },
]

// ── Skeleton loaders ─────────────────────────────────────────

function PagesGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="gap-4">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
              <Skeleton className="h-5 w-16 rounded-md" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-14" />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-28" />
              <div className="flex items-center gap-2">
                <Skeleton className="h-8 w-8 rounded-md" />
                <Skeleton className="h-8 w-8 rounded-md" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// ── Category Badge ───────────────────────────────────────────

function CategoryBadge({ category }: { category: string }) {
  const color = categoryColor(category)
  const Icon =
    category === "E-commerce"
      ? Building2
      : category === "Local Business"
        ? Globe
        : category === "Brand"
          ? Tag
          : category === "Entertainment"
            ? Sparkles
            : Layers

  return (
    <div className="flex items-center gap-2">
      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium ${color}`}>
        <Icon className="h-3 w-3" />
        {category}
      </div>
    </div>
  )
}

// ── Empty State ──────────────────────────────────────────────

function EmptyState({ onConnect }: { onConnect: () => void }) {
  // Floating particles for visual interest
  const particles = [
    { top: "18%", left: "12%", delay: "0s", size: "h-2 w-2" },
    { top: "30%", left: "82%", delay: "1.2s", size: "h-1.5 w-1.5" },
    { top: "65%", left: "18%", delay: "2.4s", size: "h-2.5 w-2.5" },
    { top: "22%", left: "68%", delay: "0.6s", size: "h-1.5 w-1.5" },
    { top: "55%", left: "78%", delay: "1.8s", size: "h-2 w-2" },
    { top: "72%", left: "42%", delay: "3s", size: "h-1.5 w-1.5" },
    { top: "40%", left: "90%", delay: "0.9s", size: "h-1 w-1" },
    { top: "85%", left: "60%", delay: "2.1s", size: "h-2 w-2" },
    { top: "12%", left: "48%", delay: "1.5s", size: "h-1 w-1" },
    { top: "75%", left: "28%", delay: "2.7s", size: "h-1.5 w-1.5" },
    { top: "48%", left: "6%", delay: "0.3s", size: "h-1 w-1" },
    { top: "35%", left: "55%", delay: "3.3s", size: "h-1.5 w-1.5" },
  ]

  return (
    <motion.div
      variants={itemVariants}
      className="flex flex-col items-center justify-center py-16 md:py-24 relative"
    >
      {/* Floating particles */}
      {particles.map((p, i) => (
        <span
          key={i}
          className={`absolute ${p.size} rounded-full pointer-events-none`}
          style={{
            top: p.top,
            left: p.left,
            background: `linear-gradient(135deg, oklch(0.6 0.18 165 / 30%), oklch(0.55 0.15 195 / 20%))`,
            animation: `sparkle-float 4s ease-in-out ${p.delay} infinite`,
          }}
        />
      ))}

      {/* Decorative illustration */}
      <div className="relative mb-8">
        {/* Pulsing glow rings */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-28 w-28 rounded-full bg-emerald-500/5 animate-pulse" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-24 w-24 rounded-full bg-emerald-500/10 animate-pulse" style={{ animationDelay: "0.5s" }} />
        </div>
        <div className="relative flex items-center justify-center h-24 w-24 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/20 empty-float">
          <Facebook className="h-10 w-10 text-emerald-400" style={{ filter: "drop-shadow(0 0 12px oklch(0.6 0.18 165 / 60%))" }} />
        </div>
        <div className="absolute -right-3 -top-3 h-8 w-8 rounded-full bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
          <Link2 className="h-4 w-4 text-emerald-400" />
        </div>
        <div className="absolute -left-2 -bottom-2 h-6 w-6 rounded-full bg-teal-500/15 border border-teal-500/25" />
      </div>

      <h3 className="text-lg font-semibold text-foreground mb-2">
        No Facebook Pages Connected
      </h3>
      <p className="text-sm text-muted-foreground text-center max-w-sm mb-6 leading-relaxed">
        Connect your first Facebook page to start automating your social selling,
        managing comments, and growing your audience.
      </p>

      <Button
        onClick={onConnect}
        className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 px-5 shadow-lg shadow-emerald-500/20 btn-cta-shine"
      >
        <Plus className="h-4 w-4" />
        Connect Your First Page
      </Button>
    </motion.div>
  )
}

// ── Page Card ────────────────────────────────────────────────

interface PageCardProps {
  page: FacebookPage
  onToggle: (page: FacebookPage) => void
  onDelete: (page: FacebookPage) => void
}

function PageCard({ page, onToggle, onDelete }: PageCardProps) {
  const catColor = categoryColor(page.category)

  return (
    <motion.div
      variants={cardHover}
      initial="rest"
      whileHover="hover"
    >
      <Card className="gap-4 group hover:border-emerald-500/30 transition-colors duration-300 overflow-hidden relative card-lift">
        {/* Active indicator stripe */}
        {page.isActive && (
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
        )}

        {/* Subtle gradient overlay at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-emerald-500/5 to-transparent pointer-events-none" />

        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-[#1877F2]/15 border border-[#1877F2]/20 transition-transform duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-[#1877F2]/20">
                <Facebook className="h-5 w-5 text-[#1877F2]" />
              </div>
              <div>
                <CardTitle className="text-sm font-semibold">{page.name}</CardTitle>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-xs text-muted-foreground">ID: {page.pageId}</span>
                </div>
              </div>
            </div>
            <Badge
              className={`text-[10px] font-medium gap-1 transition-all duration-300 ${
                page.isActive
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shadow-sm shadow-emerald-500/10"
                  : "bg-muted/50 text-muted-foreground border border-border/50"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  page.isActive ? "bg-emerald-400 animate-pulse" : "bg-muted-foreground/50"
                }`}
              />
              {page.isActive ? "Active" : "Inactive"}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-3 relative">
          {/* Category badge */}
          <CategoryBadge category={page.category} />

          {/* Fan count */}
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Fans:</span>
            <span className="text-sm font-semibold text-foreground">
              {formatFanCount(page.fanCount)}
            </span>
          </div>

          <Separator />

          {/* Footer: date + actions */}
          <div className="flex items-center justify-between relative">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span className="text-[11px]">Connected {formatDate(page.connectedAt)}</span>
            </div>

            <div className="flex items-center gap-1">
              {/* Toggle active */}
              <Button
                variant="ghost"
                size="icon"
                className={`h-8 w-8 rounded-md ${
                  page.isActive
                    ? "text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                    : "text-muted-foreground hover:bg-muted/50"
                }`}
                onClick={() => onToggle(page)}
                title={page.isActive ? "Deactivate page" : "Activate page"}
              >
                <Power className="h-4 w-4" />
              </Button>

              {/* Delete */}
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-md text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                onClick={() => onDelete(page)}
                title="Disconnect page"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Connect Page Dialog ──────────────────────────────────────

interface ConnectPageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: {
    name: string
    pageId: string
    accessToken: string
    category: string
  }) => void
  loading: boolean
}

function ConnectPageDialog({ open, onOpenChange, onSubmit, loading }: ConnectPageDialogProps) {
  const [name, setName] = useState("")
  const [pageId, setPageId] = useState("")
  const [accessToken, setAccessToken] = useState("")
  const [category, setCategory] = useState("")
  const [showToken, setShowToken] = useState(false)

  const resetForm = useCallback(() => {
    setName("")
    setPageId("")
    setAccessToken("")
    setCategory("")
    setShowToken(false)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !pageId.trim() || !accessToken.trim() || !category) {
      toast.error("Please fill in all required fields")
      return
    }
    onSubmit({ name: name.trim(), pageId: pageId.trim(), accessToken: accessToken.trim(), category })
    resetForm()
    onOpenChange(false)
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetForm()
    }
    onOpenChange(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-[#1877F2]/15 border border-[#1877F2]/20">
              <Facebook className="h-5 w-5 text-[#1877F2]" />
            </div>
            <div>
              <DialogTitle className="text-base">Connect Facebook Page</DialogTitle>
              <DialogDescription className="mt-1">
                Link a new Facebook page to your SocialSell account
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Page Name */}
          <div className="space-y-2">
            <Label htmlFor="page-name" className="text-xs font-medium">
              Page Name <span className="text-rose-400">*</span>
            </Label>
            <Input
              id="page-name"
              placeholder="e.g. My Shop Official"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              className="h-9"
            />
          </div>

          {/* Page ID */}
          <div className="space-y-2">
            <Label htmlFor="page-id" className="text-xs font-medium">
              Page ID <span className="text-rose-400">*</span>
            </Label>
            <Input
              id="page-id"
              placeholder="e.g. 123456789012345"
              value={pageId}
              onChange={(e) => setPageId(e.target.value)}
              disabled={loading}
              className="h-9"
            />
          </div>

          {/* Access Token */}
          <div className="space-y-2">
            <Label htmlFor="access-token" className="text-xs font-medium">
              Access Token <span className="text-rose-400">*</span>
            </Label>
            <div className="relative">
              <Input
                id="access-token"
                type={showToken ? "text" : "password"}
                placeholder="EAABsbCS1i..."
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                disabled={loading}
                className="h-9 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowToken((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showToken ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Your access token is stored securely and encrypted. We use it to manage your page on your behalf.
            </p>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">
              Category <span className="text-rose-400">*</span>
            </Label>
            <Select value={category} onValueChange={setCategory} disabled={loading}>
              <SelectTrigger className="w-full h-9">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {PAGE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={loading}
              className="flex-1 sm:flex-none"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !name.trim() || !pageId.trim() || !accessToken.trim() || !category}
              className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-700 text-white gap-2 btn-cta-shine"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Link2 className="h-4 w-4" />
                  Connect Page
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ── Stats Row ────────────────────────────────────────────────

interface PagesStatsProps {
  pages: FacebookPage[]
}

function PagesStats({ pages }: PagesStatsProps) {
  const totalPages = pages.length
  const activePages = pages.filter((p) => p.isActive).length
  const totalFans = pages.reduce((sum, p) => sum + p.fanCount, 0)
  const categories = new Set(pages.map((p) => p.category)).size

  const stats = [
    {
      label: "Total Pages",
      value: totalPages,
      icon: Facebook,
      color: "bg-[#1877F2]/10 text-[#1877F2]",
    },
    {
      label: "Active Pages",
      value: activePages,
      icon: Power,
      color: "bg-emerald-500/10 text-emerald-400",
    },
    {
      label: "Total Fans",
      value: formatFanCount(totalFans),
      icon: Users,
      color: "bg-amber-500/10 text-amber-400",
    },
    {
      label: "Categories",
      value: categories,
      icon: Layers,
      color: "bg-violet-500/10 text-violet-400",
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <motion.div key={stat.label} variants={itemVariants}>
            <div className="flex items-center gap-3 p-3 rounded-lg border bg-card/50 hover:bg-card transition-colors">
              <div
                className={`flex items-center justify-center h-9 w-9 rounded-lg shrink-0 ${stat.color}`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">
                  {stat.label}
                </p>
                <p className="text-lg font-bold tracking-tight leading-tight">{stat.value}</p>
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

// ── Main Component ───────────────────────────────────────────

export function PagesView() {
  const [pages, setPages] = useState<FacebookPage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [connectLoading, setConnectLoading] = useState(false)

  // ── Fetch pages ───────────────────────────────────────────
  const fetchPages = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/pages")
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      const json = await res.json()
      setPages(json)
    } catch (err) {
      console.error("Failed to fetch pages:", err)
      setError("Unable to load pages. Please try again later.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPages()
  }, [fetchPages])

  // ── Connect page ──────────────────────────────────────────
  const handleConnect = useCallback(
    async (data: {
      name: string
      pageId: string
      accessToken: string
      category: string
    }) => {
      setConnectLoading(true)
      try {
        const res = await fetch("/api/pages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        })
        if (!res.ok) throw new Error(`Server returned ${res.status}`)
        toast.success(`"${data.name}" has been connected successfully!`)
        fetchPages()
      } catch (err) {
        console.error("Failed to connect page:", err)
        toast.error("Failed to connect page. Please check your credentials and try again.")
      } finally {
        setConnectLoading(false)
      }
    },
    [fetchPages]
  )

  // ── Toggle page active state ──────────────────────────────
  const handleToggle = useCallback(
    async (page: FacebookPage) => {
      const previousState = page.isActive
      // Optimistic update
      setPages((prev) =>
        prev.map((p) => (p.id === page.id ? { ...p, isActive: !p.isActive } : p))
      )
      try {
        const res = await fetch(`/api/pages?id=${page.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: !previousState }),
        })
        if (!res.ok) throw new Error(`Server returned ${res.status}`)
        toast.success(
          `"${page.name}" has been ${previousState ? "deactivated" : "activated"}.`
        )
      } catch (err) {
        console.error("Failed to toggle page:", err)
        // Rollback optimistic update
        setPages((prev) =>
          prev.map((p) => (p.id === page.id ? { ...p, isActive: previousState } : p))
        )
        toast.error("Failed to update page status. Please try again.")
      }
    },
    []
  )

  // ── Delete page ───────────────────────────────────────────
  const handleDelete = useCallback(async (page: FacebookPage) => {
    try {
      const res = await fetch(`/api/pages?id=${page.id}`, {
        method: "DELETE",
      })
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      toast.success(`"${page.name}" has been disconnected.`)
      setPages((prev) => prev.filter((p) => p.id !== page.id))
    } catch (err) {
      console.error("Failed to delete page:", err)
      toast.error("Failed to disconnect page. Please try again.")
    }
  }, [])

  // ── Derived values ────────────────────────────────────────
  const totalFans = pages.reduce((sum, p) => sum + p.fanCount, 0)

  // ── Error state ───────────────────────────────────────────
  if (error && !pages.length) {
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
        <Button variant="outline" size="sm" onClick={fetchPages} className="mt-2">
          Retry
        </Button>
      </motion.div>
    )
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* ── Header ─────────────────────────────────────────── */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-[#1877F2]/15 border border-[#1877F2]/20 icon-glow">
              <Facebook className="h-4.5 w-4.5 text-[#1877F2]" />
            </div>
            <div className="flex items-center gap-2.5">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-balance">Facebook Pages</h1>
                  {!loading && pages.length > 0 && (
                    <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 gap-1 text-[10px] font-medium">
                      <Users className="h-3 w-3" />
                      {formatFanCount(totalFans)} fans
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Manage your connected Facebook pages and automation settings
                </p>
              </div>
            </div>
          </div>
        </div>
        <Button
          onClick={() => setDialogOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 shadow-lg shadow-emerald-500/20 self-start sm:self-auto gradient-border btn-cta-shine"
        >
          <Plus className="h-4 w-4" />
          Connect Page
        </Button>
      </motion.div>

      {/* ── Stats Row ──────────────────────────────────────── */}
      {!loading && pages.length > 0 && <PagesStats pages={pages} />}

      {/* ── Loading state ──────────────────────────────────── */}
      {loading && <PagesGridSkeleton />}

      {/* ── Empty state ────────────────────────────────────── */}
      {!loading && pages.length === 0 && <EmptyState onConnect={() => setDialogOpen(true)} />}

      {/* ── Pages Grid ─────────────────────────────────────── */}
      {!loading && pages.length > 0 && (
        <AnimatePresence mode="popLayout">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {pages.map((page) => (
              <motion.div
                key={page.id}
                variants={itemVariants}
                layout
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
              >
                <PageCard page={page} onToggle={handleToggle} onDelete={handleDelete} />
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* ── Connect Dialog ─────────────────────────────────── */}
      <ConnectPageDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleConnect}
        loading={connectLoading}
      />
    </motion.div>
  )
}
