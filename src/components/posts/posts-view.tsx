"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import ReactMarkdown from "react-markdown"
import {
  Sparkles,
  FileText,
  Copy,
  Edit,
  Trash2,
  Send,
  Eye,
  Plus,
  Loader2,
  ChevronDown,
  ChevronUp,
  Heart,
  MessageSquare,
  Share2,
  Rocket,
  Camera,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  MoreHorizontal,
  ThumbsUp,
  RefreshCw,
  Zap,
  Megaphone,
  Users,
  PartyPopper,
  Tag,
  Save,
  X,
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
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { Label } from "@/components/ui/label"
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

// ── Types ──────────────────────────────────────────────────────

interface Product {
  id: string
  name: string
  description: string | null
  price: number
  currency: string
  category: string | null
  imageUrl: string | null
  stockQuantity: number
  status: "active" | "inactive"
  createdAt: string
}

interface Post {
  id: string
  title: string
  content: string
  postType: string
  tone: string
  targetAudience: string | null
  productId: string | null
  productName: string | null
  status: "draft" | "published" | "scheduled" | "failed"
  likes: number
  comments: number
  shares: number
  createdAt: string
}

interface PostFormData {
  productId: string
  postType: string
  tone: string
  targetAudience: string
  keyPoints: string
  title: string
  content: string
}

const EMPTY_FORM: PostFormData = {
  productId: "",
  postType: "product_showcase",
  tone: "professional",
  targetAudience: "",
  keyPoints: "",
  title: "",
  content: "",
}

const POST_TYPES = [
  { value: "product_showcase", label: "Product Showcase", icon: Tag },
  { value: "promotional", label: "Promotional", icon: Megaphone },
  { value: "engagement", label: "Engagement", icon: Users },
  { value: "announcement", label: "Announcement", icon: Megaphone },
  { value: "sale_discount", label: "Sale / Discount", icon: PartyPopper },
]

const POST_TEMPLATES = [
  {
    name: "Product Launch",
    icon: Rocket,
    emoji: "🚀",
    content: "🚀 Introducing [Product Name]!\n\nWe're thrilled to announce our newest arrival. After months of research and development, we're bringing you a product that combines quality with affordability.\n\n✨ Key Features:\n• Premium quality materials\n• Affordable pricing\n• Fast nationwide delivery\n\n📦 Order now and get FREE shipping on your first purchase!\n\nDM us or comment below to place your order! 🔥",
  },
  {
    name: "Flash Sale",
    icon: Zap,
    emoji: "⚡",
    content: "⚡ FLASH SALE! [Product Name]\n\nFor a LIMITED TIME only:\n🔥 [X]% OFF\n💰 Only ৳[Price]\n\n⏰ Sale ends [Deadline]\n\nDon't miss out — tap 'Send Message' to order now! 🏃‍♂️\n\n#FlashSale #SpecialOffer #[ProductHashtag]",
  },
  {
    name: "Customer Review",
    icon: MessageSquare,
    emoji: "💬",
    content: "💬 What our customer says about [Product Name]:\n\n\"[Customer Testimonial - describe how the product exceeded expectations]\"\n\n⭐ Rating: 5/5 Stars\n\nJoin [X]+ happy customers who already made the switch!\n\n👍 Like this post if you want to try it too!\n📩 DM us to order",
  },
  {
    name: "Behind the Scenes",
    icon: Camera,
    emoji: "📸",
    content: "📸 Ever wondered how [Product Name] is made?\n\nTake a peek behind the scenes of our [workshop/factory/creative process)!\n\nFrom sourcing the finest materials to the final quality check, every step is handled with care and precision.\n\n✅ Handcrafted with love\n✅ Quality tested\n✅ Customer approved\n\nDrop a ❤️ if you appreciate quality products!",
  },
  {
    name: "Thank You",
    icon: Heart,
    emoji: "🙏",
    content: "🙏 Thank You for [X] Orders Today!\n\nWe're overwhelmed by your love and support! Every order means the world to our small business.\n\n📦 All orders are being processed\n🚚 Deliveries start tomorrow\n✅ Tracking numbers will be sent via inbox\n\nSpecial shoutout to our amazing customers — you make this possible! 🎉\n\n#ThankYou #CustomerLove #SmallBusiness",
  },
]

const TONES = [
  { value: "professional", label: "Professional" },
  { value: "casual", label: "Casual" },
  { value: "enthusiastic", label: "Enthusiastic" },
  { value: "urgent", label: "Urgent" },
  { value: "storytelling", label: "Storytelling" },
]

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

const cardHover = {
  rest: { scale: 1 },
  hover: { scale: 1.01, transition: { duration: 0.2, ease: "easeOut" } },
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

function postTypeConfig(type: string) {
  switch (type) {
    case "product":
    case "product_showcase":
      return {
        label: "Product Showcase",
        className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
        icon: Tag,
      }
    case "promotional":
      return {
        label: "Promotional",
        className: "bg-amber-500/15 text-amber-400 border-amber-500/25",
        icon: Megaphone,
      }
    case "engagement":
      return {
        label: "Engagement",
        className: "bg-violet-500/15 text-violet-400 border-violet-500/25",
        icon: Users,
      }
    case "announcement":
      return {
        label: "Announcement",
        className: "bg-sky-500/15 text-sky-400 border-sky-500/25",
        icon: Megaphone,
      }
    case "sale_discount":
      return {
        label: "Sale / Discount",
        className: "bg-rose-500/15 text-rose-400 border-rose-500/25",
        icon: PartyPopper,
      }
    default:
      return {
        label: type,
        className: "bg-muted/50 text-muted-foreground border-border/50",
        icon: FileText,
      }
  }
}

function statusConfig(status: string) {
  switch (status) {
    case "draft":
      return {
        label: "Draft",
        className: "bg-muted/50 text-muted-foreground border-border/50",
        icon: FileText,
      }
    case "published":
      return {
        label: "Published",
        className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
        icon: CheckCircle2,
      }
    case "scheduled":
      return {
        label: "Scheduled",
        className: "bg-amber-500/15 text-amber-400 border-amber-500/25",
        icon: Clock,
      }
    case "failed":
      return {
        label: "Failed",
        className: "bg-rose-500/15 text-rose-400 border-rose-500/25",
        icon: XCircle,
      }
    default:
      return {
        label: status,
        className: "bg-muted/50 text-muted-foreground border-border/50",
        icon: FileText,
      }
  }
}

function toneLabel(tone: string): string {
  return TONES.find((t) => t.value === tone)?.label ?? tone
}

// ── Skeleton loaders ──────────────────────────────────────────

function PostsGridSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="gap-4">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-5 w-16 rounded-md" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-3/4" />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-12" />
              </div>
              <Skeleton className="h-3 w-20" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function GeneratePanelSkeleton() {
  return (
    <Card className="gap-0 overflow-hidden">
      <CardContent className="p-6 space-y-4">
        <Skeleton className="h-9 w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-10 w-full" />
      </CardContent>
    </Card>
  )
}

// ── Empty State ────────────────────────────────────────────────

function EmptyState({ onGenerate }: { onGenerate: () => void }) {
  return (
    <motion.div
      variants={itemVariants}
      className="flex flex-col items-center justify-center py-16 md:py-24"
    >
      <div className="relative mb-8">
        <div className="flex items-center justify-center h-24 w-24 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/20 empty-float">
          <Sparkles className="h-10 w-10 text-amber-400" />
        </div>
        <div className="absolute -right-3 -top-3 h-8 w-8 rounded-full bg-amber-500/15 border border-amber-500/25 flex items-center justify-center">
          <Zap className="h-4 w-4 text-amber-400" />
        </div>
        <div className="absolute -left-2 -bottom-2 h-6 w-6 rounded-full bg-orange-500/15 border border-orange-500/25" />
      </div>

      <h3 className="text-lg font-semibold text-foreground mb-2">
        No Posts Yet
      </h3>
      <p className="text-sm text-muted-foreground text-center max-w-sm mb-6 leading-relaxed">
        Create your first AI-powered Facebook post. Select a product, choose a
        style, and let AI generate engaging content for your audience.
      </p>

      <Button
        onClick={onGenerate}
        className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white gap-2 px-5 shadow-lg shadow-amber-500/20"
      >
        <Sparkles className="h-4 w-4" />
        Generate Your First Post
      </Button>
    </motion.div>
  )
}

// ── Post Card ──────────────────────────────────────────────────

interface PostCardProps {
  post: Post
  onEdit: (post: Post) => void
  onDelete: (post: Post) => void
  onCopy: (content: string) => void
  onPublish: (post: Post) => void
}

function PostCard({ post, onEdit, onDelete, onCopy, onPublish }: PostCardProps) {
  const [expanded, setExpanded] = useState(false)
  const typeConf = postTypeConfig(post.postType)
  const statusConf = statusConfig(post.status)
  const TypeIcon = typeConf.icon

  const truncatedContent =
    post.content.length > 200 ? post.content.slice(0, 200) + "..." : post.content
  const displayContent = expanded ? post.content : truncatedContent

  return (
    <motion.div variants={cardHover} initial="rest" whileHover="hover">
      <Card className="gap-4 group hover:border-amber-500/20 transition-colors duration-300 overflow-hidden relative card-lift">
        {/* Status indicator stripe */}
        {post.status === "published" && (
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
        )}
        {post.status === "scheduled" && (
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-500 to-orange-500" />
        )}
        {post.status === "failed" && (
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-rose-500 to-red-500" />
        )}

        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-sm font-semibold leading-snug line-clamp-2">
                {post.title}
              </CardTitle>
              {post.productName && (
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <Tag className="h-3 w-3" />
                  {post.productName}
                </p>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Post type badge */}
              <Badge
                variant="outline"
                className={`text-[10px] font-medium gap-1 ${typeConf.className}`}
              >
                <TypeIcon className="h-3 w-3" />
                {typeConf.label}
              </Badge>
              {/* Status badge */}
              <Badge
                variant="outline"
                className={`text-[10px] font-medium gap-1 badge-animate ${statusConf.className}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    post.status === "published"
                      ? "bg-emerald-400"
                      : post.status === "scheduled"
                        ? "bg-amber-400"
                        : post.status === "failed"
                          ? "bg-rose-400"
                          : "bg-muted-foreground/50"
                  }`}
                />
                {statusConf.label}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {/* Post content */}
          <div className="relative">
            <div className="text-sm text-foreground/85 leading-relaxed prose prose-invert prose-sm max-w-none prose-p:my-1 prose-headings:my-2 prose-headings:text-foreground prose-strong:text-foreground prose-em:text-amber-300/80 prose-a:text-amber-400">
              <ReactMarkdown>{displayContent}</ReactMarkdown>
            </div>
            {post.content.length > 200 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-xs text-amber-400 hover:text-amber-300 transition-colors mt-1.5 flex items-center gap-1"
              >
                {expanded ? (
                  <>
                    <ChevronUp className="h-3 w-3" />
                    Show less
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3 w-3" />
                    Read more
                  </>
                )}
              </button>
            )}
          </div>

          {/* Tone badge */}
          <Badge
            variant="secondary"
            className="text-[10px] font-medium bg-muted/70 text-muted-foreground border-border/50"
          >
            Tone: {toneLabel(post.tone)}
          </Badge>

          <Separator />

          {/* Engagement stats + date */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <ThumbsUp className="h-3 w-3" />
                {post.likes}
              </span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <MessageSquare className="h-3 w-3" />
                {post.comments}
              </span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Share2 className="h-3 w-3" />
                {post.shares}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDate(post.createdAt)}
              </span>
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
              onClick={() => onCopy(post.content)}
            >
              <Copy className="h-3.5 w-3.5" />
              Copy
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(post)}
            >
              <Edit className="h-3.5 w-3.5" />
              Edit
            </Button>
            {post.status === "draft" && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2.5 text-xs gap-1.5 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                onClick={() => onPublish(post)}
              >
                <Send className="h-3.5 w-3.5" />
                Publish
              </Button>
            )}
            <div className="ml-auto">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:bg-muted/70"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Actions</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem
                    onClick={() => onCopy(post.content)}
                    className="gap-2 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy Content
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onEdit(post)}
                    className="gap-2 cursor-pointer"
                  >
                    <Edit className="h-3.5 w-3.5" />
                    Edit Post
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onPublish(post)}
                    className="gap-2 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Publish
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => onDelete(post)}
                    className="gap-2 cursor-pointer text-rose-400 focus:text-rose-400 focus:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Generate Post Panel ────────────────────────────────────────

interface GeneratePanelProps {
  products: Product[]
  open: boolean
  onToggle: () => void
  formData: PostFormData
  setFormData: React.Dispatch<React.SetStateAction<PostFormData>>
  onGenerate: () => void
  onSaveDraft: () => void
  onPublishNow: () => void
  generating: boolean
  saving: boolean
  generatedContent: string | null
}

function GeneratePanel({
  products,
  open,
  onToggle,
  formData,
  setFormData,
  onGenerate,
  onSaveDraft,
  onPublishNow,
  generating,
  saving,
  generatedContent,
}: GeneratePanelProps) {
  const update = (field: keyof PostFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <motion.div variants={itemVariants}>
      <Card className="gap-0 overflow-hidden border-amber-500/20 glow-card">
        {/* Header bar */}
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-between px-6 py-4 hover:bg-muted/30 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-gradient-to-br from-amber-500/15 to-orange-500/10 border border-amber-500/20">
              <Sparkles className="h-4.5 w-4.5 text-amber-400" />
            </div>
            <div className="text-left">
              <h2 className="text-sm font-semibold text-foreground">
                Create AI Post
              </h2>
              <p className="text-xs text-muted-foreground">
                Generate engaging Facebook content with AI
              </p>
            </div>
          </div>
          <motion.div
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="h-5 w-5 text-muted-foreground" />
          </motion.div>
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <Separator />
              <div className="p-6 space-y-5">
                {/* Select Product */}
                <div className="grid gap-2">
                  <Label className="text-xs font-medium">
                    Select Product
                  </Label>
                  <Select
                    value={formData.productId}
                    onValueChange={(v) => update("productId", v)}
                  >
                    <SelectTrigger className="bg-background/50 input-glow w-full">
                      <SelectValue placeholder="Choose a product..." />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          <span className="flex items-center gap-2">
                            <Tag className="h-3 w-3 text-muted-foreground" />
                            {product.name}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Post Type + Tone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label className="text-xs font-medium">Post Type</Label>
                    <Select
                      value={formData.postType}
                      onValueChange={(v) => update("postType", v)}
                    >
                      <SelectTrigger className="bg-background/50 input-glow w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {POST_TYPES.map((type) => {
                          const Icon = type.icon
                          return (
                            <SelectItem key={type.value} value={type.value}>
                              <span className="flex items-center gap-2">
                                <Icon className="h-3 w-3" />
                                {type.label}
                              </span>
                            </SelectItem>
                          )
                        })}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label className="text-xs font-medium">Tone</Label>
                    <Select
                      value={formData.tone}
                      onValueChange={(v) => update("tone", v)}
                    >
                      <SelectTrigger className="bg-background/50 input-glow w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TONES.map((tone) => (
                          <SelectItem key={tone.value} value={tone.value}>
                            {tone.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Target Audience */}
                <div className="grid gap-2">
                  <Label className="text-xs font-medium">Target Audience</Label>
                  <Input
                    placeholder="e.g. Young mothers in Dhaka, Tech enthusiasts, College students"
                    value={formData.targetAudience}
                    onChange={(e) => update("targetAudience", e.target.value)}
                    className="bg-background/50 h-9"
                  />
                </div>

                {/* Key Points */}
                <div className="grid gap-2">
                  <Label className="text-xs font-medium">
                    Key Points{" "}
                    <span className="text-muted-foreground font-normal">
                      (optional)
                    </span>
                  </Label>
                  <Textarea
                    placeholder="Any extra information to include in the post, e.g. special features, offers, or specific messaging..."
                    value={formData.keyPoints}
                    onChange={(e) => update("keyPoints", e.target.value)}
                    rows={3}
                    className="bg-background/50 resize-none"
                  />
                </div>

                {/* Generate Button */}
                <Button
                  onClick={onGenerate}
                  disabled={generating || !formData.productId}
                  className={`w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white gap-2 shadow-lg shadow-amber-500/20 h-10${generating ? " shimmer" : ""}`}
                >
                  {generating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating with AI...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate Post
                    </>
                  )}
                </Button>

                {/* Generated Post Preview */}
                <AnimatePresence>
                  {generatedContent && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ type: "spring", stiffness: 300, damping: 24 }}
                    >
                      <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center justify-center h-6 w-6 rounded-md bg-amber-500/15">
                              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                            </div>
                            <span className="text-xs font-semibold text-amber-400">
                              AI Generated Post
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-amber-400 hover:bg-amber-500/10"
                            onClick={() => {
                              navigator.clipboard.writeText(generatedContent)
                              toast.success("Post content copied to clipboard!")
                            }}
                          >
                            <Copy className="h-3.5 w-3.5" />
                            <span className="sr-only">Copy</span>
                          </Button>
                        </div>
                        <div className="text-sm text-foreground/85 leading-relaxed prose prose-invert prose-sm max-w-none prose-p:my-1 prose-headings:my-2 prose-headings:text-foreground prose-strong:text-foreground prose-em:text-amber-300/80 max-h-64 overflow-y-auto pr-1 custom-scrollbar scroll-area-smooth">
                          <ReactMarkdown>{generatedContent}</ReactMarkdown>
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <Button
                            onClick={onSaveDraft}
                            disabled={saving}
                            variant="outline"
                            className="flex-1 dark:bg-input/30 dark:border-input dark:hover:bg-input/50 gap-2"
                          >
                            {saving ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Save className="h-3.5 w-3.5" />
                            )}
                            Save Draft
                          </Button>
                          <Button
                            onClick={onPublishNow}
                            disabled={saving}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white gap-2 btn-cta-shine"
                          >
                            {saving ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Send className="h-3.5 w-3.5" />
                            )}
                            Publish Now
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  )
}

// ── Edit Post Dialog ───────────────────────────────────────────

interface EditPostDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  post: Post | null
  onSave: (title: string, content: string) => void
  saving: boolean
}

function EditPostDialog({
  open,
  onOpenChange,
  post,
  onSave,
  saving,
}: EditPostDialogProps) {
  const [title, setTitle] = useState(post?.title || "")
  const [content, setContent] = useState(post?.content || "")

  const handleSave = () => {
    if (!title.trim() || !content.trim()) {
      toast.error("Title and content are required")
      return
    }
    onSave(title.trim(), content.trim())
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-amber-500/10 text-amber-400">
              <Edit className="h-4 w-4" />
            </div>
            Edit Post
          </DialogTitle>
          <DialogDescription>
            Update the title and content of your post.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="edit-title">
              Title <span className="text-rose-400">*</span>
            </Label>
            <Input
              id="edit-title"
              placeholder="Post title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-background/50"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-content">
              Content <span className="text-rose-400">*</span>
            </Label>
            <Textarea
              id="edit-content"
              placeholder="Post content..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              className="bg-background/50 resize-none"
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
            onClick={handleSave}
            disabled={saving || !title.trim() || !content.trim()}
            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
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
  post: Post | null
  onConfirm: () => void
  deleting: boolean
}

function DeleteDialog({
  open,
  onOpenChange,
  post,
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
            Delete Post
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete{" "}
            <span className="font-semibold text-foreground">
              &quot;{post?.title}&quot;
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

// ── Main Component ─────────────────────────────────────────────

export function PostsView() {
  const [posts, setPosts] = useState<Post[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)

  // Panel state
  const [panelOpen, setPanelOpen] = useState(false)
  const [formData, setFormData] = useState<PostFormData>(EMPTY_FORM)
  const [generatedContent, setGeneratedContent] = useState<string | null>(null)

  // Templates section state
  const [templatesOpen, setTemplatesOpen] = useState(false)
  const generatePanelRef = useRef<HTMLDivElement>(null)

  // Dialog states
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [editingPost, setEditingPost] = useState<Post | null>(null)
  const [deletingPost, setDeletingPost] = useState<Post | null>(null)
  const [deleting, setDeleting] = useState(false)

  // ── Fetch posts and products ────────────────────────────────
  const fetchPosts = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/posts")
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      const data = await res.json()
      setPosts(Array.isArray(data) ? data : data.posts || [])
    } catch (err) {
      console.error("Failed to fetch posts:", err)
      toast.error("Failed to load posts")
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products")
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      const data = await res.json()
      setProducts(Array.isArray(data) ? data : data.products || [])
    } catch (err) {
      console.error("Failed to fetch products:", err)
    }
  }, [])

  useEffect(() => {
    fetchPosts()
    fetchProducts()
  }, [fetchPosts, fetchProducts])

  // ── Generate Post ───────────────────────────────────────────
  const handleGenerate = async () => {
    if (!formData.productId) {
      toast.error("Please select a product first")
      return
    }

    setGenerating(true)
    setGeneratedContent(null)

    try {
      const selectedProduct = products.find((p) => p.id === formData.productId)
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generate: true,
          productId: formData.productId,
          productName: selectedProduct?.name || null,
          postType: formData.postType,
          tone: formData.tone,
          targetAudience: formData.targetAudience.trim() || null,
          keyPoints: formData.keyPoints.trim() || null,
        }),
      })

      if (!res.ok) throw new Error("Failed to generate post")

      const data = await res.json()
      const content = data.content || data.post?.content || ""

      if (!content) {
        throw new Error("No content generated")
      }

      setGeneratedContent(content)
      setFormData((prev) => ({
        ...prev,
        title: data.title || data.post?.title || `AI Post - ${selectedProduct?.name || "Product"}`,
        content,
      }))

      toast.success("Post generated successfully!")
    } catch (err) {
      console.error("Failed to generate post:", err)
      toast.error("Failed to generate post. Please try again.")
    } finally {
      setGenerating(false)
    }
  }

  // ── Save Draft ──────────────────────────────────────────────
  const handleSaveDraft = async () => {
    if (!generatedContent && !formData.content) {
      toast.error("No content to save")
      return
    }

    setSaving(true)
    try {
      const selectedProduct = products.find((p) => p.id === formData.productId)
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generate: false,
          productId: formData.productId,
          productName: selectedProduct?.name || null,
          postType: formData.postType,
          tone: formData.tone,
          targetAudience: formData.targetAudience.trim() || null,
          title: formData.title,
          content: generatedContent || formData.content,
          status: "draft",
        }),
      })

      if (!res.ok) throw new Error("Failed to save draft")

      toast.success("Draft saved successfully!")
      setGeneratedContent(null)
      setFormData(EMPTY_FORM)
      fetchPosts()
    } catch (err) {
      console.error("Failed to save draft:", err)
      toast.error("Failed to save draft")
    } finally {
      setSaving(false)
    }
  }

  // ── Publish Now ─────────────────────────────────────────────
  const handlePublishNow = async () => {
    if (!generatedContent && !formData.content) {
      toast.error("No content to publish")
      return
    }

    setSaving(true)
    try {
      const selectedProduct = products.find((p) => p.id === formData.productId)
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generate: false,
          productId: formData.productId,
          productName: selectedProduct?.name || null,
          postType: formData.postType,
          tone: formData.tone,
          targetAudience: formData.targetAudience.trim() || null,
          title: formData.title,
          content: generatedContent || formData.content,
          status: "published",
        }),
      })

      if (!res.ok) throw new Error("Failed to publish post")

      toast.success("Post published successfully!")
      setGeneratedContent(null)
      setFormData(EMPTY_FORM)
      fetchPosts()
    } catch (err) {
      console.error("Failed to publish post:", err)
      toast.error("Failed to publish post")
    } finally {
      setSaving(false)
    }
  }

  // ── Copy Content ────────────────────────────────────────────
  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content).then(
      () => toast.success("Post content copied to clipboard!"),
      () => toast.error("Failed to copy content")
    )
  }

  // ── Edit Post ───────────────────────────────────────────────
  const handleEdit = (post: Post) => {
    setEditingPost(post)
    setEditDialogOpen(true)
  }

  const handleSaveEdit = async (title: string, content: string) => {
    if (!editingPost) return
    setSaving(true)
    try {
      const res = await fetch(`/api/posts?id=${editingPost.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      })
      if (!res.ok) throw new Error("Failed to update post")
      toast.success("Post updated successfully")
      setEditDialogOpen(false)
      setEditingPost(null)
      fetchPosts()
    } catch (err) {
      console.error("Failed to update post:", err)
      toast.error("Failed to update post")
    } finally {
      setSaving(false)
    }
  }

  // ── Delete Post ─────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deletingPost) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/posts?id=${deletingPost.id}`, {
        method: "DELETE",
      })
      if (!res.ok) throw new Error("Failed to delete post")
      toast.success("Post deleted successfully")
      setDeleteDialogOpen(false)
      setDeletingPost(null)
      fetchPosts()
    } catch (err) {
      console.error("Failed to delete post:", err)
      toast.error("Failed to delete post")
    } finally {
      setDeleting(false)
    }
  }

  // ── Publish existing post ───────────────────────────────────
  const handlePublish = async (post: Post) => {
    try {
      const res = await fetch(`/api/posts?id=${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "published" }),
      })
      if (!res.ok) throw new Error("Failed to publish post")
      toast.success("Post published successfully!")
      fetchPosts()
    } catch (err) {
      console.error("Failed to publish post:", err)
      toast.error("Failed to publish post")
    }
  }

  // ── Loading state ───────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <Skeleton className="h-6 w-40" />
          </div>
          <Skeleton className="h-9 w-28 rounded-md" />
        </div>
        <GeneratePanelSkeleton />
        <PostsGridSkeleton />
      </div>
    )
  }

  const hasNoPosts = posts.length === 0

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* ── Header ──────────────────────────────────────────── */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-gradient-to-br from-amber-500/15 to-orange-500/10 border border-amber-500/20">
              <Sparkles className="h-4.5 w-4.5 text-amber-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-balance">
                AI Post Generator
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Create AI-powered Facebook posts for your products
              </p>
            </div>
          </div>
        </div>
        <Button
          onClick={() => setPanelOpen(true)}
          className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white gap-2 shadow-lg shadow-amber-500/20 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          New Post
        </Button>
      </motion.div>

      {/* ── Creative Banner ──────────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-sky-600 via-sky-700 to-emerald-700 p-6 md:p-8">
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-sky-500/20 blur-2xl" />
          <div className="absolute -left-6 -bottom-6 h-32 w-32 rounded-full bg-emerald-400/15 blur-xl" />
          <div className="absolute right-1/4 top-1/3 h-20 w-20 rounded-full bg-emerald-500/10 blur-lg" />
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className="absolute h-1.5 w-1.5 rounded-full bg-white/50 pointer-events-none"
              style={{
                top: `${12 + (i * 15) % 72}%`,
                left: `${10 + (i * 14) % 80}%`,
                animation: `sparkle-float 3s ease-in-out ${i * 0.4}s infinite`,
              }}
            />
          ))}
          <div className="relative z-10 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sky-200">
              <Sparkles className="h-5 w-5" />
              <span className="text-sm font-medium">AI Content Studio</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white text-shadow-glow">
              Create Engaging Facebook Posts
            </h2>
            <p className="text-sky-200/90 text-sm font-medium">
              Generate AI-powered content for your audience. Choose a product, pick a style, and let AI craft the perfect post in seconds.
            </p>
          </div>
        </div>
      </motion.div>

      {/* ── Generate Post Panel ─────────────────────────────── */}
      <div ref={generatePanelRef}>
        <GeneratePanel
          products={products}
          open={panelOpen}
          onToggle={() => setPanelOpen(!panelOpen)}
          formData={formData}
          setFormData={setFormData}
          onGenerate={handleGenerate}
          onSaveDraft={handleSaveDraft}
          onPublishNow={handlePublishNow}
          generating={generating}
          saving={saving}
          generatedContent={generatedContent}
        />
      </div>

      {/* ── Post Templates ──────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <Card className="gap-0 overflow-hidden border-sky-500/20">
          <button
            onClick={() => setTemplatesOpen(!templatesOpen)}
            className="w-full flex items-center justify-between px-6 py-4 hover:bg-muted/30 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-gradient-to-br from-sky-500/15 to-blue-500/10 border border-sky-500/20 icon-glow">
                <FileText className="h-4.5 w-4.5 text-sky-400" />
              </div>
              <div className="text-left">
                <h2 className="text-sm font-semibold text-foreground">
                  Post Templates
                </h2>
                <p className="text-xs text-muted-foreground">
                  Start with a pre-built template for your post
                </p>
              </div>
            </div>
            <motion.div
              animate={{ rotate: templatesOpen ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="h-5 w-5 text-muted-foreground" />
            </motion.div>
          </button>

          <AnimatePresence>
            {templatesOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <Separator />
                <div className="p-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {POST_TEMPLATES.map((template) => {
                      const TIcon = template.icon
                      return (
                        <motion.div
                          key={template.name}
                          variants={itemVariants}
                          whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                        >
                          <Card className="gap-0 p-4 h-full flex flex-col hover:border-sky-500/20 transition-colors card-lift">
                            <div className="flex items-center gap-2.5 mb-2.5">
                              <span className="text-lg">{template.emoji}</span>
                              <div className="flex items-center justify-center h-7 w-7 rounded-md bg-sky-500/10">
                                <TIcon className="h-3.5 w-3.5 text-sky-400" />
                              </div>
                              <span className="text-xs font-semibold text-foreground">
                                {template.name}
                              </span>
                            </div>
                            <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2 flex-1 whitespace-pre-line">
                              {template.content}
                            </p>
                            <Button
                              variant="outline"
                              size="sm"
                              className="mt-3 h-7 text-[10px] gap-1.5 w-full hover:bg-sky-500/10 hover:text-sky-400 hover:border-sky-500/20"
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  keyPoints: template.content,
                                }))
                                if (!panelOpen) setPanelOpen(true)
                                setTimeout(() => {
                                  generatePanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
                                }, 100)
                                toast.success(`"${template.name}" template loaded!`)
                              }}
                            >
                              <Copy className="h-3 w-3" />
                              Use Template
                            </Button>
                          </Card>
                        </motion.div>
                      )
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>

      {/* ── Posts Stats ─────────────────────────────────────── */}
      {!hasNoPosts && (
        <motion.div variants={itemVariants}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                label: "Total Posts",
                value: posts.length,
                icon: FileText,
                color: "bg-amber-500/10 text-amber-400",
              },
              {
                label: "Published",
                value: posts.filter((p) => p.status === "published").length,
                icon: Send,
                color: "bg-emerald-500/10 text-emerald-400",
              },
              {
                label: "Drafts",
                value: posts.filter((p) => p.status === "draft").length,
                icon: FileText,
                color: "bg-muted/50 text-muted-foreground",
              },
              {
                label: "Total Likes",
                value: posts.reduce((sum, p) => sum + p.likes, 0).toLocaleString(),
                icon: Heart,
                color: "bg-rose-500/10 text-rose-400",
              },
            ].map((stat) => {
              const Icon = stat.icon
              return (
                <div
                  key={stat.label}
                  className="flex items-center gap-3 p-3 rounded-lg border bg-card/50 hover:bg-card transition-colors"
                >
                  <div
                    className={`flex items-center justify-center h-9 w-9 rounded-lg shrink-0 ${stat.color}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">
                      {stat.label}
                    </p>
                    <p className="text-lg font-bold tracking-tight leading-tight">
                      {stat.value}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>
      )}

      {/* ── Empty State ─────────────────────────────────────── */}
      {hasNoPosts && <EmptyState onGenerate={() => setPanelOpen(true)} />}

      {/* ── Posts Grid ──────────────────────────────────────── */}
      {!hasNoPosts && (
        <AnimatePresence mode="popLayout">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {posts.map((post) => (
              <motion.div
                key={post.id}
                variants={itemVariants}
                layout
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
              >
                <PostCard
                  post={post}
                  onEdit={handleEdit}
                  onDelete={(p) => {
                    setDeletingPost(p)
                    setDeleteDialogOpen(true)
                  }}
                  onCopy={handleCopy}
                  onPublish={handlePublish}
                />
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* ── Edit Dialog ─────────────────────────────────────── */}
      <EditPostDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        post={editingPost}
        onSave={handleSaveEdit}
        saving={saving}
      />

      {/* ── Delete Confirmation Dialog ──────────────────────── */}
      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        post={deletingPost}
        onConfirm={handleDelete}
        deleting={deleting}
      />
    </motion.div>
  )
}
