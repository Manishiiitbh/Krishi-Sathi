import { useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'

import { useSession } from './Session'
import { ProfileMenu } from './ProfileMenu'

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

export function Navbar() {
  const [open, setOpen] = useState(false)
  const { user } = useSession()
  const navRef = useRef(null)
  const { pathname, search } = useLocation()
  const signIn = '/store-login'
  const signUp = signIn + '?tab=signup'

  useLayoutEffect(() => {
    setOpen(false)
  }, [pathname, search])

  useLayoutEffect(() => {
    const nav = navRef.current
    const active = nav.querySelector('[aria-current="page"]')
    if (!active) {
      nav.style.setProperty('--line-width', '0px')
      return
    }
    function alignUnderline() {
      const link = active.getBoundingClientRect()
      nav.style.setProperty('--line-left', link.left - nav.getBoundingClientRect().left + 'px')
      nav.style.setProperty('--line-width', link.width + 'px')
    }
    alignUnderline()
    const observer = new ResizeObserver(alignUnderline)
    observer.observe(nav)
    for (const link of nav.children) observer.observe(link)
    return () => observer.disconnect()
  }, [pathname])

  return (
    <header
      className="ks-top"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <div className="ks-width">
        <Brand />
        <nav ref={navRef} id="site-links" aria-label="Main navigation" data-open={open}>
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
          {user === null && (
            <Link to={signUp} className="min-[611px]:hidden">
              Get started
            </Link>
          )}
        </nav>
        <div className="ks-access">
          {user ? (
            <ProfileMenu key={pathname} onOpen={() => setOpen(false)} />
          ) : user === null ? (
            <>
              <Link to={signIn}>Sign in</Link>
              <Link to={signUp} className="ks-action">
                Get started <ArrowUpRight />
              </Link>
            </>
          ) : (
            <span className="size-10 rounded-full bg-secondary" />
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
