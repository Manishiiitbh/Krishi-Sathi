import { Link } from 'react-router-dom'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Button } from '@/components/ui/button'
import { ShoppingCart, Tractor, BrainCircuit, IndianRupee, CloudSun, FileText, ArrowRight, CheckCircle2, BarChart3, Smartphone, Globe, Lock } from 'lucide-react'

const services = [
  { id: 'marketplace', icon: ShoppingCart, title: 'Digital Marketplace', subtitle: 'Buy & Sell Agricultural Products', description: "Access India's largest agricultural marketplace. Buy quality seeds, fertilizers, equipment, and sell your produce directly to verified buyers without middlemen.", features: ['Direct farmer-to-buyer connections', 'Quality verified products', 'Competitive pricing with MSP comparison', 'Secure payment processing', 'Real-time inventory management', 'Multi-language support'], image: '/images/fresh-produce.jpg', cta: { label: 'visit', href: '/marketplace' }, bg: 'bg-mint' },
  { id: 'rentals', icon: Tractor, title: 'Equipment Rentals', subtitle: 'Affordable Machinery on Demand', description: 'Book tractors, harvesters, drones, and other farming equipment at affordable daily rates. No more waiting weeks for machinery availability.', features: ['GPS-tracked equipment fleet', 'Flexible daily and hourly rates', 'Doorstep delivery and pickup', 'Verified and maintained machinery', 'Insurance coverage included', '24/7 booking availability'], image: '/images/modern-tractor.jpg', cta: { label: 'Book Equipment', href: '/marketplace' }, bg: 'bg-cream' },
  { id: 'advisory', icon: BrainCircuit, title: 'Smart AI Advisory', subtitle: 'AI-Powered Farming Intelligence', description: 'Get personalized crop recommendations, pest detection alerts, soil analysis, and weather-based advisories powered by cutting-edge AI models.', features: ['Personalized crop recommendations', 'Real-time pest and disease detection', 'Soil health analysis and reports', 'Hyperlocal weather advisories', 'Yield optimization suggestions', 'Available in 10+ Indian languages'], image: '/images/weather-advisory.jpg', cta: { label: 'Try Advisory', href: '/dashboard/advisory' }, bg: 'bg-soft-blue' },
  { id: 'selling', icon: BrainCircuit, title: 'Selling Store', subtitle: 'A powerful digital marketplace where farmers can sell crops', description: 'A powerful digital marketplace where farmers can sell crops directly while comparing with MSP (Minimum Support Price) and tracking complete Profit & Loss analytics in one smart dashboard.', features: ['MSP Price Comparison (Live)', 'Complete Profit & Loss Dashboard', 'Direct Selling Marketplace', 'Smart Price Insights', 'Logistics & Delivery Support', 'Inventory Management'], image: '/images/products/rice.jpg' , cta: { label: 'Try Advisory', href: '/dashboard/advisory' }, bg: 'bg-soft-blue' },
  { id: 'finance', icon: IndianRupee, title: 'Financial Tools', subtitle: 'Track Income, Expenses & Subsidies', description: 'Comprehensive financial management tools to track your farming income, expenses, loan eligibility, and subsidy disbursements all in one place.', features: ['Income and expense tracking', 'MSP vs market price comparison', 'Loan eligibility calculator', 'Subsidy disbursement tracker', 'Tax filing assistance', 'Financial health reports'], image: '/images/hero-farmer.jpg', cta: { label: 'Manage Finances', href: '/dashboard/financials' }, bg: 'bg-lavender' },
]
const additionalServices = [
  { icon: CloudSun, title: 'Weather Forecasting', description: '7-day hyperlocal weather predictions tailored for your farm location with sowing and harvesting advisories.' },
  { icon: FileText, title: 'Scheme Tracking', description: 'Stay updated on all central and state government schemes. Apply directly and track your application status.' },
  { icon: BarChart3, title: 'Market Analytics', description: 'Real-time crop prices from mandis across India. Trend analysis and price prediction to maximize your returns.' },
  { icon: Smartphone, title: 'Mobile App', description: 'Full platform access on your smartphone. Available in Hindi, Marathi, Tamil, Telugu, and 8 more languages.' },
  { icon: Globe, title: 'Community Forum', description: 'Connect with 50,000+ farmers. Share knowledge, ask questions, and learn best practices from experts.' },
  { icon: Lock, title: 'Data Security', description: 'Your data is encrypted and secure. We follow the highest standards of data protection and privacy.' },
]

export default function ServicesPage() {
  return (
    <main>
      <Navbar />
      <section className="bg-hero-bg pt-32 pb-20"><div className="mx-auto max-w-7xl px-6"><div className="mx-auto max-w-3xl text-center"><p className="mb-4 text-sm font-semibold uppercase tracking-wider text-primary">Our Services</p><h1 className="mb-6 text-balance text-4xl font-extrabold tracking-tight text-foreground md:text-6xl">Everything Your Farm Needs, in One Platform</h1><p className="text-lg leading-relaxed text-muted-foreground">From buying supplies to selling produce, from AI advisory to equipment rentals, Krishi Sathi provides end-to-end solutions for modern farming.</p></div></div></section>
      {services.map((service, i) => { const Icon = service.icon; return (
        <section key={service.id} id={service.id} className={`py-24 ${i % 2 === 0 ? 'bg-card' : 'bg-background'}`}>
          <div className="mx-auto max-w-7xl px-6"><div className={`flex flex-col items-center gap-16 lg:flex-row ${i % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}>
            <div className="flex-1"><div className={`overflow-hidden rounded-3xl ${service.bg} p-4`}><div className="overflow-hidden rounded-2xl"><img src={service.image} alt={service.title} className="h-80 w-full object-cover" /></div></div></div>
            <div className="flex-1"><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10"><Icon className="h-6 w-6 text-primary" /></div><p className="mb-1 text-sm font-medium text-primary">{service.subtitle}</p><h2 className="mb-4 text-3xl font-extrabold tracking-tight text-foreground">{service.title}</h2><p className="mb-6 text-base leading-relaxed text-muted-foreground">{service.description}</p>
              <ul className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2">{service.features.map((f) => (<li key={f} className="flex items-start gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span className="text-sm text-foreground">{f}</span></li>))}</ul>
              {/* <Link to={service.cta.href}><Button className="rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary/90">{service.cta.label} <ArrowRight className="ml-2 h-4 w-4" /></Button></Link> */}
            </div>
          </div></div>
        </section>
      )})}
      <section className="bg-card py-24"><div className="mx-auto max-w-7xl px-6"><div className="mb-16 text-center"><h2 className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl">More Tools to Empower You</h2><p className="mt-3 text-muted-foreground">Additional services built for the modern farmer</p></div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">{additionalServices.map((item) => { const Icon = item.icon; return (<div key={item.title} className="rounded-3xl border border-border bg-background p-8 transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5"><div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10"><Icon className="h-7 w-7 text-primary" /></div><h3 className="mb-2 text-lg font-bold text-foreground">{item.title}</h3><p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p></div>) })}</div>
      </div></section>
      <Footer />
    </main>
  )
}
