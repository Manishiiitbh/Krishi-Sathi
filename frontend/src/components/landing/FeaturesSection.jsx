import { Link } from 'react-router-dom'
import { ArrowUpRight, ArrowRight, Store, Tractor, Wheat, ScrollText } from 'lucide-react'

const services = [
  {
    title: 'Farm store',
    text: 'Shop for seeds, tools and supplies.',
    icon: Store,
    url: '/store',
    image: 'wheat-seeds',
  },
  {
    title: 'Equipment rentals',
    text: 'Find a machine and book a time slot.',
    icon: Tractor,
    url: '/renter',
    image: 'modern-tractor',
  },
  {
    title: 'Sell your harvest',
    text: 'Compare offers from crop buyers.',
    icon: Wheat,
    url: '/store-dashboard/sell-crops',
    image: 'hero-vegetables',
  },
  {
    title: 'Government schemes',
    text: 'Check eligibility and how to apply.',
    icon: ScrollText,
    url: '/schemes',
    image: 'farmer-3',
  },
]

export function FeaturesSection() {
  return (
    <section id="services" className="ks-width ks-tools" aria-labelledby="tools-title">
      <div className="ks-heading">
        <h2 id="tools-title">Explore services</h2>
        <Link to="/services">
          All services <ArrowRight size={17} />
        </Link>
      </div>
      <div className="ks-tool-grid">
        {services.map(({ title, text, icon: Icon, url, image }) => (
          <Link key={url} to={url}>
            <div className="ks-tool-photo">
              <img src={'/images/' + image + '.jpg'} alt="" loading="lazy" />
              <span>
                <Icon />
              </span>
            </div>
            <h3>
              {title} <ArrowUpRight size={19} />
            </h3>
            <p>{text}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
