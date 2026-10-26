import { Link } from 'react-router-dom'
import { ArrowRight, Wheat, Handshake, Sprout, MessagesSquare } from 'lucide-react'
import '@/components/public-pages.css'

const values = [
  [Sprout, 'Local information', 'Weather and mandi prices start with the town or district you choose.'],
  [Handshake, 'Direct connections', 'Farmers can list a harvest, compare offers and find equipment to rent.'],
  [
    MessagesSquare,
    'Practical guidance',
    'Ask a question about your field or explore schemes that could help your farm.',
  ],
]
const team = [
  ['Manish Singh', 'Founder', 'farmer-1'],
  ['Aarav', 'CEO', 'farmer-3'],
  ['Meera Patel', 'Chief Technology Officer', 'farmer-2'],
]

export default function AboutPage() {
  return (
    <main className="farm-page">
      <section className="ks-width grid items-center gap-9 py-12 md:grid-cols-[1.2fr_1fr] md:gap-16 md:py-18">
        <div>
          <div className="page-label">
            <Wheat size={18} />
            About Krishi Sathi
          </div>
          <h1 style={{ maxWidth: '100%' }}>
            From Sabour to <em>your field.</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--subtle)]">
            Krishi Sathi began in Sabour, Bihar, in February 2026. Our team wanted farmers to have one place
            to check local prices, find equipment and get advice.
          </p>
          <p className="mt-4 max-w-xl leading-7 text-[var(--subtle)]">
            We started with a marketplace for farm supplies, then added equipment rentals and AI guidance for
            everyday farming questions.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link className="page-button" to="/services">
              Explore services <ArrowRight size={17} />
            </Link>
            <Link className="text-sm font-bold hover:underline" to="/contact">
              Get in touch
            </Link>
          </div>
        </div>
        <img
          src="/images/hero-farmer.jpg"
          alt="Farmer checking his phone in a field"
          className="aspect-[4/3] w-full rounded-[28px] object-cover md:aspect-square"
        />
      </section>
      <section className="bg-[#eaf1e5] py-14">
        <div className="ks-width">
          <h2>What matters to us</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {values.map(([Icon, title, text]) => (
              <div key={title}>
                <Icon className="mb-4 text-primary" size={28} />
                <h3>{title}</h3>
                <p className="mt-2 max-w-sm leading-7 text-[var(--subtle)]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="ks-width pt-14">
        <h2>Meet our team</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {team.map(([name, role, image]) => (
            <div key={name} className="page-panel flex flex-wrap items-center gap-5 p-6">
              <img
                loading="lazy"
                alt=""
                className="size-20 rounded-full object-cover"
                src={'/images/' + image + '.jpg'}
              />
              <div>
                <h3>{name}</h3>
                <p className="mt-1 text-sm text-[var(--subtle)]">{role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
