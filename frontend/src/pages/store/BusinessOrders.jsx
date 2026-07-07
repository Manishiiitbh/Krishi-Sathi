import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useNavigate } from 'react-router-dom'
import {
    ArrowLeft, Package, Clock, CheckCircle, Truck,
    XCircle, Eye, EyeOff, IndianRupee, Users, TrendingUp, Boxes
} from 'lucide-react'

const STATUS_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

const STATUS_STYLE = {
    pending: { bg: '#fefce8', color: '#a16207', label: 'Pending' },
    processing: { bg: '#eff6ff', color: '#1d4ed8', label: 'Processing' },
    shipped: { bg: '#fff7ed', color: '#c2410c', label: 'Shipped' },
    delivered: { bg: '#f0fdf4', color: '#166534', label: 'Delivered' },
    cancelled: { bg: '#fef2f2', color: '#b91c1c', label: 'Cancelled' },
}

export default function BusinessOrders() {
    const [sales, setSales] = useState([])
    const [loading, setLoading] = useState(true)
    const [errorMsg, setErrorMsg] = useState(null)
    const [expandedOrder, setExpandedOrder] = useState(null)
    const [filter, setFilter] = useState('all')
    const navigate = useNavigate()

    useEffect(() => {
        fetchIncomingOrders()
    }, [])

    const fetchIncomingOrders = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data, error } = await supabase
            .from('store_order_items')
            .select(`
                id,
                quantity,
                price_at_purchase,
                product:store_products!inner (title, seller_id, category),
                order:store_orders (
                    id,
                    status,
                    created_at,
                    total_amount,
                    buyer:profiles (full_name, phone, email)
                )
            `)
            .eq('product.seller_id', user.id)

        if (error) {
            console.error('Error fetching sales:', error.message)
            setErrorMsg(error.message)
        } else {
            const sortedData = (data || []).sort((a, b) => {
                const dateA = a.order?.created_at ? new Date(a.order.created_at) : 0
                const dateB = b.order?.created_at ? new Date(b.order.created_at) : 0
                return dateB - dateA
            })
            setSales(sortedData)
        }
        setLoading(false)
    }

    const updateOrderStatus = async (orderId, newStatus) => {
        const { error } = await supabase
            .from('store_orders')
            .update({ status: newStatus })
            .eq('id', orderId)

        if (!error) {
            setSales(prev => prev.map(s =>
                s.order?.id === orderId
                    ? { ...s, order: { ...s.order, status: newStatus } }
                    : s
            ))
        }
    }

    const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'

    const totalRevenue = sales.reduce((sum, s) => sum + (s.price_at_purchase * s.quantity), 0)
    const totalOrders = new Set(sales.map(s => s.order?.id)).size
    const deliveredCount = sales.filter(s => s.order?.status === 'delivered').length
    const pendingCount = sales.filter(s => ['pending', 'processing'].includes(s.order?.status)).length

    const filteredSales = filter === 'all' ? sales : sales.filter(s => s.order?.status === filter)

    if (loading) {
        return (
            <div className="seller-page">
                <div className="seller-container">
                    <div className="seller-loading">
                        <div className="seller-loading-spinner" />
                        <p>Loading incoming orders...</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="seller-page">
            <div className="seller-container">
                {/* Header */}
                <div className="seller-header">
                    <button className="seller-back-btn" onClick={() => navigate('/store-dashboard')}>
                        <ArrowLeft size={18} />
                        Back to Dashboard
                    </button>
                    <h1 className="seller-title">Orders Received</h1>
                    <p className="seller-subtitle">Manage orders received from your customers</p>
                </div>

                {/* Stats */}
                <div className="seller-stats-grid">
                    <div className="seller-stat-card">
                        <div className="seller-stat-icon green"><IndianRupee size={22} /></div>
                        <div>
                            <p className="seller-stat-value">Rs {totalRevenue.toLocaleString()}</p>
                            <p className="seller-stat-label">Total Revenue</p>
                        </div>
                    </div>
                    <div className="seller-stat-card">
                        <div className="seller-stat-icon blue"><Boxes size={22} /></div>
                        <div>
                            <p className="seller-stat-value">{totalOrders}</p>
                            <p className="seller-stat-label">Total Orders</p>
                        </div>
                    </div>
                    <div className="seller-stat-card">
                        <div className="seller-stat-icon orange"><Truck size={22} /></div>
                        <div>
                            <p className="seller-stat-value">{deliveredCount}</p>
                            <p className="seller-stat-label">Delivered</p>
                        </div>
                    </div>
                    <div className="seller-stat-card">
                        <div className="seller-stat-icon purple"><Clock size={22} /></div>
                        <div>
                            <p className="seller-stat-value">{pendingCount}</p>
                            <p className="seller-stat-label">Pending</p>
                        </div>
                    </div>
                </div>

                {errorMsg && (
                    <div className="seller-error-msg">
                        Error loading orders: {errorMsg}
                    </div>
                )}

                {/* Filter */}
                <div className="seller-filter-tabs">
                    {['all', ...STATUS_OPTIONS].map(tab => (
                        <button
                            key={tab}
                            className={`seller-filter-tab ${filter === tab ? 'active' : ''}`}
                            onClick={() => setFilter(tab)}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Orders Table */}
                {filteredSales.length === 0 ? (
                    <div className="seller-empty">
                        <Package size={64} className="seller-empty-icon" />
                        <h2>No orders found</h2>
                        <p>Keep listing great products to attract customers!</p>
                    </div>
                ) : (
                    <div className="seller-orders-list">
                        {filteredSales.map((sale) => {
                            const status = sale.order?.status || 'pending'
                            const statusStyle = STATUS_STYLE[status] || STATUS_STYLE.pending
                            const isExpanded = expandedOrder === sale.id

                            return (
                                <div key={sale.id} className="seller-order-card">
                                    <div className="seller-order-row">
                                        <div className="seller-order-product">
                                            <h4>{sale.product?.title || 'Unknown Product'}</h4>
                                            <p className="seller-order-meta">{sale.product?.category || 'N/A'}</p>
                                        </div>

                                        <div className="seller-order-qty">
                                            <span className="seller-order-qty-label">Qty</span>
                                            <span className="seller-order-qty-value">{sale.quantity}</span>
                                        </div>

                                        <div className="seller-order-earned">
                                            <span className="seller-order-earned-label">Earned</span>
                                            <span className="seller-order-earned-value">Rs {(sale.price_at_purchase * sale.quantity).toLocaleString()}</span>
                                        </div>

                                        <div className="seller-order-status">
                                            <span
                                                className="seller-status-badge"
                                                style={{ background: statusStyle.bg, color: statusStyle.color }}
                                            >
                                                {statusStyle.label}
                                            </span>
                                        </div>

                                        <div className="seller-order-date">
                                            {formatDate(sale.order?.created_at)}
                                        </div>

                                        <button
                                            className="seller-expand-btn"
                                            onClick={() => setExpandedOrder(isExpanded ? null : sale.id)}
                                        >
                                            {isExpanded ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>

                                    {isExpanded && (
                                        <div className="seller-order-details">
                                            <div className="seller-detail-grid">
                                                <div className="seller-detail-section">
                                                    <h5>Customer Info</h5>
                                                    <div className="seller-detail-row">
                                                        <span>Name</span>
                                                        <span>{sale.order?.buyer?.full_name || 'Unknown'}</span>
                                                    </div>
                                                    <div className="seller-detail-row">
                                                        <span>Phone</span>
                                                        <span>{sale.order?.buyer?.phone || 'N/A'}</span>
                                                    </div>
                                                    <div className="seller-detail-row">
                                                        <span>Email</span>
                                                        <span>{sale.order?.buyer?.email || 'N/A'}</span>
                                                    </div>
                                                </div>
                                                <div className="seller-detail-section">
                                                    <h5>Update Status</h5>
                                                    <div className="seller-status-options">
                                                        {STATUS_OPTIONS.map(opt => (
                                                            <button
                                                                key={opt}
                                                                className={`seller-status-option ${status === opt ? 'active' : ''}`}
                                                                onClick={() => updateOrderStatus(sale.order?.id, opt)}
                                                                style={status === opt ? { background: statusStyle.bg, color: statusStyle.color, borderColor: statusStyle.color } : {}}
                                                            >
                                                                {opt.charAt(0).toUpperCase() + opt.slice(1)}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
