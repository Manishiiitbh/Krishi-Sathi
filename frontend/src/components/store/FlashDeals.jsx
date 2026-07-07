import { useState, useEffect } from 'react'
import { Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from './ProductCard'

export default function FlashDeals({ products, wishlist, onAddToCart, onToggleWishlist }) {
    const [timeLeft, setTimeLeft] = useState({ days: 273, hours: 23, mins: 59, secs: 56 })

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                let { days, hours, mins, secs } = prev
                secs--
                if (secs < 0) { secs = 59; mins-- }
                if (mins < 0) { mins = 59; hours-- }
                if (hours < 0) { hours = 23; days-- }
                if (days < 0) { days = 0; hours = 0; mins = 0; secs = 0 }
                return { days, hours, mins, secs }
            })
        }, 1000)
        return () => clearInterval(timer)
    }, [])

    if (products.length === 0) return null

    return (
        <section className="flash-deals-section">
            <div className="store-container">
                <div className="flash-header">
                    <div>
                        <span className="flash-label">Flash deals</span>
                        <h2 className="flash-title">Right offers and discounts</h2>
                    </div>
                    <div className="flash-timer-wrapper">
                        <div className="timer-label">
                            <Clock size={16} />
                            <span>Hurry Up! Offer ends in:</span>
                        </div>
                        <div className="countdown">
                            <div className="countdown-item">
                                <span className="countdown-num">{timeLeft.days}</span>
                                <span className="countdown-label">DAYS</span>
                            </div>
                            <span className="countdown-sep">:</span>
                            <div className="countdown-item">
                                <span className="countdown-num">{String(timeLeft.hours).padStart(2, '0')}</span>
                                <span className="countdown-label">HOURS</span>
                            </div>
                            <span className="countdown-sep">:</span>
                            <div className="countdown-item">
                                <span className="countdown-num">{String(timeLeft.mins).padStart(2, '0')}</span>
                                <span className="countdown-label">MINS</span>
                            </div>
                            <span className="countdown-sep">:</span>
                            <div className="countdown-item">
                                <span className="countdown-num">{String(timeLeft.secs).padStart(2, '0')}</span>
                                <span className="countdown-label">SECS</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="products-row">
                    {products.map(product => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            wishlisted={wishlist.includes(product.id)}
                            onAddToCart={onAddToCart}
                            onToggleWishlist={onToggleWishlist}
                        />
                    ))}
                </div>
            </div>
        </section>
    )
}
