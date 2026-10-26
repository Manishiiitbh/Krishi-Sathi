import { useState } from 'react'
import { Search, Heart, ShoppingCart, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCart } from './CartContext'

const categories = [
  'All Categories',
  'Seeds',
  'Fertilizers',
  'Pesticides',
  'Equipment',
  'Irrigation',
  'Produce',
  'Organic',
]

export function MarketplaceHeader({ onSearch, onCategoryChange }) {
  const { cartCount, wishlist, setIsCartOpen } = useCart()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All Categories')
  const [categoryOpen, setCategoryOpen] = useState(false)

  const handleSearch = () => onSearch?.(searchQuery)
  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat)
    setCategoryOpen(false)
    onCategoryChange?.(cat)
  }

  return (
    <div role="region" aria-label="Marketplace tools" className="border-b border-border bg-card shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-4 sm:gap-6 sm:px-6">
        <div className="relative flex min-w-0 flex-1 items-center">
          <div className="relative">
            <button
              onClick={() => setCategoryOpen(!categoryOpen)}
              className="flex h-11 items-center gap-1.5 rounded-l-xl border border-r-0 border-border bg-secondary px-2 sm:px-4 text-sm font-medium text-secondary-foreground"
            >
              <span className="hidden sm:inline">{selectedCategory}</span>
              <span className="sm:hidden">All</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {categoryOpen && (
              <div className="absolute top-full left-0 z-50 mt-1 w-48 overflow-hidden rounded-xl border border-border bg-card p-1 shadow-xl">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => handleCategorySelect(cat)}
                    className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${selectedCategory === cat ? 'bg-primary/10 text-primary font-medium' : 'text-foreground hover:bg-secondary'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Input
            type="search"
            placeholder="Search for seeds, fertilizers, equipment..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              onSearch?.(e.target.value)
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="min-w-0 h-11 rounded-none border-border text-sm"
          />
          <Button
            aria-label="Search products"
            onClick={handleSearch}
            className="h-11 rounded-r-xl rounded-l-none bg-primary px-5 text-primary-foreground hover:bg-primary/90"
          >
            <Search className="h-4.5 w-4.5" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <button className="relative hidden sm:flex flex-col items-center gap-0.5 rounded-xl px-1 sm:px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
            <Heart className="h-5 w-5" />
            <span className="text-[10px] font-medium">Wishlist</span>
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-primary-foreground">
                {wishlist.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex flex-col items-center gap-0.5 rounded-xl px-1 sm:px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="text-[10px] font-medium">Cart</span>
            {cartCount > 0 && (
              <span className="absolute -top-0.5 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
