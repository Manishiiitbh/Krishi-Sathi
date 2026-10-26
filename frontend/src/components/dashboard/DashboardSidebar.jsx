import { store } from '@/lib/api'
import { useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard, ShoppingCart, Tractor, TrendingUp,
  BrainCircuit, IndianRupee, FileText, Settings, LogOut,
  ChevronLeft, Bell, CloudSun,
} from "lucide-react"

const navItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Buying Center", href: "/dashboard/buying", icon: ShoppingCart },
  { label: "Selling Center", href: "/dashboard/selling", icon: TrendingUp },
  { label: "Booking Center", href: "/dashboard/booking", icon: Tractor },
  { label: "AI Advisory", href: "/dashboard/advisory", icon: BrainCircuit },
  { label: "Financials", href: "/dashboard/financials", icon: IndianRupee },
  { label: "Schemes", href: "/dashboard/schemes", icon: FileText },
]

export function DashboardSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()

  return (
    <aside className={cn("flex max-md:w-full max-md:items-center md:sticky md:top-[var(--site-header-height)] md:h-[calc(100dvh-var(--site-header-height))] md:flex-col md:overflow-y-auto border-r border-sidebar-border bg-sidebar transition-all duration-300", collapsed ? "w-20" : "w-64")}>
      <div className="hidden md:flex items-center justify-between border-b border-sidebar-border p-5">
        <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
          <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-sidebar-primary/10 p-1">
            <img src="/images/logo.png" alt="Krishi Sathi" className="h-full w-full object-contain" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-base font-bold text-sidebar-foreground">Krishi Sathi</span>
              <span className="text-[9px] font-medium uppercase tracking-widest text-sidebar-foreground/40">Dashboard</span>
            </div>
          )}
        </Link>
        <button onClick={() => setCollapsed(!collapsed)} className={cn("flex h-8 w-8 items-center justify-center rounded-lg text-sidebar-foreground/50 transition-all hover:bg-sidebar-accent", collapsed && "rotate-180")} aria-label="Toggle sidebar">
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>
      <nav aria-label="Dashboard" className="min-w-0 flex-1 overflow-auto p-2 md:p-3">
        <ul className="flex gap-1 md:flex-col">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href
            const Icon = item.icon
            return (
              <li key={item.label}>
                <Link to={item.href} aria-label={item.label} className={cn("flex whitespace-nowrap items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all", isActive ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm" : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground")}>
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className={collapsed ? "md:hidden" : undefined}>{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="border-sidebar-border max-md:border-l md:border-t md:p-3">
        <Link to="/dashboard" className="hidden md:flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground">
          <Settings className="h-5 w-5 shrink-0" />{!collapsed && <span>Settings</span>}
        </Link>
        <button aria-label="Log out" onClick={async () => {
          const { error } = await store("logout", "POST")
          if (error) return alert(error.message)
          window.location.assign("/")
        }} className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-destructive/80 transition-colors hover:bg-destructive/5 hover:text-destructive">
          <LogOut className="h-5 w-5 shrink-0" />{!collapsed && <span className="hidden md:inline">Log Out</span>}
        </button>
      </div>
    </aside>
  )
}

export function DashboardTopbar() {
  return (
    <header className="md:sticky md:top-[var(--site-header-height)] z-40 flex items-center justify-between border-b border-border bg-card/95 px-4 md:px-6 py-4 backdrop-blur-md">
      <div>
        <h1 className="text-base sm:text-xl font-bold text-foreground">Good Morning, Rajesh</h1>
        <p className="hidden sm:block text-sm text-muted-foreground">Here is what is happening with your farm today.</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-xl bg-secondary px-4 py-2.5 md:flex">
          <CloudSun className="h-5 w-5 text-primary" />
          <div><p className="text-sm font-semibold text-foreground">28&deg;C</p><p className="text-[10px] text-muted-foreground">Pune</p></div>
        </div>
        <button className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-muted-foreground transition-colors hover:text-foreground" aria-label="Notifications">
          <Bell className="h-5 w-5" />
          <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[9px] font-bold text-accent-foreground">3</span>
        </button>
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 overflow-hidden rounded-xl">
            <img src="/images/farmer-1.jpg" alt="Profile" className="h-full w-full object-cover" />
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-semibold text-foreground">Rajesh Patel</p>
            <p className="text-[10px] text-muted-foreground">Farmer</p>
          </div>
        </div>
      </div>
    </header>
  )
}
