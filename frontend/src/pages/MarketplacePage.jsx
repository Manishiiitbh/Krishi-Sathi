import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Truck, Shield, Headphones, Clock, ArrowRight, Leaf, Droplets, Bug, Wrench, Wheat, Sprout, Tractor } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CartProvider } from '@/components/marketplace/CartContext'
import { MarketplaceHeader } from '@/components/marketplace/MarketplaceHeader'
import { ProductCard } from '@/components/marketplace/ProductCard'
import { CartSidebar } from '@/components/marketplace/CartSidebar'
import { Footer } from '@/components/Footer'

const categoryIcons = [
  { name: 'All', icon: Wheat, color: 'bg-primary/10' }, { name: 'Seeds', icon: Sprout, color: 'bg-mint' },
  { name: 'Fertilizers', icon: Leaf, color: 'bg-cream' }, { name: 'Pesticides', icon: Bug, color: 'bg-lavender' },
  { name: 'Tools', icon: Wrench, color: 'bg-soft-blue' }, { name: 'Irrigation', icon: Droplets, color: 'bg-mint' },
  { name: 'Equipment', icon: Tractor, color: 'bg-cream' }, { name: 'Produce', icon: Wheat, color: 'bg-lavender' },
]

const allProducts = [
  { id: '1', name: 'Premium Hybrid Wheat Seeds - High Yield Variety HW-302', image: '/images/products/wheat.jpg', price: 450, originalPrice: 600, rating: 4.5, reviews: 128, sold: 304, total: 700, discount: 25, category: 'Seeds', seller: 'AgroSeeds India' },
  { id: '2', name: 'Organic NPK Fertilizer - Balanced Growth Formula 20kg', image: '/images/products/fertilizer.jpg', price: 850, originalPrice: 1100, rating: 4.7, reviews: 245, sold: 200, total: 250, discount: 23, category: 'Fertilizers', seller: 'GreenGrow India' },
  { id: '3', name: 'Basmati Rice - Premium Export Quality Long Grain', image: '/images/products/rice.jpg', price: 2500, rating: 4.8, reviews: 89, sold: 45, total: 500, category: 'Produce', seller: 'Punjab Agro' },
  { id: '4', name: 'Agricultural Drone - 10L Spray Capacity GPS Enabled', image: '/images/products/drone.jpg', price: 125000, originalPrice: 150000, rating: 4.9, reviews: 34, sold: 700, total: 800, discount: 17, category: 'Equipment', seller: 'TechFarm' },
  { id: '5', name: 'Bio Pesticide Spray - Neem Based Organic Protection 5L', image: '/images/products/pesticide.jpg', price: 580, originalPrice: 840, rating: 4.3, reviews: 167, sold: 450, total: 500, discount: 31, category: 'Pesticides', seller: 'BioShield Agro' },
  { id: '6', name: 'Professional Farming Tool Kit - 12 Piece Set', image: '/images/products/tools.jpg', price: 2200, rating: 4.6, reviews: 78, sold: 120, total: 300, category: 'Tools', seller: 'FarmTools Pro' },
  { id: '7', name: 'Drip Irrigation Complete Kit - 1 Acre Coverage', image: '/images/products/irrigation.jpg', price: 8500, originalPrice: 12000, rating: 4.7, reviews: 203, sold: 89, total: 150, discount: 29, category: 'Irrigation', seller: 'IrriTech' },
  { id: '8', name: 'Hybrid Vegetable Seed Collection - 15 Varieties Pack', image: '/images/products/seeds.jpg', price: 320, originalPrice: 480, rating: 4.4, reviews: 312, sold: 180, total: 400, discount: 33, category: 'Seeds', seller: 'SeedVault India' },
]

function CountdownTimer() {
  const [time, setTime] = useState({ days: 273, hours: 23, mins: 59, secs: 49 })
  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prev) => {
        let { days, hours, mins, secs } = prev; secs--
        if (secs < 0) { secs = 59; mins-- }; if (mins < 0) { mins = 59; hours-- }; if (hours < 0) { hours = 23; days-- }
        return { days, hours, mins, secs }
      })
    }, 1000); return () => clearInterval(interval)
  }, [])
  return (
    <div className="flex items-center gap-2">
      {Object.entries(time).map(([label, value]) => (
        <div key={label} className="flex items-center gap-2">
          <div className="flex flex-col items-center"><span className="rounded-lg bg-primary px-2.5 py-1 font-mono text-sm font-bold text-primary-foreground">{String(value).padStart(2, '0')}</span><span className="mt-1 text-[9px] uppercase text-muted-foreground">{label}</span></div>
          {label !== 'secs' && <span className="mb-4 text-muted-foreground">:</span>}
        </div>
      ))}
    </div>
  )
}

function MarketplaceContent() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [headerCategory, setHeaderCategory] = useState('All Categories')
  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      const matchesSearch = searchQuery === '' || product.name.toLowerCase().includes(searchQuery.toLowerCase()) || product.category.toLowerCase().includes(searchQuery.toLowerCase()) || product.seller.toLowerCase().includes(searchQuery.toLowerCase())
      const activeCat = headerCategory !== 'All Categories' ? headerCategory : selectedCategory
      const matchesCategory = activeCat === 'All' || activeCat === 'All Categories' || product.category === activeCat
      return matchesSearch && matchesCategory
    })
  }, [searchQuery, selectedCategory, headerCategory])
  const flashDeals = allProducts.filter((p) => p.discount && p.discount > 0)

  return (
    <div className="min-h-screen bg-background">
      <MarketplaceHeader onSearch={setSearchQuery} onCategoryChange={(cat) => { setHeaderCategory(cat); setSelectedCategory(cat === 'All Categories' ? 'All' : cat) }} />
      <CartSidebar />
      <section className="mx-auto max-w-7xl px-6 pt-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="relative col-span-1 overflow-hidden rounded-3xl bg-primary md:col-span-2">
            <div className="absolute inset-0 opacity-10"><div className="hero-grid-pattern absolute inset-0" /></div>
            <div className="relative flex items-center p-8 md:p-12">
              <div className="flex-1">
                <Badge className="mb-4 rounded-full border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-xs font-semibold text-primary-foreground">New Arrivals</Badge>
                <h2 className="mb-3 text-3xl font-extrabold text-primary-foreground md:text-4xl"><span className="text-balance">{'The new way'}<br />{'to buy farm supplies'}</span></h2>
                <a href="#products"><Button className="mt-4 rounded-full bg-primary-foreground px-6 text-sm font-semibold text-primary shadow-lg hover:bg-primary-foreground/90">Discover now</Button></a>
              </div>
              <div className="relative hidden h-48 w-48 overflow-hidden rounded-2xl md:block"><img src="/images/fresh-produce.jpg" alt="Farm produce" className="h-full w-full object-cover" /></div>
            </div>
          </div>
          <div className="flex flex-col gap-5">
            <div className="relative overflow-hidden rounded-3xl bg-mint p-6"><p className="text-xs font-semibold uppercase tracking-wider text-primary">Limited super</p><h3 className="mt-1 text-lg font-bold text-foreground">Organic Seeds</h3><p className="text-sm text-muted-foreground">Discount 30% on products</p></div>
            <div className="relative overflow-hidden rounded-3xl bg-cream p-6"><p className="text-xs font-semibold uppercase tracking-wider text-primary">New Collection</p><h3 className="mt-1 text-lg font-bold text-foreground">Smart Equipment</h3><p className="text-sm text-muted-foreground">Latest trending designs</p></div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[{ icon: Truck, title: 'Free Shipping', desc: 'Free on orders over Rs 5000' }, { icon: Shield, title: 'Safe Payment', desc: '100% secure payment' }, { icon: Headphones, title: '24/7 Support', desc: 'Friendly support available' }].map((badge) => {
            const Icon = badge.icon
            return (<div key={badge.title} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10"><Icon className="h-6 w-6 text-primary" /></div><div><p className="font-bold text-card-foreground">{badge.title}</p><p className="text-sm text-muted-foreground">{badge.desc}</p></div></div>)
          })}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 pb-8" id="products">
        <div className="flex gap-4 overflow-x-auto pb-2">
          {categoryIcons.map((cat) => {
            const Icon = cat.icon
            return (<button key={cat.name} onClick={() => { setSelectedCategory(cat.name); setHeaderCategory('All Categories') }} className={`flex shrink-0 flex-col items-center gap-2 rounded-2xl border px-6 py-4 transition-all ${selectedCategory === cat.name ? 'border-primary/30 bg-primary/5 shadow-md' : 'border-border bg-card hover:border-primary/20 hover:shadow-md'}`}>
              <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${selectedCategory === cat.name ? 'bg-primary/15' : cat.color}`}><Icon className={`h-7 w-7 ${selectedCategory === cat.name ? 'text-primary' : 'text-foreground'}`} /></div>
              <span className={`text-xs font-semibold ${selectedCategory === cat.name ? 'text-primary' : 'text-foreground'}`}>{cat.name}</span>
            </button>)
          })}
        </div>
      </section>
      {searchQuery === '' && selectedCategory === 'All' && (
        <section className="mx-auto max-w-7xl px-6 pb-16">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div><p className="text-sm font-medium text-primary">Flash deals</p><h2 className="text-2xl font-extrabold text-foreground md:text-3xl">Right offers and discounts</h2></div>
            <div className="flex items-center gap-4"><div className="flex items-center gap-2 text-sm text-muted-foreground"><Clock className="h-4 w-4" /><span>Hurry Up! Offer ends in:</span></div><CountdownTimer /></div>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">{flashDeals.slice(0, 4).map((product) => (<ProductCard key={product.id} product={product} />))}</div>
        </section>
      )}
      {searchQuery === '' && selectedCategory === 'All' && (
        <section className="mx-auto max-w-7xl px-6 pb-16">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="relative overflow-hidden rounded-3xl bg-mint p-8"><Badge className="mb-3 rounded-full bg-primary/10 px-3 text-xs font-bold text-primary">30% off</Badge><h3 className="mb-2 text-2xl font-extrabold text-foreground">Organic products</h3><p className="mb-5 text-sm text-muted-foreground">Pure and natural farming supplies</p><Button onClick={() => setSelectedCategory('Seeds')} className="rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Shop now <ArrowRight className="ml-2 h-4 w-4" /></Button></div>
            <div className="relative overflow-hidden rounded-3xl bg-lavender p-8"><Badge className="mb-3 rounded-full bg-primary/10 px-3 text-xs font-bold text-primary">50% off</Badge><h3 className="mb-2 text-2xl font-extrabold text-foreground">Premium equipment</h3><p className="mb-5 text-sm text-muted-foreground">Latest technology for modern farmers</p><Button onClick={() => setSelectedCategory('Equipment')} className="rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Shop now <ArrowRight className="ml-2 h-4 w-4" /></Button></div>
          </div>
        </section>
      )}
      <section className="mx-auto max-w-7xl px-6 pb-16">
        <div className="mb-8 flex items-center justify-between">
          <div><h2 className="text-2xl font-extrabold text-foreground md:text-3xl">{selectedCategory === 'All' && searchQuery === '' ? 'Products we have chosen for you' : `Showing results ${searchQuery ? `for "${searchQuery}"` : ''} ${selectedCategory !== 'All' ? `in ${selectedCategory}` : ''}`}</h2><p className="mt-1 text-sm text-muted-foreground">{filteredProducts.length} products found</p></div>
          {(selectedCategory !== 'All' || searchQuery !== '') && (<Button variant="outline" onClick={() => { setSelectedCategory('All'); setSearchQuery(''); setHeaderCategory('All Categories') }} className="rounded-full border-border text-sm font-medium text-foreground hover:bg-secondary">Clear Filters</Button>)}
        </div>
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">{filteredProducts.map((product) => (<ProductCard key={product.id} product={product} />))}</div>
        ) : (
          <div className="py-20 text-center"><Wheat className="mx-auto mb-4 h-16 w-16 text-muted-foreground/40" /><h3 className="text-xl font-bold text-foreground">No products found</h3><p className="mt-2 text-sm text-muted-foreground">Try adjusting your search or filters</p><Button onClick={() => { setSelectedCategory('All'); setSearchQuery('') }} className="mt-6 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90">View All Products</Button></div>
        )}
      </section>
      <Footer />
    </div>
  )
}

export default function MarketplacePage() {
  return <CartProvider><MarketplaceContent /></CartProvider>
}
