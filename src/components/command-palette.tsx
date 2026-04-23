"use client"

import { useEffect, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  LayoutDashboard,
  Facebook,
  Package,
  FileText,
  Megaphone,
  MessageSquare,
  ShoppingCart,
  DollarSign,
  Settings,
  PlusCircle,
  Wand2,
  ClipboardList,
  Receipt,
} from "lucide-react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"

// ── Types ──────────────────────────────────────────────────────

type NavItem =
  | "dashboard"
  | "pages"
  | "products"
  | "posts"
  | "marketing"
  | "comments"
  | "orders"
  | "revenue"
  | "settings"

// ── Command definitions ────────────────────────────────────────

interface NavigationCommand {
  id: string
  label: string
  icon: React.ElementType
  shortcut: string
  action: () => void
}

const NAVIGATION_COMMANDS: NavigationCommand[] = [
  {
    id: "nav-dashboard",
    label: "Go to Dashboard",
    icon: LayoutDashboard,
    shortcut: "G D",
    action: () => navigateTo("dashboard"),
  },
  {
    id: "nav-pages",
    label: "Go to Facebook Pages",
    icon: Facebook,
    shortcut: "G P",
    action: () => navigateTo("pages"),
  },
  {
    id: "nav-products",
    label: "Go to Products",
    icon: Package,
    shortcut: "G R",
    action: () => navigateTo("products"),
  },
  {
    id: "nav-posts",
    label: "Go to AI Post Generator",
    icon: FileText,
    shortcut: "G F",
    action: () => navigateTo("posts"),
  },
  {
    id: "nav-marketing",
    label: "Go to Marketing Plans",
    icon: Megaphone,
    shortcut: "G M",
    action: () => navigateTo("marketing"),
  },
  {
    id: "nav-comments",
    label: "Go to Comments",
    icon: MessageSquare,
    shortcut: "G C",
    action: () => navigateTo("comments"),
  },
  {
    id: "nav-orders",
    label: "Go to Orders",
    icon: ShoppingCart,
    shortcut: "G O",
    action: () => navigateTo("orders"),
  },
  {
    id: "nav-revenue",
    label: "Go to Revenue",
    icon: DollarSign,
    shortcut: "G V",
    action: () => navigateTo("revenue"),
  },
  {
    id: "nav-settings",
    label: "Go to Settings",
    icon: Settings,
    shortcut: "G S",
    action: () => navigateTo("settings"),
  },
]

const ACTION_COMMANDS = [
  {
    id: "action-create-product",
    label: "Create Product",
    icon: PlusCircle,
    shortcut: "N P",
    action: () => {
      navigateTo("products")
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("command-action", { detail: "create-product" }))
      }, 100)
    },
  },
  {
    id: "action-generate-post",
    label: "Generate Post",
    icon: Wand2,
    shortcut: "N F",
    action: () => {
      navigateTo("posts")
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("command-action", { detail: "generate-post" }))
      }, 100)
    },
  },
  {
    id: "action-create-order",
    label: "Create Order",
    icon: ClipboardList,
    shortcut: "N O",
    action: () => {
      navigateTo("orders")
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("command-action", { detail: "create-order" }))
      }, 100)
    },
  },
  {
    id: "action-add-revenue",
    label: "Add Revenue",
    icon: Receipt,
    shortcut: "N R",
    action: () => {
      navigateTo("revenue")
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("command-action", { detail: "add-revenue" }))
      }, 100)
    },
  },
]

function navigateTo(page: NavItem) {
  window.dispatchEvent(new CustomEvent("navigate", { detail: page }))
}

// ── Animation variants ─────────────────────────────────────────

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.15 } },
  exit: { opacity: 0, transition: { duration: 0.1 } },
}

const dialogVariants = {
  hidden: { opacity: 0, scale: 0.96, y: -8 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 400, damping: 30, duration: 0.2 },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: -4,
    transition: { duration: 0.12, ease: "easeIn" },
  },
}

// ── Command Palette Component ──────────────────────────────────

export function CommandPalette() {
  const [open, setOpen] = useState(false)

  // Listen for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
    }

    // Also listen for header search click (triggers the palette)
    const handleSearchClick = () => setOpen(true)

    document.addEventListener("keydown", handleKeyDown)
    window.addEventListener("open-command-palette", handleSearchClick)

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("open-command-palette", handleSearchClick)
    }
  }, [])

  const runCommand = useCallback(
    (command: () => void) => {
      setOpen(false)
      command()
    },
    [],
  )

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop overlay */}
          <motion.div
            key="cmd-overlay"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          {/* Command dialog */}
          <motion.div
            key="cmd-dialog"
            variants={dialogVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-[101] flex items-start justify-center pt-[15vh] px-4"
          >
            <div
              className="w-full max-w-[560px] overflow-hidden rounded-xl border border-border/60 bg-background/95 backdrop-blur-xl shadow-2xl shadow-black/40"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Search input */}
              <div className="flex items-center gap-2.5 border-b border-border/50 px-4 h-12">
                <svg
                  className="h-4 w-4 shrink-0 text-muted-foreground/60"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  autoFocus
                  type="text"
                  placeholder="Search pages, actions..."
                  className="flex-1 bg-transparent py-3 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none"
                  id="cmd-palette-input"
                />
                <kbd className="pointer-events-none inline-flex h-5 items-center gap-0.5 rounded border border-border/40 bg-muted/50 px-1.5 font-mono text-[10px] font-medium text-muted-foreground/50">
                  ESC
                </kbd>
              </div>

              {/* Command list with filtered search */}
              {open && (
                <CommandListWrapper
                  key="cmd-list"
                  onRunCommand={runCommand}
                  onClose={() => setOpen(false)}
                />
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

// ── Filterable Command List ────────────────────────────────────

function CommandListWrapper({
  onRunCommand,
  onClose,
}: {
  onRunCommand: (command: () => void) => void
  onClose: () => void
}) {
  const [search, setSearch] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useCallback((node: HTMLInputElement | null) => {
    if (node) {
      node.focus()
    }
  }, [])

  // Focus the input on mount and set up input listener
  useEffect(() => {
    const timer = setTimeout(() => {
      const input = document.getElementById("cmd-palette-input")
      if (input) {
        input.focus()
        const handler = (e: Event) => {
          const target = e.target as HTMLInputElement
          setSearch(target.value)
          setSelectedIndex(0)
        }
        input.addEventListener("input", handler)
        return () => input.removeEventListener("input", handler)
      }
    }, 50)
    return () => clearTimeout(timer)
  }, [])

  const lowerSearch = search.toLowerCase()

  const filteredNav = NAVIGATION_COMMANDS.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(lowerSearch) ||
      cmd.id.includes(lowerSearch),
  )

  const filteredActions = ACTION_COMMANDS.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(lowerSearch) ||
      cmd.id.includes(lowerSearch),
  )

  const hasResults = filteredNav.length > 0 || filteredActions.length > 0

  // Handle keyboard navigation within the command list
  const allItems = [...filteredNav, ...filteredActions]

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex((prev) => Math.min(prev + 1, allItems.length - 1))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex((prev) => Math.max(prev - 1, 0))
      } else if (e.key === "Enter") {
        e.preventDefault()
        if (allItems[selectedIndex]) {
          onRunCommand(allItems[selectedIndex].action)
        }
      } else if (e.key === "Escape") {
        e.preventDefault()
        onClose()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [open, allItems, selectedIndex, onRunCommand, onClose])

  return (
    <div className="max-h-[340px] overflow-y-auto overflow-x-hidden py-1.5 px-1.5 custom-scrollbar">
      {!hasResults ? (
        <div className="py-10 text-center">
          <p className="text-sm text-muted-foreground">No results found.</p>
          <p className="text-xs text-muted-foreground/60 mt-1">
            Try a different search term.
          </p>
        </div>
      ) : (
        <>
          {filteredNav.length > 0 && (
            <div className="mb-1">
              <div className="px-2 py-1.5 text-[11px] font-medium text-muted-foreground/70 uppercase tracking-wider">
                Navigation
              </div>
              <div className="space-y-0.5">
                {filteredNav.map((cmd) => (
                  <CommandButtonItem
                    key={cmd.id}
                    cmd={cmd}
                    isSelected={allItems.indexOf(cmd) === selectedIndex}
                    onSelect={() => onRunCommand(cmd.action)}
                    onHover={() => setSelectedIndex(allItems.indexOf(cmd))}
                  />
                ))}
              </div>
            </div>
          )}

          {filteredNav.length > 0 && filteredActions.length > 0 && (
            <div className="border-t border-border/30 my-1.5 mx-2" />
          )}

          {filteredActions.length > 0 && (
            <div className="mt-1">
              <div className="px-2 py-1.5 text-[11px] font-medium text-muted-foreground/70 uppercase tracking-wider">
                Actions
              </div>
              <div className="space-y-0.5">
                {filteredActions.map((cmd) => (
                  <CommandButtonItem
                    key={cmd.id}
                    cmd={cmd}
                    isSelected={allItems.indexOf(cmd) === selectedIndex}
                    onSelect={() => onRunCommand(cmd.action)}
                    onHover={() => setSelectedIndex(allItems.indexOf(cmd))}
                    isAction
                  />
                ))}
              </div>
            </div>
          )}

          {/* Keyboard Shortcuts Section */}
          <div className="border-t border-border/30 mt-1.5 mx-2 pt-2 pb-1">
            <div className="px-2 py-1.5 text-[11px] font-medium text-muted-foreground/70 uppercase tracking-wider">
              Keyboard Shortcuts
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 px-2">
              <div className="flex items-center justify-between py-1">
                <span className="text-[11px] text-muted-foreground/60">Open palette</span>
                <kbd className="inline-flex h-4 items-center rounded border border-border/30 bg-muted/30 px-1 font-mono text-[9px] text-muted-foreground/40">
                  ⌘K
                </kbd>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-[11px] text-muted-foreground/60">Navigate</span>
                <kbd className="inline-flex h-4 items-center rounded border border-border/30 bg-muted/30 px-1 font-mono text-[9px] text-muted-foreground/40">
                  G +
                </kbd>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-[11px] text-muted-foreground/60">New item</span>
                <kbd className="inline-flex h-4 items-center rounded border border-border/30 bg-muted/30 px-1 font-mono text-[9px] text-muted-foreground/40">
                  N +
                </kbd>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-[11px] text-muted-foreground/60">Quick pages</span>
                <kbd className="inline-flex h-4 items-center rounded border border-border/30 bg-muted/30 px-1 font-mono text-[9px] text-muted-foreground/40">
                  ⌘1-9
                </kbd>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-[11px] text-muted-foreground/60">Select</span>
                <div className="flex gap-0.5">
                  <kbd className="inline-flex h-4 items-center rounded border border-border/30 bg-muted/30 px-1 font-mono text-[9px] text-muted-foreground/40">↑</kbd>
                  <kbd className="inline-flex h-4 items-center rounded border border-border/30 bg-muted/30 px-1 font-mono text-[9px] text-muted-foreground/40">↓</kbd>
                </div>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-[11px] text-muted-foreground/60">Confirm</span>
                <kbd className="inline-flex h-4 items-center rounded border border-border/30 bg-muted/30 px-1 font-mono text-[9px] text-muted-foreground/40">
                  ↵
                </kbd>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-[11px] text-muted-foreground/60">Close</span>
                <kbd className="inline-flex h-4 items-center rounded border border-border/30 bg-muted/30 px-1 font-mono text-[9px] text-muted-foreground/40">
                  Esc
                </kbd>
              </div>
            </div>
            <div className="mt-1.5 pt-1.5 border-t border-border/20 px-2">
              <div className="text-[10px] text-muted-foreground/40 leading-relaxed">
                <span className="text-muted-foreground/50 font-medium">Quick Page Navigation:</span>
                <span className="ml-1">⌘1 Dashboard · ⌘2 Pages · ⌘3 Products · ⌘4 Posts · ⌘5 Marketing · ⌘6 Comments · ⌘7 Orders · ⌘8 Revenue · ⌘9 Settings</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// ── Individual Command Button ──────────────────────────────────

function CommandButtonItem({
  cmd,
  isSelected,
  onSelect,
  onHover,
  isAction = false,
}: {
  cmd: NavigationCommand | (typeof ACTION_COMMANDS)[number]
  isSelected: boolean
  onSelect: () => void
  onHover: () => void
  isAction?: boolean
}) {
  const Icon = cmd.icon

  return (
    <button
      className={`
        flex items-center gap-3 w-full rounded-lg px-3 py-2 text-sm transition-colors duration-100 cursor-pointer
        ${
          isSelected
            ? "bg-emerald-500/10 text-emerald-400 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.2)]"
            : "text-foreground/80 hover:bg-muted/60"
        }
      `}
      onClick={onSelect}
      onMouseEnter={onHover}
      onMouseMove={onHover}
    >
      <div
        className={`flex items-center justify-center h-6 w-6 rounded-md shrink-0 ${
          isSelected
            ? isAction
              ? "bg-emerald-500/20 text-emerald-400"
              : "bg-emerald-500/20 text-emerald-400"
            : isAction
              ? "bg-violet-500/10 text-violet-400"
              : "bg-muted/60 text-muted-foreground"
        }`}
      >
        <Icon className="h-3.5 w-3.5" />
      </div>
      <span className="flex-1 text-left truncate">{cmd.label}</span>
      <kbd
        className={`pointer-events-none inline-flex h-5 items-center rounded border px-1.5 font-mono text-[10px] font-medium ${
          isSelected
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400/70"
            : "border-border/30 bg-muted/40 text-muted-foreground/40"
        }`}
      >
        {cmd.shortcut}
      </kbd>
    </button>
  )
}
