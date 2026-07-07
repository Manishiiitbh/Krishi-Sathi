import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react'

export default function CartSidebar({ isOpen, onClose, items, cartTotal, cartCount, onRemove, onUpdateQuantity, onClear, onNavigate }) {
    if (!isOpen) return null

    return (
        <>
            {/* Backdrop */}
            <div className="cart-backdrop" onClick={onClose} />

            {/* Sidebar */}
            <div className="cart-sidebar">
                {/* Header */}
                <div className="cart-sidebar-header">
                    <div className="cart-sidebar-title">
                        <ShoppingBag size={20} className="cart-sidebar-icon" />
                        <h2>Shopping Cart</h2>
                        <span className="cart-count-badge">{cartCount}</span>
                    </div>
                    <button onClick={onClose} className="cart-close-btn" aria-label="Close cart">
                        <X size={20} />
                    </button>
                </div>

                {/* Items */}
                <div className="cart-sidebar-items">
                    {items.length === 0 ? (
                        <div className="cart-empty">
                            <ShoppingBag size={64} className="cart-empty-icon" />
                            <h3>Cart is empty</h3>
                            <p>Browse the marketplace and add products to your cart</p>
                            <button onClick={onClose} className="cart-continue-btn">
                                Continue Shopping
                            </button>
                        </div>
                    ) : (
                        <div className="cart-items-list">
                            {items.map((item) => (
                                <div key={item.cart_id} className="cart-item">
                                    <div className="cart-item-image">
                                        <img
                                            src={item.image || '/images/wheat-seeds.jpg'}
                                            alt={item.title || item.name}
                                        />
                                    </div>
                                    <div className="cart-item-info">
                                        <h4>{item.title || item.name}</h4>
                                        <p className="cart-item-seller">{item.seller || 'Krishi Sathi Store'}</p>
                                        <p className="cart-item-price">
                                            Rs {(Number(item.price) * (item.quantity || 1)).toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="cart-item-actions">
                                        <button
                                            onClick={() => onRemove(item.cart_id)}
                                            className="cart-remove-btn"
                                            aria-label="Remove item"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                        <div className="quantity-control">
                                            <button
                                                onClick={() => onUpdateQuantity(item.cart_id, item.quantity - 1)}
                                                aria-label="Decrease quantity"
                                            >
                                                <Minus size={14} />
                                            </button>
                                            <span>{item.quantity}</span>
                                            <button
                                                onClick={() => onUpdateQuantity(item.cart_id, item.quantity + 1)}
                                                aria-label="Increase quantity"
                                            >
                                                <Plus size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                {items.length > 0 && (
                    <div className="cart-sidebar-footer">
                        <div className="cart-subtotal">
                            <span>Subtotal</span>
                            <span className="cart-total-amount">Rs {cartTotal.toLocaleString()}</span>
                        </div>
                        <div className="cart-shipping">
                            <span>Shipping</span>
                            <span className={cartTotal >= 5000 ? 'free-shipping' : ''}>
                                {cartTotal >= 5000 ? 'Free' : 'Rs 99'}
                            </span>
                        </div>
                        <button className="checkout-btn" onClick={() => { onClose(); onNavigate?.('/cart') }}>
                            Proceed to Checkout
                        </button>
                        <button onClick={onClear} className="clear-cart-btn">
                            Clear Cart
                        </button>
                    </div>
                )}
            </div>
        </>
    )
}
