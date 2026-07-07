import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
    ArrowLeft, Package, Truck, CheckCircle, Clock, XCircle,
    RotateCcw, Eye, EyeOff, ShoppingBag, Calendar, CreditCard,
    RefreshCw
} from 'lucide-react'

const STATUS_CONFIG = {
    delivered: { icon: CheckCircle, label: 'Delivered', color: 'delivered' },
    shipped: { icon: Truck, label: 'Shipped', color: 'shipped' },
    processing: { icon: Clock, label: 'Processing', color: 'processing' },
    pending: { icon: Clock, label: 'Pending', color: 'pending' },
    cancelled: { icon: XCircle, label: 'Cancelled', color: 'cancelled' },
}

const FILTER_TABS = ['All', 'Delivered', 'Shipped', 'Processing', 'Pending', 'Cancelled']

export default function MyOrders() {
    const navigate = useNavigate()
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [activeFilter, setActiveFilter] = useState('All')
    const [expandedOrder, setExpandedOrder] = useState(null)
    const [reorderingId, setReorderingId] = useState(null)

    useEffect(() => {
        fetchMyOrders()
    }, [])

    const fetchMyOrders = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) { setLoading(false); return }

            const { data, error } = await supabase
                .from('store_orders')
                .select(`
                    id,
                    total_amount,
                    status,
                    created_at,
                    items:store_order_items (
                        id,
                        quantity,
                        price_at_purchase,
                        product_id,
                        product:store_products (title, category, image_url)
                    )
                `)
                .eq('buyer_id', user.id)
                .order('created_at', { ascending: false })

            if (error) {
                console.error('Error fetching orders:', error)
            } else {
                setOrders(data || [])
            }
        } catch (err) {
            console.error('Error:', err)
        }
        setLoading(false)
    }

    const handleReorder = async (order) => {
        setReorderingId(order.id)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) { toast.error('Please login to reorder'); navigate('/login'); return }

            for (const item of (order.items || [])) {
                const productId = item.product_id

                const { data: existing } = await supabase
                    .from('cart_items')
                    .select('id, quantity')
                    .eq('user_id', user.id)
                    .eq('product_id', productId)
                    .single()

                if (existing) {
                    await supabase
                        .from('cart_items')
                        .update({ quantity: existing.quantity + (item.quantity || 1) })
                        .eq('id', existing.id)
                } else {
                    await supabase
                        .from('cart_items')
                        .insert([{
                            user_id: user.id,
                            product_id: productId,
                            quantity: item.quantity || 1
                        }])
                }
            }

            toast.success('Items added to cart!')
            setTimeout(() => navigate('/cart'), 1000)
        } catch {
            toast.error('Could not reorder. Please try again.')
        }
        setReorderingId(null)
    }

    const toggleExpand = (orderId) => {
        setExpandedOrder(prev => prev === orderId ? null : orderId)
    }

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A'
        return new Date(dateStr).toLocaleDateString('en-IN', {
            year: 'numeric', month: 'short', day: 'numeric'
        })
    }

    const filteredOrders = activeFilter === 'All'
        ? orders
        : orders.filter(o => o.status?.toLowerCase() === activeFilter.toLowerCase())

    const totalSpent = orders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0)
    const deliveredCount = orders.filter(o => o.status === 'delivered').length
    const activeCount = orders.filter(o => ['processing', 'shipped', 'pending'].includes(o.status)).length

    if (loading) {
        return (
            <div className="orders-page">
                <div className="orders-container">
                    <div className="orders-loading">Loading your orders...</div>
                </div>
            </div>
        )
    }

    return (
        <div className="orders-page">
            <div className="orders-container">
                {/* Header */}
                <div className="orders-header">
                    <button className="orders-back-btn" onClick={() => navigate('/store')}>
                        <ArrowLeft size={18} />
                        Back to Store
                    </button>
                    <h1 className="orders-title">My Orders</h1>
                    <p className="orders-subtitle">Track and manage all your purchases</p>
                </div>

                {/* Stats */}
                <div className="orders-stats">
                    <div className="orders-stat-card">
                        <div className="orders-stat-icon green"><Package size={22} /></div>
                        <div>
                            <p className="orders-stat-value">{orders.length}</p>
                            <p className="orders-stat-label">Total Orders</p>
                        </div>
                    </div>
                    <div className="orders-stat-card">
                        <div className="orders-stat-icon blue"><CheckCircle size={22} /></div>
                        <div>
                            <p className="orders-stat-value">{deliveredCount}</p>
                            <p className="orders-stat-label">Delivered</p>
                        </div>
                    </div>
                    <div className="orders-stat-card">
                        <div className="orders-stat-icon orange"><Truck size={22} /></div>
                        <div>
                            <p className="orders-stat-value">{activeCount}</p>
                            <p className="orders-stat-label">In Transit</p>
                        </div>
                    </div>
                    <div className="orders-stat-card">
                        <div className="orders-stat-icon purple"><CreditCard size={22} /></div>
                        <div>
                            <p className="orders-stat-value">Rs {totalSpent.toLocaleString()}</p>
                            <p className="orders-stat-label">Total Spent</p>
                        </div>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="orders-filter-tabs">
                    {FILTER_TABS.map(tab => (
                        <button
                            key={tab}
                            className={`orders-filter-tab ${activeFilter === tab ? 'active' : ''}`}
                            onClick={() => setActiveFilter(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Orders List */}
                {filteredOrders.length === 0 ? (
                    <div className="orders-empty">
                        <ShoppingBag size={64} className="orders-empty-icon" />
                        <h2>No orders found</h2>
                        <p>
                            {activeFilter === 'All'
                                ? 'You have not placed any orders yet. Start shopping!'
                                : `No ${activeFilter.toLowerCase()} orders found.`
                            }
                        </p>
                        <button className="orders-shop-btn" onClick={() => navigate('/store')}>
                            Browse Store
                        </button>
                    </div>
                ) : (
                    <div className="orders-list">
                        {filteredOrders.map(order => {
                            const statusConf = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
                            const StatusIcon = statusConf.icon
                            const isExpanded = expandedOrder === order.id
                            const isReordering = reorderingId === order.id

                            return (
                                <div key={order.id} className="order-card">
                                    {/* Header */}
                                    <div className="order-card-header">
                                        <div className="order-card-header-left">
                                            <span className="order-id">#{String(order.id).slice(0, 8)}</span>
                                            <span className="order-date">
                                                <Calendar size={14} />
                                                {formatDate(order.created_at)}
                                            </span>
                                            <span className={`order-status ${statusConf.color}`}>
                                                <StatusIcon size={14} />
                                                {statusConf.label}
                                            </span>
                                        </div>
                                        <div className="order-card-header-right">
                                            <span className="order-total-label">Total</span>
                                            <span className="order-total-value">Rs {Number(order.total_amount).toLocaleString()}</span>
                                        </div>
                                    </div>

                                    {/* Items */}
                                    <div className="order-items">
                                        {(order.items || []).map((item, idx) => (
                                            <div key={idx} className="order-item">
                                                <div className="order-item-image">
                                                    <img
                                                        src={item.product?.image_url || '/images/wheat-seeds.jpg'}
                                                        alt={item.product?.title || 'Product'}
                                                    />
                                                </div>
                                                <div className="order-item-info">
                                                    <p className="order-item-name">{item.product?.title || 'Product'}</p>
                                                    <div className="order-item-meta">
                                                        <span>{item.product?.category || 'N/A'}</span>
                                                        <span className="order-item-qty">Qty: {item.quantity}</span>
                                                    </div>
                                                </div>
                                                <span className="order-item-price">
                                                    Rs {(Number(item.price_at_purchase) * (item.quantity || 1)).toLocaleString()}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Expanded Details */}
                                    {isExpanded && (
                                        <div className="order-detail-expanded">
                                            <div className="order-detail-grid">
                                                <div className="order-detail-section">
                                                    <h4>Order Details</h4>
                                                    <div className="order-detail-row">
                                                        <span className="order-detail-label">Order ID</span>
                                                        <span className="order-detail-value">{order.id}</span>
                                                    </div>
                                                    <div className="order-detail-row">
                                                        <span className="order-detail-label">Order Date</span>
                                                        <span className="order-detail-value">{formatDate(order.created_at)}</span>
                                                    </div>
                                                    <div className="order-detail-row">
                                                        <span className="order-detail-label">Status</span>
                                                        <span className="order-detail-value green">{statusConf.label}</span>
                                                    </div>
                                                </div>
                                                <div className="order-detail-section">
                                                    <h4>Price Breakdown</h4>
                                                    <div className="order-detail-row">
                                                        <span className="order-detail-label">Total</span>
                                                        <span className="order-detail-value">Rs {Number(order.total_amount).toLocaleString()}</span>
                                                    </div>
                                                    <div className="order-detail-row">
                                                        <span className="order-detail-label">Items</span>
                                                        <span className="order-detail-value">{(order.items || []).length} products</span>
                                                    </div>
                                                    <div className="order-detail-row">
                                                        <span className="order-detail-label">Shipping</span>
                                                        <span className="order-detail-value green">
                                                            {Number(order.total_amount) >= 5000 ? 'Free' : 'Rs 99'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Footer */}
                                    <div className="order-card-footer">
                                        <div className="order-delivery-info">
                                            {order.status === 'delivered' ? (
                                                <>
                                                    <CheckCircle size={16} />
                                                    <span>Delivered successfully</span>
                                                </>
                                            ) : order.status === 'shipped' ? (
                                                <>
                                                    <Truck size={16} />
                                                    <span>On the way to you</span>
                                                </>
                                            ) : order.status === 'processing' ? (
                                                <>
                                                    <RefreshCw size={16} />
                                                    <span>Being prepared for shipping</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Clock size={16} />
                                                    <span>Order {order.status}</span>
                                                </>
                                            )}
                                        </div>
                                        <div className="order-footer-actions">
                                            <button
                                                className="order-detail-btn"
                                                onClick={() => toggleExpand(order.id)}
                                            >
                                                {isExpanded ? <EyeOff size={16} /> : <Eye size={16} />}
                                                {isExpanded ? 'Hide Details' : 'View Details'}
                                            </button>
                                            <button
                                                className="order-reorder-btn"
                                                onClick={() => handleReorder(order)}
                                                disabled={isReordering}
                                            >
                                                <RotateCcw size={16} />
                                                {isReordering ? 'Adding...' : 'Reorder'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
