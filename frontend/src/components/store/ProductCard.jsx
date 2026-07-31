import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, Star, ShoppingCart, Check, X } from 'lucide-react'

export default function ProductCard({ product, wishlisted, onAddToCart, onToggleWishlist }) {
    const navigate = useNavigate()
    const [addedToCart, setAddedToCart] = useState(false)
    const [showQuickView, setShowQuickView] = useState(false)

    const hasDiscount = product.discount && product.discount > 0

    const handleAddToCart = async () => {
        if (!await onAddToCart(product)) return
        setAddedToCart(true)
        setTimeout(() => setAddedToCart(false), 2000)
    }

    const rating = product.rating || 4
    const reviews = product.reviews || 0
    const sold = product.sold || 0
    const total = product.total || 100
    const soldPercent = Math.min((sold / total) * 100, 100)

    return (
        <>
            <div className="product-card">
                {/* Image */}
                <div className="product-image-wrapper" onClick={() => navigate(`/store/product/${product.id}`)} style={{ cursor: 'pointer' }}>
                    <img
                        src={product.image || '/images/wheat-seeds.jpg'}
                        alt={product.title || product.name}
                        className="product-image"
                    />
                    {/* Wishlist */}
                    <button
                        onClick={(e) => { e.stopPropagation(); e.preventDefault(); onToggleWishlist(product.id) }}
                        className={`wishlist-btn ${wishlisted ? 'wishlisted' : ''}`}
                        aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                        <Heart size={16} className={wishlisted ? 'heart-filled' : ''} />
                    </button>
                    {/* Discount Badge */}
                    {hasDiscount && (
                        <span className="discount-badge">{product.discount}% Off</span>
                    )}
                </div>

                {/* Info */}
                <div className="product-info">
                    <p className="product-category">{product.category}</p>
                    <h3 className="product-name" onClick={() => navigate(`/store/product/${product.id}`)} style={{ cursor: 'pointer' }}>{product.title || product.name}</h3>

                    {/* Price */}
                    <div className="product-price-row">
                        <span className="product-price">Rs {Number(product.price).toLocaleString()}</span>
                        {product.original_price && (
                            <span className="product-original-price">Rs {Number(product.original_price).toLocaleString()}</span>
                        )}
                    </div>

                    {/* Rating */}
                    <div className="product-rating">
                        <div className="stars">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    size={14}
                                    className={i < Math.floor(rating) ? 'star-filled' : 'star-empty'}
                                />
                            ))}
                        </div>
                        <span className="reviews-count">({reviews} Reviews)</span>
                    </div>

                    {/* Sold Progress */}
                    <div className="sold-progress">
                        <span className="sold-text">Sold: {sold}/{total}</span>
                        <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${soldPercent}%` }} />
                        </div>
                    </div>

                    {/* Add to Cart */}
                    <button
                        onClick={handleAddToCart}
                        disabled={addedToCart}
                        className={`add-to-cart-btn ${addedToCart ? 'added' : ''}`}
                    >
                        {addedToCart ? (
                            <><Check size={16} /> Added to Cart</>
                        ) : (
                            <><ShoppingCart size={16} /> Add to Cart</>
                        )}
                    </button>
                </div>
            </div>

            {/* Quick View Modal */}
            {showQuickView && (
                <>
                    <div className="modal-backdrop" onClick={() => setShowQuickView(false)} />
                    <div className="quick-view-modal">
                        <button className="modal-close" onClick={() => setShowQuickView(false)}>
                            <X size={20} />
                        </button>
                        <div className="modal-content">
                            <div className="modal-image">
                                <img src={product.image || '/images/wheat-seeds.jpg'} alt={product.title || product.name} />
                            </div>
                            <div className="modal-details">
                                <span className="modal-category">{product.category}</span>
                                <h3 className="modal-name">{product.title || product.name}</h3>
                                <p className="modal-seller">by {product.seller || 'Krishi Sathi Store'}</p>

                                <div className="modal-rating">
                                    <div className="stars">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={16} className={i < Math.floor(rating) ? 'star-filled' : 'star-empty'} />
                                        ))}
                                    </div>
                                    <span>({reviews})</span>
                                </div>

                                <div className="modal-price-row">
                                    <span className="modal-price">Rs {Number(product.price).toLocaleString()}</span>
                                    {product.original_price && (
                                        <span className="modal-original">Rs {Number(product.original_price).toLocaleString()}</span>
                                    )}
                                    {hasDiscount && (
                                        <span className="modal-save">Save {product.discount}%</span>
                                    )}
                                </div>

                                <p className="modal-stock">Stock: {total - sold} units remaining</p>
                                <div className="progress-bar">
                                    <div className="progress-fill" style={{ width: `${soldPercent}%` }} />
                                </div>

                                <div className="modal-actions">
                                    <button className="add-to-cart-btn" onClick={() => { handleAddToCart(); setShowQuickView(false) }}>
                                        <ShoppingCart size={16} /> Add to Cart
                                    </button>
                                    <button
                                        className={`modal-wishlist-btn ${wishlisted ? 'wishlisted' : ''}`}
                                        onClick={() => onToggleWishlist(product.id)}
                                    >
                                        <Heart size={16} className={wishlisted ? 'heart-filled' : ''} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </>
    )
}
