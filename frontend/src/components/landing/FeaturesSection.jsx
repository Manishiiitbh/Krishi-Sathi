import { ShoppingCart, FileText, CloudSun, BrainCircuit, Tractor, IndianRupee, Shield, Headphones } from 'lucide-react'

const bentoCards = [
  { title: 'Marketplace Access', description: 'Buy seeds, fertilizers, and equipment at the best prices. Sell your produce directly to buyers without middlemen.', icon: ShoppingCart, image: '/images/fresh-produce.jpg', className: 'md:col-span-2 md:row-span-2', bg: 'bg-mint', fg: 'text-foreground', size: 'large' },
  { title: 'Government Schemes & MSP', description: 'Stay updated with the latest government subsidies, PM-KISAN, crop insurance, and MSP rates.', icon: FileText, className: 'md:col-span-1 md:row-span-2', bg: 'bg-lavender', fg: 'text-foreground', size: 'tall', items: ['PM-KISAN Samman Nidhi', 'Fasal Bima Yojana', 'Soil Health Card', 'Kisan Credit Card', 'eNAM Registration'] },
  { title: 'Weather Forecast', description: 'Get hyperlocal weather predictions and agricultural advisories for your exact location.', icon: CloudSun, className: 'md:col-span-1', bg: 'bg-soft-blue', fg: 'text-foreground', size: 'small', stat: '7-Day', statLabel: 'Forecast' },
  { title: 'Smart Advisory', description: 'AI-powered crop recommendations, weather guidance, and soil analysis for maximum yield.', icon: BrainCircuit, className: 'md:col-span-2', bg: 'bg-cream', fg: 'text-foreground', size: 'wide' },
]

export function FeaturesSection() {
  return (
    <section id="services" className="bg-card py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-16 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="text-sm font-semibold uppercase tracking-wider text-primary">We have an amazing</span>
              <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-bold text-primary">Service</span>
            </div>
            <h2 className="text-balance text-4xl font-extrabold tracking-tight text-foreground md:text-5xl">{'Empowering Your'}<br />{'Farming Journey'}</h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-muted-foreground">We started with a revolutionary mindset and set ourselves the challenge to transform how India farms.</p>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {bentoCards.map((card) => {
            const Icon = card.icon
            return (
              <div key={card.title} className={`group relative overflow-hidden rounded-3xl ${card.bg} p-7 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 ${card.className}`}>
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-card/80 shadow-sm"><Icon className="h-6 w-6 text-primary" /></div>
                  {card.stat && <div className="text-right"><p className="text-2xl font-bold text-primary">{card.stat}</p><p className="text-xs text-muted-foreground">{card.statLabel}</p></div>}
                </div>
                <h3 className={`mb-2 text-xl font-bold ${card.fg}`}>{card.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{card.description}</p>
                {card.image && <div className="mt-5 overflow-hidden rounded-2xl"><img src={card.image} alt={card.title} className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105" /></div>}
                {card.items && <ul className="mt-5 space-y-2.5">{card.items.map((item) => (<li key={item} className="flex items-center gap-3 rounded-xl bg-card/60 px-4 py-2.5 text-sm font-medium text-foreground"><Shield className="h-4 w-4 text-primary" />{item}</li>))}</ul>}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const advantages = [
  { title: 'Equipment Rentals', description: 'Book tractors, harvesters, and drones at affordable rates.', icon: Tractor },
  { title: 'Transparent Pricing', description: 'Compare MSP vs market prices in real time. No hidden fees.', icon: IndianRupee },
  { title: 'Verified Network', description: 'Every buyer, seller, and provider is verified and rated.', icon: Shield },
  { title: '24/7 Support', description: 'Dedicated support in Hindi, Marathi, Tamil, and 10+ languages.', icon: Headphones },
]

export function AdvantagesSection() {
  return (
    <section className="bg-background py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-16 flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl"><h2 className="text-balance text-4xl font-extrabold tracking-tight text-foreground md:text-5xl">Your advantages of choosing us as your farming tool.</h2></div>
          <div className="flex flex-wrap gap-3">
            {[ 'Customize your needs', 'Plan whatever you want', 'Covers many bank accounts'].map((tab, i) => (
              <button key={tab} className={`rounded-full px-5 py-2.5 text-sm font-medium transition-colors ${i === 0 ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'bg-secondary text-secondary-foreground hover:bg-primary/5'}`}>{tab}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {advantages.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="group rounded-3xl border border-border bg-card p-7 transition-all duration-300 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 transition-colors group-hover:bg-primary/15"><Icon className="h-7 w-7 text-primary" /></div>
                <h3 className="mb-2 text-lg font-bold text-card-foreground">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
