import ProductCard from './ProductCard'

export default function ProductGrid({ products, wishlist, onAddToCart, onToggleWishlist }) {
    return (
        <section className="product-grid-section">
            <div className="store-container">
                <h2 className="section-title">Products we have chosen for you</h2>
                <p className="section-subtitle">{products.length} products found</p>

                {products.length === 0 ? (
                    <div className="empty-state">
                        <p>No products available right now.</p>
                    </div>
                ) : (
                    <div className="products-grid">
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
                )}
            </div>
        </section>
    )
}
