import { Link } from 'react-router-dom'
import { ArrowDown, Sparkles, Wheat } from 'lucide-react'

export function HeroSection() {
  return (
    <section className="ks-hero" aria-labelledby="hero-title">
      <img src="/images/farm-sunset.webp" fetchPriority="high" alt="" />
      <div className="ks-width">
        <div className="ks-eyebrow">
          <Wheat /> For India's farmers
        </div>
        <h1 id="hero-title">
          Smarter farming.
          <br />
          <em>Better harvests.</em>
        </h1>
        <p>Check local weather and mandi prices, find government schemes, and get advice for your crops.</p>
        <div className="ks-hero-actions">
          <Link className="ks-action" to="/advisory">
            <Sparkles /> Ask Krishi AI
          </Link>
          <a className="ks-action" href="#services">
            Explore services <ArrowDown />
          </a>
        </div>
      </div>
    </section>
  )
}
