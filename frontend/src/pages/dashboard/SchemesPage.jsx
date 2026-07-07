import { FileText, ExternalLink, CheckCircle2, Clock, IndianRupee, Shield, Search, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

const schemes = [
  { name: "PM-KISAN Samman Nidhi", ministry: "Ministry of Agriculture", benefit: "Rs 6,000/year", description: "Direct income support of Rs 6,000 per year in three equal installments to all landholding farmer families.", status: "Applied", deadline: "Open", eligibility: ["All land-owning farmers", "Valid Aadhaar", "Active bank account"] },
  { name: "Pradhan Mantri Fasal Bima Yojana", ministry: "Ministry of Agriculture", benefit: "Up to 100% Claim", description: "Comprehensive crop insurance scheme at very low premium rates.", status: "Eligible", deadline: "March 31, 2026", eligibility: ["Loanee & non-loanee farmers", "Crop sown notification", "Land records"] },
  { name: "Kisan Credit Card (KCC)", ministry: "Ministry of Finance", benefit: "Up to Rs 3 Lakh", description: "Short-term credit for crop production, post-harvest expenses at subsidized interest rates.", status: "Active", deadline: "Open", eligibility: ["Farmer with own/rented land", "Oral lessee", "Self-help groups"] },
  { name: "Soil Health Card Scheme", ministry: "Ministry of Agriculture", benefit: "Free Testing", description: "Free soil testing and health card providing crop-wise nutrient recommendations.", status: "Available", deadline: "Open", eligibility: ["All farmers", "Any landholding size"] },
  { name: "eNAM (National Agriculture Market)", ministry: "Ministry of Agriculture", benefit: "Better Prices", description: "Online trading platform for selling agricultural commodities.", status: "Registered", deadline: "Open", eligibility: ["Registered farmer", "Valid ID", "Bank account"] },
  { name: "PM Krishi Sinchai Yojana", ministry: "Ministry of Jal Shakti", benefit: "Up to 55% Subsidy", description: "Subsidy on micro-irrigation (drip and sprinkler) systems.", status: "Eligible", deadline: "June 30, 2026", eligibility: ["All farmers", "Focus on rain-fed areas", "Water-stressed regions"] },
]

function getStatusColor(status) {
  switch (status) {
    case "Applied": return "bg-primary/10 text-primary"
    case "Active": return "bg-accent/15 text-accent-foreground"
    case "Eligible": return "bg-mint text-foreground"
    case "Available": return "bg-soft-blue text-foreground"
    case "Registered": return "bg-lavender text-foreground"
    default: return "bg-secondary text-secondary-foreground"
  }
}

export default function DashboardSchemesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-extrabold text-foreground">Government Schemes</h1><p className="text-sm text-muted-foreground">Browse and apply for government subsidies, insurance, and support programs</p></div>
        <div className="flex items-center gap-3">
          <div className="relative"><Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Search schemes..." className="h-10 w-64 rounded-xl pl-10 text-sm" /></div>
          <Button variant="outline" className="h-10 rounded-xl"><Filter className="mr-2 h-4 w-4" />Filter</Button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="rounded-2xl border-border"><CardContent className="flex items-center gap-4 pt-0"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10"><CheckCircle2 className="h-6 w-6 text-primary" /></div><div><p className="text-2xl font-extrabold text-foreground">3</p><p className="text-sm text-muted-foreground">Active Schemes</p></div></CardContent></Card>
        <Card className="rounded-2xl border-border"><CardContent className="flex items-center gap-4 pt-0"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15"><IndianRupee className="h-6 w-6 text-accent-foreground" /></div><div><p className="text-2xl font-extrabold text-foreground">Rs 18,000</p><p className="text-sm text-muted-foreground">Benefits Received</p></div></CardContent></Card>
        <Card className="rounded-2xl border-border"><CardContent className="flex items-center gap-4 pt-0"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint"><Clock className="h-6 w-6 text-foreground" /></div><div><p className="text-2xl font-extrabold text-foreground">2</p><p className="text-sm text-muted-foreground">Pending Applications</p></div></CardContent></Card>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {schemes.map((scheme) => (
          <Card key={scheme.name} className="group rounded-2xl border-border transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
            <CardContent className="p-6">
              <div className="mb-4 flex items-start justify-between">
                <div className="flex items-center gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10"><Shield className="h-5 w-5 text-primary" /></div><div><h3 className="text-base font-bold text-card-foreground">{scheme.name}</h3><p className="text-xs text-muted-foreground">{scheme.ministry}</p></div></div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(scheme.status)}`}>{scheme.status}</span>
              </div>
              <p className="mb-4 text-sm leading-relaxed text-muted-foreground">{scheme.description}</p>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <Badge variant="outline" className="rounded-full text-xs"><IndianRupee className="mr-1 h-3 w-3" />{scheme.benefit}</Badge>
                <Badge variant="outline" className="rounded-full text-xs"><Clock className="mr-1 h-3 w-3" />{scheme.deadline}</Badge>
              </div>
              <div className="mb-4"><p className="mb-2 text-xs font-semibold text-foreground">Eligibility:</p><div className="flex flex-wrap gap-1.5">{scheme.eligibility.map((e) => <span key={e} className="rounded-lg bg-secondary px-2.5 py-1 text-[10px] font-medium text-secondary-foreground">{e}</span>)}</div></div>
              <div className="flex gap-3">
                <Button className="flex-1 rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90">Apply Now</Button>
                <Button variant="outline" className="rounded-xl"><ExternalLink className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
