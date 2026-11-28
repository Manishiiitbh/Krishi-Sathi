import { useLayoutEffect } from 'react'
import { Link, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useSession } from './Session'
import { ProfileMenu } from './ProfileMenu'
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import './landing/home.css'

export function SiteLayout({ standalone = false, children }) {
  const { user } = useSession()
  const { pathname, hash, search } = useLocation()
  const navigation = useNavigationType()

  useLayoutEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
      return
    }
    if (navigation !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, navigation, hash, search])

  const showSiteNavigation = !standalone && user === null
  return (
    <div className={showSiteNavigation ? undefined : 'min-h-dvh [--site-header-height:0px]'}>
      {showSiteNavigation && <Navbar />}
      {!standalone &&
        user &&
        (pathname === '/' ? (
          <div className="absolute top-4 right-[5%] z-40 rounded-full bg-white p-1 pr-3 shadow-md">
            <ProfileMenu />
          </div>
        ) : (
          <Link className="ks-width flex items-center gap-2 py-3 text-sm font-semibold text-primary" to="/">
            <ArrowLeft size={16} /> Back to home
          </Link>
        ))}
      {children ?? <Outlet />}
      {showSiteNavigation && <Footer />}
    </div>
  )
}
