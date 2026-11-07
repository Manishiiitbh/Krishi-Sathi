import { useLayoutEffect } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import './landing/home.css'

export function SiteLayout({ dashboard, children }) {
  const { pathname, hash } = useLocation()
  const navigation = useNavigationType()

  useLayoutEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
      return
    }
    if (navigation !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, navigation, hash])

  return (
    <>
      <Navbar dashboard={dashboard} />
      {children ?? <Outlet />}
      <Footer />
    </>
  )
}
