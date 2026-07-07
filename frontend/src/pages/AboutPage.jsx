import { Link } from 'react-router-dom'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Button } from '@/components/ui/button'
import { Target, Eye, Heart, ArrowRight, CheckCircle2 } from 'lucide-react'

const stats = [{ value: '50K+', label: 'Active Farmers' }, { value: '28', label: 'States Covered' }, { value: '10K+', label: 'Equipment Rentals' }, { value: '98%', label: 'Satisfaction Rate' }]
const values = [
  { icon: Target, title: 'Our Mission', description: 'To democratize access to agricultural technology, market information, and financial services for every farmer in India, regardless of their scale of operations.' },
  { icon: Eye, title: 'Our Vision', description: 'A future where every Indian farmer is empowered with smart tools, fair prices, and a supportive community to build a sustainable and prosperous livelihood.' },
  { icon: Heart, title: 'Our Values', description: 'Transparency, inclusivity, and innovation form the bedrock of everything we do. We believe technology should serve people, not the other way around.' },
]
const team = [
  { name: 'Manish Singh', role: 'Founder', image: '/images/farmer-1.jpg', bio: 'Former IIIT graduate with 1 years in AgriTech. Passionate about transforming rural India.' },
  { name: 'Aarav', role: 'CEO', image: '/images/farmer-3.jpg', bio: 'AI and ML expert driving the smart advisory engine that powers personalized crop recommendations.' },
  { name: 'Meera Patel', role: 'Chief Technology Officer', image: '/images/farmer-2.jpg', bio: 'Logistics and supply chain specialist ensuring seamless marketplace and equipment delivery.' },
]
const milestones = [
  { year: '19 Feb 2026', title: 'Founded', description: 'Krishi Sathi was born in Sabour with a team of 4 passionate individuals.' },
  { year: '19 Feb 2026', title: 'Started Registrations', description: 'Reached our first 100 registered farmers across Platform.' },
  { year: '20 Feb 2026', title: 'Marketplace Launch', description: 'Launched the full B2B and B2C marketplace for agricultural products.' },
  { year: '20 Feb 2026', title: 'Equipment Rentals', description: 'Book tractors, harvesters, drones, and other farming equipment at affordable daily rates.' },
  { year: '20 Feb 2026', title: 'AI Advisory', description: 'Introduced AI-powered crop advisory and pest detection tools.' },
]

export default function AboutPage() {
  return (
    <main>
      <Navbar />
      <section className="bg-hero-bg pt-32 pb-20">
        <div className="mx-auto max-w-7xl px-6"><div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-primary">About Us</p>
          <h1 className="mb-6 text-balance text-4xl font-extrabold tracking-tight text-foreground md:text-6xl">Building the Future of Indian Agriculture</h1>
          <p className="mb-8 text-lg leading-relaxed text-muted-foreground">{"Krishi Sathi is a comprehensive digital platform connecting farmers with markets, technology, and government schemes to transform the way India farms."}</p>
          <div className="flex justify-center gap-4">
            <Link to="/auth"><Button className="rounded-full bg-primary px-8 py-6 text-base font-semibold text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary/90">Join Us Today <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
            <Link to="/contact"><Button variant="outline" className="rounded-full border-border px-8 py-6 text-base font-medium text-foreground hover:bg-secondary">Get in Touch</Button></Link>
          </div>
        </div></div>
      </section>
      <section className="border-b border-border bg-card py-16"><div className="mx-auto max-w-7xl px-6"><div className="grid grid-cols-2 gap-8 md:grid-cols-4">{stats.map((stat) => (<div key={stat.label} className="text-center"><p className="text-4xl font-extrabold text-primary">{stat.value}</p><p className="mt-1 text-sm text-muted-foreground">{stat.label}</p></div>))}</div></div></section>
      <section className="bg-background py-24"><div className="mx-auto max-w-7xl px-6"><div className="grid grid-cols-1 gap-8 md:grid-cols-3">{values.map((item) => { const Icon = item.icon; return (<div key={item.title} className="rounded-3xl border border-border bg-card p-8 transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5"><div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10"><Icon className="h-7 w-7 text-primary" /></div><h3 className="mb-3 text-xl font-bold text-foreground">{item.title}</h3><p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p></div>) })}</div></div></section>
      <section className="bg-card py-24"><div className="mx-auto max-w-7xl px-6"><div className="flex flex-col items-center gap-16 lg:flex-row">
        <div className="flex-1"><div className="relative overflow-hidden rounded-3xl"><img src="/images/hero-farmer.jpg" alt="Our story" className="h-96 w-full object-cover" /></div></div>
        <div className="flex-1"><p className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary">Our Story</p><h2 className="mb-6 text-3xl font-extrabold tracking-tight text-foreground md:text-4xl">From a Small Idea to a Pan-India Platform</h2><p className="mb-6 text-base leading-relaxed text-muted-foreground">What started as a simple idea to help local farmers access fair market prices has grown into a comprehensive digital ecosystem serving over 50,000 farmers across 28 Indian states.</p>
          <ul className="space-y-3">{['Direct market access without middlemen', 'AI-powered crop advisory in 10+ languages', 'Government scheme tracking and application support', 'Affordable equipment rental network'].map((item) => (<li key={item} className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" /><span className="text-sm text-foreground">{item}</span></li>))}</ul>
        </div>
      </div></div></section>
      <section className="bg-background py-24"><div className="mx-auto max-w-7xl px-6"><div className="mb-16 text-center"><h2 className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl">Our Journey</h2><p className="mt-3 text-muted-foreground">Key milestones in our growth story</p></div>
        <div className="relative"><div className="absolute left-1/2 hidden h-full w-px -translate-x-1/2 bg-border md:block" /><div className="space-y-12">{milestones.map((m, i) => (
          <div key={m.year} className={`flex flex-col items-center gap-6 md:flex-row ${i % 2 === 1 ? 'md:flex-row-reverse' : ''}`}>
            <div className="flex-1 text-right md:pr-12">{i % 2 === 0 && (<div className="rounded-2xl border border-border bg-card p-6"><p className="text-sm font-bold text-primary">{m.year}</p><h3 className="mt-1 text-lg font-bold text-foreground">{m.title}</h3><p className="mt-2 text-sm text-muted-foreground">{m.description}</p></div>)}</div>
            <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-4 border-card bg-primary"><div className="h-3 w-3 rounded-full bg-primary-foreground" /></div>
            <div className="flex-1 md:pl-12">{i % 2 === 1 && (<div className="rounded-2xl border border-border bg-card p-6"><p className="text-sm font-bold text-primary">{m.year}</p><h3 className="mt-1 text-lg font-bold text-foreground">{m.title}</h3><p className="mt-2 text-sm text-muted-foreground">{m.description}</p></div>)}</div>
          </div>
        ))}</div></div>
      </div></section>
      <section className="bg-card py-24"><div className="mx-auto max-w-7xl px-6"><div className="mb-16 text-center"><h2 className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl">Meet Our Team</h2><p className="mt-3 text-muted-foreground">The passionate people behind Krishi Sathi</p></div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">{team.map((member) => (<div key={member.name} className="group rounded-3xl border border-border bg-background p-8 text-center transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5"><div className="mx-auto mb-5 relative h-24 w-24 overflow-hidden rounded-full"><img src={member.image} alt={member.name} className="h-full w-full object-cover" /></div><h3 className="text-lg font-bold text-foreground">{member.name}</h3><p className="mt-1 text-sm font-medium text-primary">{member.role}</p><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{member.bio}</p></div>))}</div>
      </div></section>
      <Footer />
    </main>
  )
}
