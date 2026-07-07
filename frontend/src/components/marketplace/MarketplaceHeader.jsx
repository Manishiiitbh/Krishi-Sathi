import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Heart, ShoppingCart, User, Phone, Menu, ChevronDown, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCart } from './CartContext'

const categories = ['All Categories', 'Seeds', 'Fertilizers', 'Pesticides', 'Equipment', 'Irrigation', 'Produce', 'Organic']
const navLinks = [
  { label: 'Home', href: '/' }, { label: 'Shop', href: '/marketplace' }, { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' }, { label: 'Schemes', href: '/schemes' }, { label: 'Contact', href: '/contact' },
]

export function MarketplaceHeader({ onSearch, onCategoryChange }) {
  const { cartCount, wishlist, setIsCartOpen } = useCart()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All Categories')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [categoryOpen, setCategoryOpen] = useState(false)

  const handleSearch = () => onSearch?.(searchQuery)
  const handleCategorySelect = (cat) => { setSelectedCategory(cat); setCategoryOpen(false); onCategoryChange?.(cat) }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card shadow-sm">
      <div className="border-b border-border bg-primary">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2">
          <div className="flex items-center gap-4">
            <button className="text-xs text-primary-foreground/80 hover:text-primary-foreground">English</button>
            <span className="text-primary-foreground/30">|</span>
            <button className="text-xs text-primary-foreground/80 hover:text-primary-foreground">INR - Indian Rupee</button>
          </div>
          <div className="hidden items-center gap-6 md:flex">
            <Link to="/about" className="text-xs text-primary-foreground/80 hover:text-primary-foreground">About Us</Link>
            <Link to="/contact" className="text-xs text-primary-foreground/80 hover:text-primary-foreground">Contact Us</Link>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-6 py-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <div className="relative h-10 w-10 overflow-hidden rounded-xl bg-primary/10 p-1"><img src="/images/logo.png" alt="Krishi Sathi" className="h-full w-full object-contain" /></div>
            <div className="hidden flex-col sm:flex"><span className="text-lg font-bold leading-tight text-foreground">Krishi Sathi</span><span className="text-[9px] font-medium uppercase tracking-widest text-muted-foreground">Marketplace</span></div>
          </Link>
          <div className="relative flex flex-1 items-center">
            <div className="relative">
              <button onClick={() => setCategoryOpen(!categoryOpen)} className="flex h-11 items-center gap-1.5 rounded-l-xl border border-r-0 border-border bg-secondary px-4 text-sm font-medium text-secondary-foreground">
                <span className="hidden sm:inline">{selectedCategory}</span><span className="sm:hidden">All</span><ChevronDown className="h-3.5 w-3.5" />
              </button>
              {categoryOpen && (
                <div className="absolute top-full left-0 z-50 mt-1 w-48 overflow-hidden rounded-xl border border-border bg-card p-1 shadow-xl">
                  {categories.map((cat) => (<button key={cat} onClick={() => handleCategorySelect(cat)} className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${selectedCategory === cat ? 'bg-primary/10 text-primary font-medium' : 'text-foreground hover:bg-secondary'}`}>{cat}</button>))}
                </div>
              )}
            </div>
            <Input type="search" placeholder="Search for seeds, fertilizers, equipment..." value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); onSearch?.(e.target.value) }} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} className="h-11 rounded-none border-border text-sm" />
            <Button onClick={handleSearch} className="h-11 rounded-r-xl rounded-l-none bg-primary px-5 text-primary-foreground hover:bg-primary/90"><Search className="h-4.5 w-4.5" /></Button>
          </div>
          <div className="hidden items-center gap-2 lg:flex">
            <Link to="/login" className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"><User className="h-5 w-5" /><span className="text-[10px] font-medium">Sign in</span></Link>
            <button className="relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"><Heart className="h-5 w-5" /><span className="text-[10px] font-medium">Wishlist</span>{wishlist.length > 0 && <span className="absolute -top-0.5 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-primary-foreground">{wishlist.length}</span>}</button>
            <button onClick={() => setIsCartOpen(true)} className="relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"><ShoppingCart className="h-5 w-5" /><span className="text-[10px] font-medium">Cart</span>{cartCount > 0 && <span className="absolute -top-0.5 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">{cartCount}</span>}</button>
          </div>
          <button className="rounded-xl p-2 text-foreground lg:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">{mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}</button>
        </div>
      </div>
      <div className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
          <div className="hidden items-center lg:flex">
            <button className="flex items-center gap-2 border-r border-border bg-secondary px-5 py-3 text-sm font-medium text-secondary-foreground"><Menu className="h-4 w-4" />Browse Categories</button>
            {navLinks.map((link) => (<Link key={link.label} to={link.href} className="px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-primary">{link.label}</Link>))}
          </div>
          <div className="hidden items-center gap-2 py-2 lg:flex"><Phone className="h-4 w-4 text-primary" /><span className="text-sm font-medium text-foreground">Helpline:</span><span className="text-sm font-semibold text-primary">1800-123-4567</span></div>
        </div>
      </div>
      {mobileMenuOpen && (
        <div className="border-t border-border bg-card p-6 lg:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (<Link key={link.label} to={link.href} onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-4 py-3 text-base font-medium text-foreground hover:bg-secondary">{link.label}</Link>))}
            <div className="mt-4 flex gap-3 border-t border-border pt-4">
              <button onClick={() => { setIsCartOpen(true); setMobileMenuOpen(false) }} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground"><ShoppingCart className="h-4 w-4" />Cart ({cartCount})</button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
