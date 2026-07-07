import { Search, Filter, ShoppingCart, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

const products = [
  { id: "1", name: "Premium Hybrid Wheat Seeds - HW-302", image: "/images/products/wheat.jpg", price: 450, originalPrice: 600, rating: 4.5, reviews: 128, category: "Seeds", seller: "AgroSeeds India", inStock: true },
  { id: "2", name: "Organic NPK Fertilizer - 20kg Bag", image: "/images/products/fertilizer.jpg", price: 850, originalPrice: 1100, rating: 4.7, reviews: 245, category: "Fertilizers", seller: "GreenGrow India", inStock: true },
  { id: "3", name: "Bio Pesticide Spray - Neem Based 5L", image: "/images/products/pesticide.jpg", price: 580, originalPrice: 840, rating: 4.3, reviews: 167, category: "Pesticides", seller: "BioShield Agro", inStock: true },
  { id: "4", name: "Professional Farming Tool Kit - 12 Piece", image: "/images/products/tools.jpg", price: 2200, rating: 4.6, reviews: 78, category: "Tools", seller: "FarmTools Pro", inStock: true },
  { id: "5", name: "Drip Irrigation Complete Kit - 1 Acre", image: "/images/products/irrigation.jpg", price: 8500, originalPrice: 12000, rating: 4.7, reviews: 203, category: "Irrigation", seller: "IrriTech", inStock: false },
  { id: "6", name: "Hybrid Vegetable Seed Collection - 15 Varieties", image: "/images/products/seeds.jpg", price: 320, originalPrice: 480, rating: 4.4, reviews: 312, category: "Seeds", seller: "SeedVault India", inStock: true },
]
const categories = ["All", "Seeds", "Fertilizers", "Pesticides", "Tools", "Irrigation", "Equipment"]

export default function BuyingCenterPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-extrabold text-foreground">Buying Center</h1><p className="text-sm text-muted-foreground">Browse and purchase seeds, fertilizers, equipment, and more</p></div>
        <div className="flex items-center gap-3">
          <div className="relative"><Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input type="search" placeholder="Search products..." className="h-10 w-64 rounded-xl border-border pl-10 text-sm" /></div>
          <Button variant="outline" className="h-10 rounded-xl border-border"><Filter className="mr-2 h-4 w-4" />Filters</Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {categories.map((cat, i) => (<button key={cat} className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${i === 0 ? "bg-primary text-primary-foreground shadow-sm" : "bg-secondary text-secondary-foreground hover:bg-primary/5"}`}>{cat}</button>))}
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <Card key={product.id} className="group overflow-hidden rounded-2xl border-border transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
            <div className="relative aspect-[4/3] overflow-hidden bg-secondary/50">
              <img src={product.image} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              {product.originalPrice && <Badge className="absolute top-3 left-3 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% Off</Badge>}
              {!product.inStock && <div className="absolute inset-0 flex items-center justify-center bg-foreground/40"><span className="rounded-full bg-card px-4 py-2 text-sm font-bold text-foreground">Out of Stock</span></div>}
            </div>
            <CardContent className="p-5">
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">{product.category}</p>
              <h3 className="mb-2 line-clamp-2 text-sm font-bold text-card-foreground">{product.name}</h3>
              <p className="mb-3 text-xs text-muted-foreground">by {product.seller}</p>
              <div className="mb-3 flex items-center gap-2">
                <div className="flex gap-0.5">{[...Array(5)].map((_, i) => <Star key={i} className={`h-3.5 w-3.5 ${i < Math.floor(product.rating) ? "fill-lime text-lime" : "fill-muted text-muted"}`} />)}</div>
                <span className="text-xs text-muted-foreground">({product.reviews})</span>
              </div>
              <div className="mb-4 flex items-baseline gap-2">
                <span className="text-lg font-extrabold text-primary">Rs {product.price.toLocaleString()}</span>
                {product.originalPrice && <span className="text-sm text-muted-foreground line-through">Rs {product.originalPrice.toLocaleString()}</span>}
              </div>
              <Button className="w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90" disabled={!product.inStock}><ShoppingCart className="mr-2 h-4 w-4" />{product.inStock ? "Add to Cart" : "Notify Me"}</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
