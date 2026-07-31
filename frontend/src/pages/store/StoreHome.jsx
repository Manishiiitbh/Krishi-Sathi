import { useEffect, useState, useCallback } from 'react'
import { store } from '@/lib/api'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import MarketplaceHeader from '@/components/store/MarketplaceHeader'
import HeroSection from '@/components/store/HeroSection'
import CategoryFilter from '@/components/store/CategoryFilter'
import FlashDeals from '@/components/store/FlashDeals'
import ProductGrid from '@/components/store/ProductGrid'
import PromoBanners from '@/components/store/PromoBanners'
import CartSidebar from '@/components/store/CartSidebar'

export default function StoreHome() {
    const [products, setProducts] = useState([])
    const [filteredProducts, setFilteredProducts] = useState([])
    const [cartItems, setCartItems] = useState([])
    const [cartOpen, setCartOpen] = useState(false)
    const [wishlist, setWishlist] = useState([])
    const [selectedCategory, setSelectedCategory] = useState('All')
    const [searchQuery, setSearchQuery] = useState('')
    const navigate = useNavigate()

    useEffect(() => {
        fetchProducts()
        fetchCartItems()
        fetchWishlist()
    }, [])

    useEffect(() => {
        filterProducts()
    }, [products, selectedCategory, searchQuery])

    const fetchProducts = async () => {
        const { data, error } = await store('products')
        if (error) return toast.error(error.message)
        setProducts(data.map(p => ({ ...p, image: p.image_url || '/images/wheat-seeds.jpg' })))
    }

    const fetchCartItems = async () => {
        const { data, error } = await store('cart')
        if (error) toast.error(error.message)
        if (data) {
            const formatted = data.map(item => ({
                cart_id: item.id,
                ...item.product,
                quantity: item.quantity,
                image: item.product?.image_url || '/images/wheat-seeds.jpg'
            }))
            setCartItems(formatted)
        }
    }

    const fetchWishlist = async () => {
        const { data } = await store('wishlist')
        if (data) setWishlist(data.map(item => item.product_id))
    }

    const filterProducts = () => {
        let result = [...products]
        if (selectedCategory !== 'All') {
            result = result.filter(p => (p.category || '').toLowerCase() === selectedCategory.toLowerCase())
        }
        if (searchQuery) {
            const q = searchQuery.toLowerCase()
            result = result.filter(p =>
                (p.title || '').toLowerCase().includes(q) ||
                (p.category || '').toLowerCase().includes(q) ||
                (p.description || '').toLowerCase().includes(q)
            )
        }
        setFilteredProducts(result)
    }

    const addToCart = async (product) => {
        const { error } = await store('cart', 'POST', { product_id: product.id, quantity: 1 })
        if (error) { toast.error(error.message); return false }
        await fetchCartItems()
        toast.success('Added to Cart!')
        return true
    }

    const removeFromCart = async (cartId) => {
        const { error } = await store('cart/' + cartId, 'DELETE')
        if (error) return toast.error(error.message)
        setCartItems(prev => prev.filter(item => item.cart_id !== cartId))
        toast.success('Removed from cart')
    }

    const updateCartQuantity = async (cartId, newQty) => {
        if (newQty < 1) {
            removeFromCart(cartId)
            return
        }
        const { error } = await store('cart/' + cartId, 'PATCH', { quantity: newQty })
        if (error) return toast.error(error.message)
        if (!error) {
            setCartItems(prev => prev.map(item =>
                item.cart_id === cartId ? { ...item, quantity: newQty } : item
            ))
        }
    }

    const clearCart = async () => {
        const { error } = await store('cart', 'DELETE')
        if (error) return toast.error(error.message)
        setCartItems([])
        toast.success('Cart cleared')
    }

    const toggleWishlist = async (productId) => {
        const saved = wishlist.includes(productId)
        const { error } = saved
            ? await store('wishlist/' + productId, 'DELETE')
            : await store('wishlist', 'POST', { product_id: productId })
        if (error) return toast.error(error.message)
        await fetchWishlist()
        toast.success(saved ? 'Removed from Wishlist' : 'Added to Wishlist')
    }

    const cartCount = cartItems.reduce((acc, item) => acc + (item.quantity || 1), 0)
    const cartTotal = cartItems.reduce((acc, item) => acc + ((Number(item.price) || 0) * (item.quantity || 1)), 0)

    return (
        <div className="store-page">
            <MarketplaceHeader
                cartCount={cartCount}
                wishlistCount={wishlist.length}
                onSearch={setSearchQuery}
                onCartOpen={() => setCartOpen(true)}
                onNavigate={navigate}
                products={products}
            />

            <main className="store-main">
                <HeroSection />

                <section className="store-features">
                    <div className="store-container">
                        <div className="features-grid">
                            <div className="feature-card">
                                <div className="feature-icon">
                                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><rect x="1" y="6" width="22" height="15" rx="2"/><path d="M1 10h22"/><path d="M8 6V2m8 4V2"/></svg>
                                </div>
                                <div>
                                    <h4>Free Shipping</h4>
                                    <p>Free on orders over Rs 5000</p>
                                </div>
                            </div>
                            <div className="feature-card">
                                <div className="feature-icon">
                                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                                </div>
                                <div>
                                    <h4>Safe Payment</h4>
                                    <p>100% secure payment</p>
                                </div>
                            </div>
                            <div className="feature-card">
                                <div className="feature-icon">
                                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.86 19.86 0 0 1 3.09 5.18 2 2 0 0 1 5.11 3h3a2 2 0 0 1 2 1.72 12.05 12.05 0 0 0 .57 2.57 2 2 0 0 1-.45 2.11L8.09 11.5a16 16 0 0 0 6.41 6.41l2.1-2.14a2 2 0 0 1 2.11-.45 12.05 12.05 0 0 0 2.57.57A2 2 0 0 1 22 16.92z"/></svg>
                                </div>
                                <div>
                                    <h4>24/7 Support</h4>
                                    <p>Friendly support available</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <CategoryFilter
                    selected={selectedCategory}
                    onChange={setSelectedCategory}
                />

                <FlashDeals
                    products={filteredProducts.slice(0, 4)}
                    wishlist={wishlist}
                    onAddToCart={addToCart}
                    onToggleWishlist={toggleWishlist}
                />

                <PromoBanners />

                <ProductGrid
                    products={filteredProducts}
                    wishlist={wishlist}
                    onAddToCart={addToCart}
                    onToggleWishlist={toggleWishlist}
                />
            </main>

            <CartSidebar
                isOpen={cartOpen}
                onClose={() => setCartOpen(false)}
                items={cartItems}
                cartTotal={cartTotal}
                cartCount={cartCount}
                onRemove={removeFromCart}
                onUpdateQuantity={updateCartQuantity}
                onClear={clearCart}
                onNavigate={navigate}
            />
        </div>
    )
}
