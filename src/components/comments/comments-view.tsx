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
  MessageSquarePlus,
  Star,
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
import { Progress } from "@/components/ui/progress"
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Zap, CheckSquare, XCircle, ChevronDown } from "lucide-react"

// ── Types matching actual API response ──────────────────────

interface PostRef {
  id: string
  title: string
}

interface Comment {
  id: string
  authorName: string
  authorId: string
  content: string
  postId: string
  post: PostRef | null
  sentiment: string
  isAutoReplied: boolean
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
    "bg-rose-500/20 text-rose-400 border-rose-500/30",
    "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    "bg-sky-500/20 text-sky-400 border-sky-500/30",
    "bg-amber-500/20 text-amber-400 border-amber-500/30",
    "bg-violet-500/20 text-violet-400 border-violet-500/30",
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
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-8 w-8" />
      </div>
    </div>
  )
}

function FilterBarSkeleton() {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <Skeleton className="h-9 flex-1 max-w-sm" />
      <Skeleton className="h-9 w-36" />
      <Skeleton className="h-9 w-36" />
      <Skeleton className="h-9 w-36" />
    </div>
  )
}

function CommentCardSkeleton() {
  return (
    <Card className="gap-0 overflow-hidden">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start gap-3">
          <Skeleton className="h-10 w-10 rounded-full shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-4" />
              <Skeleton className="h-5 w-16 rounded-md" />
            </div>
            <Skeleton className="h-4 w-full max-w-md" />
          </div>
        </div>
        <div className="flex items-center gap-2 ml-13">
          <Skeleton className="h-5 w-20 rounded-md" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-24" />
        </div>
      </CardContent>
    </Card>
  )
}

// ── Sentiment Summary Component ────────────────────────────────

interface SentimentSummaryProps {
  positiveCount: number
  neutralCount: number
  negativeCount: number
  total: number
}

function SentimentSummary({ positiveCount, neutralCount, negativeCount, total }: SentimentSummaryProps) {
  const positivePct = total > 0 ? Math.round((positiveCount / total) * 100) : 0
  const neutralPct = total > 0 ? Math.round((neutralCount / total) * 100) : 0
  const negativePct = total > 0 ? Math.round((negativeCount / total) * 100) : 0

  const cards = [
    {
      label: "Positive",
      count: positiveCount,
      pct: positivePct,
      icon: ThumbsUp,
      color: "emerald",
      bgIcon: "bg-emerald-500/10 text-emerald-400",
      barColor: "bg-emerald-500",
      barTrack: "bg-emerald-500/15",
      textColor: "text-emerald-400",
    },
    {
      label: "Neutral",
      count: neutralCount,
      pct: neutralPct,
      icon: Minus,
      color: "zinc",
      bgIcon: "bg-zinc-500/10 text-zinc-400",
      barColor: "bg-zinc-500",
      barTrack: "bg-zinc-500/15",
      textColor: "text-zinc-400",
    },
    {
      label: "Negative",
      count: negativeCount,
      pct: negativePct,
      icon: ThumbsDown,
      color: "rose",
      bgIcon: "bg-rose-500/10 text-rose-400",
      barColor: "bg-rose-500",
      barTrack: "bg-rose-500/15",
      textColor: "text-rose-400",
    },
  ]

  return (
    <motion.div variants={itemVariants}>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 340, damping: 24 }}
            >
              <Card className="gap-0 overflow-hidden">
                <div className="h-[3px] w-full" style={{ background: "linear-gradient(90deg, oklch(0.65 0.2 165), oklch(0.55 0.18 195), oklch(0.5 0.15 150))", boxShadow: "0 2px 8px oklch(0.6 0.18 165 / 25%)" }} />
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className={`flex items-center justify-center h-8 w-8 rounded-lg ${card.bgIcon}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-medium text-muted-foreground">
                        {card.label}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className={`text-lg font-bold ${card.textColor} stat-value`}>
                        {card.count}
                      </span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1.5">
                    <div className={`h-1.5 w-full rounded-full ${card.barTrack} overflow-hidden`}>
                      <motion.div
                        className={`h-full rounded-full ${card.barColor}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${card.pct}%` }}
                        transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-muted-foreground">
                        {card.pct}% of total
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {card.count} / {total}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}

// ── Quick Reply Templates ──────────────────────────────────

const QUICK_REPLY_TEMPLATES_EXPANDED = [
  { icon: "👋", label: "Thank you & DM", text: "Thank you for your interest! Please DM us for order details." },
  { icon: "📦", label: "In Stock", text: "This product is currently in stock. How many would you like?" },
  { icon: "🚚", label: "Delivery Info", text: "Delivery takes 2-3 days within Bangladesh." },
  { icon: "💳", label: "Payment Options", text: "We offer cash on delivery and bKash payment." },
  { icon: "📞", label: "Phone Request", text: "Please share your phone number for order confirmation." },
]

// ── Quick Replies Bar ──────────────────────────────────────

interface QuickRepliesBarProps {
  comments: Comment[]
  onInsertTemplate: (comment: Comment, text: string) => void
}

function QuickRepliesBar({ comments, onInsertTemplate }: QuickRepliesBarProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const pendingComment = comments.find((c) => !c.isAutoReplied)

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      transition={{ duration: 0.3 }}
      className="overflow-hidden"
    >
      <div className="glass-card rounded-xl p-4">
        <button
          className="flex items-center justify-between w-full"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center h-7 w-7 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Zap className="h-3.5 w-3.5" />
            </div>
            <span className="text-xs font-semibold text-foreground">
              Quick Reply Templates
            </span>
            <span className="text-[10px] text-muted-foreground">
              {QUICK_REPLY_TEMPLATES_EXPANDED.length} templates available
            </span>
          </div>
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </motion.div>
        </button>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1 custom-scrollbar scroll-area-smooth">
                {QUICK_REPLY_TEMPLATES_EXPANDED.map((template, index) => (
                  <motion.button
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05, duration: 0.2 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={!pendingComment}
                    className="glass-card flex items-center gap-1.5 shrink-0 px-3 py-2 rounded-lg border border-border/50 hover:border-emerald-500/30 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => {
                      if (pendingComment) {
                        onInsertTemplate(pendingComment, template.text)
                      } else {
                        toast.info("No pending comments to reply to")
                      }
                    }}
                    title={pendingComment ? `Insert to reply to ${pendingComment.authorName}` : "No pending comments"}
                  >
                    <span className="text-base shrink-0">{template.icon}</span>
                    <span className="text-[10px] font-medium text-foreground max-w-[140px] truncate">
                      {template.label}
                    </span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

// ── Comment Card ─────────────────────────────────────────────

const QUICK_REPLY_TEMPLATES = [
  { label: "Thank you for your interest!", text: "Thank you so much for your interest! We'd love to help you. Please feel free to message us for more details or to place an order." },
  { label: "Price & availability", text: "Thanks for reaching out! The price is mentioned in the post. This item is currently in stock and ready to ship. Would you like to place an order?" },
  { label: "Call to action", text: "Hi there! Thanks for your comment. To place an order or learn more, please send us a message with your name, phone number, and delivery address." },
]

interface CommentCardProps {
  comment: Comment
  starRating: number
  onStarRatingChange: (rating: number) => void
  onAutoReply: (comment: Comment) => void
  onQuickReply: (comment: Comment, text: string) => void
  onMarkOrder: (comment: Comment) => void
  onCreateOrder: (comment: Comment) => void
  selectMode?: boolean
  isSelected?: boolean
  onToggleSelect?: (commentId: string) => void
}

function CommentCard({ comment, starRating, onStarRatingChange, onAutoReply, onQuickReply, onMarkOrder, onCreateOrder, selectMode, isSelected, onToggleSelect }: CommentCardProps) {
  const [expanded, setExpanded] = useState(false)
  const sentConf = sentimentConfig(comment.sentiment)
  const SentIcon = sentConf.icon
  const avatarColor = getAvatarColor(comment.authorName)
  const initial = getInitial(comment.authorName)
  const postTitle = comment.post?.title || "Unknown Post"
  const truncatedText =
    comment.content.length > 180
      ? comment.content.slice(0, 180) + "..."
      : comment.content

  return (
    <motion.div variants={cardHover} initial="rest" whileHover="hover">
      <Card className={`gap-0 group hover:border-emerald-500/20 transition-colors duration-300 overflow-hidden relative ${isSelected ? "border-emerald-500/50 bg-emerald-500/5" : ""}`}>
        {/* Auto-replied indicator stripe */}
        {comment.isAutoReplied && (
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
        )}
        {/* Order indicator stripe */}
        {comment.isOrder && (
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-amber-500 to-orange-500" />
        )}

        <CardContent className="p-4 space-y-3">
          {/* Author row */}
          <div className="flex items-start gap-3">
            {selectMode && onToggleSelect && (
              <div className="flex items-center pt-0.5 shrink-0">
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() => onToggleSelect(comment.id)}
                  className="h-4 w-4 data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600"
                />
              </div>
            )}
            <Avatar className={`h-10 w-10 border ${avatarColor}`}>
              <AvatarFallback className={`${avatarColor.split(" ").slice(1).join(" ")} text-xs font-bold`}>
                {initial}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold">{comment.authorName}</span>
                <span className="text-xs text-muted-foreground">
                  on <span className="font-medium text-foreground/70">{postTitle}</span>
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {formatRelativeTime(comment.createdAt)}
              </p>
            </div>
            <Badge variant="outline" className={`text-[10px] font-medium gap-1 shrink-0 ${sentConf.className}`}>
              <SentIcon className="h-3 w-3" />
              {sentConf.label}
            </Badge>
          </div>

          {/* Star rating row */}
          <div className="flex items-center gap-0.5 ml-13">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => onStarRatingChange(star)}
                className="p-0.5 hover:scale-110 transition-transform"
              >
                <Star
                  className={`h-3.5 w-3.5 ${
                    star <= starRating
                      ? "text-amber-400 fill-amber-400"
                      : "text-muted-foreground/30"
                  }`}
                />
              </button>
            ))}
            <span className="text-[10px] text-muted-foreground ml-1.5">
              {starRating}/5
            </span>
          </div>

          {/* Comment text */}
          <div className="ml-13 pl-0">
            <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
              {expanded ? comment.content : truncatedText}
            </p>
            {comment.content.length > 180 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-xs text-emerald-400 hover:text-emerald-300 mt-1 font-medium"
              >
                {expanded ? "Show less" : "Read more"}
              </button>
            )}
          </div>

          {/* Auto reply section */}
          {comment.isAutoReplied && comment.autoReplyText && (
            <div className="ml-13 pl-0">
              <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/15 p-3">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Bot className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">
                    Auto-Reply
                  </span>
                </div>
                <p className="text-xs text-foreground/80 leading-relaxed">{comment.autoReplyText}</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 ml-13 pl-0 flex-wrap">
            <Badge
              variant={comment.isOrder ? "default" : "outline"}
              className={`text-[10px] cursor-pointer transition-colors ${
                comment.isOrder
                  ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                  : "hover:bg-amber-500/10 hover:text-amber-400"
              }`}
              onClick={() => onMarkOrder(comment)}
            >
              <ShoppingCart className="h-3 w-3 mr-1" />
              {comment.isOrder ? "Order" : "Mark Order"}
            </Badge>

            {comment.isAutoReplied ? (
              <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Replied
              </Badge>
            ) : (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 text-[10px] gap-1 hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/20"
                    >
                      <Zap className="h-3 w-3" />
                      Quick Reply
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-64">
                    {QUICK_REPLY_TEMPLATES.map((template, idx) => (
                      <DropdownMenuItem
                        key={idx}
                        onClick={() => onQuickReply(comment, template.text)}
                        className="gap-2 cursor-pointer flex-col items-start py-2"
                      >
                        <span className="text-xs font-medium text-foreground">{template.label}</span>
                        <span className="text-[10px] text-muted-foreground line-clamp-2 leading-snug">{template.text.slice(0, 80)}...</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 text-[10px] gap-1 hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/20"
                  onClick={() => onAutoReply(comment)}
                >
                  <Reply className="h-3 w-3" />
                  Auto Reply
                </Button>
              </>
            )}

            <Button
              size="sm"
              variant="outline"
              className="h-6 text-[10px] gap-1 hover:bg-sky-500/10 hover:text-sky-400 hover:border-sky-500/20"
              onClick={() => onCreateOrder(comment)}
            >
              <Package className="h-3 w-3" />
              Create Order
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Auto Reply Dialog ────────────────────────────────────────

interface AutoReplyDialogProps {
  comment: Comment | null
  open: boolean
  onClose: () => void
  initialReplyText?: string
}

function AutoReplyDialog({ comment, open, onClose, initialReplyText }: AutoReplyDialogProps) {
  const [replyText, setReplyText] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (comment && open) {
      setReplyText(initialReplyText || "")
    }
  }, [comment, open, initialReplyText])

  const handleSendReply = async () => {
    if (!comment || !replyText.trim()) return
    setLoading(true)
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reply",
          commentId: comment.id,
          replyText: replyText.trim(),
        }),
      })
      if (!res.ok) throw new Error("Failed to send reply")
      toast.success("Reply sent successfully!")
      onClose()
    } catch {
      toast.error("Failed to send reply")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-emerald-400" />
            Auto-Reply to Comment
          </DialogTitle>
          <DialogDescription>
            Compose a reply for this comment
          </DialogDescription>
        </DialogHeader>

        {comment && (
          <div className="space-y-4">
            {/* Original comment context */}
            <div className="rounded-lg bg-muted/50 border border-border/50 p-3">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-xs font-semibold">{comment.authorName}</span>
                <Badge variant="outline" className="text-[10px]">
                  {sentimentConfig(comment.sentiment).label}
                </Badge>
              </div>
              <p className="text-sm text-foreground/80">&quot;{comment.content}&quot;</p>
              <p className="text-[10px] text-muted-foreground mt-1">
                on <span className="font-medium">{comment.post?.title || "Unknown Post"}</span> · {formatRelativeTime(comment.createdAt)}
              </p>
            </div>

            {/* Reply textarea */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">Reply Message</Label>
              <Textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Type your reply or use AI-generated reply..."
                className="min-h-[100px] text-sm"
              />
            </div>

            {/* AI Generate Reply */}
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2 text-xs"
              disabled={loading}
              onClick={async () => {
                setLoading(true)
                try {
                  const res = await fetch("/api/comments", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      action: "reply",
                      commentId: comment.id,
                    }),
                  })
                  if (!res.ok) throw new Error("Failed")
                  const data = await res.json()
                  setReplyText(data.autoReplyText || "")
                  toast.success("AI reply generated!")
                } catch {
                  toast.error("Failed to generate AI reply")
                } finally {
                  setLoading(false)
                }
              }}
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              Generate AI Reply
            </Button>
          </div>
        )}

        <DialogFooter className="gap-2">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            size="sm"
            className="gap-1.5"
            onClick={handleSendReply}
            disabled={loading || !replyText.trim()}
          >
            <Send className="h-3.5 w-3.5" />
            Send Reply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Create Order Dialog ──────────────────────────────────────

interface CreateOrderDialogProps {
  comment: Comment | null
  open: boolean
  onClose: () => void
}

function CreateOrderDialog({ comment, open, onClose }: CreateOrderDialogProps) {
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  const [customerAddress, setCustomerAddress] = useState("")
  const [note, setNote] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (comment && open) {
      setCustomerName(comment.authorName)
      setCustomerPhone("")
      setCustomerAddress("")
      setNote(`From comment: ${comment.content.slice(0, 100)}`)
    }
  }, [comment, open])

  const handleSubmit = async () => {
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      toast.error("Please fill in all required fields")
      return
    }
    setLoading(true)
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_order",
          commentId: comment?.id,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerAddress: customerAddress.trim(),
          note: note.trim(),
        }),
      })
      if (!res.ok) throw new Error("Failed to create order")
      toast.success("Order created successfully!")
      onClose()
    } catch {
      toast.error("Failed to create order")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-emerald-400" />
            Create Order from Comment
          </DialogTitle>
          <DialogDescription>
            Create a new order based on this comment inquiry
          </DialogDescription>
        </DialogHeader>

        {comment && (
          <div className="space-y-4">
            <div className="rounded-lg bg-muted/50 border border-border/50 p-3">
              <p className="text-sm text-foreground/80">&quot;{comment.content}&quot;</p>
              <p className="text-[10px] text-muted-foreground mt-1">
                — {comment.authorName}
              </p>
            </div>

            <div className="grid gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Customer Name *</Label>
                <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="h-9 text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Phone Number *</Label>
                <Input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="01XXXXXXXXX" className="h-9 text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Delivery Address *</Label>
                <Textarea value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} placeholder="Full delivery address" className="min-h-[60px] text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Note</Label>
                <Textarea value={note} onChange={(e) => setNote(e.target.value)} className="min-h-[60px] text-sm" />
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" className="gap-1.5" onClick={handleSubmit} disabled={loading}>
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Create Order
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Main Component ───────────────────────────────────────────

export function CommentsView() {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [sentimentFilter, setSentimentFilter] = useState("all")
  const [replyFilter, setReplyFilter] = useState("all")
  const [orderFilter, setOrderFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [priority, setPriority] = useState<Record<string, number>>({})
  const [autoReplyComment, setAutoReplyComment] = useState<Comment | null>(null)
  const [quickReplyText, setQuickReplyText] = useState("")
  const [createOrderComment, setCreateOrderComment] = useState<Comment | null>(null)
  const [selectMode, setSelectMode] = useState(false)
  const [selectedComments, setSelectedComments] = useState<Set<string>>(new Set())
  const [bulkActionLoading, setBulkActionLoading] = useState(false)

  const fetchComments = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/comments")
      if (!res.ok) throw new Error("Failed to fetch comments")
      const data = await res.json()
      setComments(data)
    } catch {
      toast.error("Failed to load comments")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchComments()
  }, [fetchComments])

  // Initialize random priority ratings for comments
  useEffect(() => {
    if (comments.length > 0 && Object.keys(priority).length === 0) {
      const init: Record<string, number> = {}
      comments.forEach((c) => {
        init[c.id] = Math.floor(Math.random() * 5) + 1
      })
      setPriority(init)
    }
  }, [comments, priority])

  const stats = useMemo(() => {
    const total = comments.length
    const autoReplied = comments.filter((c) => c.isAutoReplied).length
    const pending = total - autoReplied
    const positiveCount = comments.filter((c) => c.sentiment === "positive").length
    const neutralCount = comments.filter((c) => c.sentiment === "neutral").length
    const negativeCount = comments.filter((c) => c.sentiment === "negative").length
    return { total, autoReplied, pending, positiveCount, neutralCount, negativeCount }
  }, [comments])

  const filtered = useMemo(() => {
    let result = [...comments]

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (c) =>
          c.content.toLowerCase().includes(q) ||
          c.authorName.toLowerCase().includes(q) ||
          (c.post?.title || "").toLowerCase().includes(q)
      )
    }

    // Sentiment filter
    if (sentimentFilter !== "all") {
      result = result.filter((c) => c.sentiment === sentimentFilter)
    }

    // Reply filter
    if (replyFilter === "replied") {
      result = result.filter((c) => c.isAutoReplied)
    } else if (replyFilter === "not_replied") {
      result = result.filter((c) => !c.isAutoReplied)
    }

    // Order filter
    if (orderFilter === "orders") {
      result = result.filter((c) => c.isOrder)
    } else if (orderFilter === "non_orders") {
      result = result.filter((c) => !c.isOrder)
    }

    // Priority filter
    if (priorityFilter === "high") {
      result = result.filter((c) => (priority[c.id] || 0) >= 4)
    } else if (priorityFilter === "low") {
      result = result.filter((c) => (priority[c.id] || 0) <= 3)
    }

    return result
  }, [comments, search, sentimentFilter, replyFilter, orderFilter])

  const activeFilterCount = [
    sentimentFilter !== "all",
    replyFilter !== "all",
    orderFilter !== "all",
    priorityFilter !== "all",
  ].filter(Boolean).length

  const toggleSelect = useCallback((commentId: string) => {
    setSelectedComments((prev) => {
      const next = new Set(prev)
      if (next.has(commentId)) {
        next.delete(commentId)
      } else {
        next.add(commentId)
      }
      return next
    })
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedComments(new Set())
  }, [])

  const handleReplyAll = async () => {
    if (selectedComments.size === 0) return
    setBulkActionLoading(true)
    const selected = comments.filter((c) => selectedComments.has(c.id) && !c.isAutoReplied)
    if (selected.length === 0) {
      toast.info("All selected comments are already replied to")
      setBulkActionLoading(false)
      return
    }
    const results = await Promise.allSettled(
      selected.map((c) =>
        fetch("/api/comments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "reply", commentId: c.id }),
        }).then((res) => {
          if (!res.ok) throw new Error("Failed")
          return res.json()
        })
      )
    )
    const succeeded = results.filter((r) => r.status === "fulfilled").length
    const failed = results.filter((r) => r.status === "rejected").length
    if (succeeded > 0) toast.success(`Replied to ${succeeded} comment${succeeded > 1 ? "s" : ""}`)
    if (failed > 0) toast.error(`Failed to reply to ${failed} comment${failed > 1 ? "s" : ""}`)
    if (succeeded > 0) fetchComments()
    setBulkActionLoading(false)
    clearSelection()
  }

  const handleMarkAllOrders = async () => {
    if (selectedComments.size === 0) return
    setBulkActionLoading(true)
    const selected = comments.filter((c) => selectedComments.has(c.id) && !c.isOrder)
    if (selected.length === 0) {
      toast.info("All selected comments are already marked as orders")
      setBulkActionLoading(false)
      return
    }
    const results = await Promise.allSettled(
      selected.map((c) =>
        fetch(`/api/comments?id=${c.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isOrder: true }),
        }).then((res) => {
          if (!res.ok) throw new Error("Failed")
          return res.json()
        })
      )
    )
    const succeeded = results.filter((r) => r.status === "fulfilled").length
    const failed = results.filter((r) => r.status === "rejected").length
    if (succeeded > 0) toast.success(`Marked ${succeeded} comment${succeeded > 1 ? "s" : ""} as orders`)
    if (failed > 0) toast.error(`Failed to mark ${failed} comment${failed > 1 ? "s" : ""}`)
    if (succeeded > 0) fetchComments()
    setBulkActionLoading(false)
    clearSelection()
  }

  const handleMarkOrder = async (comment: Comment) => {
    if (comment.isAutoReplied) return
    try {
      const res = await fetch(`/api/comments?id=${comment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isOrder: !comment.isOrder }),
      })
      if (!res.ok) throw new Error("Failed to update")
      setComments((prev) =>
        prev.map((c) => (c.id === comment.id ? { ...c, isOrder: !c.isOrder } : c))
      )
      toast.success(comment.isOrder ? "Removed order flag" : "Marked as order")
    } catch {
      toast.error("Failed to update comment")
    }
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      {loading ? (
        <HeaderSkeleton />
      ) : (
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10">
              <MessageSquare className="h-5 w-5 text-sky-400" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-balance">Comments</h1>
              <p className="text-xs text-muted-foreground">
                Manage and auto-reply to Facebook comments
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-[10px] font-normal gap-1">
              <MessageSquare className="h-3 w-3" />
              {stats.total}
            </Badge>
            <Badge variant="secondary" className="text-[10px] font-normal gap-1 bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="h-3 w-3" />
              {stats.autoReplied} Replied
            </Badge>
            <Badge variant="secondary" className="text-[10px] font-normal gap-1 bg-amber-500/10 text-amber-400">
              <Clock className="h-3 w-3" />
              {stats.pending} Pending
            </Badge>
            <Button variant="ghost" size="icon" className={`h-8 w-8 ${selectMode ? "bg-emerald-500/10 text-emerald-400" : ""}`} onClick={() => { setSelectMode(!selectMode); clearSelection() }}>
              <CheckSquare className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={fetchComments}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      )}

      {/* Sentiment Analytics Summary */}
      {!loading && comments.length > 0 && (
        <SentimentSummary
          positiveCount={stats.positiveCount}
          neutralCount={stats.neutralCount}
          negativeCount={stats.negativeCount}
          total={stats.total}
        />
      )}

      {/* Filter bar */}

      {loading ? (
        <FilterBarSkeleton />
      ) : (
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search comments..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 pl-9 text-sm"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2 top-2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <Select value={sentimentFilter} onValueChange={setSentimentFilter}>
            <SelectTrigger className="h-9 w-36 text-xs">
              <Filter className="h-3.5 w-3.5 mr-1.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sentiments</SelectItem>
              <SelectItem value="positive">Positive</SelectItem>
              <SelectItem value="negative">Negative</SelectItem>
              <SelectItem value="neutral">Neutral</SelectItem>
            </SelectContent>
          </Select>
          <Select value={replyFilter} onValueChange={setReplyFilter}>
            <SelectTrigger className="h-9 w-36 text-xs">
              <Reply className="h-3.5 w-3.5 mr-1.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Replies</SelectItem>
              <SelectItem value="replied">Replied</SelectItem>
              <SelectItem value="not_replied">Not Replied</SelectItem>
            </SelectContent>
          </Select>
          <Select value={orderFilter} onValueChange={setOrderFilter}>
            <SelectTrigger className="h-9 w-36 text-xs">
              <ShoppingCart className="h-3.5 w-3.5 mr-1.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Comments</SelectItem>
              <SelectItem value="orders">Order Comments</SelectItem>
              <SelectItem value="non_orders">Non-order</SelectItem>
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="h-9 w-36 text-xs">
              <Star className="h-3.5 w-3.5 mr-1.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="high">High (4-5 stars)</SelectItem>
              <SelectItem value="low">Low (1-3 stars)</SelectItem>
            </SelectContent>
          </Select>
          {activeFilterCount > 0 && (
            <button
              onClick={() => {
                setSentimentFilter("all")
                setReplyFilter("all")
                setOrderFilter("all")
                setPriorityFilter("all")
              }}
              className="text-xs text-emerald-400 hover:text-emerald-300 whitespace-nowrap"
            >
              Clear all
            </button>
          )}
        </motion.div>
      )}

      {/* Quick Reply Templates Bar */}
      {!loading && comments.length > 0 && (
        <QuickRepliesBar
          comments={filtered}
          onInsertTemplate={(comment, text) => {
            setQuickReplyText(text)
            setAutoReplyComment(comment)
          }}
        />
      )}

      {/* Comments list */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <CommentCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div variants={itemVariants}>
          <Card className="gap-4">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="h-12 w-12 rounded-full bg-muted/50 flex items-center justify-center mb-3 empty-float">
                <MessageSquare className="h-5 w-5 text-muted-foreground" />
              </div>
              <h3 className="text-sm font-semibold">No comments found</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {comments.length === 0
                  ? "Comments will appear here once your posts receive engagement"
                  : "Try adjusting your filters"}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((comment) => (
              <motion.div key={comment.id} variants={itemVariants} layout>
                <CommentCard
                  comment={comment}
                  starRating={priority[comment.id] || 0}
                  onStarRatingChange={(rating) => setPriority((prev) => ({ ...prev, [comment.id]: rating }))}
                  onAutoReply={(c) => { setQuickReplyText(""); setAutoReplyComment(c) }}
                  onQuickReply={(c, text) => { setQuickReplyText(text); setAutoReplyComment(c) }}
                  onMarkOrder={handleMarkOrder}
                  onCreateOrder={setCreateOrderComment}
                  selectMode={selectMode}
                  isSelected={selectedComments.has(comment.id)}
                  onToggleSelect={toggleSelect}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Dialogs */}
      <AutoReplyDialog
        comment={autoReplyComment}
        open={!!autoReplyComment}
        onClose={() => { setAutoReplyComment(null); setQuickReplyText("") }}
        initialReplyText={quickReplyText}
      />
      <CreateOrderDialog
        comment={createOrderComment}
        open={!!createOrderComment}
        onClose={() => setCreateOrderComment(null)}
      />

      {/* Floating Bulk Action Bar */}
      <AnimatePresence>
        {selectMode && selectedComments.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600/95 backdrop-blur-xl border border-emerald-500/30 shadow-xl shadow-emerald-500/20">
              <span className="text-sm font-semibold text-white mr-1">
                {selectedComments.size} selected
              </span>
              <Separator orientation="vertical" className="h-6 w-px bg-emerald-400/30" />
              <Button
                size="sm"
                variant="ghost"
                className="h-8 text-xs font-medium gap-1.5 text-white hover:bg-white/15 hover:text-white"
                onClick={handleReplyAll}
                disabled={bulkActionLoading}
              >
                {bulkActionLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Reply All
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 text-xs font-medium gap-1.5 text-white hover:bg-white/15 hover:text-white"
                onClick={handleMarkAllOrders}
                disabled={bulkActionLoading}
              >
                {bulkActionLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShoppingCart className="h-3.5 w-3.5" />}
                Mark as Orders
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 text-xs font-medium gap-1.5 text-white/70 hover:bg-white/15 hover:text-white"
                onClick={clearSelection}
              >
                <XCircle className="h-3.5 w-3.5" />
                Clear
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
