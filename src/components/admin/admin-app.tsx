"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { signOut } from "next-auth/react"
import { motion } from "framer-motion"
import {
  ShieldCheck,
  Users,
  UserCheck,
  Crown,
  TrendingUp,
  Search,
  LogOut,
  MoreHorizontal,
  Loader2,
  UserX,
  ShieldOff,
  Zap,
  ArrowLeft,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface AdminAppProps {
  admin: { id: string; email: string; name: string | null }
}

interface Overview {
  stats: {
    totalUsers: number
    activeUsers: number
    adminUsers: number
    newUsers7d: number
    newUsers30d: number
  }
  signups: { month: string; count: number }[]
}

interface AdminUser {
  id: string
  email: string
  name: string | null
  role: string
  isActive: boolean
  provider: string
  createdAt: string
}

interface UsersResponse {
  users: AdminUser[]
  total: number
  page: number
  limit: number
}

const monthLabel = (key: string) => {
  const [y, m] = key.split("-").map(Number)
  return new Date(y, m - 1, 1).toLocaleString("en", { month: "short" })
}
const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })

function StatCard({
  title, value, icon: Icon, hint, accent,
}: {
  title: string
  value: string | number
  icon: React.ElementType
  hint?: string
  accent: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <Card className="glass-card border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{title}</span>
            <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center", accent)}>
              <Icon className="h-4 w-4 text-white" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{value}</div>
          {hint && <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>}
        </CardContent>
      </Card>
    </motion.div>
  )
}

export function AdminApp({ admin }: AdminAppProps) {
  const [overview, setOverview] = useState<Overview | null>(null)
  const [usersData, setUsersData] = useState<UsersResponse | null>(null)
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)
  const [loadingOverview, setLoadingOverview] = useState(true)
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview")
      if (!res.ok) throw new Error()
      setOverview(await res.json())
    } catch {
      toast.error("Failed to load overview")
    } finally {
      setLoadingOverview(false)
    }
  }, [])

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true)
    try {
      const params = new URLSearchParams({ q: query, page: String(page), limit: "10" })
      const res = await fetch(`/api/admin/users?${params}`)
      if (!res.ok) throw new Error()
      setUsersData(await res.json())
    } catch {
      toast.error("Failed to load accounts")
    } finally {
      setLoadingUsers(false)
    }
  }, [query, page])

  useEffect(() => { loadOverview() }, [loadOverview])
  useEffect(() => {
    const t = setTimeout(loadUsers, 300)
    return () => clearTimeout(t)
  }, [loadUsers])

  const updateUser = async (userId: string, changes: { isActive?: boolean; role?: "user" | "admin" }) => {
    setBusyId(userId)
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...changes }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Update failed")
      toast.success("Account updated")
      await Promise.all([loadUsers(), loadOverview()])
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed")
    } finally {
      setBusyId(null)
    }
  }

  const stats = overview?.stats
  const maxSignups = Math.max(1, ...(overview?.signups.map(s => s.count) || [1]))
  const totalPages = usersData ? Math.max(1, Math.ceil(usersData.total / usersData.limit)) : 1

  return (
    <div className="min-h-screen">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/25">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-semibold">SocialSell</span>
            <Badge className="gap-1 border-violet-500/30 bg-violet-500/15 text-violet-400 hover:bg-violet-500/15">
              <ShieldCheck className="h-3 w-3" /> Admin
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-muted-foreground sm:inline">{admin.email}</span>
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs" asChild>
              <Link href="/"><ArrowLeft className="h-3.5 w-3.5" /> Back to app</Link>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">Account Management</h1>
            <p className="text-xs text-muted-foreground">
              Platform accounts, roles and access. Customer business data is never shown here.
            </p>
          </div>
        </div>

        {/* Stats (account-level only) */}
        {loadingOverview || !stats ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[104px] rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard title="Total accounts" value={stats.totalUsers} icon={Users} hint={`${stats.adminUsers} admin`} accent="bg-gradient-to-br from-violet-500 to-purple-600" />
            <StatCard title="Active accounts" value={stats.activeUsers} icon={UserCheck} hint={`${stats.totalUsers - stats.activeUsers} disabled`} accent="bg-gradient-to-br from-emerald-500 to-teal-600" />
            <StatCard title="New (30 days)" value={stats.newUsers30d} icon={TrendingUp} hint={`${stats.newUsers7d} this week`} accent="bg-gradient-to-br from-sky-500 to-blue-600" />
            <StatCard title="Admins" value={stats.adminUsers} icon={Crown} hint="Platform owners" accent="bg-gradient-to-br from-amber-500 to-orange-600" />
          </div>
        )}

        {/* Signups */}
        <Card className="glass-card border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Account signups (last 6 months)</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingOverview || !overview ? (
              <Skeleton className="h-28 w-full" />
            ) : (
              <div className="flex h-28 items-end gap-3">
                {overview.signups.map((s) => (
                  <div key={s.month} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="text-[10px] text-muted-foreground">{s.count}</span>
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-emerald-600 to-teal-400"
                      style={{ height: `${Math.max(4, (s.count / maxSignups) * 76)}px` }}
                    />
                    <span className="text-[10px] text-muted-foreground">{monthLabel(s.month)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Accounts */}
        <Card className="glass-card overflow-hidden border-border/50">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-violet-400" /> Accounts
                {usersData && <Badge variant="outline" className="ml-1 text-muted-foreground">{usersData.total}</Badge>}
              </CardTitle>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search name or email..."
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setPage(1) }}
                  className="h-8 pl-8 text-xs"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="text-xs">Account</TableHead>
                  <TableHead className="text-xs">Role</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="hidden text-xs md:table-cell">Provider</TableHead>
                  <TableHead className="hidden text-xs lg:table-cell">Joined</TableHead>
                  <TableHead className="text-right text-xs">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingUsers && !usersData ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={6}><Skeleton className="h-8 w-full" /></TableCell></TableRow>
                  ))
                ) : usersData?.users.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="py-10 text-center text-xs text-muted-foreground">No accounts found</TableCell></TableRow>
                ) : (
                  usersData?.users.map((u) => (
                    <TableRow key={u.id} className="border-border/40">
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="bg-gradient-to-br from-violet-500 to-purple-600 text-[10px] text-white">
                              {(u.name || u.email).charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium">{u.name || "Unnamed"}</p>
                            <p className="truncate text-[10px] text-muted-foreground">{u.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {u.role === "admin" ? (
                          <Badge className="gap-1 border-violet-500/30 bg-violet-500/15 text-violet-400 hover:bg-violet-500/15">
                            <Crown className="h-3 w-3" /> Admin
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground">Seller</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {u.isActive ? (
                          <Badge className="gap-1 border-emerald-500/30 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/15">
                            <UserCheck className="h-3 w-3" /> Active
                          </Badge>
                        ) : (
                          <Badge className="gap-1 border-rose-500/30 bg-rose-500/15 text-rose-400 hover:bg-rose-500/15">
                            <UserX className="h-3 w-3" /> Disabled
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="hidden text-xs capitalize text-muted-foreground md:table-cell">{u.provider}</TableCell>
                      <TableCell className="hidden text-xs text-muted-foreground lg:table-cell">{dateLabel(u.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7" disabled={busyId === u.id || u.id === admin.id}>
                              {busyId === u.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem onClick={() => updateUser(u.id, { isActive: !u.isActive })}>
                              {u.isActive ? <UserX className="mr-2 h-3.5 w-3.5" /> : <UserCheck className="mr-2 h-3.5 w-3.5" />}
                              {u.isActive ? "Disable account" : "Enable account"}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => updateUser(u.id, { role: u.role === "admin" ? "user" : "admin" })}>
                              {u.role === "admin" ? <ShieldOff className="mr-2 h-3.5 w-3.5" /> : <Crown className="mr-2 h-3.5 w-3.5" />}
                              {u.role === "admin" ? "Remove admin" : "Make admin"}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            <div className="flex items-center justify-between border-t border-border/40 px-4 py-2.5">
              <p className="text-[11px] text-muted-foreground">
                Page {page} of {totalPages}{usersData ? ` · ${usersData.total} accounts` : ""}
              </p>
              <div className="flex gap-1.5">
                <Button variant="outline" size="sm" className="h-7 text-xs" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
                <Button variant="outline" size="sm" className="h-7 text-xs" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
