import { useState } from 'react'
import { Heart, Star, ShoppingCart, Check, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCart } from './CartContext'

export function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart()
  const [addedToCart, setAddedToCart] = useState(false)
  const [showQuickView, setShowQuickView] = useState(false)
  const hasDiscount = product.discount && product.discount > 0
  const wishlisted = isInWishlist(product.id)

  const handleAddToCart = () => {
    addToCart({ id: product.id, name: product.name, image: product.image, price: product.price, seller: product.seller })
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  return (
    <>
      <div className="group relative overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
        <div className="relative aspect-square overflow-hidden bg-secondary/50">
          <img src={product.image} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-foreground/0 opacity-0 transition-all group-hover:bg-foreground/5 group-hover:opacity-100">
            <button onClick={() => setShowQuickView(true)} className="flex h-10 w-10 items-center justify-center rounded-full bg-card shadow-md transition-transform hover:scale-110" aria-label="Quick view"><Eye className="h-4 w-4 text-foreground" /></button>
          </div>
          <button onClick={() => toggleWishlist(product.id)} className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full shadow-sm backdrop-blur-sm transition-colors ${wishlisted ? 'bg-destructive/10 text-destructive' : 'bg-card/90 text-muted-foreground hover:text-destructive'}`} aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}>
            <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
          {hasDiscount && <Badge className="absolute top-3 left-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">{product.discount}% Off</Badge>}
        </div>
        <div className="p-5">
          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">{product.category}</p>
          <h3 className="mb-2 line-clamp-2 text-sm font-bold text-card-foreground">{product.name}</h3>
          <div className="mb-3 flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-primary">Rs {product.price.toLocaleString()}</span>
            {product.originalPrice && <span className="text-sm text-muted-foreground line-through">Rs {product.originalPrice.toLocaleString()}</span>}
          </div>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex gap-0.5">{[...Array(5)].map((_, i) => (<Star key={i} className={`h-3.5 w-3.5 ${i < Math.floor(product.rating) ? 'fill-primary text-primary' : 'fill-muted text-muted'}`} />))}</div>
            <span className="text-xs text-muted-foreground">({product.reviews} Reviews)</span>
          </div>
          <div className="mb-4">
            <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground"><span>Sold: {product.sold}/{product.total}</span></div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(product.sold / product.total) * 100}%` }} /></div>
          </div>
          <Button onClick={handleAddToCart} disabled={addedToCart} className={`w-full rounded-xl text-sm font-semibold shadow-sm transition-all ${addedToCart ? 'bg-primary/10 text-primary' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
            {addedToCart ? <><Check className="mr-2 h-4 w-4" />Added to Cart</> : <><ShoppingCart className="mr-2 h-4 w-4" />Add to Cart</>}
          </Button>
        </div>
      </div>
      {showQuickView && (
        <>
          <div className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-sm" onClick={() => setShowQuickView(false)} />
          <div className="fixed left-1/2 top-1/2 z-50 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-3xl border border-border bg-card shadow-2xl">
            <div className="flex flex-col md:flex-row">
              <div className="relative aspect-square w-full md:w-1/2"><img src={product.image} alt={product.name} className="h-full w-full object-cover" /></div>
              <div className="flex flex-col justify-between p-6 md:w-1/2">
                <div>
                  <Badge className="mb-3 rounded-full bg-secondary text-xs font-medium text-secondary-foreground">{product.category}</Badge>
                  <h3 className="mb-2 text-xl font-bold text-foreground">{product.name}</h3>
                  <p className="mb-1 text-sm text-muted-foreground">by {product.seller}</p>
                  <div className="mb-4 flex items-center gap-2">
                    <div className="flex gap-0.5">{[...Array(5)].map((_, i) => (<Star key={i} className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'fill-primary text-primary' : 'fill-muted text-muted'}`} />))}</div>
                    <span className="text-sm text-muted-foreground">({product.reviews})</span>
                  </div>
                  <div className="mb-4 flex items-baseline gap-3">
                    <span className="text-2xl font-extrabold text-primary">Rs {product.price.toLocaleString()}</span>
                    {product.originalPrice && <span className="text-base text-muted-foreground line-through">Rs {product.originalPrice.toLocaleString()}</span>}
                    {hasDiscount && <Badge className="rounded-full bg-primary/10 text-xs font-bold text-primary">Save {product.discount}%</Badge>}
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button onClick={() => { handleAddToCart(); setShowQuickView(false) }} className="flex-1 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary/90"><ShoppingCart className="mr-2 h-4 w-4" />Add to Cart</Button>
                  <button onClick={() => toggleWishlist(product.id)} className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${wishlisted ? 'border-destructive/20 bg-destructive/5 text-destructive' : 'border-border text-muted-foreground hover:text-destructive'}`} aria-label="Toggle wishlist"><Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} /></button>
                </div>
                <button onClick={() => setShowQuickView(false)} className="mt-3 text-center text-sm text-muted-foreground hover:text-foreground">Close</button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}
