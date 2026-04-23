"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  Settings,
  User,
  Facebook,
  Truck,
  MessageSquare,
  Bell,
  Save,
  Eye,
  EyeOff,
  Loader2,
  Zap,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  ToggleLeft,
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
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// ── Types ──────────────────────────────────────────────────────

interface SettingsData {
  // Profile
  businessName: string
  businessEmail: string
  phoneNumber: string
  address: string

  // Facebook API
  facebookAppId: string
  facebookAppSecret: string
  defaultPageAccessToken: string
  apiVersion: string
  webhookVerifyToken: string

  // Steadfast Courier
  steadfastApiKey: string
  steadfastApiSecret: string
  steadfastBaseUrl: string

  // Auto-Reply
  enableAutoReply: boolean
  replyTone: string
  orderDetectionKeywords: string
  autoReplyDelay: string

  // Notifications
  enableEmailNotifications: boolean
  enableOrderAlerts: boolean
  enableLowStockAlerts: boolean
  lowStockThreshold: string
}

const DEFAULT_SETTINGS: SettingsData = {
  businessName: "",
  businessEmail: "",
  phoneNumber: "",
  address: "",
  facebookAppId: "",
  facebookAppSecret: "",
  defaultPageAccessToken: "",
  apiVersion: "v19.0",
  webhookVerifyToken: "",
  steadfastApiKey: "",
  steadfastApiSecret: "",
  steadfastBaseUrl: "https://portal.packzy.com",
  enableAutoReply: false,
  replyTone: "professional",
  orderDetectionKeywords: "order,buy,want,price,available",
  autoReplyDelay: "5",
  enableEmailNotifications: false,
  enableOrderAlerts: true,
  enableLowStockAlerts: true,
  lowStockThreshold: "10",
}

const API_VERSIONS = [
  "v16.0",
  "v17.0",
  "v18.0",
  "v19.0",
  "v20.0",
  "v21.0",
]

const REPLY_TONES = [
  { value: "professional", label: "Professional" },
  { value: "friendly", label: "Friendly" },
  { value: "helpful", label: "Helpful" },
]

// ── Animation variants ─────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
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

// ── Password Input Component ──────────────────────────────────

function PasswordInput({
  id,
  label,
  placeholder,
  value,
  onChange,
}: {
  id: string
  label: string
  placeholder?: string
  value: string
  onChange: (value: string) => void
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="bg-background/50 pr-9 input-glow input-glow input-glow"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-0.5 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-foreground"
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
        </Button>
      </div>
    </div>
  )
}

// ── Skeleton Loader ───────────────────────────────────────────

function SettingsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Skeleton className="h-8 w-8 rounded-lg" />
        <Skeleton className="h-6 w-24" />
      </div>
      {Array.from({ length: 5 }).map((_, i) => (
        <Card key={i} className="gap-0">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-5 rounded" />
              <Skeleton className="h-5 w-32" />
            </div>
            <Skeleton className="h-4 w-48 mt-1" />
          </CardHeader>
          <CardContent className="space-y-4 pb-6">
            {Array.from({ length: 3 }).map((_, j) => (
              <div key={j} className="grid gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-9 w-full rounded-md" />
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// ── Section Header ────────────────────────────────────────────

function SectionHeader({
  icon: Icon,
  title,
  description,
  completion,
}: {
  icon: React.ElementType
  title: string
  description: string
  completion?: React.ReactNode
}) {
  return (
    <CardHeader className="pb-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0 icon-glow">
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
          <CardDescription className="text-xs mt-0.5">{description}</CardDescription>
        </div>
        {completion && <div className="shrink-0">{completion}</div>}
      </div>
    </CardHeader>
  )
}

// ── Switch Field Component ────────────────────────────────────

function SwitchField({
  id,
  label,
  description,
  checked,
  onCheckedChange,
}: {
  id: string
  label: string
  description?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between py-1">
      <div className="space-y-0.5">
        <Label htmlFor={id} className="text-sm font-medium cursor-pointer">
          {label}
        </Label>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
      />
    </div>
  )
}

// ── Settings Overview Banner ──────────────────────────────────

function SettingsOverviewBanner({
  settings,
  configuredCount,
  totalSections,
}: {
  settings: SettingsData
  configuredCount: number
  totalSections: number
}) {
  const businessName = settings.businessName || "SocialSell"

  const sparkles = [
    { top: "15%", left: "6%", delay: "0s", size: "h-1.5 w-1.5" },
    { top: "20%", left: "88%", delay: "1s", size: "h-1 w-1" },
    { top: "65%", left: "12%", delay: "1.8s", size: "h-1.5 w-1.5" },
    { top: "10%", left: "60%", delay: "0.5s", size: "h-1 w-1" },
    { top: "55%", left: "78%", delay: "1.3s", size: "h-1.5 w-1.5" },
    { top: "80%", left: "42%", delay: "2.1s", size: "h-1 w-1" },
    { top: "38%", left: "94%", delay: "0.7s", size: "h-1 w-1" },
    { top: "48%", left: "25%", delay: "1.6s", size: "h-1.5 w-1.5" },
  ]

  return (
    <motion.div variants={itemVariants}>
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-5 md:p-6">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-500/20 blur-2xl" />
        <div className="absolute -left-6 -bottom-6 h-28 w-28 rounded-full bg-teal-400/15 blur-xl" />
        <div className="absolute right-1/4 top-1/3 h-16 w-16 rounded-full bg-emerald-400/10 blur-lg" />

        {/* Animated sparkle particles */}
        {sparkles.map((s, i) => (
          <span
            key={i}
            className={`absolute ${s.size} rounded-full bg-white/50 pointer-events-none`}
            style={{
              top: s.top,
              left: s.left,
              animation: `sparkle-float 3s ease-in-out ${s.delay} infinite`,
            }}
          />
        ))}

        <div className="relative z-10 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-emerald-200">
            <Settings className="h-4.5 w-4.5" />
            <span className="text-xs font-medium tracking-wide uppercase">Configuration</span>
          </div>
          <h2 className="text-lg md:text-xl font-bold text-white flex items-center gap-2 text-shadow-glow">
            <ShieldCheck className="h-5 w-5" />
            {businessName}
          </h2>
          <div className="flex items-center gap-3 text-emerald-100/80 text-sm">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>
                <span className="font-semibold text-white">{configuredCount}</span>
                <span>/{totalSections}</span>
              </span>
              sections configured
            </span>
            <span className="text-emerald-300/40">•</span>
            <span>
              {configuredCount === totalSections
                ? "All set! Your system is fully configured."
                : `${totalSections - configuredCount} section${totalSections - configuredCount !== 1 ? "s" : ""} remaining to complete setup.`}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// ── Completion Indicator Components ───────────────────────────

function CompletionBadge({ configured, label }: { configured: boolean; label: string }) {
  return configured ? (
    <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/25 gap-1 text-[10px] font-medium">
      <CheckCircle2 className="h-3 w-3" />
      {label}
    </Badge>
  ) : (
    <Badge variant="outline" className="text-muted-foreground border-border/50 text-[10px] font-medium">
      Not set
    </Badge>
  )
}

function AutoReplyStatusBadge({ enabled }: { enabled: boolean }) {
  return enabled ? (
    <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/25 gap-1 text-[10px] font-medium">
      <ToggleLeft className="h-3 w-3" />
      Enabled
    </Badge>
  ) : (
    <Badge variant="outline" className="text-muted-foreground border-border/50 text-[10px] font-medium">
      Disabled
    </Badge>
  )
}

function NotificationCountBadge({ count, total }: { count: number; total: number }) {
  return (
    <Badge
      className={`gap-1 text-[10px] font-medium ${
        count > 0
          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25"
          : "text-muted-foreground border-border/50"
      }`}
    >
      {count > 0 && <CheckCircle2 className="h-3 w-3" />}
      {count}/{total} active
    </Badge>
  )
}

// ── Main Component ─────────────────────────────────────────────

export function SettingsView() {
  const [settings, setSettings] = useState<SettingsData>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testingConnection, setTestingConnection] = useState(false)

  // ── Fetch settings ───────────────────────────────────────────
  const fetchSettings = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/settings")
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      const data = await res.json()
      if (data && typeof data === "object") {
        setSettings({ ...DEFAULT_SETTINGS, ...data })
      }
    } catch (err) {
      console.error("Failed to fetch settings:", err)
      toast.error("Failed to load settings")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSettings()
  }, [fetchSettings])

  // ── Update helper ────────────────────────────────────────────
  const update = <K extends keyof SettingsData>(key: K, value: SettingsData[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  // ── Save settings ────────────────────────────────────────────
  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      })
      if (!res.ok) throw new Error("Failed to save settings")
      toast.success("Settings saved successfully")
    } catch (err) {
      console.error("Failed to save settings:", err)
      toast.error("Failed to save settings")
    } finally {
      setSaving(false)
    }
  }

  // ── Test Steadfast Connection ────────────────────────────────
  const handleTestConnection = async () => {
    setTestingConnection(true)
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "test_steadfast",
          apiKey: settings.steadfastApiKey,
          apiSecret: settings.steadfastApiSecret,
          baseUrl: settings.steadfastBaseUrl,
        }),
      })
      if (!res.ok) throw new Error("Connection test failed")
      const data = await res.json()
      if (data.success) {
        toast.success("Steadfast connection successful!")
      } else {
        toast.error(data.message || "Connection test failed")
      }
    } catch (err) {
      console.error("Steadfast test failed:", err)
      toast.error("Failed to connect to Steadfast")
    } finally {
      setTestingConnection(false)
    }
  }

  // ── Section completion calculation ───────────────────────────
  const configuredCount = useMemo(() => {
    let count = 0
    if (settings.businessName) count++
    if (settings.facebookAppId) count++
    if (settings.steadfastApiKey) count++
    if (settings.enableAutoReply) count++
    const notifCount =
      (settings.enableEmailNotifications ? 1 : 0) +
      (settings.enableOrderAlerts ? 1 : 0) +
      (settings.enableLowStockAlerts ? 1 : 0)
    if (notifCount > 0) count++
    return count
  }, [settings])

  const totalSections = 5

  const enabledNotifications = useMemo(() => {
    let count = 0
    if (settings.enableEmailNotifications) count++
    if (settings.enableOrderAlerts) count++
    if (settings.enableLowStockAlerts) count++
    return count
  }, [
    settings.enableEmailNotifications,
    settings.enableOrderAlerts,
    settings.enableLowStockAlerts,
  ])

  // ── Loading state ────────────────────────────────────────────
  if (loading) {
    return <SettingsSkeleton />
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Settings Overview Banner */}
      <SettingsOverviewBanner
        settings={settings}
        configuredCount={configuredCount}
        totalSections={totalSections}
      />

      {/* Header */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-emerald-500/10 text-emerald-400 icon-glow">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Settings</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Manage your application configuration
            </p>
          </div>
        </div>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm w-full sm:w-auto btn-cta-shine"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Settings
            </>
          )}
        </Button>
      </motion.div>

      {/* Profile Settings */}
      <motion.div variants={itemVariants}>
        <Card className="hover:border-emerald-500/30 transition-colors duration-300 glow-card card-lift">
          <SectionHeader
            icon={User}
            title="Profile Settings"
            description="Your business information and contact details"
            completion={
              <CompletionBadge
                configured={!!settings.businessName}
                label={settings.businessName ? "Configured" : "Not set"}
              />
            }
          />
          <hr className="card-section-divider" />
          <CardContent className="grid gap-5 pt-5 pb-6">
            <div className="grid gap-2">
              <Label htmlFor="businessName">Business Name</Label>
              <Input
                id="businessName"
                placeholder="Your Business Name"
                value={settings.businessName}
                onChange={(e) => update("businessName", e.target.value)}
                className="bg-background/50 input-glow"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="businessEmail">Business Email</Label>
                <Input
                  id="businessEmail"
                  type="email"
                  placeholder="you@business.com"
                  value={settings.businessEmail}
                  onChange={(e) => update("businessEmail", e.target.value)}
                  className="bg-background/50 input-glow"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  value={settings.phoneNumber}
                  onChange={(e) => update("phoneNumber", e.target.value)}
                  className="bg-background/50 input-glow"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                placeholder="Full business address"
                value={settings.address}
                onChange={(e) => update("address", e.target.value)}
                rows={3}
                className="bg-background/50 resize-none input-glow"
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Facebook API Settings */}
      <motion.div variants={itemVariants}>
        <Card className="hover:border-emerald-500/30 transition-colors duration-300 glow-card card-lift">
          <SectionHeader
            icon={Facebook}
            title="Facebook API Settings"
            description="Configure your Facebook Graph API credentials"
            completion={
              <CompletionBadge
                configured={!!settings.facebookAppId}
                label={settings.facebookAppId ? "Configured" : "Not set"}
              />
            }
          />
          <hr className="card-section-divider" />
          <CardContent className="grid gap-5 pt-5 pb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="facebookAppId">Facebook App ID</Label>
                <Input
                  id="facebookAppId"
                  placeholder="Enter your App ID"
                  value={settings.facebookAppId}
                  onChange={(e) => update("facebookAppId", e.target.value)}
                  className="bg-background/50 input-glow"
                />
              </div>
              <PasswordInput
                id="facebookAppSecret"
                label="Facebook App Secret"
                placeholder="Enter your App Secret"
                value={settings.facebookAppSecret}
                onChange={(v) => update("facebookAppSecret", v)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="defaultPageAccessToken">Default Page Access Token</Label>
              <div className="relative">
                <Textarea
                  id="defaultPageAccessToken"
                  type="password"
                  placeholder="Enter your Page Access Token"
                  value={settings.defaultPageAccessToken}
                  onChange={(e) => update("defaultPageAccessToken", e.target.value)}
                  rows={2}
                  className="bg-background/50 resize-none font-mono text-xs input-glow"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="apiVersion">API Version</Label>
                <Select
                  value={settings.apiVersion}
                  onValueChange={(v) => update("apiVersion", v)}
                >
                  <SelectTrigger className="bg-background/50 input-glow input-glow w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {API_VERSIONS.map((v) => (
                      <SelectItem key={v} value={v}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="webhookVerifyToken">Webhook Verify Token</Label>
                <PasswordInput
                  id="webhookVerifyToken"
                  label=""
                  placeholder="Enter webhook verify token"
                  value={settings.webhookVerifyToken}
                  onChange={(v) => update("webhookVerifyToken", v)}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Steadfast Courier Settings */}
      <motion.div variants={itemVariants}>
        <Card className="hover:border-emerald-500/30 transition-colors duration-300 glow-card card-lift">
          <SectionHeader
            icon={Truck}
            title="Steadfast Courier Settings"
            description="Configure Steadfast courier API integration"
            completion={
              <CompletionBadge
                configured={!!settings.steadfastApiKey}
                label={settings.steadfastApiKey ? "Configured" : "Not set"}
              />
            }
          />
          <hr className="card-section-divider" />
          <CardContent className="grid gap-5 pt-5 pb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <PasswordInput
                id="steadfastApiKey"
                label="API Key"
                placeholder="Enter Steadfast API Key"
                value={settings.steadfastApiKey}
                onChange={(v) => update("steadfastApiKey", v)}
              />
              <PasswordInput
                id="steadfastApiSecret"
                label="API Secret"
                placeholder="Enter Steadfast API Secret"
                value={settings.steadfastApiSecret}
                onChange={(v) => update("steadfastApiSecret", v)}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="steadfastBaseUrl">Base URL</Label>
                <Input
                  id="steadfastBaseUrl"
                  placeholder="https://portal.packzy.com"
                  value={settings.steadfastBaseUrl}
                  onChange={(e) => update("steadfastBaseUrl", e.target.value)}
                  className="bg-background/50"
                />
              </div>
              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={testingConnection || !settings.steadfastApiKey || !settings.steadfastApiSecret}
                  className="w-full bg-background/50 hover:bg-muted/70 border-border/50"
                >
                  {testingConnection ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Testing...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4" />
                      Test Connection
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Auto-Reply Settings */}
      <motion.div variants={itemVariants}>
        <Card className="hover:border-emerald-500/30 transition-colors duration-300 glow-card card-lift">
          <SectionHeader
            icon={MessageSquare}
            title="Auto-Reply Settings"
            description="Configure automatic message replies for your Facebook page"
            completion={
              <AutoReplyStatusBadge enabled={settings.enableAutoReply} />
            }
          />
          <hr className="card-section-divider" />
          <CardContent className="grid gap-5 pt-5 pb-6">
            <SwitchField
              id="enableAutoReply"
              label="Enable Auto-Reply"
              description="Automatically reply to messages on your Facebook page"
              checked={settings.enableAutoReply}
              onCheckedChange={(checked) => update("enableAutoReply", checked)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="replyTone">Reply Tone</Label>
                <Select
                  value={settings.replyTone}
                  onValueChange={(v) => update("replyTone", v)}
                >
                  <SelectTrigger className="bg-background/50 input-glow w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {REPLY_TONES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="autoReplyDelay">Auto-Reply Delay (seconds)</Label>
                <Input
                  id="autoReplyDelay"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="5"
                  value={settings.autoReplyDelay}
                  onChange={(e) => update("autoReplyDelay", e.target.value)}
                  className="bg-background/50"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="orderDetectionKeywords">Order Detection Keywords</Label>
              <Input
                id="orderDetectionKeywords"
                placeholder="order, buy, want, price, available"
                value={settings.orderDetectionKeywords}
                onChange={(e) => update("orderDetectionKeywords", e.target.value)}
                className="bg-background/50"
              />
              <p className="text-xs text-muted-foreground">
                Comma-separated keywords that trigger order detection
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Notification Settings */}
      <motion.div variants={itemVariants}>
        <Card className="hover:border-emerald-500/30 transition-colors duration-300 glow-card card-lift">
          <SectionHeader
            icon={Bell}
            title="Notification Settings"
            description="Manage how and when you receive notifications"
            completion={
              <NotificationCountBadge count={enabledNotifications} total={3} />
            }
          />
          <hr className="card-section-divider" />
          <CardContent className="grid gap-4 pt-5 pb-6">
            <SwitchField
              id="enableEmailNotifications"
              label="Enable Email Notifications"
              description="Receive important updates via email"
              checked={settings.enableEmailNotifications}
              onCheckedChange={(checked) => update("enableEmailNotifications", checked)}
            />

            <SwitchField
              id="enableOrderAlerts"
              label="Enable Order Alerts"
              description="Get notified when new orders are detected"
              checked={settings.enableOrderAlerts}
              onCheckedChange={(checked) => update("enableOrderAlerts", checked)}
            />

            <SwitchField
              id="enableLowStockAlerts"
              label="Enable Low Stock Alerts"
              description="Receive alerts when product stock is running low"
              checked={settings.enableLowStockAlerts}
              onCheckedChange={(checked) => update("enableLowStockAlerts", checked)}
            />

            <Separator />

            <div className="grid gap-2 max-w-xs">
              <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
              <Input
                id="lowStockThreshold"
                type="number"
                min="0"
                step="1"
                placeholder="10"
                value={settings.lowStockThreshold}
                onChange={(e) => update("lowStockThreshold", e.target.value)}
                className="bg-background/50"
              />
              <p className="text-xs text-muted-foreground">
                Alert when stock falls below this number
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Bottom Save Button (sticky with glass-card effect) */}
      <motion.div variants={itemVariants} className="sticky bottom-4 z-10">
        <div className="glass-card rounded-xl p-3 flex justify-end shadow-lg shadow-emerald-500/5">
          <Button
            onClick={handleSave}
            disabled={saving}
            size="lg"
            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/25 px-8 transition-shadow duration-300 hover:shadow-emerald-500/40 btn-cta-shine"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Settings
              </>
            )}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  )
}
