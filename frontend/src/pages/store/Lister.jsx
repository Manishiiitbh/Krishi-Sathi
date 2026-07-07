import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
    ArrowLeft, Package, Edit3, Trash2, IndianRupee, Boxes,
    Save, X, Eye, EyeOff, Tag, Hash, FileText, Image
} from 'lucide-react'

const CATEGORIES = [
    { value: 'seeds', label: 'Seeds' },
    { value: 'fertilizer', label: 'Fertilizer' },
    { value: 'pesticides', label: 'Pesticides' },
    { value: 'tools', label: 'Tools & Machinery' },
    { value: 'irrigation', label: 'Irrigation' },
    { value: 'equipment', label: 'Equipment' },
    { value: 'produce', label: 'Produce' },
]

export default function ListerDashboard() {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [expandedId, setExpandedId] = useState(null)
    const [editingId, setEditingId] = useState(null)
    const [editForm, setEditForm] = useState({})
    const [filter, setFilter] = useState('all')
    const navigate = useNavigate()

    useEffect(() => { fetchProducts() }, [])

    const fetchProducts = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data, error } = await supabase
            .from('store_products')
            .select('*')
            .eq('seller_id', user.id)
            .order('created_at', { ascending: false })

        if (error) console.error(error)
        setProducts(data || [])
        setLoading(false)
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return
        const { error } = await supabase.from('store_products').delete().eq('id', id)
        if (error) { toast.error('Delete failed'); return }
        setProducts(prev => prev.filter(p => p.id !== id))
        toast.success('Product deleted')
    }

    const startEdit = (product) => {
        setEditingId(product.id)
        setEditForm({
            title: product.title || '',
            description: product.description || '',
            price: product.price || '',
            category: product.category || 'seeds',
            stock_quantity: product.stock_quantity || 10,
            image_url: product.image_url || ''
        })
    }

    const cancelEdit = () => {
        setEditingId(null)
        setEditForm({})
    }

    const saveEdit = async (id) => {
        const { error } = await supabase
            .from('store_products')
            .update({
                title: editForm.title,
                description: editForm.description,
                price: Number(editForm.price),
                category: editForm.category,
                stock_quantity: Number(editForm.stock_quantity),
                image_url: editForm.image_url || null
            })
            .eq('id', id)

        if (error) { toast.error('Update failed: ' + error.message); return }
        setProducts(prev => prev.map(p => p.id === id ? { ...p, ...editForm, price: Number(editForm.price), stock_quantity: Number(editForm.stock_quantity) } : p))
        setEditingId(null)
        setEditForm({})
        toast.success('Product updated!')
    }

    const totalValue = products.reduce((sum, p) => sum + (Number(p.price) * (p.stock_quantity || 1)), 0)
    const totalStock = products.reduce((sum, p) => sum + (p.stock_quantity || 0), 0)
    const categories = [...new Set(products.map(p => (p.category || 'other').toLowerCase()))]

    const filteredProducts = filter === 'all'
        ? products
        : products.filter(p => (p.category || '').toLowerCase() === filter)

    if (loading) {
        return (
            <div className="seller-page">
                <div className="seller-container">
                    <div className="seller-loading">
                        <div className="seller-loading-spinner" />
                        <p>Loading your products...</p>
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
                    <h1 className="seller-title">Listed Products</h1>
                    <p className="seller-subtitle">Manage your {products.length} listed products on the Krishi Store</p>
                </div>

                {/* Stats */}
                <div className="seller-stats-grid">
                    <div className="seller-stat-card">
                        <div className="seller-stat-icon green"><Boxes size={22} /></div>
                        <div>
                            <p className="seller-stat-value">{products.length}</p>
                            <p className="seller-stat-label">Total Products</p>
                        </div>
                    </div>
                    <div className="seller-stat-card">
                        <div className="seller-stat-icon blue"><Hash size={22} /></div>
                        <div>
                            <p className="seller-stat-value">{totalStock}</p>
                            <p className="seller-stat-label">Total Stock Units</p>
                        </div>
                    </div>
                    <div className="seller-stat-card">
                        <div className="seller-stat-icon orange"><IndianRupee size={22} /></div>
                        <div>
                            <p className="seller-stat-value">Rs {totalValue.toLocaleString()}</p>
                            <p className="seller-stat-label">Inventory Value</p>
                        </div>
                    </div>
                    <div className="seller-stat-card">
                        <div className="seller-stat-icon purple"><Tag size={22} /></div>
                        <div>
                            <p className="seller-stat-value">{categories.length}</p>
                            <p className="seller-stat-label">Categories</p>
                        </div>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="seller-filter-tabs">
                    <button
                        className={`seller-filter-tab ${filter === 'all' ? 'active' : ''}`}
                        onClick={() => setFilter('all')}
                    >
                        All ({products.length})
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            className={`seller-filter-tab ${filter === cat ? 'active' : ''}`}
                            onClick={() => setFilter(cat)}
                        >
                            {cat.charAt(0).toUpperCase() + cat.slice(1)} ({products.filter(p => (p.category || '').toLowerCase() === cat).length})
                        </button>
                    ))}
                </div>

                {/* Product List */}
                {filteredProducts.length === 0 ? (
                    <div className="seller-empty">
                        <Package size={64} className="seller-empty-icon" />
                        <h2>No products listed yet</h2>
                        <p>Start listing products to see them here.</p>
                        <button
                            className="form-submit-btn"
                            style={{ maxWidth: 280, marginTop: 20 }}
                            onClick={() => navigate('/store/add')}
                        >
                            <Package size={18} /> Add New Product
                        </button>
                    </div>
                ) : (
                    <div className="seller-orders-list">
                        {filteredProducts.map(product => {
                            const isExpanded = expandedId === product.id
                            const isEditing = editingId === product.id

                            return (
                                <div key={product.id} className="seller-order-card">
                                    {/* Summary Row */}
                                    <div className="seller-order-row">
                                        <div style={{ width: 52, height: 52, borderRadius: 10, overflow: 'hidden', flexShrink: 0, background: '#f3f4f6' }}>
                                            <img
                                                src={product.image_url || '/images/wheat-seeds.jpg'}
                                                alt={product.title}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                        </div>

                                        <div className="seller-order-product">
                                            <h4>{product.title}</h4>
                                            <p className="seller-order-meta">{product.category || 'N/A'}</p>
                                        </div>

                                        <div className="seller-order-earned">
                                            <span className="seller-order-earned-label">Price</span>
                                            <span className="seller-order-earned-value">Rs {Number(product.price).toLocaleString()}</span>
                                        </div>

                                        <div className="seller-order-qty">
                                            <span className="seller-order-qty-label">Stock</span>
                                            <span className="seller-order-qty-value">{product.stock_quantity || 'N/A'}</span>
                                        </div>

                                        <div className="seller-order-date">
                                            {product.created_at ? new Date(product.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}
                                        </div>

                                        <div style={{ display: 'flex', gap: 6 }}>
                                            <button
                                                className="seller-expand-btn"
                                                onClick={() => setExpandedId(isExpanded ? null : product.id)}
                                                title="View details"
                                            >
                                                {isExpanded ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                            <button
                                                className="seller-expand-btn"
                                                onClick={() => isEditing ? cancelEdit() : startEdit(product)}
                                                title="Edit product"
                                                style={isEditing ? { background: '#fef2f2', color: '#b91c1c', borderColor: '#fecaca' } : {}}
                                            >
                                                {isEditing ? <X size={16} /> : <Edit3 size={16} />}
                                            </button>
                                            <button
                                                className="seller-expand-btn"
                                                onClick={() => handleDelete(product.id)}
                                                title="Delete product"
                                                style={{ color: '#ef4444' }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Expanded Details View */}
                                    {isExpanded && !isEditing && (
                                        <div className="seller-order-details">
                                            <div className="seller-detail-grid">
                                                <div className="seller-detail-section">
                                                    <h5>Product Details</h5>
                                                    <div className="seller-detail-row">
                                                        <span>Title</span>
                                                        <span>{product.title}</span>
                                                    </div>
                                                    <div className="seller-detail-row">
                                                        <span>Category</span>
                                                        <span>{product.category}</span>
                                                    </div>
                                                    <div className="seller-detail-row">
                                                        <span>Price</span>
                                                        <span>Rs {Number(product.price).toLocaleString()}</span>
                                                    </div>
                                                    <div className="seller-detail-row">
                                                        <span>Stock</span>
                                                        <span>{product.stock_quantity || 'N/A'} units</span>
                                                    </div>
                                                    <div className="seller-detail-row">
                                                        <span>Listed On</span>
                                                        <span>{product.created_at ? new Date(product.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</span>
                                                    </div>
                                                </div>
                                                <div className="seller-detail-section">
                                                    <h5>Description</h5>
                                                    <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.6, margin: 0 }}>
                                                        {product.description || 'No description provided.'}
                                                    </p>
                                                    {product.image_url && (
                                                        <>
                                                            <h5 style={{ marginTop: 16 }}>Image</h5>
                                                            <img
                                                                src={product.image_url}
                                                                alt={product.title}
                                                                style={{ width: '100%', maxWidth: 200, borderRadius: 10, border: '1px solid #e5e7eb' }}
                                                            />
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Edit Form */}
                                    {isEditing && (
                                        <div className="seller-order-details">
                                            <div style={{ paddingTop: 18 }}>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                                                    <div className="form-group" style={{ margin: 0 }}>
                                                        <label className="form-label"><Tag size={14} /> Title</label>
                                                        <input
                                                            className="form-input"
                                                            value={editForm.title}
                                                            onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="form-group" style={{ margin: 0 }}>
                                                        <label className="form-label"><Package size={14} /> Category</label>
                                                        <select
                                                            className="form-select"
                                                            value={editForm.category}
                                                            onChange={e => setEditForm({ ...editForm, category: e.target.value })}
                                                        >
                                                            {CATEGORIES.map(c => (
                                                                <option key={c.value} value={c.value}>{c.label}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                                                    <div className="form-group" style={{ margin: 0 }}>
                                                        <label className="form-label"><IndianRupee size={14} /> Price (Rs)</label>
                                                        <input
                                                            className="form-input"
                                                            type="number"
                                                            value={editForm.price}
                                                            onChange={e => setEditForm({ ...editForm, price: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="form-group" style={{ margin: 0 }}>
                                                        <label className="form-label"><Hash size={14} /> Stock Quantity</label>
                                                        <input
                                                            className="form-input"
                                                            type="number"
                                                            value={editForm.stock_quantity}
                                                            onChange={e => setEditForm({ ...editForm, stock_quantity: e.target.value })}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="form-group" style={{ margin: '0 0 16px' }}>
                                                    <label className="form-label"><FileText size={14} /> Description</label>
                                                    <textarea
                                                        className="form-textarea"
                                                        value={editForm.description}
                                                        onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                                                        rows={3}
                                                    />
                                                </div>
                                                <div className="form-group" style={{ margin: '0 0 16px' }}>
                                                    <label className="form-label"><Image size={14} /> Image URL</label>
                                                    <input
                                                        className="form-input"
                                                        value={editForm.image_url}
                                                        onChange={e => setEditForm({ ...editForm, image_url: e.target.value })}
                                                        placeholder="https://example.com/image.jpg"
                                                    />
                                                </div>
                                                <div style={{ display: 'flex', gap: 10 }}>
                                                    <button
                                                        className="form-submit-btn"
                                                        style={{ maxWidth: 200, padding: '12px 20px', fontSize: 14 }}
                                                        onClick={() => saveEdit(product.id)}
                                                    >
                                                        <Save size={16} /> Save Changes
                                                    </button>
                                                    <button
                                                        className="form-submit-btn"
                                                        style={{ maxWidth: 140, padding: '12px 20px', fontSize: 14, background: '#6b7280' }}
                                                        onClick={cancelEdit}
                                                    >
                                                        <X size={16} /> Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                )}

                {/* Add Product floating button */}
                {products.length > 0 && (
                    <div style={{ textAlign: 'center', marginTop: 32 }}>
                        <button
                            className="form-submit-btn"
                            style={{ maxWidth: 300 }}
                            onClick={() => navigate('/store/add')}
                        >
                            <Package size={18} /> Add New Product
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
