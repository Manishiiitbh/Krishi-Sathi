import { SiteLayout } from '@/components/SiteLayout'
import { useState, useEffect } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { store, cropApi } from '@/lib/api'

export default function ProtectedRoute({ allowedRoles, cropRole, businessType }) {
    const [user, setUser] = useState(undefined)
    useEffect(() => {
        let active = true
        const api = cropRole ? cropApi : store
        api('me').then(({ data }) => { if (active) setUser(data) })
        return () => { active = false }
    }, [cropRole])
    if (user === undefined) return <p>Loading account…</p>
    if (cropRole && user?.role !== cropRole) return <Navigate to="/crop-portal" replace />
    if (!user) return <Navigate to="/store-login" replace />
    if ((allowedRoles && !allowedRoles.includes(user.account_type)) ||
        (businessType && businessType !== user.business_type)) {
        return <Navigate to="/store-dashboard" replace />
    }
    const dashboard = cropRole ? (cropRole === 'farmer' ? '/crop-portal/farmer' : '/crop-portal/store') : '/store-dashboard'
    return (
        <SiteLayout dashboard={dashboard}>
            <Outlet context={user} />
        </SiteLayout>
    )
}
