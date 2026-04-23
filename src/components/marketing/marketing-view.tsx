"use client"

import { useEffect, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import ReactMarkdown from "react-markdown"
import {
  Target,
  Sparkles,
  Eye,
  Archive,
  Copy,
  Trash2,
  Calendar,
  Users,
  Banknote,
  Loader2,
  AlertCircle,
  Plus,
  FileSearch,
  Search,
  FileEdit,
  Rocket,
  BarChart3,
  CheckCircle2,
  List,
  Clock,
  LayoutList,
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

// ── Types ──────────────────────────────────────────────────────

interface MarketingPlan {
  id: string
  title: string
  objective: string
  targetAudience: string
  budget: string
  duration: string
  status: "active" | "completed" | "archived"
  content: string
  createdAt: string
}

interface PlanFormData {
  title: string
  objective: string
  targetAudience: string
  budget: string
  duration: string
}

const EMPTY_FORM: PlanFormData = {
  title: "",
  objective: "",
  targetAudience: "",
  budget: "",
  duration: "1_month",
}

const DURATION_OPTIONS = [
  { value: "1_week", label: "1 Week" },
  { value: "2_weeks", label: "2 Weeks" },
  { value: "1_month", label: "1 Month" },
  { value: "3_months", label: "3 Months" },
  { value: "6_months", label: "6 Months" },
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

// ── Helpers ────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function durationLabel(value: string): string {
  return DURATION_OPTIONS.find((d) => d.value === value)?.label ?? value
}

function statusConfig(status: MarketingPlan["status"]) {
  switch (status) {
    case "active":
      return {
        label: "Active",
        className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
        dotClass: "bg-emerald-400",
      }
    case "completed":
      return {
        label: "Completed",
        className: "bg-amber-500/15 text-amber-400 border-amber-500/25",
        dotClass: "bg-amber-400",
      }
    case "archived":
      return {
        label: "Archived",
        className: "bg-muted/50 text-muted-foreground border-border/50",
        dotClass: "bg-muted-foreground/50",
      }
    default:
      return {
        label: status,
        className: "bg-muted/50 text-muted-foreground border-border/50",
        dotClass: "bg-muted-foreground/50",
      }
  }
}

// ── Skeleton loaders ──────────────────────────────────────────

function PlansGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="gap-4 card-lift">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-20 rounded-md" />
              </div>
              <Skeleton className="h-5 w-16 rounded-md" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-3/4" />
            <Separator />
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-8 w-8" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// ── Empty State ────────────────────────────────────────────────

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <motion.div
      variants={itemVariants}
      className="flex flex-col items-center justify-center py-16 md:py-24"
    >
      <div className="relative mb-8 empty-state-glow">
        <div className="flex items-center justify-center h-24 w-24 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/20 empty-float">
          <Target className="h-10 w-10 text-emerald-400" />
        </div>
        <div className="absolute -right-3 -top-3 h-8 w-8 rounded-full bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
          <Sparkles className="h-4 w-4 text-emerald-400" />
        </div>
        <div className="absolute -left-2 -bottom-2 h-6 w-6 rounded-full bg-amber-500/15 border border-amber-500/25" />
      </div>

      <h3 className="text-lg font-semibold text-foreground mb-2">
        No Marketing Plans Yet
      </h3>
      <p className="text-sm text-muted-foreground text-center max-w-sm mb-6 leading-relaxed">
        Create your first AI-powered marketing plan. Define your objectives,
        target audience, and budget to get a comprehensive strategy.
      </p>

      <Button
        onClick={onCreate}
        className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white gap-2 px-5 shadow-lg shadow-emerald-500/20 btn-cta-shine"
      >
        <Sparkles className="h-4 w-4" />
        Create Your First Plan
      </Button>
    </motion.div>
  )
}

// ── Plan Card ──────────────────────────────────────────────────

interface PlanCardProps {
  plan: MarketingPlan
  onPreview: (plan: MarketingPlan) => void
  onDuplicate: (plan: MarketingPlan) => void
  onArchive: (plan: MarketingPlan) => void
  onDelete: (plan: MarketingPlan) => void
}

function PlanCard({ plan, onPreview, onDuplicate, onArchive, onDelete }: PlanCardProps) {
  const statusConf = statusConfig(plan.status)

  return (
    <motion.div variants={itemVariants}>
      <Card className={`gap-4 group hover:border-emerald-500/20 transition-colors duration-300 overflow-hidden relative h-full flex flex-col card-lift${plan.status === "active" || plan.status === "completed" ? " gradient-border" : ""}`}>
        {/* Status indicator stripe */}
        {plan.status === "active" && (
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
        )}
        {plan.status === "completed" && (
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-500 to-orange-500" />
        )}

        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-sm font-semibold leading-snug line-clamp-2">
                {plan.title}
              </CardTitle>
            </div>
            <Badge
              variant="outline"
              className={`text-[10px] font-medium gap-1 shrink-0 ${statusConf.className}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusConf.dotClass}`} />
              {statusConf.label}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col gap-3">
          {/* Meta info */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3 text-amber-400" />
              <span className="truncate max-w-[140px]">{plan.targetAudience}</span>
            </span>
            <span className="flex items-center gap-1">
              <Banknote className="h-3 w-3 text-emerald-400" />
              {plan.budget}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3 text-teal-400" />
              {durationLabel(plan.duration)}
            </span>
          </div>

          {/* Objective preview */}
          {plan.objective && (
            <p className="text-xs text-muted-foreground/80 line-clamp-2 leading-relaxed">
              {plan.objective}
            </p>
          )}

          <div className="mt-auto" />

          <Separator />

          {/* Footer: date + actions */}
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formatDate(plan.createdAt)}
            </span>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-emerald-400 hover:bg-emerald-500/10"
                onClick={() => onPreview(plan)}
                title="Preview plan"
              >
                <Eye className="h-4 w-4" />
                <span className="sr-only">Preview</span>
              </Button>
              {plan.status !== "archived" && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-sky-400 hover:bg-sky-500/10"
                    onClick={() => onDuplicate(plan)}
                    title="Duplicate plan"
                  >
                    <Copy className="h-4 w-4" />
                    <span className="sr-only">Duplicate</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-amber-400 hover:bg-amber-500/10"
                    onClick={() => onArchive(plan)}
                    title="Archive plan"
                  >
                    <Archive className="h-4 w-4" />
                    <span className="sr-only">Archive</span>
                  </Button>
                </>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                onClick={() => onDelete(plan)}
                title="Delete plan"
              >
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Delete</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Timeline View ────────────────────────────────────────────

interface TimelineViewProps {
  plans: MarketingPlan[]
  onPreview: (plan: MarketingPlan) => void
  onDuplicate: (plan: MarketingPlan) => void
  onArchive: (plan: MarketingPlan) => void
  onDelete: (plan: MarketingPlan) => void
}

function TimelineView({ plans, onPreview, onDuplicate, onArchive, onDelete }: TimelineViewProps) {
  const sortedPlans = [...plans].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  return (
    <motion.div variants={itemVariants}>
      <div className="relative">
        {/* Vertical timeline line */}
        <div className="absolute left-4 md:left-1/2 md:-translate-x-px top-0 bottom-0 w-0.5 bg-gradient-to-b from-emerald-500/60 via-emerald-500/30 to-emerald-500/10" />

        <div className="space-y-6">
          {sortedPlans.map((plan, index) => {
            const statusConf = statusConfig(plan.status)
            const isLeft = index % 2 === 0

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, x: isLeft ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.12, type: "spring", stiffness: 300, damping: 24 }}
                className="relative flex items-start"
              >
                {/* Timeline dot */}
                <div className="absolute left-4 md:left-1/2 md:-translate-x-1/2 top-6 z-10">
                  <div className={`h-3.5 w-3.5 rounded-full border-2 ${
                    plan.status === "active"
                      ? "bg-emerald-500 border-emerald-400 shadow-md shadow-emerald-500/30"
                      : plan.status === "completed"
                        ? "bg-amber-500 border-amber-400"
                        : "bg-muted-foreground/30 border-muted-foreground/20"
                  }`} />
                </div>

                {/* Desktop: alternate left/right */}
                <div className={`hidden md:flex w-full ${isLeft ? "justify-start" : "justify-end"}`}>
                  <div className={`w-[calc(50%-24px)] ${isLeft ? "mr-auto ml-10 pl-0" : "ml-auto mr-10 pr-0"}`}>
                    <Card className={`group hover:border-emerald-500/20 transition-all duration-300 overflow-hidden card-lift cursor-pointer ${
                      plan.status === "active" ? "gradient-border" : ""
                    }`}
                      onClick={() => onPreview(plan)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(plan.createdAt)}
                          </span>
                          <Badge
                            variant="outline"
                            className={`text-[10px] font-medium gap-1 ${statusConf.className}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${statusConf.dotClass}`} />
                            {statusConf.label}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="text-[10px] font-medium bg-sky-500/15 text-sky-400 border-sky-500/25 ml-auto"
                          >
                            {durationLabel(plan.duration)}
                          </Badge>
                        </div>
                        <h3 className="text-sm font-semibold text-foreground line-clamp-1 mb-1">
                          {plan.title}
                        </h3>
                        {plan.objective && (
                          <p className="text-xs text-muted-foreground/80 line-clamp-2 leading-relaxed">
                            {plan.objective}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3 text-amber-400" />
                            {plan.targetAudience}
                          </span>
                          <span className="flex items-center gap-1">
                            <Banknote className="h-3 w-3 text-emerald-400" />
                            {plan.budget}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* Mobile: always right */}
                <div className="md:hidden ml-10 flex-1">
                  <Card className={`group hover:border-emerald-500/20 transition-all duration-300 overflow-hidden card-lift cursor-pointer ${
                    plan.status === "active" ? "gradient-border" : ""
                  }`}
                    onClick={() => onPreview(plan)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDate(plan.createdAt)}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[10px] font-medium gap-1 ${statusConf.className}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${statusConf.dotClass}`} />
                          {statusConf.label}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="text-[10px] font-medium bg-sky-500/15 text-sky-400 border-sky-500/25"
                        >
                          {durationLabel(plan.duration)}
                        </Badge>
                      </div>
                      <h3 className="text-sm font-semibold text-foreground line-clamp-1 mb-1">
                        {plan.title}
                      </h3>
                      {plan.objective && (
                        <p className="text-xs text-muted-foreground/80 line-clamp-2 leading-relaxed">
                          {plan.objective}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}

// ── Create Plan Dialog ─────────────────────────────────────────

interface CreatePlanDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  formData: PlanFormData
  setFormData: React.Dispatch<React.SetStateAction<PlanFormData>>
  onGenerate: () => void
  generating: boolean
}

function CreatePlanDialog({
  open,
  onOpenChange,
  formData,
  setFormData,
  onGenerate,
  generating,
}: CreatePlanDialogProps) {
  const update = (field: keyof PlanFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const isValid =
    formData.title.trim() &&
    formData.objective.trim() &&
    formData.targetAudience.trim() &&
    formData.budget.trim() &&
    formData.duration

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Sparkles className="h-4 w-4" />
            </div>
            Create Marketing Plan
          </DialogTitle>
          <DialogDescription>
            Define your campaign parameters and let AI generate a comprehensive
            marketing plan for your business.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          {/* Plan Title */}
          <div className="grid gap-2">
            <Label htmlFor="plan-title" className="text-xs font-medium">
              Plan Title <span className="text-rose-400">*</span>
            </Label>
            <Input
              id="plan-title"
              placeholder="e.g. Winter Collection Campaign"
              value={formData.title}
              onChange={(e) => update("title", e.target.value)}
              className="bg-background/50 h-9"
            />
          </div>

          {/* Objective/Goal */}
          <div className="grid gap-2">
            <Label htmlFor="plan-objective" className="text-xs font-medium">
              Objective / Goal <span className="text-rose-400">*</span>
            </Label>
            <Textarea
              id="plan-objective"
              placeholder="e.g. Increase sales of winter collection by 30%"
              value={formData.objective}
              onChange={(e) => update("objective", e.target.value)}
              rows={3}
              className="bg-background/50 resize-none"
            />
          </div>

          {/* Target Audience */}
          <div className="grid gap-2">
            <Label htmlFor="plan-audience" className="text-xs font-medium">
              Target Audience <span className="text-rose-400">*</span>
            </Label>
            <Input
              id="plan-audience"
              placeholder="e.g. Young professionals aged 25-35 in Dhaka"
              value={formData.targetAudience}
              onChange={(e) => update("targetAudience", e.target.value)}
              className="bg-background/50 h-9"
            />
          </div>

          {/* Budget + Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="plan-budget" className="text-xs font-medium">
                Budget <span className="text-rose-400">*</span>
              </Label>
              <Input
                id="plan-budget"
                placeholder="e.g. 5000 BDT"
                value={formData.budget}
                onChange={(e) => update("budget", e.target.value)}
                className="bg-background/50 h-9"
              />
            </div>

            <div className="grid gap-2">
              <Label className="text-xs font-medium">
                Duration <span className="text-rose-400">*</span>
              </Label>
              <Select
                value={formData.duration}
                onValueChange={(v) => update("duration", v)}
              >
                <SelectTrigger className="bg-background/50 input-glow w-full">
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  {DURATION_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={generating}
            className="dark:bg-input/30 dark:border-input dark:hover:bg-input/50"
          >
            Cancel
          </Button>
          <Button
            onClick={onGenerate}
            disabled={generating || !isValid}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white gap-2 shadow-sm"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Marketing Plan
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Plan Detail Dialog ─────────────────────────────────────────

interface PlanDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  plan: MarketingPlan | null
}

function PlanDetailDialog({ open, onOpenChange, plan }: PlanDetailDialogProps) {
  if (!plan) return null

  const statusConf = statusConfig(plan.status)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500/15 to-teal-500/10 border border-emerald-500/20 shrink-0">
                <Target className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <DialogTitle className="text-base">{plan.title}</DialogTitle>
                <DialogDescription className="mt-1">
                  AI-generated marketing plan
                </DialogDescription>
              </div>
            </div>
            <Badge
              variant="outline"
              className={`text-[10px] font-medium gap-1 shrink-0 ${statusConf.className}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusConf.dotClass}`} />
              {statusConf.label}
            </Badge>
          </div>
        </DialogHeader>

        {/* Plan metadata */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pb-1">
          <span className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-amber-400" />
            {plan.targetAudience}
          </span>
          <span className="flex items-center gap-1.5">
            <Banknote className="h-3.5 w-3.5 text-emerald-400" />
            {plan.budget}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-teal-400" />
            {durationLabel(plan.duration)}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(plan.createdAt)}
          </span>
        </div>

        {plan.objective && (
          <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/15 px-4 py-3">
            <p className="text-xs font-medium text-emerald-400 mb-1">Objective</p>
            <p className="text-sm text-foreground/85 leading-relaxed">
              {plan.objective}
            </p>
          </div>
        )}

        <Separator />

        {/* Full plan content */}
        <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar scroll-area-smooth">
          <div className="prose prose-invert prose-sm max-w-none prose-p:my-1.5 prose-headings:my-3 prose-headings:text-foreground prose-h1:text-lg prose-h2:text-base prose-h3:text-sm prose-strong:text-foreground prose-em:text-amber-300/80 prose-li:my-0.5 prose-ul:my-2 prose-ol:my-2 prose-blockquote:border-amber-500/30 prose-blockquote:text-foreground/80 prose-code:text-emerald-300 prose-pre:bg-muted/50 prose-a:text-emerald-400">
            <ReactMarkdown>{plan.content}</ReactMarkdown>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── Delete Confirmation Dialog ─────────────────────────────────

interface DeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  plan: MarketingPlan | null
  onConfirm: () => void
  deleting: boolean
}

function DeleteDialog({
  open,
  onOpenChange,
  plan,
  onConfirm,
  deleting,
}: DeleteDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-rose-500/10 text-rose-400">
              <Trash2 className="h-4 w-4" />
            </div>
            Delete Marketing Plan
          </AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete{" "}
            <span className="font-semibold text-foreground">
              &quot;{plan?.title}&quot;
            </span>
            ? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:gap-0">
          <AlertDialogCancel disabled={deleting}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault()
              onConfirm()
            }}
            disabled={deleting}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            {deleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-1" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

// ── Main Component ─────────────────────────────────────────────

export function MarketingView() {
  const [plans, setPlans] = useState<MarketingPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // View mode state
  const [viewMode, setViewMode] = useState<"list" | "timeline">("list")

  // Dialog states
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [formData, setFormData] = useState<PlanFormData>(EMPTY_FORM)
  const [selectedPlan, setSelectedPlan] = useState<MarketingPlan | null>(null)

  // ── Fetch plans ──────────────────────────────────────────────
  const fetchPlans = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/marketing")
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      const data = await res.json()
      setPlans(Array.isArray(data) ? data : data.plans || [])
    } catch (err) {
      console.error("Failed to fetch marketing plans:", err)
      toast.error("Failed to load marketing plans")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPlans()
  }, [fetchPlans])

  // ── Generate plan ────────────────────────────────────────────
  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const res = await fetch("/api/marketing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generate: true,
          title: formData.title.trim(),
          objective: formData.objective.trim(),
          targetAudience: formData.targetAudience.trim(),
          budget: formData.budget.trim(),
          duration: formData.duration,
        }),
      })

      if (!res.ok) throw new Error("Failed to generate marketing plan")

      const data = await res.json()
      toast.success("Marketing plan generated successfully!")
      setFormData(EMPTY_FORM)
      setCreateDialogOpen(false)
      fetchPlans()
    } catch (err) {
      console.error("Failed to generate marketing plan:", err)
      toast.error("Failed to generate marketing plan. Please try again.")
    } finally {
      setGenerating(false)
    }
  }

  // ── Duplicate plan ───────────────────────────────────────────
  const handleDuplicate = async (plan: MarketingPlan) => {
    try {
      const res = await fetch("/api/marketing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${plan.title} (Copy)`,
          objective: plan.objective,
          targetAudience: plan.targetAudience,
          budget: plan.budget,
          duration: plan.duration,
        }),
      })

      if (!res.ok) throw new Error("Failed to duplicate plan")

      toast.success("Plan duplicated successfully")
      fetchPlans()
    } catch (err) {
      console.error("Failed to duplicate plan:", err)
      toast.error("Failed to duplicate plan")
    }
  }

  // ── Archive plan ─────────────────────────────────────────────
  const handleArchive = async (plan: MarketingPlan) => {
    try {
      const res = await fetch(`/api/marketing?id=${plan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: plan.status === "archived" ? "active" : "archived",
        }),
      })

      if (!res.ok) throw new Error("Failed to archive plan")

      toast.success(
        plan.status === "archived"
          ? "Plan restored successfully"
          : "Plan archived successfully"
      )
      fetchPlans()
    } catch (err) {
      console.error("Failed to archive plan:", err)
      toast.error("Failed to update plan status")
    }
  }

  // ── Delete plan ──────────────────────────────────────────────
  const handleDelete = async () => {
    if (!selectedPlan) return

    setDeleting(true)
    try {
      const res = await fetch(`/api/marketing?id=${selectedPlan.id}`, {
        method: "DELETE",
      })

      if (!res.ok) throw new Error("Failed to delete plan")

      toast.success("Marketing plan deleted successfully")
      setDeleteDialogOpen(false)
      setSelectedPlan(null)
      fetchPlans()
    } catch (err) {
      console.error("Failed to delete plan:", err)
      toast.error("Failed to delete marketing plan")
    } finally {
      setDeleting(false)
    }
  }

  // ── Preview plan ─────────────────────────────────────────────
  const handlePreview = (plan: MarketingPlan) => {
    setSelectedPlan(plan)
    setDetailDialogOpen(true)
  }

  // ── Open create dialog ───────────────────────────────────────
  const openCreateDialog = () => {
    setFormData(EMPTY_FORM)
    setCreateDialogOpen(true)
  }

  // ── Error state ──────────────────────────────────────────────
  if (!loading && plans.length === 0) {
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
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500/15 to-teal-500/10 border border-emerald-500/20">
              <Target className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-gradient-emerald">Marketing Plans</h1>
              <p className="text-sm text-muted-foreground">
                AI-powered marketing strategies for your business
              </p>
            </div>
          </div>
        </motion.div>

        <EmptyState onCreate={openCreateDialog} />
      </motion.div>
    )
  }

  // ── Loading state ────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        {/* Header skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <div className="space-y-1.5">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
          <Skeleton className="h-9 w-28" />
        </div>

        <PlansGridSkeleton />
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
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500/15 to-teal-500/10 border border-emerald-500/20">
            <Target className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-gradient-emerald">Marketing Plans</h1>
            <p className="text-sm text-muted-foreground">
              AI-powered marketing strategies for your business
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-muted/30 rounded-lg p-0.5 border border-border/40">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setViewMode("list")}
              className={`h-8 w-8 p-0 rounded-md transition-all duration-200 ${
                viewMode === "list"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setViewMode("timeline")}
              className={`h-8 w-8 p-0 rounded-md transition-all duration-200 ${
                viewMode === "timeline"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" />
            </Button>
          </div>

          <Button
            onClick={openCreateDialog}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white gap-2 shadow-lg shadow-emerald-500/20 h-9 px-4 btn-cta-shine"
          >
          <Plus className="h-4 w-4" />
          Create Plan
        </Button>
        </div>
      </motion.div>

      {/* Welcome Banner */}
      <motion.div variants={itemVariants}>
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-violet-600 via-violet-700 to-emerald-700 p-6 md:p-8">
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-violet-500/20 blur-2xl" />
          <div className="absolute -left-6 -bottom-6 h-32 w-32 rounded-full bg-emerald-400/15 blur-xl" />
          <div className="absolute right-1/4 top-1/3 h-20 w-20 rounded-full bg-emerald-500/10 blur-lg" />
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className="absolute h-1.5 w-1.5 rounded-full bg-white/50 pointer-events-none"
              style={{
                top: `${15 + (i * 13) % 70}%`,
                left: `${8 + (i * 17) % 85}%`,
                animation: `sparkle-float 3s ease-in-out ${i * 0.5}s infinite`,
              }}
            />
          ))}
          <div className="relative z-10 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-violet-200">
              <Sparkles className="h-5 w-5" />
              <span className="text-sm font-medium">Marketing Center</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white text-shadow-glow">
              Grow Your Business with AI
            </h2>
            <p className="text-violet-200/90 text-sm font-medium">
              Create data-driven marketing strategies. Define objectives, target your audience, and let AI craft a comprehensive campaign plan tailored to your goals.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Summary stats bar */}
      <motion.div variants={itemVariants}>
        <div className="grid grid-cols-3 gap-3">
          <div className="flex items-center gap-3 rounded-lg border border-emerald-500/15 bg-emerald-500/5 px-4 py-3">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-500/10">
              <FileSearch className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <p className="text-lg font-bold text-emerald-400">
                {plans.filter((p) => p.status === "active").length}
              </p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                Active
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-amber-500/15 bg-amber-500/5 px-4 py-3">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-amber-500/10">
              <Banknote className="h-4 w-4 text-amber-400" />
            </div>
            <div>
              <p className="text-lg font-bold text-amber-400">
                {plans.filter((p) => p.status === "completed").length}
              </p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                Completed
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-muted/30 bg-muted/5 px-4 py-3">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-muted/10">
              <Archive className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-lg font-bold text-muted-foreground">
                {plans.filter((p) => p.status === "archived").length}
              </p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                Archived
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Campaign Timeline */}
      <motion.div variants={itemVariants}>
        <Card className="gap-4 overflow-hidden">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-gradient-to-br from-emerald-500/15 to-teal-500/10 border border-emerald-500/20">
                <Calendar className="h-4.5 w-4.5 text-emerald-400" />
              </div>
              <div>
                <CardTitle className="text-sm font-semibold">Campaign Timeline</CardTitle>
                <CardDescription className="text-xs">4-week marketing campaign phases</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="relative overflow-x-auto pb-2">
              {/* Connecting line */}
              <div className="flex items-center justify-between min-w-[600px] px-8 md:px-16 lg:px-24">
                {[
                  { phase: 1, label: "Research", week: "Week 1", icon: Search, color: "blue", description: "Market analysis & audience research", status: "completed" as const },
                  { phase: 2, label: "Content Creation", week: "Week 2", icon: FileEdit, color: "violet", description: "Design creatives & write copy", status: "completed" as const },
                  { phase: 3, label: "Launch", week: "Week 3", icon: Rocket, color: "amber", description: "Go live & promote across channels", status: "current" as const },
                  { phase: 4, label: "Analysis", week: "Week 4", icon: BarChart3, color: "emerald", description: "Measure results & optimize", status: "future" as const },
                ].map((item, idx) => {
                  const Icon = item.icon
                  const isCompleted = item.status === "completed"
                  const isCurrent = item.status === "current"
                  const isFuture = item.status === "future"
                  const dotColor = isCompleted
                    ? item.color === "blue"
                      ? "bg-blue-500"
                      : item.color === "violet"
                        ? "bg-violet-500"
                        : "bg-muted-foreground"
                    : isCurrent
                      ? "bg-amber-500"
                      : "bg-muted-foreground/30"
                  const iconColor = isCompleted
                    ? item.color === "blue"
                      ? "text-blue-400"
                      : item.color === "violet"
                        ? "text-violet-400"
                        : "text-muted-foreground"
                    : isCurrent
                      ? "text-amber-400"
                      : "text-muted-foreground/40"
                  return (
                    <div key={item.phase} className="flex flex-col items-center gap-3 relative flex-1">
                      {/* Connecting line (between dots) */}
                      {idx < 3 && (
                        <div className="absolute top-[18px] left-[calc(50%+18px)] right-[calc(-50%+18px)] h-[3px] rounded-full z-0">
                          <div className={`w-full h-full rounded-full ${idx < 2 ? "bg-gradient-to-r from-blue-500/60 to-violet-500/60" : isCurrent || idx === 2 ? "bg-gradient-to-r from-violet-500/40 to-muted-foreground/20" : "bg-muted-foreground/15"}`} />
                        </div>
                      )}
                      {/* Dot */}
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 340, damping: 20, delay: idx * 0.15 }}
                        className={`relative z-10 h-9 w-9 rounded-full flex items-center justify-center border-2 ${
                          isCompleted
                            ? item.color === "blue"
                              ? "bg-blue-500/15 border-blue-500"
                              : "bg-violet-500/15 border-violet-500"
                            : isCurrent
                              ? "bg-amber-500/15 border-amber-500"
                              : "bg-muted/30 border-muted-foreground/30"
                        } ${isCurrent ? "animate-pulse" : ""}`}
                      >
                        <Icon className={`h-4 w-4 ${iconColor}`} />
                        {isCompleted && (
                          <div className={`absolute -top-1 -right-1 h-4 w-4 rounded-full bg-emerald-500 flex items-center justify-center border-2 border-background`}>
                            <CheckCircle2 className="h-2.5 w-2.5 text-white" />
                          </div>
                        )}
                      </motion.div>
                      {/* Labels */}
                      <div className="text-center">
                        <p className={`text-xs font-semibold ${isFuture ? "text-muted-foreground/50" : "text-foreground"}`}>
                          {item.label}
                        </p>
                        <p className={`text-[10px] mt-0.5 ${isFuture ? "text-muted-foreground/40" : "text-muted-foreground"}`}>
                          {item.week}
                        </p>
                        <p className={`text-[10px] mt-1 max-w-[120px] leading-snug ${isFuture ? "text-muted-foreground/30" : "text-muted-foreground/70"}`}>
                          {item.description}
                        </p>
                        {/* Status badge */}
                        <Badge
                          variant="outline"
                          className={`mt-1.5 text-[9px] ${
                            isCompleted
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                              : isCurrent
                                ? "bg-amber-500/10 text-amber-400 border-amber-500/25"
                                : "bg-muted/30 text-muted-foreground/50 border-muted-foreground/30"
                          }`}
                        >
                          {isCompleted ? "Completed" : isCurrent ? "In Progress" : "Upcoming"}
                        </Badge>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Plans */}
      <AnimatePresence mode="wait">
        <motion.div
          key={viewMode}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
        >
          {viewMode === "timeline" ? (
            <TimelineView
              plans={plans}
              onPreview={handlePreview}
              onDuplicate={handleDuplicate}
              onArchive={handleArchive}
              onDelete={(p) => {
                setSelectedPlan(p)
                setDeleteDialogOpen(true)
              }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              <AnimatePresence mode="popLayout">
                {plans.map((plan) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    onPreview={handlePreview}
                    onDuplicate={handleDuplicate}
                    onArchive={handleArchive}
                    onDelete={(p) => {
                      setSelectedPlan(p)
                      setDeleteDialogOpen(true)
                    }}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Create Plan Dialog */}
      <CreatePlanDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        formData={formData}
        setFormData={setFormData}
        onGenerate={handleGenerate}
        generating={generating}
      />

      {/* Plan Detail Dialog */}
      <PlanDetailDialog
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        plan={selectedPlan}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        plan={selectedPlan}
        onConfirm={handleDelete}
        deleting={deleting}
      />
    </motion.div>
  )
}
