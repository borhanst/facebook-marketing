"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import {
  MessageSquare,
  Reply,
  ShoppingCart,
  ThumbsUp,
  ThumbsDown,
  Minus,
  Bot,
  Send,
  RefreshCw,
  Search,
  Loader2,
  X,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Filter,
  Package,
} from "lucide-react"
import {
  Card,
  CardContent,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { Label } from "@/components/ui/label"
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

// ── Types ──────────────────────────────────────────────────────

interface Comment {
  id: string
  authorName: string
  authorAvatarUrl: string | null
  commentText: string
  postId: string
  postTitle: string
  sentiment: "positive" | "negative" | "neutral"
  autoReplied: boolean
  autoReplyText: string | null
  isOrder: boolean
  createdAt: string
}

// ── Animation variants ─────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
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
  hover: { scale: 1.005, transition: { duration: 0.2, ease: "easeOut" } },
}

// ── Helpers ────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return "Just now"
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return formatDate(dateStr)
}

function getAvatarColor(name: string): string {
  const colors = [
    "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    "bg-amber-500/20 text-amber-400 border-amber-500/30",
    "bg-violet-500/20 text-violet-400 border-violet-500/30",
    "bg-rose-500/20 text-rose-400 border-rose-500/30",
    "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
    "bg-orange-500/20 text-orange-400 border-orange-500/30",
    "bg-pink-500/20 text-pink-400 border-pink-500/30",
    "bg-teal-500/20 text-teal-400 border-teal-500/30",
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

function getInitial(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

function sentimentConfig(sentiment: string) {
  switch (sentiment) {
    case "positive":
      return {
        label: "Positive",
        icon: ThumbsUp,
        className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
      }
    case "negative":
      return {
        label: "Negative",
        icon: ThumbsDown,
        className: "bg-rose-500/15 text-rose-400 border-rose-500/25",
      }
    case "neutral":
      return {
        label: "Neutral",
        icon: Minus,
        className: "bg-zinc-500/15 text-zinc-400 border-zinc-500/25",
      }
    default:
      return {
        label: sentiment,
        icon: Minus,
        className: "bg-muted/50 text-muted-foreground border-border/50",
      }
  }
}

// ── Skeleton loaders ──────────────────────────────────────────

function HeaderSkeleton() {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <Skeleton className="h-9 w-9 rounded-lg" />
        <Skeleton className="h-6 w-28" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="h-8 w-24 rounded-md" />
        <Skeleton className="h-8 w-28 rounded-md" />
        <Skeleton className="h-8 w-24 rounded-md" />
      </div>
    </div>
  )
}

function FilterBarSkeleton() {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <Skeleton className="h-9 flex-1 rounded-md" />
      <Skeleton className="h-9 w-40 rounded-md" />
      <Skeleton className="h-9 w-40 rounded-md" />
      <Skeleton className="h-9 w-40 rounded-md" />
    </div>
  )
}

function CommentCardSkeleton() {
  return (
    <Card className="gap-0">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-start gap-3">
          <Skeleton className="h-10 w-10 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-16" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-20 rounded-md" />
          <Skeleton className="h-5 w-20 rounded-md" />
          <Skeleton className="h-5 w-24 rounded-md" />
        </div>
        <div className="flex items-center gap-2 pt-1">
          <Skeleton className="h-8 w-24 rounded-md" />
          <Skeleton className="h-8 w-28 rounded-md" />
          <Skeleton className="h-8 w-32 rounded-md" />
        </div>
      </CardContent>
    </Card>
  )
}

function CommentsListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <CommentCardSkeleton key={i} />
      ))}
    </div>
  )
}

// ── Empty State ────────────────────────────────────────────────

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="flex flex-col items-center justify-center py-16 md:py-24"
    >
      <div className="relative mb-8">
        <div className="flex items-center justify-center h-24 w-24 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/20">
          <MessageSquare className="h-10 w-10 text-emerald-400" />
        </div>
        <div className="absolute -right-3 -top-3 h-8 w-8 rounded-full bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
          <Bot className="h-4 w-4 text-emerald-400" />
        </div>
        <div className="absolute -left-2 -bottom-2 h-6 w-6 rounded-full bg-teal-500/15 border border-teal-500/25" />
      </div>

      <h3 className="text-lg font-semibold text-foreground mb-2">
        No Comments Yet
      </h3>
      <p className="text-sm text-muted-foreground text-center max-w-sm mb-6 leading-relaxed">
        Comments from your Facebook posts will appear here. Use auto-reply to
        respond instantly and convert conversations into orders.
      </p>

      <Button
        onClick={() => toast.info("Publish posts to start receiving comments")}
        className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white gap-2 px-5 shadow-lg shadow-emerald-500/20"
      >
        <MessageSquare className="h-4 w-4" />
        Learn How It Works
      </Button>
    </motion.div>
  )
}

// ── No Results State ───────────────────────────────────────────

function NoResults({ onClear }: { onClear: () => void }) {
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
              No comments found
            </h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
              Try adjusting your search or filter criteria to find what
              you&apos;re looking for.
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

// ── Comment Card ──────────────────────────────────────────────

interface CommentCardProps {
  comment: Comment
  onAutoReply: (comment: Comment) => void
  onCreateOrder: (comment: Comment) => void
  onMarkAsOrder: (comment: Comment) => void
}

function CommentCard({
  comment,
  onAutoReply,
  onCreateOrder,
  onMarkAsOrder,
}: CommentCardProps) {
  const [expanded, setExpanded] = useState(false)
  const sentConf = sentimentConfig(comment.sentiment)
  const SentIcon = sentConf.icon
  const avatarColor = getAvatarColor(comment.authorName)
  const initial = getInitial(comment.authorName)
  const truncatedText =
    comment.commentText.length > 180
      ? comment.commentText.slice(0, 180) + "..."
      : comment.commentText

  return (
    <motion.div variants={cardHover} initial="rest" whileHover="hover">
      <Card className="gap-0 group hover:border-emerald-500/20 transition-colors duration-300 overflow-hidden relative">
        {/* Auto-replied indicator stripe */}
        {comment.autoReplied && (
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
        )}
        {/* Order indicator stripe */}
        {comment.isOrder && (
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-amber-500 to-orange-500" />
        )}

        <CardContent className="p-4 space-y-3">
          {/* Author row */}
          <div className="flex items-start gap-3">
            <Avatar className={`h-10 w-10 border ${avatarColor}`}>
              <AvatarFallback className={`${avatarColor.split(" ").slice(1).join(" ")} text-xs font-bold`}>
                {initial}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-foreground">
                  {comment.authorName}
                </span>
                {comment.isOrder && (
                  <Badge
                    variant="outline"
                    className="text-[10px] font-medium gap-1 bg-amber-500/15 text-amber-400 border-amber-500/25"
                  >
                    <ShoppingCart className="h-3 w-3" />
                    Order
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                on{" "}
                <span className="font-medium text-muted-foreground/80 truncate max-w-[200px]">
                  {comment.postTitle}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Badge
                variant="outline"
                className={`text-[10px] font-medium gap-1 ${sentConf.className}`}
              >
                <SentIcon className="h-3 w-3" />
                {sentConf.label}
              </Badge>
            </div>
          </div>

          {/* Comment text */}
          <div className="ml-[52px]">
            <p className="text-sm text-foreground/85 leading-relaxed whitespace-pre-wrap">
              {expanded ? comment.commentText : truncatedText}
            </p>
            {comment.commentText.length > 180 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors mt-1 flex items-center gap-1"
              >
                {expanded ? "Show less" : "Read more"}
              </button>
            )}
          </div>

          {/* Auto-reply section */}
          {comment.autoReplied && comment.autoReplyText && (
            <div className="ml-[52px] rounded-lg border border-emerald-500/15 bg-emerald-500/5 p-3 space-y-2">
              <div className="flex items-center gap-1.5">
                <div className="flex items-center justify-center h-5 w-5 rounded-md bg-emerald-500/15">
                  <Bot className="h-3 w-3 text-emerald-400" />
                </div>
                <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wide">
                  Auto-Reply Sent
                </span>
                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
              </div>
              <p className="text-xs text-foreground/75 leading-relaxed">
                {comment.autoReplyText.length > 200
                  ? comment.autoReplyText.slice(0, 200) + "..."
                  : comment.autoReplyText}
              </p>
            </div>
          )}

          <Separator />

          {/* Bottom row: date, badges, actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 ml-0 sm:ml-[52px]">
            <div className="flex items-center gap-2 flex-wrap">
              {/* Auto-reply status */}
              {comment.autoReplied ? (
                <Badge
                  variant="outline"
                  className="text-[10px] font-medium gap-1 bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                >
                  <Reply className="h-3 w-3" />
                  Replied
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="text-[10px] font-medium gap-1 bg-amber-500/10 text-amber-400 border-amber-500/20"
                >
                  <AlertCircle className="h-3 w-3" />
                  Pending
                </Badge>
              )}

              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatRelativeTime(comment.createdAt)}
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {/* Mark as Order checkbox */}
              <div className="flex items-center gap-1.5 mr-1">
                <Checkbox
                  checked={comment.isOrder}
                  onCheckedChange={() => onMarkAsOrder(comment)}
                  className="data-[state=checked]:bg-amber-500 data-[state=checked]:border-amber-500"
                />
                <Label className="text-[10px] text-muted-foreground cursor-pointer select-none">
                  Order
                </Label>
              </div>

              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2.5 text-xs gap-1.5 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                onClick={() => onAutoReply(comment)}
                disabled={comment.autoReplied}
              >
                {comment.autoReplied ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Replied
                  </>
                ) : (
                  <>
                    <Bot className="h-3.5 w-3.5" />
                    Auto Reply
                  </>
                )}
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2.5 text-xs gap-1.5 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10"
                onClick={() => onCreateOrder(comment)}
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                Create Order
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Auto-Reply Dialog ─────────────────────────────────────────

interface AutoReplyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  comment: Comment | null
  replyText: string
  setReplyText: (text: string) => void
  onSendReply: () => void
  sending: boolean
  generating: boolean
}

function AutoReplyDialog({
  open,
  onOpenChange,
  comment,
  replyText,
  setReplyText,
  onSendReply,
  sending,
  generating,
}: AutoReplyDialogProps) {
  const sentConf = comment ? sentimentConfig(comment.sentiment) : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Bot className="h-4 w-4" />
            </div>
            AI Auto-Reply
          </DialogTitle>
          <DialogDescription>
            Review and edit the AI-generated reply before sending.
          </DialogDescription>
        </DialogHeader>

        {comment && (
          <div className="space-y-4 py-2">
            {/* Original comment */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">
                Original Comment
              </Label>
              <div className="rounded-lg border border-border/50 bg-muted/30 p-3 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    {comment.authorName}
                  </span>
                  {sentConf && (
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-medium gap-1 ${sentConf.className}`}
                    >
                      <sentConf.icon className="h-2.5 w-2.5" />
                      {sentConf.label}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  {comment.commentText}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  on &quot;{comment.postTitle}&quot; &middot;{" "}
                  {formatRelativeTime(comment.createdAt)}
                </p>
              </div>
            </div>

            {/* AI Reply */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-emerald-400" />
                  AI-Generated Reply
                </Label>
                {generating && (
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Generating...
                  </span>
                )}
              </div>
              <Textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={6}
                placeholder="AI reply will appear here..."
                className="bg-background/50 resize-none"
                disabled={generating}
              />
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={sending}
            className="dark:bg-input/30 dark:border-input dark:hover:bg-input/50"
          >
            Cancel
          </Button>
          <Button
            onClick={onSendReply}
            disabled={sending || generating || !replyText.trim()}
            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm gap-2"
          >
            {sending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send Reply
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Create Order Dialog ───────────────────────────────────────

interface CreateOrderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  comment: Comment | null
  customerName: string
  setCustomerName: (name: string) => void
  customerNote: string
  setCustomerNote: (note: string) => void
  productInfo: string
  setProductInfo: (info: string) => void
  onCreate: () => void
  creating: boolean
}

function CreateOrderDialog({
  open,
  onOpenChange,
  comment,
  customerName,
  setCustomerName,
  customerNote,
  setCustomerNote,
  productInfo,
  setProductInfo,
  onCreate,
  creating,
}: CreateOrderDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-amber-500/10 text-amber-400">
              <ShoppingCart className="h-4 w-4" />
            </div>
            Create Order from Comment
          </DialogTitle>
          <DialogDescription>
            Create a new order using the comment context. Customer info is
            pre-filled from the comment.
          </DialogDescription>
        </DialogHeader>

        {comment && (
          <div className="space-y-4 py-2">
            {/* Reference comment */}
            <div className="rounded-lg border border-border/50 bg-muted/30 p-3 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground">
                  {comment.authorName}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {formatRelativeTime(comment.createdAt)}
                </span>
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed line-clamp-2">
                {comment.commentText}
              </p>
            </div>

            {/* Customer Name */}
            <div className="grid gap-2">
              <Label htmlFor="order-customer-name">
                Customer Name <span className="text-rose-400">*</span>
              </Label>
              <Input
                id="order-customer-name"
                placeholder="Customer name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="bg-background/50"
              />
            </div>

            {/* Product Info */}
            <div className="grid gap-2">
              <Label htmlFor="order-product">Product / Item</Label>
              <Input
                id="order-product"
                placeholder="What product is the customer interested in?"
                value={productInfo}
                onChange={(e) => setProductInfo(e.target.value)}
                className="bg-background/50"
              />
            </div>

            {/* Note */}
            <div className="grid gap-2">
              <Label htmlFor="order-note">Order Note</Label>
              <Textarea
                id="order-note"
                placeholder="Any additional notes about this order..."
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                rows={3}
                className="bg-background/50 resize-none"
              />
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={creating}
            className="dark:bg-input/30 dark:border-input dark:hover:bg-input/50"
          >
            Cancel
          </Button>
          <Button
            onClick={onCreate}
            disabled={creating || !customerName.trim()}
            className="bg-amber-600 hover:bg-amber-700 text-white shadow-sm gap-2"
          >
            {creating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Package className="h-4 w-4" />
                Create Order
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Main Component ─────────────────────────────────────────────

export function CommentsView() {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [searchQuery, setSearchQuery] = useState("")
  const [sentimentFilter, setSentimentFilter] = useState("all")
  const [replyFilter, setReplyFilter] = useState("all")
  const [orderFilter, setOrderFilter] = useState("all")

  // Dialog states
  const [autoReplyDialogOpen, setAutoReplyDialogOpen] = useState(false)
  const [createOrderDialogOpen, setCreateOrderDialogOpen] = useState(false)
  const [selectedComment, setSelectedComment] = useState<Comment | null>(null)

  // Auto-reply state
  const [replyText, setReplyText] = useState("")
  const [sending, setSending] = useState(false)
  const [generating, setGenerating] = useState(false)

  // Create order state
  const [customerName, setCustomerName] = useState("")
  const [customerNote, setCustomerNote] = useState("")
  const [productInfo, setProductInfo] = useState("")
  const [creating, setCreating] = useState(false)

  // ── Fetch comments ───────────────────────────────────────────
  const fetchComments = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/comments")
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      const data = await res.json()
      setComments(Array.isArray(data) ? data : data.comments || [])
    } catch (err) {
      console.error("Failed to fetch comments:", err)
      toast.error("Failed to load comments")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchComments()
  }, [fetchComments])

  // ── Stats ────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const total = comments.length
    const autoReplied = comments.filter((c) => c.autoReplied).length
    const pending = total - autoReplied
    return { total, autoReplied, pending }
  }, [comments])

  // ── Filtered comments ────────────────────────────────────────
  const filteredComments = useMemo(() => {
    let result = comments

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (c) =>
          c.authorName.toLowerCase().includes(q) ||
          c.commentText.toLowerCase().includes(q) ||
          c.postTitle.toLowerCase().includes(q)
      )
    }

    if (sentimentFilter !== "all") {
      result = result.filter((c) => c.sentiment === sentimentFilter)
    }

    if (replyFilter === "replied") {
      result = result.filter((c) => c.autoReplied)
    } else if (replyFilter === "not_replied") {
      result = result.filter((c) => !c.autoReplied)
    }

    if (orderFilter === "order") {
      result = result.filter((c) => c.isOrder)
    } else if (orderFilter === "non_order") {
      result = result.filter((c) => !c.isOrder)
    }

    return result
  }, [comments, searchQuery, sentimentFilter, replyFilter, orderFilter])

  const hasNoComments = comments.length === 0
  const hasNoResults = !hasNoComments && filteredComments.length === 0

  // ── Handlers ─────────────────────────────────────────────────
  const handleAutoReply = (comment: Comment) => {
    setSelectedComment(comment)
    setReplyText("")
    setAutoReplyDialogOpen(true)

    // Simulate AI reply generation
    setGenerating(true)
    setTimeout(() => {
      const replies: Record<string, string[]> = {
        positive: [
          `Hi ${comment.authorName}! Thank you so much for your kind words! 😊 We're thrilled that you love our product. Feel free to reach out if you need anything else!`,
          `Thank you ${comment.authorName}! Your feedback means the world to us. We're always here to help. Have a wonderful day! 🙏`,
          `Hi ${comment.authorName}, thanks for the amazing review! We truly appreciate your support. Don't hesitate to contact us for any queries! ✨`,
        ],
        negative: [
          `Hi ${comment.authorName}, we're sorry to hear about your experience. We'd love to make things right. Could you please send us a direct message with your order details? We'll look into this immediately.`,
          `Dear ${comment.authorName}, we apologize for any inconvenience caused. Your satisfaction is our top priority. Please message us directly so we can resolve this for you ASAP.`,
          `Hi ${comment.authorName}, we're truly sorry about this. We take all feedback seriously and want to fix this for you. Please DM us your contact info and we'll get back to you right away.`,
        ],
        neutral: [
          `Hi ${comment.authorName}! Thanks for reaching out. Could you tell us more about what you're looking for? We'd be happy to help you find the perfect product! 😊`,
          `Hello ${comment.authorName}, thanks for your interest! Feel free to browse our collection and let us know if you have any questions. We're here to help!`,
          `Hi ${comment.authorName}, thanks for your comment! We'd love to assist you. Please feel free to ask any questions about our products or services.`,
        ],
      }

      const sentimentReplies = replies[comment.sentiment] || replies.neutral
      const randomReply =
        sentimentReplies[Math.floor(Math.random() * sentimentReplies.length)]
      setReplyText(randomReply)
      setGenerating(false)
    }, 1500)
  }

  const handleSendReply = async () => {
    if (!selectedComment || !replyText.trim()) return

    setSending(true)
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commentId: selectedComment.id,
          replyText: replyText.trim(),
        }),
      })

      if (!res.ok) throw new Error("Failed to send reply")

      toast.success("Reply sent successfully!")
      setAutoReplyDialogOpen(false)
      setSelectedComment(null)
      setReplyText("")
      fetchComments()
    } catch (err) {
      console.error("Failed to send reply:", err)
      toast.error("Failed to send reply. Please try again.")
    } finally {
      setSending(false)
    }
  }

  const handleMarkAsOrder = async (comment: Comment) => {
    try {
      const res = await fetch(`/api/comments?id=${comment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isOrder: !comment.isOrder }),
      })

      if (!res.ok) throw new Error("Failed to update comment")

      toast.success(
        comment.isOrder
          ? "Comment unmarked as order"
          : "Comment marked as order"
      )
      fetchComments()
    } catch (err) {
      console.error("Failed to mark as order:", err)
      toast.error("Failed to update comment. Please try again.")
    }
  }

  const handleCreateOrder = (comment: Comment) => {
    setSelectedComment(comment)
    setCustomerName(comment.authorName)
    setCustomerNote(comment.commentText)
    setProductInfo("")
    setCreateOrderDialogOpen(true)
  }

  const handleCreateOrderSubmit = async () => {
    if (!selectedComment || !customerName.trim()) return

    setCreating(true)
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          createOrder: true,
          commentId: selectedComment.id,
          customerName: customerName.trim(),
          productInfo: productInfo.trim() || null,
          note: customerNote.trim() || null,
        }),
      })

      if (!res.ok) throw new Error("Failed to create order")

      toast.success("Order created successfully!")
      setCreateOrderDialogOpen(false)
      setSelectedComment(null)
      setCustomerName("")
      setCustomerNote("")
      setProductInfo("")
      fetchComments()
    } catch (err) {
      console.error("Failed to create order:", err)
      toast.error("Failed to create order. Please try again.")
    } finally {
      setCreating(false)
    }
  }

  const handleClearFilters = () => {
    setSearchQuery("")
    setSentimentFilter("all")
    setReplyFilter("all")
    setOrderFilter("all")
  }

  // ── Loading state ────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <HeaderSkeleton />
        <FilterBarSkeleton />
        <CommentsListSkeleton />
      </div>
    )
  }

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
            <MessageSquare className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight">Comments</h1>
            <Badge
              variant="secondary"
              className="text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
            >
              {stats.total}
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Stats badges */}
          <Badge
            variant="outline"
            className="text-[11px] font-medium gap-1.5 bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-2.5 py-1"
          >
            <CheckCircle2 className="h-3 w-3" />
            {stats.autoReplied} Replied
          </Badge>
          <Badge
            variant="outline"
            className="text-[11px] font-medium gap-1.5 bg-amber-500/10 text-amber-400 border-amber-500/20 px-2.5 py-1"
          >
            <AlertCircle className="h-3 w-3" />
            {stats.pending} Pending
          </Badge>

          {/* Refresh button */}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/70"
            onClick={fetchComments}
          >
            <RefreshCw className="h-4 w-4" />
            <span className="sr-only">Refresh</span>
          </Button>
        </div>
      </motion.div>

      {/* Filter Bar */}
      {!hasNoComments && (
        <motion.div variants={itemVariants}>
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search comments, authors, posts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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
            </div>

            {/* Sentiment Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Select value={sentimentFilter} onValueChange={setSentimentFilter}>
                <SelectTrigger className="w-full sm:w-40 pl-9 bg-background/50 h-9">
                  <SelectValue placeholder="All Sentiments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sentiments</SelectItem>
                  <SelectItem value="positive">
                    <span className="flex items-center gap-2">
                      <ThumbsUp className="h-3 w-3 text-emerald-400" />
                      Positive
                    </span>
                  </SelectItem>
                  <SelectItem value="negative">
                    <span className="flex items-center gap-2">
                      <ThumbsDown className="h-3 w-3 text-rose-400" />
                      Negative
                    </span>
                  </SelectItem>
                  <SelectItem value="neutral">
                    <span className="flex items-center gap-2">
                      <Minus className="h-3 w-3 text-zinc-400" />
                      Neutral
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reply Status Filter */}
            <Select value={replyFilter} onValueChange={setReplyFilter}>
              <SelectTrigger className="w-full sm:w-40 bg-background/50 h-9">
                <SelectValue placeholder="All Replies" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Replies</SelectItem>
                <SelectItem value="replied">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                    Replied
                  </span>
                </SelectItem>
                <SelectItem value="not_replied">
                  <span className="flex items-center gap-2">
                    <AlertCircle className="h-3 w-3 text-amber-400" />
                    Not Replied
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>

            {/* Order-related Filter */}
            <Select value={orderFilter} onValueChange={setOrderFilter}>
              <SelectTrigger className="w-full sm:w-40 bg-background/50 h-9">
                <SelectValue placeholder="All Comments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Comments</SelectItem>
                <SelectItem value="order">
                  <span className="flex items-center gap-2">
                    <ShoppingCart className="h-3 w-3 text-amber-400" />
                    Order Comments
                  </span>
                </SelectItem>
                <SelectItem value="non_order">
                  <span className="flex items-center gap-2">
                    <MessageSquare className="h-3 w-3 text-muted-foreground" />
                    Non-order
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Filter summary */}
          {(searchQuery ||
            sentimentFilter !== "all" ||
            replyFilter !== "all" ||
            orderFilter !== "all") && (
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-muted-foreground">
                Showing {filteredComments.length} of {comments.length} comments
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                onClick={handleClearFilters}
              >
                <X className="h-3 w-3 mr-1" />
                Clear all
              </Button>
            </div>
          )}
        </motion.div>
      )}

      {/* Empty State */}
      {hasNoComments && <EmptyState />}

      {/* No Results */}
      {hasNoResults && <NoResults onClear={handleClearFilters} />}

      {/* Comments List */}
      {!hasNoComments && !hasNoResults && (
        <motion.div
          variants={containerVariants}
          className="space-y-3 max-h-[calc(100vh-320px)] overflow-y-auto pr-1 custom-scrollbar"
        >
          <AnimatePresence>
            {filteredComments.map((comment) => (
              <motion.div key={comment.id} variants={itemVariants} layout>
                <CommentCard
                  comment={comment}
                  onAutoReply={handleAutoReply}
                  onCreateOrder={handleCreateOrder}
                  onMarkAsOrder={handleMarkAsOrder}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Auto-Reply Dialog */}
      <AutoReplyDialog
        open={autoReplyDialogOpen}
        onOpenChange={setAutoReplyDialogOpen}
        comment={selectedComment}
        replyText={replyText}
        setReplyText={setReplyText}
        onSendReply={handleSendReply}
        sending={sending}
        generating={generating}
      />

      {/* Create Order Dialog */}
      <CreateOrderDialog
        open={createOrderDialogOpen}
        onOpenChange={setCreateOrderDialogOpen}
        comment={selectedComment}
        customerName={customerName}
        setCustomerName={setCustomerName}
        customerNote={customerNote}
        setCustomerNote={setCustomerNote}
        productInfo={productInfo}
        setProductInfo={setProductInfo}
        onCreate={handleCreateOrderSubmit}
        creating={creating}
      />
    </motion.div>
  )
}
