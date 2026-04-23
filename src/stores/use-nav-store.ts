import { create } from 'zustand'

export type NavItem =
  | 'dashboard'
  | 'pages'
  | 'products'
  | 'posts'
  | 'marketing'
  | 'comments'
  | 'orders'
  | 'revenue'
  | 'settings'

interface NavStore {
  activeNav: NavItem
  sidebarOpen: boolean
  setActiveNav: (nav: NavItem) => void
  setSidebarOpen: (open: boolean) => void
}

export const useNavStore = create<NavStore>((set) => ({
  activeNav: 'dashboard',
  sidebarOpen: true,
  setActiveNav: (nav) => set({ activeNav: nav }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}))
