import { useState } from "react"
import { TrendingUp, TrendingDown, Plus, Package, ArrowRight, Wheat } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

const mspComparison = [
  { crop: "Wheat", msp: 2275, market: 2450, unit: "per quintal" }, { crop: "Rice (Paddy)", msp: 2183, market: 2380, unit: "per quintal" },
  { crop: "Cotton", msp: 6620, market: 6500, unit: "per quintal" }, { crop: "Soybean", msp: 4600, market: 4850, unit: "per quintal" },
  { crop: "Maize", msp: 2090, market: 1980, unit: "per quintal" }, { crop: "Sugarcane", msp: 315, market: 340, unit: "per quintal" },
  { crop: "Groundnut", msp: 6377, market: 6800, unit: "per quintal" }, { crop: "Mustard", msp: 5650, market: 5900, unit: "per quintal" },
]
const myListings = [
  { id: 1, crop: "Organic Rice", quantity: "500 kg", price: "Rs 2,500/quintal", status: "Active", bids: 3 },
  { id: 2, crop: "Wheat Grade A", quantity: "1000 kg", price: "Rs 2,400/quintal", status: "Active", bids: 7 },
  { id: 3, crop: "Cotton Bales", quantity: "10 bales", price: "Rs 6,500/quintal", status: "Sold", bids: 12 },
  { id: 4, crop: "Soybean", quantity: "200 kg", price: "Rs 4,800/quintal", status: "Pending", bids: 0 },
]

export default function SellingCenterPage() {
  const [showForm, setShowForm] = useState(false)
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-extrabold text-foreground">Selling Center</h1><p className="text-sm text-muted-foreground">List your produce and compare government MSP vs market prices</p></div>
        <Button onClick={() => setShowForm(!showForm)} className="rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90"><Plus className="mr-2 h-4 w-4" />List New Produce</Button>
      </div>
      {showForm && (
        <Card className="rounded-2xl border-border"><CardHeader><CardTitle>List Your Produce</CardTitle><CardDescription>Fill in the details to list your crop for sale</CardDescription></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              <div><Label className="mb-2 block text-sm font-medium">Crop Name</Label><Input placeholder="e.g., Wheat" className="h-11 rounded-xl" /></div>
              <div><Label className="mb-2 block text-sm font-medium">Quantity</Label><Input placeholder="e.g., 500 kg" className="h-11 rounded-xl" /></div>
              <div><Label className="mb-2 block text-sm font-medium">Expected Price (per quintal)</Label><Input placeholder="e.g., Rs 2400" className="h-11 rounded-xl" /></div>
              <div><Label className="mb-2 block text-sm font-medium">Quality Grade</Label><select className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm"><option>Grade A</option><option>Grade B</option><option>Organic Certified</option></select></div>
            </div>
            <div className="mt-5 flex gap-3">
              <Button className="rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Submit Listing<ArrowRight className="ml-2 h-4 w-4" /></Button>
              <Button variant="outline" onClick={() => setShowForm(false)} className="rounded-xl">Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}
      <Card className="rounded-2xl border-border">
        <CardHeader><div className="flex items-center justify-between"><div><CardTitle className="text-lg">MSP vs Market Price</CardTitle><CardDescription>Compare government minimum support prices with current market rates</CardDescription></div></div></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-border"><th className="pb-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Crop</th><th className="pb-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">MSP (Rs)</th><th className="pb-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Market (Rs)</th><th className="pb-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Difference</th><th className="pb-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Trend</th></tr></thead>
              <tbody>
                {mspComparison.map((row) => { const diff = row.market - row.msp; const isAbove = diff >= 0; return (
                  <tr key={row.crop} className="border-b border-border/50 last:border-0">
                    <td className="py-4"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10"><Wheat className="h-4 w-4 text-primary" /></div><div><p className="text-sm font-semibold text-foreground">{row.crop}</p><p className="text-[10px] text-muted-foreground">{row.unit}</p></div></div></td>
                    <td className="py-4 text-right text-sm font-medium text-foreground">{row.msp.toLocaleString()}</td>
                    <td className="py-4 text-right text-sm font-bold text-foreground">{row.market.toLocaleString()}</td>
                    <td className={`py-4 text-right text-sm font-bold ${isAbove ? "text-primary" : "text-destructive"}`}>{isAbove ? "+" : ""}{diff.toLocaleString()}</td>
                    <td className="py-4 text-right">{isAbove ? <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"><TrendingUp className="h-3 w-3" /> Above</span> : <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive"><TrendingDown className="h-3 w-3" /> Below</span>}</td>
                  </tr>
                )})}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      <Card className="rounded-2xl border-border">
        <CardHeader><CardTitle className="text-lg">My Listings</CardTitle><CardDescription>Track your active and past produce listings</CardDescription></CardHeader>
        <CardContent><div className="space-y-3">
          {myListings.map((listing) => (
            <div key={listing.id} className="flex items-center justify-between rounded-xl border border-border p-4 transition-colors hover:bg-secondary/30">
              <div className="flex items-center gap-4"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10"><Package className="h-5 w-5 text-primary" /></div><div><p className="text-sm font-bold text-foreground">{listing.crop}</p><p className="text-xs text-muted-foreground">{listing.quantity} - {listing.price}</p></div></div>
              <div className="flex items-center gap-4"><div className="text-right"><p className="text-xs text-muted-foreground">{listing.bids} bids</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${listing.status === "Active" ? "bg-primary/10 text-primary" : listing.status === "Sold" ? "bg-accent/15 text-accent-foreground" : "bg-secondary text-secondary-foreground"}`}>{listing.status}</span></div>
            </div>
          ))}
        </div></CardContent>
      </Card>
    </div>
  )
}
