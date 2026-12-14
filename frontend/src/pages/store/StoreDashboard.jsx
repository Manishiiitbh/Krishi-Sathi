import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Heart,
  House,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PackagePlus,
  Settings,
  ShoppingCart,
  Sparkles,
  Store,
  Tractor,
  Wheat,
  X,
  ClipboardList,
  Landmark,
  Clock3,
} from 'lucide-react'
import { useSession } from '@/components/Session'
import { ProfileAvatar } from '@/components/ProfileMenu'
import HomeUpdates from '@/components/landing/HomeUpdates'
import { SchemePreview } from '../SchemesPage'
import { store } from '@/lib/api'

const shop = ['/store', Store, 'Krishi Store', 'wheat-seeds']
const rent = ['/renter', Tractor, 'Rent equipment', 'modern-tractor']
const sell = ['/store-dashboard/sell-crops', Wheat, 'Sell crops', 'hero-vegetables']
const chat = ['/mcp', MessageSquare, 'Krishi AI Chat', 'hero-farmer']
const advice = ['/advisor', Sparkles, 'AI advisory']
const orders = ['/my-orders', Package, 'My orders']
const cart = ['/cart', ShoppingCart, 'Cart']
const saved = ['/wishlist', Heart, 'Wishlist']
const schemes = ['/store-dashboard/schemes', Landmark, 'Schemes', 'farmer-3']
const add = ['/store/add', PackagePlus, 'Add product', 'wheat-seeds']
const listings = ['/lister', ClipboardList, 'Listed products', 'farm-tools']
const sales = ['/business-orders', Package, 'Orders received', 'hero-vegetables']
const fleet = ['/equipment-lister', Tractor, 'Manage fleet', 'modern-tractor']
const settings = ['/settings', Settings, 'Settings']

const dashboards = {
  farmer: {
    label: 'Farmer',
    groups: [
      ['Marketplace', [shop, rent, sell]],
      ['Farm tools', [advice, chat]],
      ['Government support', [schemes]],
    ],
    primary: advice,
    action: 'Ask Krishi AI',
    shortcuts: [shop, rent, sell, chat],
    stats: [
      ['orders', orders, 'Orders placed'],
      ['bookings', rent, 'Active bookings'],
      ['cart', cart, 'Products in cart'],
      ['wishlist', saved, 'Saved items'],
    ],
  },
  store: {
    label: 'Store owner',
    groups: [['My business', [add, listings, sales]]],
    primary: add,
    action: 'Add product',
    shortcuts: [listings, sales],
    stats: [
      ['products', listings, 'Listed products'],
      ['orders', sales, 'Orders received'],
      ['pending', sales, 'Pending orders', Clock3],
    ],
  },
  tractor: {
    label: 'Equipment owner',
    groups: [['My business', [fleet]]],
    primary: fleet,
    action: 'Manage fleet',
    shortcuts: [fleet, schemes],
    stats: [
      ['equipment', fleet, 'Machines listed'],
      ['bookings', fleet, 'Total bookings', ClipboardList],
      ['upcoming', fleet, 'Upcoming bookings', CalendarDays],
    ],
  },
}

function Sidebar({ config, close }) {
  const { logout } = useSession()
  const { pathname } = useLocation()
  const shopping = [orders, cart, saved].some(([path]) => pathname === path)
  return (
    <div className="dash-rail">
      <div className="dash-logo">
        <Link to="/" className="ks-brand">
          <span aria-hidden="true" />
          Krishi Sathi
        </Link>
        {close && (
          <button aria-label="Close navigation" onClick={close}>
            <X />
          </button>
        )}
      </div>
      <nav aria-label="Dashboard navigation" onClick={close}>
        <NavLink end to="/store-dashboard">
          <LayoutDashboard />
          Dashboard
        </NavLink>
        {config.groups.map(([name, links]) => (
          <div key={name}>
            <p>{name}</p>
            {links.map(([path, Icon, label]) => (
              <NavLink to={path} key={path} className={path === shop[0] && shopping ? 'dash-store-active' : undefined}>
                <Icon />
                {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="dash-account">
        <Link to={settings[0]}>
          <Settings />
          Settings
        </Link>
        <button onClick={logout}>
          <LogOut />
          Sign out
        </button>
      </div>
    </div>
  )
}

function Activity({ config }) {
  const [data, setData] = useState()
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let active = true
    setData(undefined)
    store('stats').then(({ data }) => {
      if (active) setData(data)
    })
    return () => {
      active = false
    }
  }, [retry])
  if (data === null)
    return (
      <p role="alert" className="dash-retry">
        Couldn’t load account activity. <button onClick={() => setRetry((n) => n + 1)}>Try again</button>
      </p>
    )
  return (
    <section aria-label="Account activity" className="dash-counts" aria-busy={data === undefined}>
      {config.stats.map(([key, [path, Icon], label, Symbol = Icon]) => (
        <Link to={path} key={key}>
          <span className="dash-icon">
            <Symbol size={22} />
          </span>
          <div>
            <strong>{data?.[key]?.toLocaleString('en-IN') ?? '—'}</strong>
            <p>{label}</p>
          </div>
        </Link>
      ))}
    </section>
  )
}

export default function Dashboard({ title = 'Dashboard', children }) {
  const { user } = useSession()
  const config = dashboards[user.business_type || 'farmer']
  const drawer = useRef(null)
  const now = new Date()
  const hour = now.getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const [path, Icon] = config.primary
  return (
    <div className="dash-page">
      <aside className="dash-sidebar">
        <Sidebar config={config} />
      </aside>
      <dialog
        className="dash-drawer"
        aria-label="Dashboard navigation"
        ref={drawer}
        onClick={(e) => {
          if (e.target === drawer.current) drawer.current.close()
        }}
      >
        <Sidebar config={config} close={() => drawer.current.close()} />
      </dialog>
      <main className="dash-main">
        <div className="dash-top">
          <button
            className="dash-menu"
            aria-label="Open navigation"
            onClick={() => drawer.current.showModal()}
          >
            <Menu />
          </button>
          <h1>{title}</h1>
          <span className="dash-date">
            <CalendarDays size={17} />
            {now.toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </span>
          <Link
            to="/"
            aria-label="Home"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#103d2c] px-4 text-sm font-semibold text-white transition-colors hover:bg-black max-[480px]:w-10 max-[480px]:px-0"
          >
            <House size={17} aria-hidden="true" />
            <span className="max-[480px]:hidden">Home</span>
          </Link>
          <Link to="/settings" aria-label="Profile settings" className="shrink-0 rounded-full">
            <ProfileAvatar photo={user.photo} />
          </Link>
        </div>
        {children ?? (
          <>
            <section className="dash-banner">
              <div className="dash-label">
                <Wheat size={17} />
                {config.label} account
              </div>
              <h2 className="dash-welcome">
                {greeting}, <em>{user.full_name.split(' ')[0]}!</em>
              </h2>
              <Link to={path}>
                <Icon size={17} />
                {config.action}
                <ArrowRight size={16} />
              </Link>
            </section>
            <Activity key={user.id} config={config} />
            <section className="dash-actions">
              <h2>Quick actions</h2>
              <div className="dash-shortcuts">
                {config.shortcuts.map(([to, Symbol, label, photo]) => (
                  <Link key={to} to={to}>
                    <div>
                      <img alt="" src={'/images/' + photo + '.jpg'} />
                      <span>
                        <Symbol size={19} />
                      </span>
                    </div>
                    <strong>
                      {label}
                      <ArrowUpRight size={17} />
                    </strong>
                  </Link>
                ))}
              </div>
            </section>
            <HomeUpdates dashboard />
            {user.account_type === 'farmer' && <SchemePreview />}
          </>
        )}
      </main>
    </div>
  )
}
