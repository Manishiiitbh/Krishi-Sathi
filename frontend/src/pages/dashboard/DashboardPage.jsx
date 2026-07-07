import {
  IndianRupee, ShoppingBag, CloudSun, TrendingUp, TrendingDown, ArrowRight, Wheat,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts"

const overviewCards = [
  { title: "Total Revenue", value: "Rs 4,52,000", change: "+12.5%", trend: "up", icon: IndianRupee, color: "bg-primary/10 text-primary" },
  { title: "Active Orders", value: "24", change: "+8 new", trend: "up", icon: ShoppingBag, color: "bg-accent/15 text-accent" },
  { title: "Weather Alert", value: "28\u00B0C", change: "Clear skies", trend: "up", icon: CloudSun, color: "bg-soft-blue text-foreground" },
  { title: "Crop Price Trend", value: "+5.2%", change: "Wheat rising", trend: "up", icon: TrendingUp, color: "bg-mint text-foreground" },
]
const revenueData = [
  { month: "Jan", income: 32000, expense: 18000 }, { month: "Feb", income: 45000, expense: 22000 },
  { month: "Mar", income: 38000, expense: 15000 }, { month: "Apr", income: 52000, expense: 28000 },
  { month: "May", income: 48000, expense: 20000 }, { month: "Jun", income: 65000, expense: 30000 },
  { month: "Jul", income: 58000, expense: 25000 }, { month: "Aug", income: 72000, expense: 32000 },
]
const cropPrices = [
  { name: "Wheat", msp: 2275, market: 2450, trend: "up" }, { name: "Rice (Paddy)", msp: 2183, market: 2380, trend: "up" },
  { name: "Cotton", msp: 6620, market: 6500, trend: "down" }, { name: "Soybean", msp: 4600, market: 4850, trend: "up" },
  { name: "Maize", msp: 2090, market: 1980, trend: "down" },
]
const priceChartData = [
  { day: "Mon", wheat: 2380, rice: 2350 }, { day: "Tue", wheat: 2420, rice: 2360 },
  { day: "Wed", wheat: 2390, rice: 2380 }, { day: "Thu", wheat: 2450, rice: 2370 },
  { day: "Fri", wheat: 2440, rice: 2390 }, { day: "Sat", wheat: 2460, rice: 2400 },
  { day: "Sun", wheat: 2450, rice: 2380 },
]
const recentOrders = [
  { id: "ORD-2847", item: "Hybrid Wheat Seeds", buyer: "Agro Traders, Mumbai", amount: "Rs 12,500", status: "Delivered" },
  { id: "ORD-2846", item: "Organic Rice - 500kg", buyer: "FoodMart India", amount: "Rs 45,000", status: "In Transit" },
  { id: "ORD-2845", item: "Cotton Bales - 10", buyer: "Textile Corp, Surat", amount: "Rs 1,25,000", status: "Processing" },
  { id: "ORD-2844", item: "Soybean - 200kg", buyer: "OilMills Ltd", amount: "Rs 28,000", status: "Delivered" },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {overviewCards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title} className="rounded-2xl border-border">
              <CardContent className="pt-0">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{card.title}</p>
                    <p className="mt-1 text-2xl font-extrabold text-foreground">{card.value}</p>
                    <div className="mt-1 flex items-center gap-1.5">
                      {card.trend === "up" ? <TrendingUp className="h-3.5 w-3.5 text-primary" /> : <TrendingDown className="h-3.5 w-3.5 text-destructive" />}
                      <span className="text-xs font-medium text-primary">{card.change}</span>
                    </div>
                  </div>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.color}`}><Icon className="h-6 w-6" /></div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="rounded-2xl border-border lg:col-span-2">
          <CardHeader><div className="flex items-center justify-between"><div><CardTitle className="text-lg">Income vs Expense</CardTitle><CardDescription>Monthly financial overview</CardDescription></div><Button variant="outline" size="sm" className="rounded-full text-xs">View All</Button></div></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(value) => [`Rs ${value.toLocaleString()}`]} contentStyle={{ borderRadius: "12px", border: "1px solid var(--border)", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
                <Bar dataKey="income" fill="var(--color-primary)" radius={[6, 6, 0, 0]} name="Income" />
                <Bar dataKey="expense" fill="var(--color-muted)" radius={[6, 6, 0, 0]} name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border">
          <CardHeader><CardTitle className="text-lg">Live Crop Prices</CardTitle><CardDescription>MSP vs Market comparison</CardDescription></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {cropPrices.map((crop) => (
                <div key={crop.name} className="flex items-center justify-between rounded-xl bg-secondary/50 px-4 py-3">
                  <div className="flex items-center gap-3"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10"><Wheat className="h-4 w-4 text-primary" /></div><div><p className="text-sm font-semibold text-foreground">{crop.name}</p><p className="text-[10px] text-muted-foreground">MSP: Rs {crop.msp.toLocaleString()}</p></div></div>
                  <div className="text-right"><p className="text-sm font-bold text-foreground">Rs {crop.market.toLocaleString()}</p><div className="flex items-center justify-end gap-1">{crop.trend === "up" ? <TrendingUp className="h-3 w-3 text-primary" /> : <TrendingDown className="h-3 w-3 text-destructive" />}<span className={`text-[10px] font-medium ${crop.trend === "up" ? "text-primary" : "text-destructive"}`}>{crop.trend === "up" ? "Above" : "Below"} MSP</span></div></div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="rounded-2xl border-border">
          <CardHeader><CardTitle className="text-lg">Price Trends (7 Day)</CardTitle><CardDescription>Wheat vs Rice market prices</CardDescription></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={priceChartData}>
                <defs>
                  <linearGradient id="wheatGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.2} /><stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} /></linearGradient>
                  <linearGradient id="riceGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.2} /><stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} domain={["auto", "auto"]} />
                <Tooltip formatter={(value) => [`Rs ${value.toLocaleString()}`]} contentStyle={{ borderRadius: "12px", border: "1px solid var(--border)" }} />
                <Area type="monotone" dataKey="wheat" stroke="var(--color-primary)" strokeWidth={2} fill="url(#wheatGrad)" name="Wheat" />
                <Area type="monotone" dataKey="rice" stroke="var(--color-accent)" strokeWidth={2} fill="url(#riceGrad)" name="Rice" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border">
          <CardHeader><div className="flex items-center justify-between"><div><CardTitle className="text-lg">Recent Orders</CardTitle><CardDescription>Your latest transactions</CardDescription></div><Button variant="outline" size="sm" className="rounded-full text-xs">View All<ArrowRight className="ml-1 h-3 w-3" /></Button></div></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between rounded-xl border border-border p-4">
                  <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><ShoppingBag className="h-5 w-5 text-primary" /></div><div><p className="text-sm font-semibold text-foreground">{order.item}</p><p className="text-[11px] text-muted-foreground">{order.buyer}</p></div></div>
                  <div className="text-right"><p className="text-sm font-bold text-foreground">{order.amount}</p><span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${order.status === "Delivered" ? "bg-primary/10 text-primary" : order.status === "In Transit" ? "bg-accent/15 text-accent-foreground" : "bg-secondary text-secondary-foreground"}`}>{order.status}</span></div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
