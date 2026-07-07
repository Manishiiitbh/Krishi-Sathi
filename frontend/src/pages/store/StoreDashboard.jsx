import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useNavigate } from 'react-router-dom'
import {
    Leaf, Tractor, Store, Package, ShoppingBag, LogOut,
    TrendingUp, Users, ArrowRight, BarChart3, Boxes, MessageSquare, ListChecks
} from 'lucide-react'

function getGreeting() {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 17) return 'Good Afternoon'
    return 'Good Evening'
}

export default function Dashboard() {
    const navigate = useNavigate()
    const [profile, setProfile] = useState(null)
    const [productCount, setProductCount] = useState(0)
    const [orderCount, setOrderCount] = useState(0)

    useEffect(() => {
        const getProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) { navigate('/login'); return }

            const { data } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single()

            if (data) {
                setProfile(data)
                // Fetch real counts
                if (data.account_type === 'business' && data.business_type === 'store') {
                    const { count: pCount } = await supabase
                        .from('store_products')
                        .select('*', { count: 'exact', head: true })
                        .eq('seller_id', user.id)
                    setProductCount(pCount || 0)

                    const { data: orderItems } = await supabase
                        .from('store_order_items')
                        .select('order_id, product:store_products!inner(seller_id)')
                        .eq('product.seller_id', user.id)
                    const uniqueOrders = new Set((orderItems || []).map(i => i.order_id))
                    setOrderCount(uniqueOrders.size)
                } else if (data.account_type === 'farmer') {
                    const { count: oCount } = await supabase
                        .from('store_orders')
                        .select('*', { count: 'exact', head: true })
                        .eq('buyer_id', user.id)
                    setOrderCount(oCount || 0)
                }
            }
        }
        getProfile()
    }, [navigate])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        navigate('/login')
    }

    if (!profile) return (
        <div className="dash-loading">
            <div className="dash-loading-spinner" />
            <p>Loading your dashboard...</p>
        </div>
    )

    const isFarmer = profile.account_type === 'farmer'
    const isBusiness = profile.account_type === 'business'
    const businessType = profile.business_type

    const showRentals = isFarmer || (isBusiness && businessType === 'tractor')
    const showStore = isFarmer || (isBusiness && businessType === 'store')
    const showIncomingOrders = isBusiness && businessType === 'store'

    return (
        <div className="dash-page">
            {/* Sidebar */}
            <aside className="dash-sidebar">
                <div className="dash-sidebar-brand" onClick={() => navigate('/store-dashboard')}>
                    <Leaf size={24} />
                    <span>Krishi Sathi</span>
                </div>

                <nav className="dash-sidebar-nav">
                    <div className="dash-nav-section-label">Main</div>
                    <button className="dash-nav-item active" onClick={() => navigate('/store-dashboard')}>
                        <BarChart3 size={18} />
                        <span>Dashboard</span>
                    </button>

                    {showStore && (
                        <button className="dash-nav-item" onClick={() => navigate(isBusiness ? '/store/add' : '/store')}>
                            <Store size={18} />
                            <span>{isBusiness ? 'Add Product' : 'Krishi Store'}</span>
                        </button>
                    )}

                    {showRentals && (
                        <button className="dash-nav-item" onClick={() => navigate(isBusiness ? '/equipment-lister' : '/renter')}>
                            <Tractor size={18} />
                            <span>{isBusiness ? 'Manage Fleet' : 'Rent Equipment'}</span>
                        </button>
                    )}

                    {showIncomingOrders && (
                        <>
                            <button className="dash-nav-item" onClick={() => navigate('/lister')}>
                                <ListChecks size={18} />
                                <span>Listed Products</span>
                            </button>
                            <button className="dash-nav-item" onClick={() => navigate('/business-orders')}>
                                <Boxes size={18} />
                                <span>Orders Received</span>
                            </button>
                        </>
                    )}

                    {isFarmer && (
                        <>
                            <div className="dash-nav-section-label">Shopping</div>
                            <button className="dash-nav-item" onClick={() => navigate('/my-orders')}>
                                <Package size={18} />
                                <span>My Orders</span>
                            </button>
                            <button className="dash-nav-item" onClick={() => navigate('/cart')}>
                                <ShoppingBag size={18} />
                                <span>Cart</span>
                            </button>
                            <button className="dash-nav-item" onClick={() => navigate('/wishlist')}>
                                <ShoppingBag size={18} />
                                <span>Wishlist</span>
                            </button>
                        </>
                    )}

                    {isFarmer && (
                        <>
                            <div className="dash-nav-section-label">Tools</div>
                            <button className="dash-nav-item" onClick={() => navigate('/mcp')}>
                                <MessageSquare size={18} />
                                <span>Krishi AI Chat</span>
                            </button>
                        </>
                    )}
                </nav>

                <div className="dash-sidebar-footer">
                    <button className="dash-logout-btn" onClick={handleLogout}>
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="dash-main">
                {/* Header */}
                <header className="dash-header">
                    <div>
                        <h1 className="dash-welcome">{getGreeting()}, {profile.full_name}</h1>
                        <p className="dash-role">
                            {profile.account_type.charAt(0).toUpperCase() + profile.account_type.slice(1)}
                            {isBusiness && businessType ? ` - ${businessType.charAt(0).toUpperCase() + businessType.slice(1)}` : ''}
                        </p>
                    </div>
                    <div className="dash-header-actions">
                        <button className="dash-header-btn" onClick={handleLogout}>
                            <LogOut size={16} />
                            Logout
                        </button>
                    </div>
                </header>

                {/* Stats */}
                <div className="dash-stats-grid">
                    <div className="dash-stat-card">
                        <div className="dash-stat-icon green">
                            <TrendingUp size={22} />
                        </div>
                        <div>
                            <p className="dash-stat-value">{isBusiness ? 'Seller' : 'Buyer'}</p>
                            <p className="dash-stat-label">Account Type</p>
                        </div>
                    </div>
                    <div className="dash-stat-card">
                        <div className="dash-stat-icon blue">
                            <Users size={22} />
                        </div>
                        <div>
                            <p className="dash-stat-value">Active</p>
                            <p className="dash-stat-label">Status</p>
                        </div>
                    </div>
                    <div className="dash-stat-card">
                        <div className="dash-stat-icon orange">
                            <Package size={22} />
                        </div>
                        <div>
                            <p className="dash-stat-value">{isBusiness ? productCount : orderCount}</p>
                            <p className="dash-stat-label">{isBusiness ? 'Products Listed' : 'Orders Placed'}</p>
                        </div>
                    </div>
                    {isBusiness && businessType === 'store' && (
                        <div className="dash-stat-card">
                            <div className="dash-stat-icon purple">
                                <Boxes size={22} />
                            </div>
                            <div>
                                <p className="dash-stat-value">{orderCount}</p>
                                <p className="dash-stat-label">Orders Received</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <h2 className="dash-section-title">Quick Actions</h2>
                <div className="dash-actions-grid">
                    {showRentals && (
                        <div className="dash-action-card" onClick={() => navigate(isBusiness ? '/equipment-lister' : '/renter')}>
                            <div className="dash-action-icon tractor">
                                <Tractor size={28} />
                            </div>
                            <div className="dash-action-info">
                                <h3>Tractor Rentals</h3>
                                <p>{isBusiness ? 'Manage your fleet and bookings' : 'Find tractors near your farm'}</p>
                            </div>
                            <ArrowRight size={20} className="dash-action-arrow" />
                        </div>
                    )}

                    {showStore && (
                        <div className="dash-action-card" onClick={() => navigate(isBusiness ? '/store/add' : '/store')}>
                            <div className="dash-action-icon store">
                                <Store size={28} />
                            </div>
                            <div className="dash-action-info">
                                <h3>Krishi Store</h3>
                                <p>{isBusiness ? 'List and sell farm products' : 'Buy seeds, fertilizers & tools'}</p>
                            </div>
                            <ArrowRight size={20} className="dash-action-arrow" />
                        </div>
                    )}

                    {showIncomingOrders && (
                        <>
                            <div className="dash-action-card" onClick={() => navigate('/lister')}>
                                <div className="dash-action-icon store">
                                    <ListChecks size={28} />
                                </div>
                                <div className="dash-action-info">
                                    <h3>Listed Products ({productCount})</h3>
                                    <p>View, edit and manage your listed items</p>
                                </div>
                                <ArrowRight size={20} className="dash-action-arrow" />
                            </div>
                            <div className="dash-action-card" onClick={() => navigate('/business-orders')}>
                                <div className="dash-action-icon orders">
                                    <Boxes size={28} />
                                </div>
                                <div className="dash-action-info">
                                    <h3>Orders Received</h3>
                                    <p>View and manage orders from farmers</p>
                                </div>
                                <ArrowRight size={20} className="dash-action-arrow" />
                            </div>
                        </>
                    )}

                    {isFarmer && (
                        <>
                            <div className="dash-action-card" onClick={() => navigate('/my-orders')}>
                                <div className="dash-action-icon orders">
                                    <Package size={28} />
                                </div>
                                <div className="dash-action-info">
                                    <h3>My Orders</h3>
                                    <p>Track and reorder your purchases</p>
                                </div>
                                <ArrowRight size={20} className="dash-action-arrow" />
                            </div>

                            <div className="dash-action-card" onClick={() => navigate('/mcp')}>
                                <div className="dash-action-icon chat">
                                    <MessageSquare size={28} />
                                </div>
                                <div className="dash-action-info">
                                    <h3>Krishi AI Chat</h3>
                                    <p>Get expert farming advice instantly</p>
                                </div>
                                <ArrowRight size={20} className="dash-action-arrow" />
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    )
}
