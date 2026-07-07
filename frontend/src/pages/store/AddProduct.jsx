import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Upload, Package, Tag, IndianRupee, FileText, Hash, Image } from 'lucide-react'

const CATEGORIES = [
    { value: 'seeds', label: 'Seeds' },
    { value: 'fertilizer', label: 'Fertilizer' },
    { value: 'pesticides', label: 'Pesticides' },
    { value: 'tools', label: 'Tools & Machinery' },
    { value: 'irrigation', label: 'Irrigation' },
    { value: 'equipment', label: 'Equipment' },
    { value: 'produce', label: 'Produce' },
]

export default function AddProduct() {
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: '',
        category: 'seeds',
        stock_quantity: 10,
        image_url: ''
    })

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('You must be logged in')

            const { error } = await supabase
                .from('store_products')
                .insert([{
                    seller_id: user.id,
                    title: formData.title,
                    description: formData.description,
                    price: Number(formData.price),
                    category: formData.category,
                    stock_quantity: Number(formData.stock_quantity),
                    image_url: formData.image_url || null
                }])

            if (error) throw error

            toast.success('Product Listed Successfully!', { duration: 3000, style: { background: '#166534', color: '#fff', fontWeight: 600 } })
            setFormData({ title: '', description: '', price: '', category: 'seeds', stock_quantity: 10, image_url: '' })
            setTimeout(() => navigate('/lister'), 1500)
        } catch (error) {
            console.error(error)
            toast.error('Error listing product: ' + error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="seller-page">
            <div className="seller-container" style={{ maxWidth: '720px' }}>
                {/* Header */}
                <div className="seller-header">
                    <button className="seller-back-btn" onClick={() => navigate('/store-dashboard')}>
                        <ArrowLeft size={18} />
                        Back to Dashboard
                    </button>
                    <h1 className="seller-title">Add New Product</h1>
                    <p className="seller-subtitle">List a new product on the Krishi Store marketplace</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="add-product-form">
                    <div className="form-card">
                        <div className="form-section-title">
                            <Package size={18} />
                            <span>Product Information</span>
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                <Tag size={14} />
                                Product Title
                            </label>
                            <input
                                className="form-input"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="e.g. Premium Hybrid Wheat Seeds - 10kg"
                                required
                            />
                        </div>

                        <div className="form-row-2">
                            <div className="form-group">
                                <label className="form-label">
                                    <Package size={14} />
                                    Category
                                </label>
                                <select
                                    className="form-select"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                >
                                    {CATEGORIES.map(cat => (
                                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">
                                    <IndianRupee size={14} />
                                    Price (Rs)
                                </label>
                                <input
                                    className="form-input"
                                    name="price"
                                    type="number"
                                    value={formData.price}
                                    onChange={handleChange}
                                    placeholder="e.g. 450"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                <Hash size={14} />
                                Stock Quantity
                            </label>
                            <input
                                className="form-input"
                                name="stock_quantity"
                                type="number"
                                value={formData.stock_quantity}
                                onChange={handleChange}
                                min="1"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                <FileText size={14} />
                                Description
                            </label>
                            <textarea
                                className="form-textarea"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Describe your product in detail..."
                                rows={4}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                <Image size={14} />
                                Image URL (optional)
                            </label>
                            <input
                                className="form-input"
                                name="image_url"
                                value={formData.image_url}
                                onChange={handleChange}
                                placeholder="https://example.com/product-image.jpg"
                            />
                        </div>
                    </div>

                    <button type="submit" className="form-submit-btn" disabled={loading}>
                        <Upload size={18} />
                        {loading ? 'Listing Item...' : 'List Product for Sale'}
                    </button>
                </form>
            </div>
        </div>
    )
}
