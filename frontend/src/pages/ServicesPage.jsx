import { Link } from 'react-router-dom'
import {
  Store,
  Tractor,
  Wheat,
  ArrowUpRight,
  Sparkles,
  Landmark,
  ChartNoAxesCombined,
  CloudSun,
} from 'lucide-react'
import { PageIntro } from '@/components/PageIntro'

const services = [
  [
    'marketplace',
    Store,
    'Farm store',
    'Browse seeds, fertilisers and tools for your next planting season.',
    'wheat-seeds',
    '/store',
  ],
  [
    'rentals',
    Tractor,
    'Equipment rentals',
    'Find machinery for your field and choose a booking slot.',
    'modern-tractor',
    '/renter',
  ],
  [
    'selling',
    Wheat,
    'Sell your harvest',
    'Compare merchant offers and sell your harvest from your farmer dashboard.',
    'hero-vegetables',
    '/store-dashboard/sell-crops',
  ],
]
const tools = [
  ['advisory', Sparkles, 'Ask Krishi AI', 'Get guidance for your crop and growing conditions.', '/advisory'],
  ['schemes', Landmark, 'Government schemes', 'Find support and check eligibility.', '/schemes'],
  ['weather', CloudSun, 'Weather & mandi prices', 'Check conditions and crop rates near you.', '/#updates'],
  [
    'finance',
    ChartNoAxesCombined,
    'Farm finances',
    'Review income and expenses in your dashboard.',
    '/dashboard/financials',
  ],
]
export default function ServicesPage() {
  return (
    <main className="farm-page">
      <PageIntro label="Our services" title="Tools for every" accent="season." image="harvester">
        Find supplies, rent equipment and reach buyers. Get local prices and advice before you make a
        decision.
      </PageIntro>
      <div className="ks-width">
        <section className="my-10 grid gap-6 md:grid-cols-3" aria-label="Shop, rent and sell">
          {services.map(([id, Icon, title, text, image, url]) => (
            <Link key={id} id={id} to={url} className="group page-panel overflow-hidden hover:shadow-lg">
              <div className="relative aspect-[2/1] overflow-hidden">
                <img
                  src={'/images/' + image + '.jpg'}
                  alt=""
                  className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105"
                />
                <span className="page-icon absolute left-4 top-4">
                  <Icon />
                </span>
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3>{title}</h3>
                  <ArrowUpRight className="shrink-0 text-primary" />
                </div>
                <p className="mt-2 text-[15px] leading-6 text-[var(--subtle)]">{text}</p>
              </div>
            </Link>
          ))}
        </section>
        <h2>Plan your next step</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {tools.map(([id, Icon, title, text, url]) => (
            <Link
              key={id}
              to={url}
              id={id}
              className="page-panel flex items-center gap-4 p-5 hover:border-primary"
            >
              <span className="page-icon">
                <Icon />
              </span>
              <div>
                <strong>{title}</strong>
                <p className="mt-1 text-sm text-[var(--subtle)]">{text}</p>
              </div>
              <ArrowUpRight size={19} className="ml-auto shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
