"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import {
  Package,
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  ImageIcon,
  AlertTriangle,
  MoreHorizontal,
  Filter,
  Loader2,
  X,
  LayoutGrid,
  List,
  DollarSign,
  AlertOctagon,
  Ban,
  Copy,
  Minus,
  Warehouse,
  Tags,
  BarChart3,
  CheckSquare,
  Download,
} from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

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

interface ProductFormData {
  name: string
  description: string
  price: string
  currency: string
  category: string
  imageUrl: string
  stockQuantity: string
}

const EMPTY_FORM: ProductFormData = {
  name: "",
  description: "",
  price: "",
  currency: "BDT",
  category: "",
  imageUrl: "",
  stockQuantity: "",
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  BDT: "৳",
  USD: "$",
  EUR: "€",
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

const gridCardVariants = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    transition: { delay: i * 0.05, type: "spring", stiffness: 300, damping: 24 },
  }),
  exit: { opacity: 0, scale: 0.92, transition: { duration: 0.2 } },
}

// ── Helpers ────────────────────────────────────────────────────

function formatPrice(amount: number, currency: string): string {
  const symbol = CURRENCY_SYMBOLS[currency] || currency
  return `${symbol}${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

// ── Skeleton loaders ──────────────────────────────────────────

function FilterBarSkeleton() {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <Skeleton className="h-9 flex-1 rounded-md" />
      <Skeleton className="h-9 w-40 rounded-md" />
    </div>
  )
}

function TableSkeleton() {
  return (
    <div className="skeleton-shimmer-card shimmer overflow-hidden">
      <div className="p-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-5 w-16 rounded-md" />
        </div>
      </div>
      <div className="divide-y divide-border/30">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-3">
            <Skeleton className="h-9 w-9 rounded-lg shrink-0" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-5 w-16 rounded-md" />
            <Skeleton className="h-5 w-20 rounded-md" />
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-8 w-8 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Product Quick Stats Bar ────────────────────────────────────

interface ProductQuickStatsProps {
  products: Product[]
}

function ProductQuickStats({ products }: ProductQuickStatsProps) {
  const stats = useMemo(() => {
    const activeProducts = products.filter((p) => p.status === "active")
    const totalProducts = products.length
    const totalInventoryValue = activeProducts.reduce((sum, p) => sum + (p.price * p.stockQuantity), 0)
    const lowStockCount = activeProducts.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= 10).length
    const outOfStockCount = activeProducts.filter((p) => p.stockQuantity === 0).length
    return { totalProducts, totalInventoryValue, lowStockCount, outOfStockCount }
  }, [products])

  const cards = [
    {
      title: "Total Products",
      value: String(stats.totalProducts),
      icon: Package,
      iconBgClass: "bg-emerald-500/10 text-emerald-400",
      format: false,
    },
    {
      title: "Inventory Value",
      value: formatPrice(stats.totalInventoryValue, "BDT"),
      icon: DollarSign,
      iconBgClass: "bg-sky-500/10 text-sky-400",
      format: false,
    },
    {
      title: "Low Stock Alert",
      value: String(stats.lowStockCount),
      icon: AlertTriangle,
      iconBgClass: "bg-amber-500/10 text-amber-400",
      format: false,
    },
    {
      title: "Out of Stock",
      value: String(stats.outOfStockCount),
      icon: AlertOctagon,
      iconBgClass: "bg-rose-500/10 text-rose-400",
      format: false,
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
                <span className={`text-2xl font-bold tracking-tight stat-value text-emphasis`}>{card.value}</span>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </motion.div>
  )
}

// ── Sub-components ────────────────────────────────────────────

interface ProductDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  formData: ProductFormData
  setFormData: React.Dispatch<React.SetStateAction<ProductFormData>>
  onSubmit: () => void
  isEditing: boolean
  saving: boolean
}

function ProductDialog({
  open,
  onOpenChange,
  formData,
  setFormData,
  onSubmit,
  isEditing,
  saving,
}: ProductDialogProps) {
  const update = (field: keyof ProductFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Package className="h-4 w-4" />
            </div>
            {isEditing ? "Edit Product" : "Add New Product"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update product details below."
              : "Fill in the details to create a new product."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          {/* Product Name */}
          <div className="grid gap-2">
            <Label htmlFor="name">
              Product Name <span className="text-rose-400">*</span>
            </Label>
            <Input
              id="name"
              placeholder="e.g. Wireless Bluetooth Speaker"
              value={formData.name}
              onChange={(e) => update("name", e.target.value)}
              className="bg-background/50 input-glow"
            />
          </div>

          {/* Description */}
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Brief description of the product..."
              value={formData.description}
              onChange={(e) => update("description", e.target.value)}
              rows={3}
              className="bg-background/50 resize-none input-glow"
            />
          </div>

          {/* Price + Currency */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 grid gap-2">
              <Label htmlFor="price">
                Price <span className="text-rose-400">*</span>
              </Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={formData.price}
                onChange={(e) => update("price", e.target.value)}
                className="bg-background/50 input-glow"
              />
            </div>
            <div className="grid gap-2">
              <Label>Currency</Label>
              <Select
                value={formData.currency}
                onValueChange={(v) => update("currency", v)}
              >
                <SelectTrigger className="bg-background/50 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BDT">৳ BDT</SelectItem>
                  <SelectItem value="USD">$ USD</SelectItem>
                  <SelectItem value="EUR">€ EUR</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Category */}
          <div className="grid gap-2">
            <Label htmlFor="category">Category</Label>
            <Input
              id="category"
              placeholder="e.g. Electronics, Clothing"
              value={formData.category}
              onChange={(e) => update("category", e.target.value)}
              className="bg-background/50 input-glow"
            />
          </div>

          {/* Image URL */}
          <div className="grid gap-2">
            <Label htmlFor="imageUrl">Image URL</Label>
            <Input
              id="imageUrl"
              placeholder="https://example.com/image.jpg"
              value={formData.imageUrl}
              onChange={(e) => update("imageUrl", e.target.value)}
              className="bg-background/50 input-glow"
            />
          </div>

          {/* Stock Quantity */}
          <div className="grid gap-2">
            <Label htmlFor="stockQuantity">Stock Quantity</Label>
            <Input
              id="stockQuantity"
              type="number"
              min="0"
              step="1"
              placeholder="0"
              value={formData.stockQuantity}
              onChange={(e) => update("stockQuantity", e.target.value)}
              className="bg-background/50"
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
            disabled={saving || !formData.name.trim() || !formData.price}
            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : isEditing ? (
              "Update Product"
            ) : (
              "Add Product"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Category Filter Chips ──────────────────────────────────

const CATEGORY_COLORS = [
  "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  "bg-sky-500/15 text-sky-400 border-sky-500/30",
  "bg-violet-500/15 text-violet-400 border-violet-500/30",
  "bg-amber-500/15 text-amber-400 border-amber-500/30",
  "bg-rose-500/15 text-rose-400 border-rose-500/30",
  "bg-teal-500/15 text-teal-400 border-teal-500/30",
  "bg-orange-500/15 text-orange-400 border-orange-500/30",
  "bg-pink-500/15 text-pink-400 border-pink-500/30",
]

const CATEGORY_ACTIVE_COLORS = [
  "bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-500/30",
  "bg-sky-600 text-white border-sky-600 shadow-sm shadow-sky-500/30",
  "bg-violet-600 text-white border-violet-600 shadow-sm shadow-violet-500/30",
  "bg-amber-600 text-white border-amber-600 shadow-sm shadow-amber-500/30",
  "bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-500/30",
  "bg-teal-600 text-white border-teal-600 shadow-sm shadow-teal-500/30",
  "bg-orange-600 text-white border-orange-600 shadow-sm shadow-orange-500/30",
  "bg-pink-600 text-white border-pink-600 shadow-sm shadow-pink-500/30",
]

function CategoryChips({
  categories,
  categoryFilter,
  setCategoryFilter,
  products,
}: {
  categories: string[]
  categoryFilter: string
  setCategoryFilter: (c: string) => void
  products: Array<{ category: string | null }>
}) {
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    products.forEach((p) => {
      if (p.category && p.category.trim()) {
        const cat = p.category.trim()
        counts[cat] = (counts[cat] || 0) + 1
      }
    })
    return counts
  }, [products])

  if (categories.length === 0) return null

  return (
    <motion.div
      variants={itemVariants}
      className="flex flex-wrap gap-2"
    >
      {categories.map((cat, index) => {
        const isActive = categoryFilter === cat
        const colorIndex = index % CATEGORY_COLORS.length
        return (
          <motion.button
            key={cat}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.04, duration: 0.2 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() =>
              setCategoryFilter(isActive ? "all" : cat)
            }
            className={`
              inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium
              border transition-all duration-200 cursor-pointer
              ${isActive
                ? CATEGORY_ACTIVE_COLORS[colorIndex]
                : CATEGORY_COLORS[colorIndex] + " hover:scale-105"
              }
            `}
          >
            {cat}
            <span
              className={`
                inline-flex items-center justify-center h-4 min-w-[16px] px-1 rounded-full text-[10px] font-bold
                ${isActive ? "bg-white/20 text-white" : "bg-foreground/10 text-foreground/60"}
              `}
            >
              {categoryCounts[cat] || 0}
            </span>
          </motion.button>
        )
      })}
    </motion.div>
  )
}

// ── Category Breakdown Bar ────────────────────────────────

function CategoryBreakdown({
  products,
  categories,
}: {
  products: Array<{ category: string | null }>
  categories: string[]
}) {
  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {}
    products.forEach((p) => {
      if (p.category && p.category.trim()) {
        const cat = p.category.trim()
        counts[cat] = (counts[cat] || 0) + 1
      }
    })
    const total = Object.values(counts).reduce((a, b) => a + b, 0)
    return categories
      .map((cat) => ({
        name: cat,
        count: counts[cat] || 0,
        percentage: total > 0 ? ((counts[cat] || 0) / total) * 100 : 0,
      }))
      .sort((a, b) => b.count - a.count)
  }, [products, categories])

  if (categories.length === 0) return null

  const barColors = [
    "bg-emerald-500",
    "bg-sky-500",
    "bg-violet-500",
    "bg-amber-500",
    "bg-rose-500",
    "bg-teal-500",
    "bg-orange-500",
    "bg-pink-500",
  ]

  return (
    <motion.div variants={itemVariants}>
      <Card className="glow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-emerald-400" />
            Products by Category
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Combined horizontal bar */}
          <div className="flex h-3 rounded-full overflow-hidden bg-muted/50">
            {categoryData.map((cat, index) => (
              <motion.div
                key={cat.name}
                className={`${barColors[index % barColors.length]} relative group/bar`}
                initial={{ width: 0 }}
                animate={{ width: `${cat.percentage}%` }}
                transition={{ duration: 0.8, delay: index * 0.1, ease: "easeOut" }}
                style={{ minWidth: cat.count > 0 ? "4px" : "0px" }}
              >
                {/* Tooltip on hover */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded-md bg-popover border border-border shadow-lg text-[10px] whitespace-nowrap opacity-0 group-hover/bar:opacity-100 transition-opacity pointer-events-none z-10">
                  {cat.name}: {cat.count} ({Math.round(cat.percentage)}%)
                </div>
              </motion.div>
            ))}
          </div>
          {/* Legend */}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {categoryData.map((cat, index) => (
              <div key={cat.name} className="flex items-center gap-1.5 text-xs">
                <div
                  className={`h-2.5 w-2.5 rounded-sm ${barColors[index % barColors.length]}`}
                />
                <span className="text-muted-foreground">{cat.name}</span>
                <span className="font-semibold text-foreground">{cat.count}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Filter Bar ────────────────────────────────────────────

interface FilterBarProps {
  searchQuery: string
  setSearchQuery: (q: string) => void
  categoryFilter: string
  setCategoryFilter: (c: string) => void
  categories: string[]
  totalProducts: number
  filteredCount: number
}

function downloadCSV(headers: string[], rows: string[][], filename: string) {
  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row.map((cell) => {
        const escaped = String(cell).replace(/"/g, '""')
        return escaped.includes(',') || escaped.includes('"') || escaped.includes('\n')
          ? `"${escaped}"`
          : escaped
      }).join(",")
    ),
  ].join("\n")
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.setAttribute("href", url)
  link.setAttribute("download", filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function FilterBar({
  searchQuery,
  setSearchQuery,
  categoryFilter,
  setCategoryFilter,
  categories,
  totalProducts,
  filteredCount,
}: FilterBarProps) {
  return (
    <motion.div variants={itemVariants}>
      <div className="filter-bar flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-background/50 h-9 input-glow"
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
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-48 pl-9 bg-background/50 h-9 input-glow">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {searchQuery || categoryFilter !== "all" ? (
        <p className="text-xs text-muted-foreground mt-2">
          Showing {filteredCount} of {totalProducts} products
        </p>
      ) : null}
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
            <Package className="h-8 w-8 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">
              No products yet
            </h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
              Start building your product catalog by adding your first product. It&apos;s quick and easy.
            </p>
          </div>
          <Button
            onClick={onAdd}
            className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Add Your First Product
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
              No products found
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

interface ProductsTableProps {
  products: Product[]
  onEdit: (product: Product) => void
  onDuplicate: (product: Product) => void
  onDelete: (product: Product) => void
  onToggleStatus: (product: Product) => void
  onQuickStock: (productId: string, newStock: number) => void
  selectedProducts: Set<string>
  onSelectProduct: (productId: string) => void
  onSelectAll: () => void
  allSelected: boolean
}

function ProductsTable({
  products,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleStatus,
  onQuickStock,
  selectedProducts,
  onSelectProduct,
  onSelectAll,
  allSelected,
}: ProductsTableProps) {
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
                      checked={allSelected && products.length > 0}
                      onCheckedChange={onSelectAll}
                      className="h-4 w-4 data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600"
                    />
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Product
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Category
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Price
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Stock
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Status
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium">
                    Created
                  </TableHead>
                  <TableHead className="text-xs text-muted-foreground font-medium text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence mode="popLayout">
                  {products.map((product, i) => (
                    <motion.tr
                      key={product.id}
                      custom={i}
                      variants={rowVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className={`border-b border-border/30 table-row-hover ${selectedProducts.has(product.id) ? "bg-emerald-500/5" : ""}`}
                    >
                      {/* Checkbox */}
                      <TableCell className="w-10">
                        <Checkbox
                          checked={selectedProducts.has(product.id)}
                          onCheckedChange={() => onSelectProduct(product.id)}
                          className="h-4 w-4 data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600"
                        />
                      </TableCell>

                      {/* Product Name + Thumbnail */}
                      <TableCell>
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <div className="h-9 w-9 rounded-lg bg-muted/70 border border-border/50 shrink-0 flex items-center justify-center overflow-hidden">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement
                                  target.style.display = "none"
                                  const parent = target.parentElement
                                  if (parent) {
                                    parent.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-muted-foreground"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`
                                  }
                                }}
                              />
                            ) : (
                              <ImageIcon className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground truncate max-w-[220px]">
                              {product.name}
                            </p>
                            {product.description && (
                              <p className="text-xs text-muted-foreground truncate max-w-[220px] mt-0.5">
                                {product.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      {/* Category */}
                      <TableCell>
                        {product.category ? (
                          <Badge
                            variant="secondary"
                            className="text-[10px] font-medium bg-muted/70 text-muted-foreground border-border/50"
                          >
                            {product.category}
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground/50">—</span>
                        )}
                      </TableCell>

                      {/* Price */}
                      <TableCell>
                        <span className="text-sm font-semibold text-foreground">
                          {formatPrice(product.price, product.currency)}
                        </span>
                      </TableCell>

                      {/* Stock */}
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-foreground">
                            {product.stockQuantity}
                          </span>
                          {product.stockQuantity > 0 && product.stockQuantity <= 10 && (
                            <Badge
                              variant="outline"
                              className="text-[10px] font-medium gap-1 bg-amber-500/10 text-amber-400 border-amber-500/25"
                            >
                              <AlertTriangle className="h-3 w-3" />
                              Low
                            </Badge>
                          )}
                          {product.stockQuantity === 0 && (
                            <Badge
                              variant="outline"
                              className="text-[10px] font-medium gap-1 bg-rose-500/10 text-rose-400 border-rose-500/25"
                            >
                              <AlertTriangle className="h-3 w-3" />
                              Out
                            </Badge>
                          )}
                        </div>
                      </TableCell>

                      {/* Status */}
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`text-[10px] font-medium gap-1 ${
                            product.status === "active"
                              ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25"
                              : "bg-muted/50 text-muted-foreground border-border/50"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              product.status === "active"
                                ? "bg-emerald-400"
                                : "bg-muted-foreground/40"
                            }`}
                          />
                          {product.status === "active" ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>

                      {/* Created Date */}
                      <TableCell>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(product.createdAt)}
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
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem
                              onClick={() => onEdit(product)}
                              className="gap-2 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => onDuplicate(product)}
                              className="gap-2 cursor-pointer"
                            >
                              <Copy className="h-3.5 w-3.5" />
                              Duplicate
                            </DropdownMenuItem>
                            <QuickStockPopover product={product} onSave={onQuickStock} />
                            <DropdownMenuItem
                              onClick={() => onToggleStatus(product)}
                              className="gap-2 cursor-pointer"
                            >
                              {product.status === "active" ? (
                                <>
                                  <EyeOff className="h-3.5 w-3.5" />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <Eye className="h-3.5 w-3.5" />
                                  Activate
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => onDelete(product)}
                              className="gap-2 cursor-pointer text-rose-400 focus:text-rose-400 focus:bg-rose-500/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Product Grid Component ──────────────────────────────────────

interface ProductGridProps {
  products: Product[]
  onEdit: (product: Product) => void
  onDuplicate: (product: Product) => void
  onDelete: (product: Product) => void
  onToggleStatus: (product: Product) => void
  onQuickStock: (productId: string, newStock: number) => void
}

function ProductGrid({
  products,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleStatus,
  onQuickStock,
}: ProductGridProps) {
  return (
    <motion.div variants={itemVariants}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <AnimatePresence mode="popLayout">
          {products.map((product, i) => (
            <motion.div
              key={product.id}
              custom={i}
              variants={gridCardVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              layout
            >
              <Card className="glow-card gap-0 overflow-hidden group cursor-pointer relative h-full"
                onClick={() => onEdit(product)}
              >
                {/* Image / Placeholder */}
                <div className="aspect-[4/3] bg-muted/40 border-b border-border/40 relative overflow-hidden">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.style.display = "none"
                        const parent = target.parentElement
                        if (parent) {
                          const placeholder = parent.querySelector('.placeholder-icon')
                          if (placeholder) (placeholder as HTMLElement).style.display = "flex"
                        }
                      }}
                    />
                  ) : null}
                  <div className={`placeholder-icon absolute inset-0 flex items-center justify-center ${product.imageUrl ? 'hidden' : ''}`}>
                    <div className="flex items-center justify-center h-14 w-14 rounded-2xl bg-muted/70 border border-border/50">
                      <ImageIcon className="h-7 w-7 text-muted-foreground/60" />
                    </div>
                  </div>

                  {/* Status badge */}
                  <div className="absolute top-3 right-3">
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-medium gap-1 backdrop-blur-sm ${
                        product.status === "active"
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                          : "bg-muted/60 text-muted-foreground border-border/50"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          product.status === "active"
                            ? "bg-emerald-400"
                            : "bg-muted-foreground/40"
                        }`}
                      />
                      {product.status === "active" ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  {/* Stock warning badge */}
                  {product.stockQuantity > 0 && product.stockQuantity <= 10 && (
                    <div className="absolute top-3 left-3">
                      <Badge
                        variant="outline"
                        className="text-[10px] font-medium gap-1 bg-amber-500/20 text-amber-300 border-amber-500/30 backdrop-blur-sm"
                      >
                        <AlertTriangle className="h-3 w-3" />
                        Low Stock
                      </Badge>
                    </div>
                  )}
                  {product.stockQuantity === 0 && (
                    <div className="absolute top-3 left-3">
                      <Badge
                        variant="outline"
                        className="text-[10px] font-medium gap-1 bg-rose-500/20 text-rose-300 border-rose-500/30 backdrop-blur-sm"
                      >
                        <AlertTriangle className="h-3 w-3" />
                        Out of Stock
                      </Badge>
                    </div>
                  )}
                </div>

                {/* Content */}
                <CardContent className="p-4 space-y-3 flex-1 flex flex-col">
                  {/* Category badge */}
                  {product.category && (
                    <Badge
                      variant="secondary"
                      className="text-[10px] font-medium bg-muted/70 text-muted-foreground border-border/50 w-fit"
                    >
                      {product.category}
                    </Badge>
                  )}

                  {/* Product name */}
                  <h3 className="text-sm font-semibold text-foreground leading-tight line-clamp-2 min-h-[2.5rem]">
                    {product.name}
                  </h3>

                  {/* Description */}
                  {product.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  )}

                  {/* Spacer */}
                  <div className="flex-1" />

                  {/* Price and stock row */}
                  <div className="flex items-end justify-between pt-2 border-t border-border/40">
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Price</p>
                      <span className="text-base font-bold text-emerald-400">
                        {formatPrice(product.price, product.currency)}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground mb-0.5">Stock</p>
                      <span className={`text-sm font-semibold ${
                        product.stockQuantity === 0
                          ? "text-rose-400"
                          : product.stockQuantity <= 10
                            ? "text-amber-400"
                            : "text-foreground"
                      }`}>
                        {product.stockQuantity} units
                      </span>
                    </div>
                  </div>
                </CardContent>

                {/* Hover actions overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-background/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none group-hover:pointer-events-auto flex justify-end gap-2">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8 backdrop-blur-sm hover:bg-emerald-500/20 hover:text-emerald-400"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDuplicate(product)
                    }}
                    title="Duplicate product"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="h-8 w-8 backdrop-blur-sm hover:bg-emerald-500/20 hover:text-emerald-400"
                        onClick={(e) => {
                          e.stopPropagation()
                        }}
                      >
                        <Warehouse className="h-3.5 w-3.5" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-52 p-4" align="center">
                      <QuickStockPopoverInline product={product} onSave={onQuickStock} />
                    </PopoverContent>
                  </Popover>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8 backdrop-blur-sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleStatus(product)
                    }}
                  >
                    {product.status === "active" ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8 backdrop-blur-sm hover:bg-rose-500/20 hover:text-rose-400"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDelete(product)
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

// ── Quick Stock Popover ──────────────────────────────────────

interface QuickStockPopoverProps {
  product: Product
  onSave: (productId: string, newStock: number) => void
}

function QuickStockPopover({ product, onSave }: QuickStockPopoverProps) {
  const [stock, setStock] = useState(product.stockQuantity)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    onSave(product.id, stock)
    setTimeout(() => setSaving(false), 600)
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <DropdownMenuItem
          className="gap-2 cursor-pointer"
          onSelect={(e) => e.preventDefault()}
        >
          <Warehouse className="h-3.5 w-3.5" />
          Quick Stock
        </DropdownMenuItem>
      </PopoverTrigger>
      <PopoverContent className="w-52 p-4" align="end">
        <QuickStockPopoverInline product={product} onSave={onSave} />
      </PopoverContent>
    </Popover>
  )
}

function QuickStockPopoverInline({ product, onSave }: QuickStockPopoverProps) {
  const [stock, setStock] = useState(product.stockQuantity)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    onSave(product.id, stock)
    setTimeout(() => setSaving(false), 600)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex items-center justify-center h-6 w-6 rounded-md bg-emerald-500/10 text-emerald-400">
          <Warehouse className="h-3.5 w-3.5" />
        </div>
        <span className="text-xs font-semibold text-foreground">Quick Stock</span>
      </div>
      <div className="text-[11px] text-muted-foreground truncate">
        {product.name}
      </div>
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 shrink-0 rounded-lg border-border/60 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30"
          onClick={() => setStock((prev) => Math.max(0, prev - 1))}
          disabled={saving || stock <= 0}
        >
          <Minus className="h-3.5 w-3.5" />
        </Button>
        <span className="text-xl font-bold tabular-nums w-12 text-center">
          {stock}
        </span>
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 shrink-0 rounded-lg border-border/60 hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/30"
          onClick={() => setStock((prev) => prev + 1)}
          disabled={saving}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
      <Button
        onClick={handleSave}
        disabled={saving || stock === product.stockQuantity}
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm h-8 text-xs"
      >
        {saving ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          "Save"
        )}
      </Button>
    </div>
  )
}

// ── Delete Confirmation Dialog ─────────────────────────────────

interface DeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product | null
  onConfirm: () => void
  deleting: boolean
}

function DeleteDialog({
  open,
  onOpenChange,
  product,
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
            Delete Product
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete{" "}
            <span className="font-semibold text-foreground">
              &quot;{product?.name}&quot;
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

export function ProductsView() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [viewMode, setViewMode] = useState<"table" | "grid">("table")

  // Dialog states
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null)
  const [formData, setFormData] = useState<ProductFormData>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // ── Fetch products ───────────────────────────────────────────
  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/products")
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      const data = await res.json()
      setProducts(Array.isArray(data) ? data : data.products || [])
    } catch (err) {
      console.error("Failed to fetch products:", err)
      toast.error("Failed to load products")
    } finally {
      setLoading(false)
    }
  }, [])

  // ── Bulk selection state ──────────────────────────────────────
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set())
  const [bulkActionLoading, setBulkActionLoading] = useState(false)

  const toggleSelectProduct = useCallback((productId: string) => {
    setSelectedProducts((prev) => {
      const next = new Set(prev)
      if (next.has(productId)) {
        next.delete(productId)
      } else {
        next.add(productId)
      }
      return next
    })
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedProducts(new Set())
  }, [])

  const handleBulkActivate = async () => {
    if (selectedProducts.size === 0) return
    setBulkActionLoading(true)
    try {
      const results = await Promise.allSettled(
        Array.from(selectedProducts).map((id) =>
          fetch(`/api/products?id=${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "active" }),
          }).then((res) => {
            if (!res.ok) throw new Error("Failed")
            return res.json()
          })
        )
      )
      const succeeded = results.filter((r) => r.status === "fulfilled").length
      const failed = results.filter((r) => r.status === "rejected").length
      if (succeeded > 0) toast.success(`Activated ${succeeded} product${succeeded > 1 ? "s" : ""}`)
      if (failed > 0) toast.error(`Failed to activate ${failed} product${failed > 1 ? "s" : ""}`)
      if (succeeded > 0) fetchProducts()
      clearSelection()
    } catch {
      toast.error("Bulk action failed")
    } finally {
      setBulkActionLoading(false)
    }
  }

  const handleBulkDeactivate = async () => {
    if (selectedProducts.size === 0) return
    setBulkActionLoading(true)
    try {
      const results = await Promise.allSettled(
        Array.from(selectedProducts).map((id) =>
          fetch(`/api/products?id=${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "inactive" }),
          }).then((res) => {
            if (!res.ok) throw new Error("Failed")
            return res.json()
          })
        )
      )
      const succeeded = results.filter((r) => r.status === "fulfilled").length
      const failed = results.filter((r) => r.status === "rejected").length
      if (succeeded > 0) toast.success(`Deactivated ${succeeded} product${succeeded > 1 ? "s" : ""}`)
      if (failed > 0) toast.error(`Failed to deactivate ${failed} product${failed > 1 ? "s" : ""}`)
      if (succeeded > 0) fetchProducts()
      clearSelection()
    } catch {
      toast.error("Bulk action failed")
    } finally {
      setBulkActionLoading(false)
    }
  }

  const handleBulkDelete = async () => {
    if (selectedProducts.size === 0) return
    setBulkActionLoading(true)
    try {
      const results = await Promise.allSettled(
        Array.from(selectedProducts).map((id) =>
          fetch(`/api/products?id=${id}`, {
            method: "DELETE",
          }).then((res) => {
            if (!res.ok) throw new Error("Failed")
            return res.json()
          })
        )
      )
      const succeeded = results.filter((r) => r.status === "fulfilled").length
      const failed = results.filter((r) => r.status === "rejected").length
      if (succeeded > 0) toast.success(`Deleted ${succeeded} product${succeeded > 1 ? "s" : ""}`)
      if (failed > 0) toast.error(`Failed to delete ${failed} product${failed > 1 ? "s" : ""}`)
      if (succeeded > 0) fetchProducts()
      clearSelection()
    } catch {
      toast.error("Bulk delete failed")
    } finally {
      setBulkActionLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  // ── Derived data ─────────────────────────────────────────────
  const categories = useMemo(() => {
    const cats = new Set<string>()
    products.forEach((p) => {
      if (p.category && p.category.trim()) cats.add(p.category.trim())
    })
    return Array.from(cats).sort()
  }, [products])

  const filteredProducts = useMemo(() => {
    let result = products
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter((p) =>
        p.name.toLowerCase().includes(q)
      )
    }
    if (categoryFilter !== "all") {
      result = result.filter(
        (p) => p.category && p.category.trim() === categoryFilter
      )
    }
    return result
  }, [products, searchQuery, categoryFilter])

  const toggleSelectAll = useCallback(() => {
    setSelectedProducts((prev) => {
      if (prev.size === filteredProducts.length) {
        return new Set()
      }
      return new Set(filteredProducts.map((p) => p.id))
    })
  }, [filteredProducts])

  // ── Handlers ─────────────────────────────────────────────────
  const handleOpenAdd = () => {
    setEditingProduct(null)
    setFormData(EMPTY_FORM)
    setDialogOpen(true)
  }

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      description: product.description || "",
      price: String(product.price),
      currency: product.currency,
      category: product.category || "",
      imageUrl: product.imageUrl || "",
      stockQuantity: String(product.stockQuantity),
    })
    setDialogOpen(true)
  }

  const [isDuplicating, setIsDuplicating] = useState(false)

  const handleDuplicate = (product: Product) => {
    setEditingProduct(null)
    setIsDuplicating(true)
    setFormData({
      name: `${product.name} - Copy`,
      description: product.description || "",
      price: String(product.price),
      currency: product.currency,
      category: product.category || "",
      imageUrl: product.imageUrl || "",
      stockQuantity: String(product.stockQuantity),
    })
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.price) return
    setSaving(true)
    try {
      const body = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        price: parseFloat(formData.price),
        currency: formData.currency,
        category: formData.category.trim() || null,
        imageUrl: formData.imageUrl.trim() || null,
        stockQuantity: parseInt(formData.stockQuantity, 10) || 0,
      }

      if (editingProduct) {
        const res = await fetch(`/api/products?id=${editingProduct.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
        if (!res.ok) throw new Error("Failed to update product")
        toast.success("Product updated successfully")
      } else {
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
        if (!res.ok) throw new Error("Failed to create product")
        toast.success(isDuplicating ? "Product duplicated successfully" : "Product added successfully")
      }

      setDialogOpen(false)
      setEditingProduct(null)
      setFormData(EMPTY_FORM)
      setIsDuplicating(false)
      fetchProducts()
    } catch (err) {
      console.error("Failed to save product:", err)
      toast.error(
        editingProduct ? "Failed to update product" : "Failed to add product"
      )
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/products?id=${deletingProduct.id}`, {
        method: "DELETE",
      })
      if (!res.ok) throw new Error("Failed to delete product")
      toast.success("Product deleted successfully")
      setDeleteDialogOpen(false)
      setDeletingProduct(null)
      fetchProducts()
    } catch (err) {
      console.error("Failed to delete product:", err)
      toast.error("Failed to delete product")
    } finally {
      setDeleting(false)
    }
  }

  const handleToggleStatus = async (product: Product) => {
    const newStatus = product.status === "active" ? "inactive" : "active"
    try {
      const res = await fetch(`/api/products?id=${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) throw new Error("Failed to update status")
      toast.success(
        `Product ${newStatus === "active" ? "activated" : "deactivated"}`
      )
      fetchProducts()
    } catch (err) {
      console.error("Failed to toggle status:", err)
      toast.error("Failed to update product status")
    }
  }

  const handleQuickStock = async (productId: string, newStock: number) => {
    try {
      const res = await fetch(`/api/products?id=${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockQuantity: newStock }),
      })
      if (!res.ok) throw new Error("Failed to update stock")
      toast.success(`Stock updated to ${newStock}`)
      fetchProducts()
    } catch (err) {
      console.error("Failed to update stock:", err)
      toast.error("Failed to update stock")
    }
  }

  const handleClearFilters = () => {
    setSearchQuery("")
    setCategoryFilter("all")
  }

  // ── Loading state ────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <Skeleton className="h-6 w-28" />
          </div>
          <Skeleton className="h-9 w-32 rounded-md" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="gap-4 py-4">
              <CardHeader className="flex flex-row items-center justify-between pb-0 space-y-0">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-8 w-8 rounded-lg" />
              </CardHeader>
              <CardContent className="pt-0">
                <Skeleton className="h-7 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
        <FilterBarSkeleton />
        <TableSkeleton />
      </div>
    )
  }

  const hasNoProducts = products.length === 0
  const hasNoResults = !hasNoProducts && filteredProducts.length === 0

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
            <Package className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-balance">Products</h1>
            <Badge
              variant="secondary"
              className="text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
            >
              {products.length}
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* View mode toggle */}
          <div className="flex items-center rounded-lg border border-border/60 bg-muted/30 p-0.5">
            <Button
              variant="ghost"
              size="icon"
              className={`h-7 w-7 rounded-md transition-all ${
                viewMode === "table"
                  ? "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 hover:text-white"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
              }`}
              onClick={() => setViewMode("table")}
            >
              <List className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={`h-7 w-7 rounded-md transition-all ${
                viewMode === "grid"
                  ? "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 hover:text-white"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
              }`}
              onClick={() => setViewMode("grid")}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </Button>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              const headers = ["Name", "Category", "Price", "Stock", "Status", "SKU", "Created Date"]
              const rows = filteredProducts.map((p) => [
                p.name,
                p.category || "",
                formatPrice(p.price, p.currency),
                String(p.stockQuantity),
                p.status === "active" ? "Active" : "Inactive",
                `SKU-${p.id.slice(0, 8).toUpperCase()}`,
                formatDate(p.createdAt),
              ])
              downloadCSV(headers, rows, "products-export.csv")
              toast.success(`Exported ${filteredProducts.length} products to CSV`)
            }}
            className="shrink-0"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </Button>
          <Button
            onClick={handleOpenAdd}
            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex-1 sm:flex-none btn-cta-shine"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </div>
      </motion.div>

      {/* Filter Bar */}
      {!hasNoProducts && (
        <FilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          categories={categories}
          totalProducts={products.length}
          filteredCount={filteredProducts.length}
        />
      )}

      {/* Category Filter Chips */}
      {!hasNoProducts && categories.length > 0 && (
        <CategoryChips
          categories={categories}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          products={products}
        />
      )}

      {/* Product Quick Stats */}
      {!hasNoProducts && <ProductQuickStats products={products} />}

      {/* Category Breakdown */}
      {!hasNoProducts && categories.length > 1 && (
        <CategoryBreakdown
          products={products}
          categories={categories}
        />
      )}

      {/* Empty State */}
      {hasNoProducts && <EmptyState onAdd={handleOpenAdd} />}

      {/* No Results */}
      {hasNoResults && <NoResults onClear={handleClearFilters} />}

      {/* Products View (Table or Grid) */}
      {!hasNoProducts && !hasNoResults && (
        <AnimatePresence mode="wait">
          {viewMode === "table" ? (
            <motion.div
              key="table-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <ProductsTable
                products={filteredProducts}
                onEdit={handleOpenEdit}
                onDuplicate={handleDuplicate}
                onDelete={(p) => {
                  setDeletingProduct(p)
                  setDeleteDialogOpen(true)
                }}
                onToggleStatus={handleToggleStatus}
                onQuickStock={handleQuickStock}
                selectedProducts={selectedProducts}
                onSelectProduct={toggleSelectProduct}
                onSelectAll={toggleSelectAll}
                allSelected={selectedProducts.size === filteredProducts.length && filteredProducts.length > 0}
              />
            </motion.div>
          ) : (
            <motion.div
              key="grid-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <ProductGrid
                products={filteredProducts}
                onEdit={handleOpenEdit}
                onDuplicate={handleDuplicate}
                onDelete={(p) => {
                  setDeletingProduct(p)
                  setDeleteDialogOpen(true)
                }}
                onToggleStatus={handleToggleStatus}
                onQuickStock={handleQuickStock}
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Add/Edit Dialog */}
      <ProductDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
        isEditing={!!editingProduct}
        saving={saving}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        product={deletingProduct}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
      />

      {/* Bulk Action Floating Bar */}
      <AnimatePresence>
        {selectedProducts.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white shadow-lg shadow-emerald-500/30"
          >
            <span className="text-sm font-semibold mr-2">
              {selectedProducts.size} selected
            </span>
            <div className="w-px h-6 bg-emerald-500/50" />
            <Button
              size="sm"
              variant="secondary"
              className="h-8 text-xs bg-white/20 hover:bg-white/30 text-white border-0"
              onClick={handleBulkActivate}
              disabled={bulkActionLoading}
            >
              {bulkActionLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 mr-1" />
                  Activate All
                </>
              )}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="h-8 text-xs bg-white/20 hover:bg-white/30 text-white border-0"
              onClick={handleBulkDeactivate}
              disabled={bulkActionLoading}
            >
              {bulkActionLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5 mr-1" />
                  Deactivate
                </>
              )}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="h-8 text-xs bg-rose-500/60 hover:bg-rose-500/80 text-white border-0"
              onClick={handleBulkDelete}
              disabled={bulkActionLoading}
            >
              {bulkActionLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <>
                  <Trash2 className="h-3.5 w-3.5 mr-1" />
                  Delete
                </>
              )}
            </Button>
            <div className="w-px h-6 bg-emerald-500/50" />
            <Button
              size="sm"
              variant="ghost"
              className="h-8 text-xs text-white/80 hover:text-white hover:bg-white/10"
              onClick={clearSelection}
            >
              Clear
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
