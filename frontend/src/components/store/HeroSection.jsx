export default function HeroSection() {
    const handleDiscover = () => {
        const categorySection = document.getElementById('category-filter-section')
        if (categorySection) {
            categorySection.scrollIntoView({ behavior: 'smooth' })
        }
    }

    return (
        <section className="hero-section">
            <div className="store-container">
                <div className="hero-grid">
                    {/* Main Banner */}
                    <div className="hero-banner">
                        <div className="hero-banner-content">
                            <span className="hero-badge">New Arrivals</span>
                            <h1 className="hero-title">
                                The new way<br />to buy farm supplies
                            </h1>
                            <button className="hero-cta" onClick={handleDiscover}>
                                Discover now
                            </button>
                        </div>
                        <div className="hero-image-wrapper">
                            <img
                                src="/images/fresh-produce.jpg"
                                alt="Fresh farm produce"
                                className="hero-image"
                            />
                        </div>
                    </div>

                    {/* Side Cards */}
                    <div className="hero-side">
                        <div className="hero-side-card hero-side-green">
                            <span className="side-label">LIMITED SUPER</span>
                            <h3 className="side-title">Organic Seeds</h3>
                            <p className="side-desc">Discount 30% on products</p>
                        </div>
                        <div className="hero-side-card hero-side-beige">
                            <span className="side-label">NEW COLLECTION</span>
                            <h3 className="side-title">Smart Equipment</h3>
                            <p className="side-desc">Latest trending designs</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
