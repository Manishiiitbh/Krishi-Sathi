import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import MarketplaceHeader from '@/components/store/MarketplaceHeader'
import HeroSection from '@/components/store/HeroSection'
import CategoryFilter from '@/components/store/CategoryFilter'
import FlashDeals from '@/components/store/FlashDeals'
import ProductGrid from '@/components/store/ProductGrid'
import PromoBanners from '@/components/store/PromoBanners'
import CartSidebar from '@/components/store/CartSidebar'

// Fallback product data with images
const FALLBACK_PRODUCTS = [
    {
        id: 'fb-1',
        title: 'Premium Hybrid Wheat Seeds - High Yield Variety HW-302',
        description: 'High quality wheat seeds for maximum yield',
        price: 450,
        original_price: 600,
        category: 'Seeds',
        image: '/images/wheat-seeds.jpg',
        rating: 4,
        reviews: 128,
        sold: 304,
        total: 700,
        discount: 25,
        seller: 'Krishi Sathi Seeds'
    },
    {
        id: 'fb-2',
        title: 'Organic NPK Fertilizer - Balanced Growth Formula 20kg',
        description: 'Balanced nutrition for all crops',
        price: 850,
        original_price: 1100,
        category: 'Fertilizers',
        image: '/images/fertilizer.jpg',
        rating: 4.5,
        reviews: 245,
        sold: 200,
        total: 250,
        discount: 23,
        seller: 'Green Earth Organics'
    },
    {
        id: 'fb-3',
        title: 'Agricultural Drone - 10L Spray Capacity GPS Enabled',
        description: 'Modern spray drone for efficient farming',
        price: 125000,
        original_price: 150000,
        category: 'Equipment',
        image: '/images/agri-drone.jpg',
        rating: 4,
        reviews: 34,
        sold: 700,
        total: 800,
        discount: 17,
        seller: 'AgriTech Solutions'
    },
    {
        id: 'fb-4',
        title: 'Bio Pesticide Spray - Neem Based Organic Protection 5L',
        description: 'Natural pest control solution',
        price: 580,
        original_price: 840,
        category: 'Pesticides',
        image: '/images/pesticide.jpg',
        rating: 4.5,
        reviews: 167,
        sold: 450,
        total: 500,
        discount: 31,
        seller: 'BioShield Agro'
    },
    {
        id: 'fb-5',
        title: 'Drip Irrigation Kit - 1 Acre Complete Set',
        description: 'Water efficient irrigation system',
        price: 12500,
        original_price: 16000,
        category: 'Irrigation',
        image: '/images/irrigation.jpg',
        rating: 4,
        reviews: 89,
        sold: 150,
        total: 300,
        discount: 22,
        seller: 'AquaFarm Systems'
    },
    {
        id: 'fb-6',
        title: 'Professional Garden Tool Set - 12 Piece Kit',
        description: 'Complete set of essential farming tools',
        price: 2200,
        original_price: 3000,
        category: 'Tools',
        image: '/images/farm-tools.jpg',
        rating: 4.5,
        reviews: 312,
        sold: 500,
        total: 600,
        discount: 27,
        seller: 'FarmPro Tools'
    },
    {
        id: 'fb-7',
        title: 'Fresh Organic Vegetable Box - Weekly Supply',
        description: 'Farm fresh organic vegetables delivered',
        price: 699,
        original_price: 999,
        category: 'Produce',
        image: '/images/organic-produce.jpg',
        rating: 5,
        reviews: 456,
        sold: 800,
        total: 1000,
        discount: 30,
        seller: 'Farm2Table Fresh'
    },
    {
        id: 'fb-8',
        title: 'Premium Basmati Rice Seeds - Long Grain Variety',
        description: 'Best quality basmati rice seeds',
        price: 380,
        original_price: 500,
        category: 'Seeds',
        image: '/images/wheat-seeds.jpg',
        rating: 4,
        reviews: 98,
        sold: 280,
        total: 400,
        discount: 24,
        seller: 'Krishi Sathi Seeds'
    }
]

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
        const { data, error } = await supabase
            .from('store_products')
            .select('*')
            .order('created_at', { ascending: false })

        if (data && data.length > 0) {
            const merged = data.map(p => ({
                ...p,
                image: p.image_url || FALLBACK_PRODUCTS.find(fp => fp.category === p.category)?.image || '/images/wheat-seeds.jpg',
                original_price: p.original_price || Math.round(p.price * 1.3),
                rating: p.rating || (3.5 + Math.random() * 1.5),
                reviews: p.reviews || Math.floor(Math.random() * 300) + 20,
                sold: p.sold || Math.floor(Math.random() * 500) + 50,
                total: p.total || Math.floor(Math.random() * 500) + 200,
                discount: p.discount || Math.round((1 - p.price / (p.original_price || Math.round(p.price * 1.3))) * 100),
                seller: p.seller || 'Krishi Sathi Store'
            }))
            setProducts(merged)
        } else {
            setProducts(FALLBACK_PRODUCTS)
        }
        if (error) console.log('Error fetching products:', error)
    }

    const fetchCartItems = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data } = await supabase
            .from('cart_items')
            .select(`id, quantity, product:store_products (*)`)
            .eq('user_id', user.id)
            .order('created_at')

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
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data } = await supabase
            .from('wishlist')
            .select('product_id')
            .eq('user_id', user.id)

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
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                toast.error('Please login to shop')
                navigate('/login')
                return
            }

            const { data: existing } = await supabase
                .from('cart_items')
                .select('id, quantity')
                .eq('user_id', user.id)
                .eq('product_id', product.id)
                .single()

            if (existing) {
                // Update quantity
                await supabase
                    .from('cart_items')
                    .update({ quantity: existing.quantity + 1 })
                    .eq('id', existing.id)

                setCartItems(prev => prev.map(item =>
                    item.cart_id === existing.id ? { ...item, quantity: item.quantity + 1 } : item
                ))
            } else {
                const { data: newItem, error } = await supabase
                    .from('cart_items')
                    .insert([{ user_id: user.id, product_id: product.id, quantity: 1 }])
                    .select('id')
                    .single()

                if (error) throw error

                setCartItems(prev => [...prev, {
                    cart_id: newItem.id,
                    ...product,
                    quantity: 1,
                    image: product.image || '/images/wheat-seeds.jpg'
                }])
            }

            toast.success('Added to Cart!')
        } catch (error) {
            console.error(error)
            toast.error('Could not add item')
        }
    }

    const removeFromCart = async (cartId) => {
        await supabase.from('cart_items').delete().eq('id', cartId)
        setCartItems(prev => prev.filter(item => item.cart_id !== cartId))
        toast.success('Removed from cart')
    }

    const updateCartQuantity = async (cartId, newQty) => {
        if (newQty < 1) {
            removeFromCart(cartId)
            return
        }
        const { error } = await supabase
            .from('cart_items')
            .update({ quantity: newQty })
            .eq('id', cartId)

        if (!error) {
            setCartItems(prev => prev.map(item =>
                item.cart_id === cartId ? { ...item, quantity: newQty } : item
            ))
        }
    }

    const clearCart = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return
        await supabase.from('cart_items').delete().eq('user_id', user.id)
        setCartItems([])
        toast.success('Cart cleared')
    }

    const toggleWishlist = async (productId) => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            toast.error('Login to save items')
            navigate('/login')
            return
        }

        if (wishlist.includes(productId)) {
            await supabase
                .from('wishlist')
                .delete()
                .eq('user_id', user.id)
                .eq('product_id', productId)

            setWishlist(prev => prev.filter(id => id !== productId))
            toast.success('Removed from Wishlist')
        } else {
            await supabase
                .from('wishlist')
                .insert([{ user_id: user.id, product_id: productId }])

            setWishlist(prev => [...prev, productId])
            toast.success('Added to Wishlist')
        }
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
