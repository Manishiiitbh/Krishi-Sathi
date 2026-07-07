import { Link } from 'react-router-dom'

const footerLinks = {
  Platform: ['Analytics', 'Pricing', 'Collaboration', 'Data Management', 'Integration', 'Security'],
  Resources: ['Customers', 'Strategic Partners', 'Ebooks & Guides', 'Webinars & Events', 'Podcasts & Videos'],
  Solutions: ['Crop Finance', 'Subsidy Tracking', 'Revenue Operations', 'Sales & Marketing', 'Advisory Platform'],
  Company: [
    { label: 'About Us', href: '/about' },
    { label: 'Services', href: '/services' },
    { label: 'Schemes', href: '/schemes' },
    { label: 'Contact', href: '/contact' },
    { label: 'Store', href: '/marketplace' },
  ],
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-secondary/50">
      <div className="mx-auto max-w-7xl px-6 pt-16 pb-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Link to="/" className="mb-5 flex items-center gap-3">
              <div className="relative h-10 w-10 overflow-hidden rounded-xl bg-primary/10 p-1">
                <img src="/images/logo.png" alt="Krishi Sathi" className="h-full w-full object-contain" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-foreground">Krishi Sathi</span>
                <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Smart Farming</span>
              </div>
            </Link>
            <p className="mb-6 max-w-xs text-sm leading-relaxed text-muted-foreground">
              126 Farm Avenue, Apartment 48<br />Sabour, Bhagalpur, 813210
            </p>
            <div className="flex gap-3">
              {['X', 'In', 'Fb', 'Yt'].map((social) => (
                <button key={social} className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/5 text-xs font-bold text-muted-foreground transition-colors hover:bg-primary/10 hover:text-foreground" aria-label={social}>
                  {social}
                </button>
              ))}
            </div>
          </div>
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h4 className="mb-4 text-sm font-semibold text-foreground">{heading}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => {
                  const isObj = typeof link === 'object'
                  return (
                    <li key={isObj ? link.label : link}>
                      <Link to={isObj ? link.href : '#'} className="text-sm text-muted-foreground transition-colors hover:text-primary">
                        {isObj ? link.label : link}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 border-t border-border pt-8 text-center">
          <p className="text-sm text-muted-foreground">All rights reserved. &copy; {new Date().getFullYear()} Krishi Sathi.</p>
        </div>
      </div>
    </footer>
  )
}
