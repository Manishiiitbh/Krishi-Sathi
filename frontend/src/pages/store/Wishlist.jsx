import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Heart, ShoppingCart, Trash2, Star } from 'lucide-react'

export default function Wishlist() {
    const [items, setItems] = useState([])
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()

    useEffect(() => {
        fetchWishlist()
    }, [])

    const fetchWishlist = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { setLoading(false); return }

        const { data } = await supabase
            .from('wishlist')
            .select(`id, product:store_products (*)`)
            .eq('user_id', user.id)

        if (data) {
            setItems(data.map(row => ({
                wishlist_id: row.id,
                ...row.product,
                image: row.product?.image_url || '/images/wheat-seeds.jpg'
            })))
        }
        setLoading(false)
    }

    const moveToCart = async (product) => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data: existing } = await supabase
            .from('cart_items')
            .select('id')
            .eq('user_id', user.id)
            .eq('product_id', product.id)
            .single()

        if (existing) {
            toast.error('Item already in cart')
            return
        }

        const { error } = await supabase
            .from('cart_items')
            .insert([{ user_id: user.id, product_id: product.id, quantity: 1 }])

        if (!error) {
            toast.success('Moved to Cart!')
            await supabase.from('wishlist').delete().eq('id', product.wishlist_id)
            setItems(prev => prev.filter(item => item.id !== product.id))
        }
    }

    const removeFromWishlist = async (wishlistId, productId) => {
        await supabase.from('wishlist').delete().eq('id', wishlistId)
        setItems(prev => prev.filter(item => item.id !== productId))
        toast.success('Removed from Wishlist')
    }

    if (loading) {
        return (
            <div className="wishlist-page">
                <div className="wishlist-container">
                    <div className="wishlist-loading">Loading your wishlist...</div>
                </div>
            </div>
        )
    }

    return (
        <div className="wishlist-page">
            <div className="wishlist-container">
                {/* Header */}
                <div className="wishlist-header">
                    <button className="wishlist-back-btn" onClick={() => navigate('/store')}>
                        <ArrowLeft size={18} />
                        Back to Store
                    </button>
                    <div className="wishlist-title-row">
                        <div>
                            <h1 className="wishlist-title">
                                <Heart size={28} className="wishlist-title-icon" />
                                My Wishlist
                            </h1>
                            <p className="wishlist-subtitle">{items.length} items saved</p>
                        </div>
                    </div>
                </div>

                {items.length === 0 ? (
                    <div className="wishlist-empty">
                        <Heart size={64} className="wishlist-empty-icon" />
                        <h2>Your wishlist is empty</h2>
                        <p>Save your favorite products here for later.</p>
                        <button className="wishlist-shop-btn" onClick={() => navigate('/store')}>
                            Browse Store
                        </button>
                    </div>
                ) : (
                    <div className="wishlist-grid">
                        {items.map(item => (
                            <div key={item.id} className="wishlist-card">
                                <div className="wishlist-card-image">
                                    <img src={item.image || '/images/wheat-seeds.jpg'} alt={item.title} />
                                    <button
                                        className="wishlist-remove-btn"
                                        onClick={() => removeFromWishlist(item.wishlist_id, item.id)}
                                        aria-label="Remove from wishlist"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                                <div className="wishlist-card-info">
                                    <p className="wishlist-card-cat">{item.category}</p>
                                    <h3 className="wishlist-card-name">{item.title}</h3>
                                    <div className="wishlist-card-rating">
                                        <div className="stars">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} size={12} className={i < 4 ? 'star-filled' : 'star-empty'} />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="wishlist-card-price-row">
                                        <span className="wishlist-card-price">Rs {Number(item.price).toLocaleString()}</span>
                                        {item.original_price && (
                                            <span className="wishlist-card-original">Rs {Number(item.original_price).toLocaleString()}</span>
                                        )}
                                    </div>
                                    <button className="wishlist-cart-btn" onClick={() => moveToCart(item)}>
                                        <ShoppingCart size={16} />
                                        Move to Cart
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
