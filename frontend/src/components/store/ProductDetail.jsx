import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabaseClient'
import toast from 'react-hot-toast'
import {
    ArrowLeft, Star, Heart, ShoppingCart, Check, Truck, Shield,
    RotateCcw, Package, Minus, Plus, Share2
} from 'lucide-react'

const FALLBACK_PRODUCTS = [
    { id: 'fb-1', title: 'Premium Hybrid Wheat Seeds - High Yield Variety HW-302', description: 'Premium hybrid wheat seeds engineered for maximum yield in Indian soil conditions. These HW-302 variety seeds are drought-resistant and produce strong, healthy crops with an average yield increase of 25% over traditional varieties. Ideal for Rabi season planting across Northern and Central India.', price: 450, original_price: 600, category: 'Seeds', image: '/images/wheat-seeds.jpg', rating: 4, reviews: 128, sold: 304, total: 700, discount: 25, seller: 'Krishi Sathi Seeds' },
    { id: 'fb-2', title: 'Organic NPK Fertilizer - Balanced Growth Formula 20kg', description: 'A perfectly balanced organic NPK fertilizer with a 10-26-26 formula designed to promote strong root development, healthy foliage, and abundant flowering. Made from 100% natural ingredients, this eco-friendly fertilizer enriches the soil while nourishing your crops for sustainable farming.', price: 850, original_price: 1100, category: 'Fertilizers', image: '/images/fertilizer.jpg', rating: 4.5, reviews: 245, sold: 200, total: 250, discount: 23, seller: 'Green Earth Organics' },
    { id: 'fb-3', title: 'Agricultural Drone - 10L Spray Capacity GPS Enabled', description: 'State-of-the-art agricultural drone with 10L spray tank capacity and advanced GPS navigation. Features include automated flight paths, precision spraying, obstacle avoidance, and real-time monitoring via mobile app. Covers up to 15 acres per charge with uniform spray distribution.', price: 125000, original_price: 150000, category: 'Equipment', image: '/images/agri-drone.jpg', rating: 4, reviews: 34, sold: 700, total: 800, discount: 17, seller: 'AgriTech Solutions' },
    { id: 'fb-4', title: 'Bio Pesticide Spray - Neem Based Organic Protection 5L', description: 'Premium neem-based organic pesticide that provides effective protection against over 200 types of crop pests. This bio-formulation is safe for beneficial insects, humans, and the environment. OMRI listed and certified for organic farming. Works on contact and as a systemic protectant.', price: 580, original_price: 840, category: 'Pesticides', image: '/images/pesticide.jpg', rating: 4.5, reviews: 167, sold: 450, total: 500, discount: 31, seller: 'BioShield Agro' },
    { id: 'fb-5', title: 'Drip Irrigation Kit - 1 Acre Complete Set', description: 'Complete drip irrigation system designed for 1 acre coverage. Includes main pipeline, sub-main lines, lateral tubes, drippers, filters, and all connectors. Water-efficient design saves up to 60% water compared to flood irrigation while increasing crop yield by 30%.', price: 12500, original_price: 16000, category: 'Irrigation', image: '/images/irrigation.jpg', rating: 4, reviews: 89, sold: 150, total: 300, discount: 22, seller: 'AquaFarm Systems' },
    { id: 'fb-6', title: 'Professional Garden Tool Set - 12 Piece Kit', description: 'A comprehensive 12-piece professional garden tool set forged from high-carbon steel with ergonomic wooden handles. Includes spade, fork, hoe, rake, trowel, pruning shears, and more. Each tool features rust-resistant coating and comes with a durable carry bag.', price: 2200, original_price: 3000, category: 'Tools', image: '/images/farm-tools.jpg', rating: 4.5, reviews: 312, sold: 500, total: 600, discount: 27, seller: 'FarmPro Tools' },
    { id: 'fb-7', title: 'Fresh Organic Vegetable Box - Weekly Supply', description: 'Farm-fresh organic vegetables delivered weekly to your doorstep. Each box contains 8-10 seasonal vegetables sourced directly from certified organic farms. Pesticide-free, chemical-free, and harvested within 24 hours of delivery for maximum freshness.', price: 699, original_price: 999, category: 'Produce', image: '/images/organic-produce.jpg', rating: 5, reviews: 456, sold: 800, total: 1000, discount: 30, seller: 'Farm2Table Fresh' },
    { id: 'fb-8', title: 'Premium Basmati Rice Seeds - Long Grain Variety', description: 'Superior quality Basmati rice seeds known for their aromatic fragrance and extra-long grain length. These seeds yield rice with a length-to-breadth ratio of 3:1 and have excellent cooking qualities. Best suited for alluvial soil with good water availability.', price: 380, original_price: 500, category: 'Seeds', image: '/images/wheat-seeds.jpg', rating: 4, reviews: 98, sold: 280, total: 400, discount: 24, seller: 'Krishi Sathi Seeds' },
]

export default function ProductDetail() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)
    const [quantity, setQuantity] = useState(1)
    const [wishlisted, setWishlisted] = useState(false)
    const [addedToCart, setAddedToCart] = useState(false)
    const [activeTab, setActiveTab] = useState('description')

    useEffect(() => {
        fetchProduct()
        checkWishlist()
    }, [id])

    const fetchProduct = async () => {
        // Try from Supabase first
        const { data, error } = await supabase
            .from('store_products')
            .select('*')
            .eq('id', id)
            .single()

        if (data) {
            setProduct({
                ...data,
                image: data.image_url || '/images/wheat-seeds.jpg',
                original_price: data.original_price || Math.round(data.price * 1.3),
                rating: data.rating || 4,
                reviews: data.reviews || Math.floor(Math.random() * 300) + 20,
                sold: data.sold || Math.floor(Math.random() * 500) + 50,
                total: data.total || 700,
                discount: data.discount || Math.round((1 - data.price / (data.original_price || Math.round(data.price * 1.3))) * 100),
                seller: data.seller || 'Krishi Sathi Store',
                description: data.description || 'High quality agricultural product.'
            })
        } else {
            // Fallback
            const fb = FALLBACK_PRODUCTS.find(p => p.id === id)
            if (fb) setProduct(fb)
        }
        setLoading(false)
    }

    const checkWishlist = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return
        const { data } = await supabase
            .from('wishlist')
            .select('id')
            .eq('user_id', user.id)
            .eq('product_id', id)
            .single()
        if (data) setWishlisted(true)
    }

    const handleAddToCart = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { toast.error('Please login to shop'); navigate('/login'); return }

        const { data: existing } = await supabase
            .from('cart_items')
            .select('id, quantity')
            .eq('user_id', user.id)
            .eq('product_id', product.id)
            .single()

        if (existing) {
            await supabase.from('cart_items').update({ quantity: existing.quantity + quantity }).eq('id', existing.id)
        } else {
            await supabase.from('cart_items').insert([{ user_id: user.id, product_id: product.id, quantity }])
        }
        toast.success('Added to cart!')
        setAddedToCart(true)
        setTimeout(() => setAddedToCart(false), 2500)
    }

    const toggleWishlist = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { toast.error('Please login'); navigate('/login'); return }

        if (wishlisted) {
            await supabase.from('wishlist').delete().eq('user_id', user.id).eq('product_id', product.id)
            setWishlisted(false)
            toast.success('Removed from wishlist')
        } else {
            await supabase.from('wishlist').insert([{ user_id: user.id, product_id: product.id }])
            setWishlisted(true)
            toast.success('Added to wishlist')
        }
    }

    if (loading) {
        return (
            <div className="pd-page">
                <div className="pd-container"><div className="pd-loading">Loading product...</div></div>
            </div>
        )
    }

    if (!product) {
        return (
            <div className="pd-page">
                <div className="pd-container">
                    <div className="pd-not-found">
                        <h2>Product not found</h2>
                        <button className="pd-back-btn" onClick={() => navigate('/store')}>
                            <ArrowLeft size={18} /> Back to Store
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    const rating = product.rating || 4
    const reviews = product.reviews || 0
    const sold = product.sold || 0
    const total = product.total || 100
    const soldPercent = Math.min((sold / total) * 100, 100)
    const hasDiscount = product.discount && product.discount > 0

    return (
        <div className="pd-page">
            <div className="pd-container">
                {/* Breadcrumb */}
                <div className="pd-breadcrumb">
                    <button onClick={() => navigate('/store')}>
                        <ArrowLeft size={16} /> Back to Store
                    </button>
                    <span>/</span>
                    <span>{product.category}</span>
                    <span>/</span>
                    <span className="pd-breadcrumb-current">{product.title || product.name}</span>
                </div>

                <div className="pd-layout">
                    {/* Product Image */}
                    <div className="pd-image-section">
                        <div className="pd-main-image">
                            {hasDiscount && (
                                <span className="pd-discount-badge">{product.discount}% Off</span>
                            )}
                            <img src={product.image || '/images/wheat-seeds.jpg'} alt={product.title || product.name} />
                        </div>
                    </div>

                    {/* Product Info */}
                    <div className="pd-info-section">
                        <span className="pd-category">{product.category}</span>
                        <h1 className="pd-title">{product.title || product.name}</h1>
                        <p className="pd-seller">by <strong>{product.seller || 'Krishi Sathi Store'}</strong></p>

                        {/* Rating */}
                        <div className="pd-rating">
                            <div className="stars">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} size={18} className={i < Math.floor(rating) ? 'star-filled' : 'star-empty'} />
                                ))}
                            </div>
                            <span className="pd-rating-text">{rating.toFixed(1)}</span>
                            <span className="pd-rating-count">({reviews} reviews)</span>
                            <span className="pd-sold-count">{sold} sold</span>
                        </div>

                        {/* Price */}
                        <div className="pd-price-section">
                            <span className="pd-price">Rs {Number(product.price).toLocaleString()}</span>
                            {product.original_price && (
                                <span className="pd-original-price">Rs {Number(product.original_price).toLocaleString()}</span>
                            )}
                            {hasDiscount && (
                                <span className="pd-save-badge">Save {product.discount}%</span>
                            )}
                        </div>

                        {/* Stock Progress */}
                        <div className="pd-stock">
                            <div className="pd-stock-info">
                                <span>Sold: {sold}/{total}</span>
                                <span>{total - sold} remaining</span>
                            </div>
                            <div className="progress-bar">
                                <div className="progress-fill" style={{ width: `${soldPercent}%` }} />
                            </div>
                        </div>

                        {/* Quantity */}
                        <div className="pd-quantity-section">
                            <span className="pd-quantity-label">Quantity</span>
                            <div className="pd-quantity-control">
                                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} aria-label="Decrease quantity">
                                    <Minus size={16} />
                                </button>
                                <span>{quantity}</span>
                                <button onClick={() => setQuantity(q => q + 1)} aria-label="Increase quantity">
                                    <Plus size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="pd-actions">
                            <button
                                className={`pd-add-to-cart ${addedToCart ? 'pd-added' : ''}`}
                                onClick={handleAddToCart}
                                disabled={addedToCart}
                            >
                                {addedToCart ? (
                                    <><Check size={18} /> Added to Cart</>
                                ) : (
                                    <><ShoppingCart size={18} /> Add to Cart</>
                                )}
                            </button>
                            <button
                                className={`pd-wishlist-btn ${wishlisted ? 'pd-wishlisted' : ''}`}
                                onClick={toggleWishlist}
                                aria-label="Toggle wishlist"
                            >
                                <Heart size={20} className={wishlisted ? 'heart-filled' : ''} />
                            </button>
                            <button className="pd-share-btn" onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!') }}>
                                <Share2 size={20} />
                            </button>
                        </div>

                        {/* Features */}
                        <div className="pd-features">
                            <div className="pd-feature">
                                <Truck size={18} />
                                <div>
                                    <strong>Free Shipping</strong>
                                    <span>On orders over Rs 5,000</span>
                                </div>
                            </div>
                            <div className="pd-feature">
                                <Shield size={18} />
                                <div>
                                    <strong>Quality Guarantee</strong>
                                    <span>100% genuine products</span>
                                </div>
                            </div>
                            <div className="pd-feature">
                                <RotateCcw size={18} />
                                <div>
                                    <strong>Easy Returns</strong>
                                    <span>7-day return policy</span>
                                </div>
                            </div>
                            <div className="pd-feature">
                                <Package size={18} />
                                <div>
                                    <strong>Secure Packaging</strong>
                                    <span>Safe delivery assured</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="pd-tabs">
                    <div className="pd-tab-headers">
                        <button className={`pd-tab ${activeTab === 'description' ? 'pd-tab-active' : ''}`} onClick={() => setActiveTab('description')}>
                            Description
                        </button>
                        <button className={`pd-tab ${activeTab === 'reviews' ? 'pd-tab-active' : ''}`} onClick={() => setActiveTab('reviews')}>
                            Reviews ({reviews})
                        </button>
                        <button className={`pd-tab ${activeTab === 'shipping' ? 'pd-tab-active' : ''}`} onClick={() => setActiveTab('shipping')}>
                            Shipping Info
                        </button>
                    </div>
                    <div className="pd-tab-content">
                        {activeTab === 'description' && (
                            <div className="pd-description">
                                <p>{product.description || 'High quality agricultural product from trusted sellers.'}</p>
                            </div>
                        )}
                        {activeTab === 'reviews' && (
                            <div className="pd-reviews">
                                <div className="pd-reviews-summary">
                                    <div className="pd-reviews-score">
                                        <span className="pd-score-number">{rating.toFixed(1)}</span>
                                        <div className="stars">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} size={16} className={i < Math.floor(rating) ? 'star-filled' : 'star-empty'} />
                                            ))}
                                        </div>
                                        <span>Based on {reviews} reviews</span>
                                    </div>
                                </div>
                                <p className="pd-reviews-placeholder">Customer reviews will appear here.</p>
                            </div>
                        )}
                        {activeTab === 'shipping' && (
                            <div className="pd-shipping-info">
                                <ul>
                                    <li>Free shipping on orders above Rs 5,000</li>
                                    <li>Standard delivery: 3-7 business days</li>
                                    <li>Express delivery available at extra cost</li>
                                    <li>Track your order in real-time</li>
                                    <li>Easy 7-day return policy</li>
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
