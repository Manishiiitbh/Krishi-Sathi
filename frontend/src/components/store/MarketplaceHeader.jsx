import { useState, useRef, useEffect, useCallback } from 'react'
import {
    Search,
    Heart,
    ShoppingCart,
    User,
    Phone,
    Menu,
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

const navLinks = [
    { label: 'Home', href: '/dashboard' },
    { label: 'Shop', href: '/store' },
    { label: 'My Orders', href: '/my-orders' },
    { label: 'Services', href: '#' },
    { label: 'Schemes', href: '#' },
    { label: 'Contact', href: '#' },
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
        <header className="store-header">
            {/* Top Bar */}
            {/* <div className="header-topbar">
                <div className="store-container header-topbar-inner">
                    <div className="topbar-left">
                        <button className="topbar-link">English</button>
                        <span className="topbar-divider">|</span>
                        <button className="topbar-link">INR - Indian Rupee</button>
                    </div>
                    <div className="topbar-right">
                        <button className="topbar-link" onClick={() => onNavigate?.('#')}>About Us</button>
                        <button className="topbar-link" onClick={() => onNavigate?.('#')}>Contact Us</button>
                    </div>
                </div>
            </div> */}

            {/* Main Header */}
            <div className="header-main">
                <div className="store-container header-main-inner">
                    {/* Logo */}
                    <button className="header-logo" onClick={() => onNavigate?.('/store')}>
                        <div className="logo-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#166534" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                                <path d="M2 17l10 5 10-5"/>
                                <path d="M2 12l10 5 10-5"/>
                            </svg>
                        </div>
                        <div className="logo-text">
                            <span className="logo-name">Krishi Sathi</span>
                            <span className="logo-sub">MARKETPLACE</span>
                        </div>
                    </button>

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
                    <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Navigation */}
            {/* <div className="header-nav">
                <div className="store-container header-nav-inner">
                    <div className="nav-links-wrapper">
                        <button className="browse-categories-btn">
                            <Menu size={16} />
                            Browse Categories
                        </button>
                        {navLinks.map((link) => (
                            <button
                                key={link.label}
                                className="nav-link"
                                onClick={() => onNavigate?.(link.href)}
                            >
                                {link.label}
                            </button>
                        ))}
                    </div>
                    <div className="helpline">
                        <Phone size={16} className="helpline-icon" />
                        <span>Helpline:</span>
                        <strong>1800-123-4567</strong>
                    </div>
                </div>
            </div> */}

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="mobile-menu">
                    {navLinks.map((link) => (
                        <button
                            key={link.label}
                            className="mobile-nav-link"
                            onClick={() => { onNavigate?.(link.href); setMobileMenuOpen(false) }}
                        >
                            {link.label}
                        </button>
                    ))}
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
        </header>
    )
}
