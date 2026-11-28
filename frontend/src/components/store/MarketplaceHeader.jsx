import { useState, useRef, useEffect, useCallback } from 'react'
import {
    LayoutDashboard,
    Search,
    Heart,
    ShoppingCart,
    ChevronDown,
    X,
    Clock,
    TrendingUp,
    ArrowRight,
    Package,
} from 'lucide-react'

const categories = [
    'All Categories',
    'Seeds',
    'Fertilizers',
    'Pesticides',
    'Equipment',
    'Irrigation',
    'Produce',
    'Organic',
]

const POPULAR_SEARCHES = [
    'Wheat Seeds',
    'NPK Fertilizer',
    'Drip Irrigation',
    'Agricultural Drone',
    'Organic Pesticide',
    'Farm Tools',
]

export default function MarketplaceHeader({ cartCount, wishlistCount, onSearch, onCartOpen, onNavigate, products = [] }) {
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All Categories')
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [categoryOpen, setCategoryOpen] = useState(false)
    const [searchFocused, setSearchFocused] = useState(false)
    const [recentSearches, setRecentSearches] = useState([])
    const searchRef = useRef(null)
    const dropdownRef = useRef(null)

    useEffect(() => {
        const saved = localStorage.getItem('ks-recent-searches')
        if (saved) setRecentSearches(JSON.parse(saved))
    }, [])

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target) &&
                searchRef.current && !searchRef.current.contains(e.target)) {
                setSearchFocused(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const saveRecentSearch = useCallback((term) => {
        if (!term.trim()) return
        const updated = [term, ...recentSearches.filter(s => s !== term)].slice(0, 5)
        setRecentSearches(updated)
        localStorage.setItem('ks-recent-searches', JSON.stringify(updated))
    }, [recentSearches])

    const handleSearch = (value) => {
        setSearchQuery(value)
        onSearch?.(value)
    }

    const handleSearchSubmit = (e) => {
        e?.preventDefault()
        if (searchQuery.trim()) {
            saveRecentSearch(searchQuery.trim())
            onSearch?.(searchQuery)
            setSearchFocused(false)
        }
    }

    const handleSuggestionClick = (term) => {
        setSearchQuery(term)
        onSearch?.(term)
        saveRecentSearch(term)
        setSearchFocused(false)
    }

    const clearRecentSearches = () => {
        setRecentSearches([])
        localStorage.removeItem('ks-recent-searches')
    }

    const handleCategorySelect = (cat) => {
        setSelectedCategory(cat)
        setCategoryOpen(false)
    }

    // Filter product suggestions from actual products
    const suggestions = searchQuery.trim().length >= 2
        ? products
            .filter(p =>
                (p.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (p.category || '').toLowerCase().includes(searchQuery.toLowerCase())
            )
            .slice(0, 5)
        : []

    const showDropdown = searchFocused && (
        suggestions.length > 0 ||
        recentSearches.length > 0 ||
        searchQuery.trim().length < 2
    )

    return (
        <div className="store-header" role="region" aria-label="Store tools">
            <div className="header-main">
                <div className="store-container header-main-inner">
                    {/* Enhanced Search Bar */}
                    <div className="header-search" ref={searchRef}>
                        <div className="search-category-wrapper">
                            <button
                                className="search-category-btn"
                                onClick={() => setCategoryOpen(!categoryOpen)}
                            >
                                <span className="search-cat-label">{selectedCategory}</span>
                                <ChevronDown size={14} />
                            </button>
                            {categoryOpen && (
                                <div className="search-category-dropdown">
                                    {categories.map((cat) => (
                                        <button
                                            key={cat}
                                            onClick={() => handleCategorySelect(cat)}
                                            className={`search-cat-option ${selectedCategory === cat ? 'active' : ''}`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <form onSubmit={handleSearchSubmit} style={{ display: 'contents' }}>
                            <input
                                type="search"
                                placeholder="Search for seeds, fertilizers, equipment..."
                                value={searchQuery}
                                onChange={(e) => handleSearch(e.target.value)}
                                onFocus={() => setSearchFocused(true)}
                                className="search-input"
                                autoComplete="off"
                            />
                            <button type="submit" className="search-btn">
                                <Search size={18} />
                            </button>
                        </form>

                        {/* Premium Search Dropdown */}
                        {showDropdown && (
                            <div className="search-dropdown" ref={dropdownRef}>
                                {/* Live Product Suggestions */}
                                {suggestions.length > 0 && (
                                    <div className="search-dropdown-section">
                                        <div className="search-dropdown-header">
                                            <Package size={14} />
                                            <span>Products</span>
                                        </div>
                                        {suggestions.map((p) => (
                                            <button
                                                key={p.id}
                                                className="search-suggestion-item search-product-item"
                                                onClick={() => {
                                                    setSearchFocused(false)
                                                    onNavigate?.(`/store/product/${p.id}`)
                                                }}
                                            >
                                                <div className="search-product-thumb">
                                                    <img src={p.image || '/images/wheat-seeds.jpg'} alt="" />
                                                </div>
                                                <div className="search-product-info">
                                                    <span className="search-product-name">{p.title || p.name}</span>
                                                    <span className="search-product-meta">
                                                        <span className="search-product-cat">{p.category}</span>
                                                        <span className="search-product-price">Rs {Number(p.price).toLocaleString()}</span>
                                                    </span>
                                                </div>
                                                <ArrowRight size={14} className="search-arrow" />
                                            </button>
                                        ))}
                                        {searchQuery.trim().length >= 2 && (
                                            <button
                                                className="search-view-all"
                                                onClick={() => handleSearchSubmit()}
                                            >
                                                View all results for "{searchQuery}"
                                                <ArrowRight size={14} />
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* Recent Searches */}
                                {recentSearches.length > 0 && searchQuery.trim().length < 2 && (
                                    <div className="search-dropdown-section">
                                        <div className="search-dropdown-header">
                                            <Clock size={14} />
                                            <span>Recent Searches</span>
                                            <button className="search-clear-btn" onClick={clearRecentSearches}>Clear</button>
                                        </div>
                                        {recentSearches.map((term) => (
                                            <button
                                                key={term}
                                                className="search-suggestion-item"
                                                onClick={() => handleSuggestionClick(term)}
                                            >
                                                <Clock size={14} className="search-suggestion-icon" />
                                                <span>{term}</span>
                                                <ArrowRight size={14} className="search-arrow" />
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Popular / Trending */}
                                {searchQuery.trim().length < 2 && (
                                    <div className="search-dropdown-section">
                                        <div className="search-dropdown-header">
                                            <TrendingUp size={14} />
                                            <span>Trending Searches</span>
                                        </div>
                                        {POPULAR_SEARCHES.map((term) => (
                                            <button
                                                key={term}
                                                className="search-suggestion-item"
                                                onClick={() => handleSuggestionClick(term)}
                                            >
                                                <TrendingUp size={14} className="search-suggestion-icon" />
                                                <span>{term}</span>
                                                <ArrowRight size={14} className="search-arrow" />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="header-actions">
                        <button className="header-action-btn" onClick={() => onNavigate?.('/store-dashboard')}>
                            <LayoutDashboard size={20} />
                            <span>Dashboard</span>
                        </button>
                        <button className="header-action-btn" onClick={() => onNavigate?.('/my-orders')}>
                            <Package size={20} />
                            <span>Orders</span>
                        </button>
                        <button className="header-action-btn" onClick={() => onNavigate?.('/wishlist')}>
                            <Heart size={20} />
                            <span>Wishlist</span>
                            {wishlistCount > 0 && <span className="action-badge">{wishlistCount}</span>}
                        </button>
                        <button className="header-action-btn" onClick={() => onCartOpen?.()}>
                            <ShoppingCart size={20} />
                            <span>Cart</span>
                            {cartCount > 0 && <span className="action-badge action-badge-primary">{cartCount}</span>}
                        </button>
                    </div>

                    {/* Mobile menu toggle */}
                    <button className="mobile-menu-btn" aria-label="Store tools" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                        {mobileMenuOpen ? <X size={24} /> : <ShoppingCart size={22} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="mobile-menu">
                    <button className="mobile-nav-link" onClick={() => onNavigate?.('/store-dashboard')}>Dashboard</button>
                    <button className="mobile-nav-link" onClick={() => onNavigate?.('/my-orders')}>My Orders</button>
                    <div className="mobile-actions">
                        <button className="mobile-action-btn" onClick={() => { onCartOpen?.(); setMobileMenuOpen(false) }}>
                            <ShoppingCart size={16} />
                            Cart ({cartCount})
                        </button>
                        <button className="mobile-action-btn mobile-action-wishlist" onClick={() => { onNavigate?.('/wishlist'); setMobileMenuOpen(false) }}>
                            <Heart size={16} />
                            Wishlist
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
