import { SiteLayout } from '@/components/SiteLayout'
import { useState, useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSession } from '@/components/Session'
import { cropApi } from '@/lib/api'

export default function ProtectedRoute({ allowedRoles, cropRole, businessType }) {
  const { pathname } = useLocation()
  const { user: account } = useSession()
  const [cropUser, setUser] = useState(undefined)
  const user = cropRole ? cropUser : account
  useEffect(() => {
    let active = true
    if (!cropRole) return
    cropApi('me').then(({ data }) => {
      if (active) setUser(data)
    })
    return () => {
      active = false
    }
  }, [cropRole])
  if (user === undefined) return <p>Loading account…</p>
  if (cropRole && user?.role !== cropRole) return <Navigate to="/crop-portal" replace />
  if (!user) return <Navigate to="/store-login" state={{ from: pathname }} replace />
  if (
    (allowedRoles && !allowedRoles.includes(user.account_type)) ||
    (businessType && businessType !== user.business_type)
  ) {
    return <Navigate to="/store-dashboard" replace />
  }
  return (
    <SiteLayout standalone>
      <Outlet context={user} />
    </SiteLayout>
  )
}
