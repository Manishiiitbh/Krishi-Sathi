import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from './CartContext'

export function CartSidebar() {
  const { items, cartTotal, cartCount, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, clearCart } = useCart()
  if (!isCartOpen) return null
  return (
    <>
      <div className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
      <div className="fixed top-0 right-0 z-50 flex h-full w-full max-w-md flex-col bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Shopping Cart</h2>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">{cartCount}</span>
          </div>
          <button onClick={() => setIsCartOpen(false)} className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground" aria-label="Close cart"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <ShoppingBag className="mb-4 h-16 w-16 text-muted-foreground/40" />
              <h3 className="mb-2 text-lg font-bold text-foreground">Cart is empty</h3>
              <p className="mb-6 text-sm text-muted-foreground">Browse the marketplace and add products to your cart</p>
              <Button onClick={() => setIsCartOpen(false)} className="rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Continue Shopping</Button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 rounded-2xl border border-border bg-background p-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl"><img src={item.image} alt={item.name} className="h-full w-full object-cover" /></div>
                  <div className="min-w-0 flex-1">
                    <h4 className="mb-1 line-clamp-2 text-sm font-semibold text-foreground">{item.name}</h4>
                    <p className="mb-2 text-xs text-muted-foreground">{item.seller}</p>
                    <p className="text-sm font-bold text-primary">Rs {(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <button onClick={() => removeFromCart(item.id)} className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive" aria-label="Remove item"><Trash2 className="h-4 w-4" /></button>
                    <div className="flex items-center gap-1.5 rounded-lg border border-border">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="rounded-l-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground" aria-label="Decrease quantity"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="min-w-[24px] text-center text-sm font-semibold text-foreground">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="rounded-r-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground" aria-label="Increase quantity"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {items.length > 0 && (
          <div className="border-t border-border p-6">
            <div className="mb-4 flex items-center justify-between"><span className="text-sm text-muted-foreground">Subtotal</span><span className="text-lg font-bold text-foreground">Rs {cartTotal.toLocaleString()}</span></div>
            <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground"><span>Shipping</span><span className="text-primary font-medium">{cartTotal >= 5000 ? 'Free' : 'Rs 99'}</span></div>
            <Button className="mb-3 w-full rounded-xl bg-primary py-6 text-base font-semibold text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary/90">Proceed to Checkout</Button>
            <button onClick={clearCart} className="w-full text-center text-sm text-muted-foreground transition-colors hover:text-destructive">Clear Cart</button>
          </div>
        )}
      </div>
    </>
  )
}
