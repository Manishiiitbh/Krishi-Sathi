import { IndianRupee, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownLeft, Download, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from "recharts"

const summaryCards = [
  { title: "Total Income", value: "Rs 4,52,000", change: "+12.5%", trend: "up" },
  { title: "Total Expense", value: "Rs 1,90,000", change: "+3.2%", trend: "up" },
  { title: "Net Profit", value: "Rs 2,62,000", change: "+18.7%", trend: "up" },
  { title: "Pending Dues", value: "Rs 35,000", change: "-8.4%", trend: "down" },
]
const monthlyData = [
  { month: "Jul", income: 32000, expense: 18000 }, { month: "Aug", income: 45000, expense: 22000 },
  { month: "Sep", income: 38000, expense: 15000 }, { month: "Oct", income: 52000, expense: 28000 },
  { month: "Nov", income: 65000, expense: 30000 }, { month: "Dec", income: 72000, expense: 32000 },
  { month: "Jan", income: 80000, expense: 25000 }, { month: "Feb", income: 68000, expense: 20000 },
]
const expenseBreakdown = [
  { name: "Seeds", value: 35000, color: "var(--color-primary)" },
  { name: "Fertilizer", value: 28000, color: "var(--color-accent)" },
  { name: "Equipment", value: 45000, color: "var(--color-chart-3)" },
  { name: "Labour", value: 52000, color: "var(--color-chart-4)" },
  { name: "Others", value: 30000, color: "var(--color-muted-foreground)" },
]
const incomeGrowth = [
  { month: "Jul", amount: 32000 }, { month: "Aug", amount: 45000 }, { month: "Sep", amount: 38000 },
  { month: "Oct", amount: 52000 }, { month: "Nov", amount: 65000 }, { month: "Dec", amount: 72000 },
  { month: "Jan", amount: 80000 }, { month: "Feb", amount: 68000 },
]
const transactions = [
  { id: 1, desc: "Wheat sold - 200 quintal", type: "credit", amount: 48000, date: "Feb 12, 2026", category: "Sales" },
  { id: 2, desc: "Fertilizer purchase - NPK 50kg", type: "debit", amount: 4250, date: "Feb 10, 2026", category: "Input" },
  { id: 3, desc: "Tractor rental - 2 days", type: "debit", amount: 5000, date: "Feb 8, 2026", category: "Equipment" },
  { id: 4, desc: "PM-KISAN installment", type: "credit", amount: 2000, date: "Feb 5, 2026", category: "Subsidy" },
  { id: 5, desc: "Labour payment - harvesting", type: "debit", amount: 8000, date: "Feb 3, 2026", category: "Labour" },
  { id: 6, desc: "Rice sold - 100 quintal", type: "credit", amount: 23800, date: "Feb 1, 2026", category: "Sales" },
]

export default function FinancialsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-extrabold text-foreground">Financials</h1><p className="text-sm text-muted-foreground">Track your income, expenses, and financial health</p></div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-10 rounded-xl text-sm"><Calendar className="mr-2 h-4 w-4" />Last 8 Months</Button>
          <Button variant="outline" className="h-10 rounded-xl text-sm"><Download className="mr-2 h-4 w-4" />Export</Button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <Card key={card.title} className="rounded-2xl border-border"><CardContent className="pt-0"><p className="text-sm text-muted-foreground">{card.title}</p><p className="mt-1 text-2xl font-extrabold text-foreground">{card.value}</p><div className="mt-1 flex items-center gap-1.5">{card.trend === "up" ? <TrendingUp className="h-3.5 w-3.5 text-primary" /> : <TrendingDown className="h-3.5 w-3.5 text-primary" />}<span className="text-xs font-medium text-primary">{card.change}</span></div></CardContent></Card>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="rounded-2xl border-border lg:col-span-2">
          <CardHeader><CardTitle className="text-lg">Income vs Expense</CardTitle><CardDescription>Monthly comparison over 8 months</CardDescription></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(value) => [`Rs ${value.toLocaleString()}`]} contentStyle={{ borderRadius: "12px", border: "1px solid var(--border)" }} />
                <Bar dataKey="income" fill="var(--color-primary)" radius={[6, 6, 0, 0]} name="Income" /><Bar dataKey="expense" fill="var(--color-muted)" radius={[6, 6, 0, 0]} name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border">
          <CardHeader><CardTitle className="text-lg">Expense Breakdown</CardTitle><CardDescription>Where your money goes</CardDescription></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart><Pie data={expenseBreakdown} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">{expenseBreakdown.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}</Pie><Tooltip formatter={(value) => [`Rs ${value.toLocaleString()}`]} contentStyle={{ borderRadius: "12px", border: "1px solid var(--border)" }} /></PieChart>
            </ResponsiveContainer>
            <div className="mt-2 grid grid-cols-2 gap-2">{expenseBreakdown.map((item) => <div key={item.name} className="flex items-center gap-2"><div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} /><span className="text-xs text-muted-foreground">{item.name}</span><span className="ml-auto text-xs font-semibold text-foreground">Rs {(item.value / 1000).toFixed(0)}k</span></div>)}</div>
          </CardContent>
        </Card>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="rounded-2xl border-border">
          <CardHeader><CardTitle className="text-lg">Income Growth</CardTitle><CardDescription>Revenue trend over time</CardDescription></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={incomeGrowth}>
                <defs><linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.2} /><stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(value) => [`Rs ${value.toLocaleString()}`]} contentStyle={{ borderRadius: "12px", border: "1px solid var(--border)" }} />
                <Area type="monotone" dataKey="amount" stroke="var(--color-primary)" strokeWidth={2} fill="url(#incomeGrad)" name="Income" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border">
          <CardHeader><div className="flex items-center justify-between"><div><CardTitle className="text-lg">Recent Transactions</CardTitle><CardDescription>Latest financial activity</CardDescription></div><Button variant="outline" size="sm" className="rounded-full text-xs">View All</Button></div></CardHeader>
          <CardContent><div className="space-y-3">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between rounded-xl border border-border p-3">
                <div className="flex items-center gap-3">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${tx.type === "credit" ? "bg-primary/10" : "bg-destructive/10"}`}>{tx.type === "credit" ? <ArrowDownLeft className="h-4 w-4 text-primary" /> : <ArrowUpRight className="h-4 w-4 text-destructive" />}</div>
                  <div><p className="text-sm font-semibold text-foreground">{tx.desc}</p><p className="text-[10px] text-muted-foreground">{tx.date} - {tx.category}</p></div>
                </div>
                <span className={`text-sm font-bold ${tx.type === "credit" ? "text-primary" : "text-destructive"}`}>{tx.type === "credit" ? "+" : "-"}Rs {tx.amount.toLocaleString()}</span>
              </div>
            ))}
          </div></CardContent>
        </Card>
      </div>
    </div>
  )
}
