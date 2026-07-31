import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { store } from '@/lib/api'
import toast from 'react-hot-toast'
import {
    ArrowLeft, Star, Heart, ShoppingCart, Check, Truck, Shield,
    RotateCcw, Package, Minus, Plus, Share2
} from 'lucide-react'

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
        const { data } = await store('products/' + id)
        setProduct(data && { ...data, image: data.image_url || '/images/wheat-seeds.jpg' })
        setLoading(false)
    }

    const checkWishlist = async () => {
        const { data } = await store('wishlist')
        setWishlisted(data?.some(row => row.product_id === id) || false)
    }

    const handleAddToCart = async () => {
        const { error } = await store('cart', 'POST', { product_id: product.id, quantity })
        if (error) return toast.error(error.message)
        toast.success('Added to cart!')
        setAddedToCart(true)
        setTimeout(() => setAddedToCart(false), 2500)
    }

    const toggleWishlist = async () => {
        const { error } = wishlisted
            ? await store('wishlist/' + product.id, 'DELETE')
            : await store('wishlist', 'POST', { product_id: product.id })
        if (error) return toast.error(error.message)
        setWishlisted(!wishlisted)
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
