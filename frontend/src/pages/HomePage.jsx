import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { HeroSection } from '@/components/landing/HeroSection'
import HomeUpdates from '@/components/landing/HomeUpdates'
import { FeaturesSection } from '@/components/landing/FeaturesSection'
import { TestimonialsSection } from '@/components/landing/TestimonialsSection'
import '@/components/landing/home.css'

const links = [
  ['Home', '/'],
  ['Services', '/services'],
  ['Schemes', '/schemes'],
  ['AI Advisory', '/advisory'],
  ['Sell crops', '/crop-portal'],
  ['About', '/about'],
  ['Contact', '/contact'],
]

function Brand() {
  return (
    <Link className="ks-brand" to="/" aria-label="Krishi Sathi home">
      <span aria-hidden="true" />
      Krishi Sathi
    </Link>
  )
}

function HomeHeader() {
  const [open, setOpen] = useState(false)
  return (
    <header
      className="ks-top"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <div className="ks-width">
        <Brand />
        <nav id="homepage-links" aria-label="Main navigation" data-open={open}>
          {links.map(([name, url]) => (
            <Link
              key={url}
              to={url}
              aria-current={url === '/' ? 'page' : undefined}
              onClick={() => {
                setOpen(false)
                if (url === '/') window.scrollTo(0, 0)
              }}
            >
              {name}
            </Link>
          ))}
          <Link to="/store-login?tab=signup" className="min-[611px]:hidden">
            Get started
          </Link>
        </nav>
        <div className="ks-access">
          <Link to="/store-login">Sign in</Link>
          <Link to="/store-login?tab=signup" className="ks-action">
            Get started <ArrowUpRight />
          </Link>
          <button
            aria-controls="homepage-links"
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}

export default function HomePage() {
  return (
    <div className="ks-home">
      <HomeHeader />
      <main>
        <HeroSection />
        <HomeUpdates />
        <FeaturesSection />
        <TestimonialsSection />
      </main>
      <footer className="ks-bottom">
        <div className="ks-width">
          <Brand />
          <nav aria-label="Footer">
            {links.slice(1).map(([name, url]) => (
              <Link key={url} to={url}>
                {name}
              </Link>
            ))}
          </nav>
          <small>© {new Date().getFullYear()} Krishi Sathi</small>
        </div>
      </footer>
    </div>
  )
}
