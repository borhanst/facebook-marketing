"use client"

import { useNavStore, type NavItem } from "@/stores/use-nav-store"
import { useSession } from "next-auth/react"
import {
  LayoutDashboard,
  Facebook,
  Package,
  FileText,
  Target,
  MessageSquare,
  ShoppingCart,
  DollarSign,
  Settings,
  Truck,
  ExternalLink,
  Zap,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { motion } from "framer-motion"

const navItems: { id: NavItem; label: string; icon: React.ElementType; badge?: string; description: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, description: "Overview of your sales and activity" },
  { id: "pages", label: "Facebook Pages", icon: Facebook, badge: "Connect", description: "Manage connected Facebook pages" },
  { id: "products", label: "Products", icon: Package, description: "Manage your product catalog" },
  { id: "posts", label: "AI Post Generator", icon: FileText, badge: "AI", description: "Generate AI-powered social posts" },
  { id: "marketing", label: "Marketing Plans", icon: Target, badge: "AI", description: "Create marketing strategies" },
  { id: "comments", label: "Comments", icon: MessageSquare, description: "Monitor and reply to comments" },
  { id: "orders", label: "Orders", icon: ShoppingCart, description: "Track and manage orders" },
  { id: "revenue", label: "Revenue", icon: DollarSign, description: "Revenue tracking and analytics" },
  { id: "settings", label: "Settings", icon: Settings, description: "Configure your account and integrations" },
]

const navItemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: i * 0.05,
      duration: 0.3,
      ease: "easeOut",
    },
  }),
}

export function AppSidebar() {
  const { activeNav, setActiveNav } = useNavStore()
  const { data: session } = useSession()
  const displayName = session?.user?.name || session?.user?.email?.split("@")[0] || "User"
  const displayEmail = session?.user?.email || ""
  const initial = displayName.charAt(0).toUpperCase()

  return (
    <Sidebar collapsible="icon" className="border-r border-border/50">
      <SidebarHeader className="p-3">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-bold tracking-tight text-foreground">
              SocialSell
            </span>
            <span className="text-[10px] text-muted-foreground font-medium">
              FB Automation Pro
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-2 relative sidebar-gradient-overlay sidebar-mobile-top-shadow">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2">
            Main Menu
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {navItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  custom={index}
                  initial="hidden"
                  animate="visible"
                  variants={navItemVariants}
                  className="relative"
                >
                  <SidebarMenuItem>
                    {activeNav === item.id && (
                      <span className="active-nav-indicator" />
                    )}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <SidebarMenuButton
                          isActive={activeNav === item.id}
                          onClick={() => setActiveNav(item.id)}
                          data-active={activeNav === item.id ? "true" : undefined}
                          className={`cursor-pointer transition-all duration-200 rounded-lg nav-hover-accent ${
                            activeNav === item.id
                              ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/20 hover:shadow-[0_0_16px_oklch(0.6_0.15_165/15%)]"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted/50 hover:shadow-[0_0_12px_oklch(0.6_0.15_165/8%)]"
                          }`}
                        >
                          <item.icon
                            className={`h-4.5 w-4.5 ${
                              activeNav === item.id ? "text-emerald-400" : ""
                            }`}
                          />
                          <span className="text-sm font-medium group-data-[collapsible=icon]:hidden">
                            {item.label}
                          </span>
                          {item.badge && (
                            <Badge
                              variant="secondary"
                              className={`ml-auto text-[10px] px-1.5 py-0 group-data-[collapsible=icon]:hidden ${
                                item.badge === "AI"
                                  ? "bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-500/30"
                                  : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                              }`}
                            >
                              {item.badge}
                            </Badge>
                          )}
                          {item.id === "comments" && (
                            <span className="pulse-dot h-2 w-2 rounded-full bg-emerald-500 ml-auto shrink-0 group-data-[collapsible=icon]:hidden" />
                          )}
                        </SidebarMenuButton>
                      </TooltipTrigger>
                      <TooltipContent
                        side="right"
                        sideOffset={12}
                        className="bg-popover text-popover-foreground border-border/60 max-w-[200px]"
                      >
                        <p className="font-medium text-xs">{item.label}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{item.description}</p>
                      </TooltipContent>
                    </Tooltip>
                  </SidebarMenuItem>
                </motion.div>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2">
            Integrations
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              <motion.div
                initial="hidden"
                animate="visible"
                custom={navItems.length}
                variants={navItemVariants}
              >
                <SidebarMenuItem>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <SidebarMenuButton className="cursor-pointer text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg hover:shadow-[0_0_12px_oklch(0.6_0.15_165/8%)] transition-all duration-200 nav-hover-accent">
                        <Truck className="h-4.5 w-4.5 text-sky-400" />
                        <span className="text-sm font-medium group-data-[collapsible=icon]:hidden">
                          Steadfast Courier
                        </span>
                        <ExternalLink className="h-3 w-3 ml-auto text-muted-foreground/50 group-data-[collapsible=icon]:hidden" />
                      </SidebarMenuButton>
                    </TooltipTrigger>
                    <TooltipContent
                      side="right"
                      sideOffset={12}
                      className="bg-popover text-popover-foreground border-border/60 max-w-[200px]"
                    >
                      <p className="font-medium text-xs">Steadfast Courier</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">Manage courier shipping integration</p>
                    </TooltipContent>
                  </Tooltip>
                </SidebarMenuItem>
              </motion.div>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3 group-data-[collapsible=icon]:p-2">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl glass-card group-data-[collapsible=icon]:hidden relative z-10 hover:bg-background/10 transition-colors duration-200">
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-md shadow-violet-500/20 ring-2 ring-background/20">
            {initial}
          </div>
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-xs font-semibold text-foreground truncate">{displayName}</span>
            <span className="text-[10px] text-muted-foreground truncate">{displayEmail}</span>
          </div>
          <div className="flex items-center justify-center h-2 w-2 rounded-full bg-emerald-500 shrink-0">
            <span className="absolute h-2 w-2 rounded-full bg-emerald-500 animate-ping opacity-30" />
          </div>
        </div>
        {/* Collapsed footer: just avatar */}
        <div className="hidden group-data-[collapsible=icon]:flex justify-center">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
            {initial}
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
