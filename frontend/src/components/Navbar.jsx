import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X, ChevronDown, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  {
    label: 'Services',
    href: '/services',
  },
  { label: 'Schemes', href: '/schemes' },
  { label: 'Ai Advisory', href: '/advisory' },
  { label: 'Contact', href: '/contact' },
  { label: 'Selling Store', href: '/crop-portal' },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled
          ? 'bg-card/95 backdrop-blur-xl shadow-sm border-b border-border py-3'
          : 'bg-transparent py-5'
      )}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="relative h-10 w-10 overflow-hidden rounded-xl bg-primary/10 p-1">
            <img src="/images/logo.png" alt="Krishi Sathi Logo" className="h-full w-full object-contain" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold leading-tight text-foreground">Krishi Sathi</span>
            <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Smart Farming</span>
          </div>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <div
              key={link.label}
              className="relative"
              onMouseEnter={() => link.children && setActiveDropdown(link.label)}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <Link
                to={link.href}
                className="flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground"
              >
                {link.label}
                {link.children && <ChevronDown className="h-3.5 w-3.5" />}
              </Link>
              {link.children && activeDropdown === link.label && (
                <div className="absolute top-full left-0 mt-1 w-52 overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-xl">
                  {link.children.map((child) => (
                    <Link
                      key={child.label}
                      to={child.href}
                      className="block rounded-xl px-4 py-2.5 text-sm text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <button className="rounded-full p-2.5 text-foreground/60 transition-colors hover:bg-secondary hover:text-foreground" aria-label="Search">
            <Search className="h-4.5 w-4.5" />
          </button>
          <Link to="/store-login">
            <Button variant="ghost" className="rounded-full text-sm font-medium text-foreground/80 hover:bg-secondary hover:text-foreground">
              Sign in
            </Button>
          </Link>
          <Link to="/store-login">
            <Button className="rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25">
              Sign up
            </Button>
          </Link>
        </div>

        <button className="rounded-xl p-2 text-foreground lg:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="absolute top-full left-0 right-0 border-t border-border bg-card/98 p-6 shadow-lg backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link key={link.label} to={link.href} onClick={() => setMobileOpen(false)} className="rounded-xl px-4 py-3 text-base font-medium text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground">
                {link.label}
              </Link>
            ))}
            <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
              <Link to="/login" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" className="w-full rounded-full border-border text-foreground hover:bg-secondary">Sign in</Button>
              </Link>
              <Link to="/auth" onClick={() => setMobileOpen(false)}>
                <Button className="w-full rounded-full bg-primary text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary/90">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
