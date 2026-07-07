import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabaseClient'
import toast from 'react-hot-toast'
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag, Truck, Shield, Tag, CheckCircle } from 'lucide-react'

export default function Cart() {
    const navigate = useNavigate()
    const [cartItems, setCartItems] = useState([])
    const [loading, setLoading] = useState(true)
    const [checkoutDone, setCheckoutDone] = useState(false)
    const [checkoutLoading, setCheckoutLoading] = useState(false)

    useEffect(() => { fetchCart() }, [])

    const fetchCart = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { setLoading(false); return }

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
        setLoading(false)
    }

    const updateQuantity = async (cartId, currentQty, change) => {
        const newQty = currentQty + change
        if (newQty < 1) return

        const { error } = await supabase
            .from('cart_items')
            .update({ quantity: newQty })
            .eq('id', cartId)

        if (!error) {
            setCartItems(prev => prev.map(item =>
                item.cart_id === cartId ? { ...item, quantity: newQty } : item
            ))
        } else {
            toast.error('Error updating quantity')
        }
    }

    const removeItem = async (cartId) => {
        await supabase.from('cart_items').delete().eq('id', cartId)
        setCartItems(prev => prev.filter(item => item.cart_id !== cartId))
        toast.success('Removed from cart')
    }

    const clearCart = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return
        await supabase.from('cart_items').delete().eq('user_id', user.id)
        setCartItems([])
        toast.success('Cart cleared')
    }

    const handleCheckout = async () => {
        setCheckoutLoading(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) { toast.error('Please login to checkout'); navigate('/login'); return }

            // 1. Create the order
            const { data: order, error: orderError } = await supabase
                .from('store_orders')
                .insert([{
                    buyer_id: user.id,
                    total_amount: total,
                    status: 'pending'
                }])
                .select()
                .single()

            if (orderError) throw orderError

            // 2. Create order items
            const orderItems = cartItems.map(item => ({
                order_id: order.id,
                product_id: item.id,
                price_at_purchase: item.price,
                quantity: item.quantity
            }))

            const { error: itemsError } = await supabase
                .from('store_order_items')
                .insert(orderItems)

            if (itemsError) throw itemsError

            // 3. Clear cart
            await supabase.from('cart_items').delete().eq('user_id', user.id)

            // 4. Done
            setCartItems([])
            setCheckoutDone(true)
            toast.success('Order placed successfully!')

        } catch (error) {
            console.error(error)
            toast.error('Checkout failed: ' + error.message)
        } finally {
            setCheckoutLoading(false)
        }
    }

    const subtotal = cartItems.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0)
    const shipping = subtotal >= 5000 ? 0 : 99
    const total = subtotal + shipping

    if (loading) {
        return (
            <div className="cart-page">
                <div className="cart-page-container">
                    <div className="cart-loading">Loading your cart...</div>
                </div>
            </div>
        )
    }

    return (
        <div className="cart-page">
            <div className="cart-page-container">
                {/* Header */}
                <div className="cart-page-header">
                    <button className="back-btn" onClick={() => navigate('/store')}>
                        <ArrowLeft size={18} />
                        Continue Shopping
                    </button>
                    <h1 className="cart-page-title">Shopping Cart</h1>
                    <p className="cart-page-subtitle">{cartItems.length} items in your cart</p>
                </div>

                {checkoutDone ? (
                    <div className="cart-page-empty">
                        <CheckCircle size={64} className="empty-icon" style={{ color: '#166534' }} />
                        <h2>Order Placed Successfully!</h2>
                        <p>Thank you for your purchase. Your order is being processed and you will receive a confirmation soon.</p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button className="shop-now-btn" onClick={() => navigate('/my-orders')}>
                                View My Orders
                            </button>
                            <button className="shop-now-btn" style={{ background: '#fff', color: '#166534', border: '1px solid #166534' }} onClick={() => navigate('/store')}>
                                Continue Shopping
                            </button>
                        </div>
                    </div>
                ) : cartItems.length === 0 ? (
                    <div className="cart-page-empty">
                        <ShoppingBag size={64} className="empty-icon" />
                        <h2>Your cart is empty</h2>
                        <p>Looks like you have not added any products yet.</p>
                        <button className="shop-now-btn" onClick={() => navigate('/store')}>
                            Browse Store
                        </button>
                    </div>
                ) : (
                    <div className="cart-page-layout">
                        {/* Items List */}
                        <div className="cart-page-items">
                            <div className="cart-table-header">
                                <span>Product</span>
                                <span>Quantity</span>
                                <span>Total</span>
                                <span></span>
                            </div>
                            {cartItems.map((item) => (
                                <div key={item.cart_id} className="cart-page-item">
                                    <div className="cart-page-item-product">
                                        <div className="cart-page-item-image">
                                            <img src={item.image || '/images/wheat-seeds.jpg'} alt={item.title} />
                                        </div>
                                        <div className="cart-page-item-details">
                                            <h3>{item.title}</h3>
                                            <p className="cart-page-item-cat">{item.category}</p>
                                            <p className="cart-page-item-unit-price">Rs {Number(item.price).toLocaleString()}</p>
                                        </div>
                                    </div>
                                    <div className="cart-page-item-qty">
                                        <div className="qty-control">
                                            <button onClick={() => updateQuantity(item.cart_id, item.quantity, -1)}>
                                                <Minus size={14} />
                                            </button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.cart_id, item.quantity, 1)}>
                                                <Plus size={14} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="cart-page-item-total">
                                        <span>Rs {(Number(item.price) * item.quantity).toLocaleString()}</span>
                                    </div>
                                    <div className="cart-page-item-remove">
                                        <button onClick={() => removeItem(item.cart_id)} aria-label="Remove item">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            <div className="cart-clear-row">
                                <button className="clear-all-btn" onClick={clearCart}>Clear Cart</button>
                            </div>
                        </div>

                        {/* Summary */}
                        <div className="cart-page-summary">
                            <div className="summary-card">
                                <h3 className="summary-title">Order Summary</h3>

                                <div className="summary-row">
                                    <span>Subtotal ({cartItems.length} items)</span>
                                    <span>Rs {subtotal.toLocaleString()}</span>
                                </div>
                                <div className="summary-row">
                                    <span>Shipping</span>
                                    <span className={shipping === 0 ? 'summary-free' : ''}>
                                        {shipping === 0 ? 'Free' : `Rs ${shipping}`}
                                    </span>
                                </div>
                                <div className="summary-row">
                                    <span>Tax</span>
                                    <span>Calculated at checkout</span>
                                </div>

                                <div className="summary-divider" />

                                <div className="summary-total-row">
                                    <span>Total</span>
                                    <span>Rs {total.toLocaleString()}</span>
                                </div>

                                {shipping > 0 && (
                                    <p className="free-shipping-note">
                                        <Truck size={14} />
                                        Add Rs {(5000 - subtotal).toLocaleString()} more for free shipping
                                    </p>
                                )}

                                <button
                                    className="summary-checkout-btn"
                                    onClick={handleCheckout}
                                    disabled={checkoutLoading}
                                >
                                    {checkoutLoading ? 'Processing...' : 'Place Order Now'}
                                </button>

                                <div className="summary-features">
                                    <div className="summary-feature">
                                        <Shield size={14} />
                                        <span>Secure Checkout</span>
                                    </div>
                                    <div className="summary-feature">
                                        <Truck size={14} />
                                        <span>Fast Delivery</span>
                                    </div>
                                    <div className="summary-feature">
                                        <Tag size={14} />
                                        <span>Best Prices</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
