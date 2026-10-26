import { Link } from 'react-router-dom'

const groups = {
  'Farm tools': [
    ['Farm store', '/store'],
    ['Equipment rentals', '/renter'],
    ['Sell crops', '/crop-portal'],
    ['AI advisory', '/advisory'],
  ],
  'Krishi Sathi': [
    ['About us', '/about'],
    ['Services', '/services'],
    ['Schemes', '/schemes'],
    ['Contact', '/contact'],
  ],
}

export function Footer() {
  return (
    <footer className="border-t border-[#cadbcf] bg-[#e0ebe2] text-[#415b4b]">
      <div className="ks-width pt-12 pb-7">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-[2fr_1fr_1fr]">
          <div className="col-span-full md:col-span-1">
            <Link to="/" className="ks-brand" style={{ '--deep': '#103d2c', '--field': '#13683e' }}>
              <span aria-hidden="true" />
              Krishi Sathi
            </Link>
            <address className="mt-4 text-sm leading-6 not-italic">
              126 Farm Avenue, Apartment 48
              <br />
              Sabour, Bhagalpur, 813210
            </address>
          </div>
          {Object.entries(groups).map(([heading, links]) => (
            <nav key={heading} aria-label={heading}>
              <h2 className="mb-4 font-bold text-[#103d2c]">{heading}</h2>
              <ul className="space-y-3 text-sm">
                {links.map(([label, url]) => (
                  <li key={url}>
                    <Link className="hover:text-primary hover:underline" to={url}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-10 border-t border-[#c4d6ca] pt-6 text-center text-sm">
          © {new Date().getFullYear()} Krishi Sathi. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
