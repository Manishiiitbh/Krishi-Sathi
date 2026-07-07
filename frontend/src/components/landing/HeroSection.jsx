import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { CloudSun, TrendingUp, ArrowRight, Play, Users } from 'lucide-react'

function AnimatedCounter({ target, suffix = '', duration = 2000 }) {
  const [count, setCount] = useState(0)
  const [started, setStarted] = useState(false)
  useEffect(() => { const t = setTimeout(() => setStarted(true), 300); return () => clearTimeout(t) }, [])
  useEffect(() => {
    if (!started) return
    let start = 0
    const step = target / (duration / 16)
    const interval = setInterval(() => {
      start += step
      if (start >= target) { setCount(target); clearInterval(interval) } else { setCount(Math.floor(start)) }
    }, 16)
    return () => clearInterval(interval)
  }, [started, target, duration])
  return <span>{count.toLocaleString()}{suffix}</span>
}

export function HeroSection() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-hero-bg">
      <div className="hero-grid-pattern absolute inset-0" />
      <div className="absolute top-20 -left-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute -right-20 bottom-40 h-96 w-96 rounded-full bg-primary/3 blur-3xl" />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-6 pt-24 pb-16">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-primary" />
          <span className="text-sm font-medium text-primary">Announcing Our New Smart Advisory AI</span>
          <ArrowRight className="h-3.5 w-3.5 text-primary" />
        </div>
        <h1 className="mb-6 max-w-4xl text-center text-5xl leading-tight font-extrabold tracking-tight text-foreground md:text-6xl lg:text-7xl">
          <span className="text-balance">{'Transforming the Future of '}</span>
          <span className="text-primary">Farming</span>
        </h1>
        <p className="mb-10 max-w-2xl text-center text-lg leading-relaxed text-muted-foreground md:text-xl">
          {"A single digital ecosystem for subsidies, marketplace, and smart advisory. Empowering India's farmers with technology."}
        </p>
        <div className="mb-16 flex flex-col items-center gap-4 sm:flex-row">
          <Link to="/store-login">
            <Button size="lg" className="group rounded-full bg-primary px-8 py-6 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/25">
              Get Started
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
          <Button size="lg" variant="outline" className="rounded-full border-border bg-card px-8 py-6 text-base font-medium text-foreground hover:bg-secondary">
            <Play className="mr-2 h-4 w-4" /> Watch Demo
          </Button>
        </div>
        <div className="mb-12 flex items-center gap-4">
          <div className="flex -space-x-3">
            {['/images/farmer-1.jpg', '/images/farmer-2.jpg', '/images/farmer-3.jpg'].map((src, i) => (
              <div key={i} className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-card">
                <img src={src} alt="Farmer" className="h-full w-full object-cover" />
              </div>
            ))}
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-card bg-primary/10 text-xs font-bold text-primary">5k+</div>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="h-3.5 w-3.5 fill-primary text-primary" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-xs text-muted-foreground">Trusted by farmers across India</span>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-5xl">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="glass group rounded-2xl p-5 transition-all hover:shadow-lg hover:shadow-primary/8">
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><CloudSun className="h-5 w-5 text-primary" /></div>
                <div><p className="text-sm font-semibold text-foreground">Weather Today</p><p className="text-xs text-muted-foreground">Sabour, Bhagalpur</p></div>
              </div>
              <div className="flex items-end justify-between">
                <div><p className="text-3xl font-bold text-foreground">{'20\u00B0C'}</p><p className="text-xs text-muted-foreground">Partly Cloudy</p></div>
                <div className="text-right"><p className="text-xs font-medium text-primary">Good for sowing</p><p className="text-xs text-muted-foreground">Humidity: 40%</p></div>
              </div>
            </div>
            <div className="glass group rounded-2xl p-5 transition-all hover:shadow-lg hover:shadow-primary/8">
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><TrendingUp className="h-5 w-5 text-primary" /></div>
                <div><p className="text-sm font-semibold text-foreground">Crop Prices</p><p className="text-xs text-muted-foreground">Live Market Rates</p></div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between"><span className="text-sm text-foreground/70">Wheat</span><span className="text-sm font-semibold text-primary">+2.5%</span></div>
                <div className="flex items-center justify-between"><span className="text-sm text-foreground/70">Rice</span><span className="text-sm font-semibold text-primary">+1.8%</span></div>
                <div className="flex items-center justify-between"><span className="text-sm text-foreground/70">Cotton</span><span className="text-sm font-semibold text-destructive">-0.3%</span></div>
              </div>
            </div>
            <div className="glass group rounded-2xl p-5 transition-all hover:shadow-lg hover:shadow-primary/8">
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><Users className="h-5 w-5 text-primary" /></div>
                <div><p className="text-sm font-semibold text-foreground">Community</p><p className="text-xs text-muted-foreground">Active Now</p></div>
              </div>
              <div className="flex items-end justify-between">
                <div><p className="text-3xl font-bold text-foreground">2,847</p><p className="text-xs text-muted-foreground">Farmers Online</p></div>
                <div className="flex h-8 items-end gap-1">
                  {[40, 65, 45, 80, 55, 70, 90].map((h, i) => (<div key={i} className="w-1.5 rounded-full bg-primary/25" style={{ height: `${h}%` }} />))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function StatsBar() {
  return (
    <section className="relative z-10 bg-card border-b border-border">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="text-center"><p className="text-4xl font-extrabold text-foreground md:text-5xl"><AnimatedCounter target={50} suffix="K+" /></p><p className="mt-2 text-sm text-muted-foreground">In 28 states, we work as the global team to help farmers</p></div>
          <div className="text-center"><p className="text-4xl font-extrabold text-foreground md:text-5xl"><AnimatedCounter target={98} suffix="%" /></p><p className="mt-2 text-sm text-muted-foreground">We have earned trust of 98% of farmers across India</p></div>
          <div className="text-center"><p className="text-4xl font-extrabold text-foreground md:text-5xl"><AnimatedCounter target={10} suffix="K+" /></p><p className="mt-2 text-sm text-muted-foreground">Tractors and equipment rented through our platform</p></div>
        </div>
      </div>
    </section>
  )
}
