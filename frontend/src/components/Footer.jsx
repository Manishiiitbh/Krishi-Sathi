import { ArrowUp, MapPin, Sprout, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'

const groups = [
  {
    heading: 'Farm tools',
    icon: Sprout,
    links: [
      ['Farm store', '/store'],
      ['Equipment rentals', '/renter'],
      ['Sell crops', '/crop-portal'],
      ['AI advisory', '/advisory'],
    ],
  },
  {
    heading: 'Explore',
    icon: Compass,
    links: [
      ['About us', '/about'],
      ['Services', '/services'],
      ['Schemes', '/schemes'],
      ['Contact', '/contact'],
    ],
  },
]

function backToTop() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.querySelector('.ks-top .ks-brand')?.focus({ preventScroll: true })
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' })
}

export function Footer() {
  return (
    <footer className="bg-[#09291d] text-white [--deep:white] [--field:white] [--accent-leaf:#d9f779]">
      <div className="ks-width">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 pt-10 md:grid-cols-[2fr_1fr_1fr] md:gap-x-12 md:pt-14">
          <div className="col-span-full flex flex-col items-start md:col-span-1">
            <Link to="/" className="ks-brand">
              <span aria-hidden="true" />
              Krishi Sathi
            </Link>
            <address className="mt-5 flex gap-3 text-sm leading-6 not-italic">
              <MapPin aria-hidden="true" size={18} className="mt-1 text-[var(--accent-leaf)]" />
              <span>
                126 Farm Avenue, Apartment 48
                <br />
                Sabour, Bhagalpur, 813210
              </span>
            </address>
            <img
              src="/footer-fields.svg"
              alt=""
              width="470"
              height="106"
              className="mt-auto hidden w-full max-w-[470px] pt-5 md:block"
            />
          </div>
          {groups.map(({ heading, icon: Icon, links }) => (
            <nav key={heading} aria-label={heading} className="md:pt-2 md:pb-10">
              <h2 className="mb-3 flex items-center gap-2.5 text-base font-bold">
                <Icon aria-hidden="true" size={19} className="text-[var(--accent-leaf)]" />
                {heading}
              </h2>
              <ul className="text-sm">
                {links.map(([label, url]) => (
                  <li key={url}>
                    <Link className="inline-block py-2.5 underline-offset-4 hover:underline" to={url}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <img
            src="/footer-fields.svg"
            alt=""
            width="470"
            height="106"
            className="col-span-full mx-auto w-full max-w-[470px] md:hidden"
          />
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-white/20 py-5">
          <p className="text-xs leading-5 sm:text-sm">
            © {new Date().getFullYear()} Krishi Sathi. All rights reserved.
          </p>
          <button
            type="button"
            onClick={backToTop}
            aria-label="Back to top"
            className="group flex shrink-0 cursor-pointer items-center gap-3 text-sm font-semibold"
          >
            <span className="hidden sm:inline">Back to top</span>
            <span className="grid size-10 place-items-center rounded-full bg-[var(--accent-leaf)] text-[#09291d] group-hover:bg-white">
              <ArrowUp size={18} />
            </span>
          </button>
        </div>
      </div>
    </footer>
  )
}
