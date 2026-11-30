import { useLayoutEffect } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import './landing/home.css'

export function SiteLayout({ standalone = false, children }) {
  const { pathname, hash, search } = useLocation()
  const navigation = useNavigationType()

  useLayoutEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
      return
    }
    if (navigation !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, navigation, hash, search])

  if (standalone) {
    return <div className="min-h-dvh [--site-header-height:0px]">{children ?? <Outlet />}</div>
  }

  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  )
}
