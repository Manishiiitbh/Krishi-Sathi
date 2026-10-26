import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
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

export function Navbar({ dashboard }) {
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
        <nav id="site-links" aria-label="Main navigation" data-open={open}>
          {links.map(([name, url]) => (
            <NavLink
              key={url}
              to={url}
              onClick={() => {
                setOpen(false)
                window.scrollTo(0, 0)
              }}
            >
              {name}
            </NavLink>
          ))}
          {!dashboard && (
            <Link to="/store-login?tab=signup" className="min-[611px]:hidden">
              Get started
            </Link>
          )}
        </nav>
        <div className="ks-access">
          {dashboard ? (
            <Link to={dashboard}>Dashboard</Link>
          ) : (
            <>
              <Link to="/store-login">Sign in</Link>
              <Link to="/store-login?tab=signup" className="ks-action">
                Get started <ArrowUpRight />
              </Link>
            </>
          )}
          <button
            aria-controls="site-links"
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
