import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Search, ExternalLink, CheckCircle2, Clock, Filter, Landmark, Wheat, ShieldCheck, Droplets, Sprout, Banknote, ChevronDown, ChevronUp, FileText } from 'lucide-react'

const schemes = [
  { id: '1', name: 'PM-KISAN Samman Nidhi', ministry: 'Ministry of Agriculture', category: 'Financial Support', benefit: 'Rs 6,000/year in 3 installments', eligibility: ['All land-holding farmer families', 'Valid Aadhaar card', 'Bank account linked to Aadhaar'], status: 'Active', deadline: 'Ongoing', description: 'Under this scheme, income support of Rs 6,000 per year is provided to all farmer families across the country in three equal installments of Rs 2,000 each.', link: 'https://pmkisan.gov.in', icon: Banknote },
  { id: '2', name: 'Pradhan Mantri Fasal Bima Yojana', ministry: 'Ministry of Agriculture', category: 'Crop Insurance', benefit: 'Crop loss compensation up to sum insured', eligibility: ['All farmers growing notified crops', 'Loanee and non-loanee farmers', 'Share croppers and tenant farmers'], status: 'Active', deadline: 'Before sowing season', description: 'A comprehensive crop insurance scheme that provides financial support to farmers suffering crop loss due to natural calamities, pests, and diseases.', link: 'https://pmfby.gov.in', icon: ShieldCheck },
  { id: '3', name: 'Soil Health Card Scheme', ministry: 'Ministry of Agriculture', category: 'Advisory', benefit: 'Free soil testing and nutrient recommendations', eligibility: ['All farmers', 'No minimum land requirement', 'Apply at nearest agriculture office'], status: 'Active', deadline: 'Ongoing', description: 'Provides soil health cards to all farmers in the country carrying information on nutrient status of soil with advisory on recommended dosage of nutrients.', link: '#', icon: Sprout },
  { id: '4', name: 'Kisan Credit Card (KCC)', ministry: 'Ministry of Finance', category: 'Financial Support', benefit: 'Up to Rs 3 lakh at 4% interest', eligibility: ['All farmers, sharecroppers, tenant farmers', 'Self-help groups of farmers', 'Valid ID proof and land records'], status: 'Active', deadline: 'Ongoing', description: 'Provides affordable institutional credit for cultivation, post-harvest expenses, produce marketing, and maintenance of farm assets.', link: '#', icon: Banknote },
  { id: '5', name: 'eNAM - National Agriculture Market', ministry: 'Ministry of Agriculture', category: 'Market Access', benefit: 'Access to 1000+ mandis online', eligibility: ['All registered farmers', 'Aadhaar-linked bank account', 'Mobile number'], status: 'Active', deadline: 'Ongoing', description: 'A pan-India electronic trading portal networking the existing APMC mandis to create a unified national market for agricultural commodities.', link: 'https://enam.gov.in', icon: Landmark },
  { id: '6', name: 'Pradhan Mantri Krishi Sinchai Yojana', ministry: 'Ministry of Agriculture', category: 'Irrigation', benefit: '55-75% subsidy on micro irrigation', eligibility: ['All farmers with cultivable land', 'Priority for small and marginal farmers', 'Land ownership documents required'], status: 'Active', deadline: 'Ongoing', description: 'Aims to expand cultivable area under assured irrigation, improve on-farm water use efficiency, and introduce sustainable water conservation practices.', link: '#', icon: Droplets },
  { id: '7', name: 'PM Kisan Maandhan Yojana', ministry: 'Ministry of Agriculture', category: 'Pension', benefit: 'Rs 3,000/month pension after age 60', eligibility: ['Small and marginal farmers', 'Age between 18-40 years', 'Not covered under NPS/ESIC/EPFO'], status: 'Active', deadline: 'Ongoing', description: 'A voluntary pension scheme for small and marginal farmers aged 18-40 years. On attaining the age of 60, they receive a monthly pension of Rs 3,000.', link: '#', icon: Wheat },
  { id: '8', name: 'Agriculture Infrastructure Fund', ministry: 'Ministry of Agriculture', category: 'Infrastructure', benefit: '3% interest subvention on loans up to Rs 2 crore', eligibility: ['Farmers, FPOs, PACS, startups', 'Agri-entrepreneurs and APMCs', 'Valid project proposal required'], status: 'Active', deadline: 'March 2026', description: 'Medium to long-term financing facility for investment in viable projects relating to post-harvest management and community farming assets.', link: '#', icon: Landmark },
]
const categories = ['All', 'Financial Support', 'Crop Insurance', 'Advisory', 'Market Access', 'Irrigation', 'Pension', 'Infrastructure']

export default function SchemesPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [expandedScheme, setExpandedScheme] = useState(null)
  const filteredSchemes = schemes.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'All' || s.category === selectedCategory
    return matchesSearch && matchesCategory
  })
  return (
    <main>
      <Navbar />
      <section className="bg-hero-bg pt-32 pb-16"><div className="mx-auto max-w-7xl px-6"><div className="mx-auto max-w-3xl text-center"><p className="mb-4 text-sm font-semibold uppercase tracking-wider text-primary">Government Schemes</p><h1 className="mb-6 text-balance text-4xl font-extrabold tracking-tight text-foreground md:text-5xl">All Farming Schemes & Subsidies in One Place</h1><p className="mb-8 text-lg leading-relaxed text-muted-foreground">Discover, understand, and apply for government schemes designed to support Indian farmers.</p>
        <div className="mx-auto flex max-w-xl items-center gap-2"><div className="relative flex-1"><Search className="absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground" /><Input type="search" placeholder="Search schemes by name or keyword..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="h-12 rounded-full border-border bg-card pl-11 text-sm" /></div></div>
      </div></div></section>
      <section className="bg-background py-12"><div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex items-center gap-3 overflow-x-auto pb-2"><Filter className="h-4 w-4 shrink-0 text-muted-foreground" />{categories.map((cat) => (<button key={cat} onClick={() => setSelectedCategory(cat)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${selectedCategory === cat ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'bg-card border border-border text-foreground hover:bg-secondary'}`}>{cat}</button>))}</div>
        <p className="mb-6 text-sm text-muted-foreground">Showing {filteredSchemes.length} of {schemes.length} schemes</p>
        <div className="space-y-4">{filteredSchemes.map((scheme) => { const Icon = scheme.icon; return (
          <div key={scheme.id} className="overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-primary/15 hover:shadow-md">
            <button onClick={() => setExpandedScheme(expandedScheme === scheme.id ? null : scheme.id)} className="flex w-full items-center gap-5 p-6 text-left">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10"><Icon className="h-6 w-6 text-primary" /></div>
              <div className="min-w-0 flex-1"><div className="mb-1 flex flex-wrap items-center gap-2"><h3 className="text-base font-bold text-foreground">{scheme.name}</h3><Badge className="rounded-full px-2.5 py-0.5 text-xs font-semibold bg-primary/10 text-primary">{scheme.status}</Badge></div><p className="text-sm text-muted-foreground">{scheme.ministry}</p></div>
              <div className="hidden items-center gap-6 md:flex"><div className="text-right"><p className="text-xs text-muted-foreground">Benefit</p><p className="text-sm font-semibold text-primary">{scheme.benefit}</p></div><div className="text-right"><p className="text-xs text-muted-foreground">Deadline</p><p className="flex items-center gap-1 text-sm font-medium text-foreground"><Clock className="h-3.5 w-3.5" />{scheme.deadline}</p></div></div>
              {expandedScheme === scheme.id ? <ChevronUp className="h-5 w-5 shrink-0 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground" />}
            </button>
            {expandedScheme === scheme.id && (
              <div className="border-t border-border bg-secondary/30 p-6"><div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div><h4 className="mb-3 text-sm font-semibold text-foreground">Description</h4><p className="text-sm leading-relaxed text-muted-foreground">{scheme.description}</p></div>
                <div><h4 className="mb-3 text-sm font-semibold text-foreground">Eligibility</h4><ul className="space-y-2">{scheme.eligibility.map((item) => (<li key={item} className="flex items-start gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span className="text-sm text-muted-foreground">{item}</span></li>))}</ul>
                  <div className="mt-6 flex gap-3"><a href={scheme.link} target="_blank" rel="noreferrer"><Button className="rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary/90">Apply Now <ExternalLink className="ml-2 h-3.5 w-3.5" /></Button></a><Button variant="outline" className="rounded-full border-border text-sm font-medium text-foreground hover:bg-secondary">Save Scheme</Button></div>
                </div>
              </div></div>
            )}
          </div>
        )})}</div>
        {filteredSchemes.length === 0 && <div className="py-20 text-center"><FileText className="mx-auto mb-4 h-12 w-12 text-muted-foreground" /><h3 className="text-lg font-bold text-foreground">No schemes found</h3><p className="mt-2 text-sm text-muted-foreground">Try adjusting your search or filter criteria</p></div>}
      </div></section>
      <Footer />
    </main>
  )
}
