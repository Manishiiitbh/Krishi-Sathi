import { ArrowRight } from 'lucide-react'

export default function PromoBanners() {
    return (
        <section className="promo-section">
            <div className="store-container">
                <div className="promo-grid">
                    <div className="promo-card promo-green">
                        <span className="promo-badge">30% off</span>
                        <h3 className="promo-title">Organic products</h3>
                        <p className="promo-desc">Pure and natural farming supplies</p>
                        <button className="promo-btn promo-btn-green">
                            Shop now <ArrowRight size={16} />
                        </button>
                    </div>
                    <div className="promo-card promo-purple">
                        <span className="promo-badge promo-badge-purple">50% off</span>
                        <h3 className="promo-title">Premium equipment</h3>
                        <p className="promo-desc">Latest technology for modern farmers</p>
                        <button className="promo-btn promo-btn-purple">
                            Shop now <ArrowRight size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    )
}
