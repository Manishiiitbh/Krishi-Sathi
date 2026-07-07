import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { supabase } from '@/lib/supabaseClient'

export default function ProtectedRoute({ allowedRoles }) {
    const [user, setUser] = useState(null)
    const [profile, setProfile] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const checkUser = async () => {
            try {
                // 1. Check if User is Logged In
                const { data: { user }, error: userError } = await supabase.auth.getUser()

                if (userError || !user) {
                    // If no user, stop loading. The render logic below will handle the redirect.
                    setLoading(false)
                    return
                }

                setUser(user)

                // 2. Fetch Profile (only if we need to check roles)
                if (allowedRoles && allowedRoles.length > 0) {
                    const { data: profileData, error: profileError } = await supabase
                        .from('profiles')
                        .select('account_type')
                        .eq('id', user.id)
                        .single()

                    if (!profileError) {
                        setProfile(profileData)
                    }
                }
            } catch (error) {
                console.error("Auth Check Failed:", error)
            } finally {
                // 3. CRITICAL: This runs no matter what, preventing the white screen
                setLoading(false)
            }
        }

        checkUser()
    }, [allowedRoles])

    // --- RENDERING LOGIC ---

    // 1. Still Checking? Show text (Prevents White Screen)
    if (loading) {
        return (
            <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <h2>Loading Access...</h2>
            </div>
        )
    }

    // 2. Not Logged In? -> Go to Login
    if (!user) {
        return <Navigate to="/store-login" replace />
    }

    // 3. Logged In, but Wrong Role? -> Go to Dashboard
    if (allowedRoles && allowedRoles.length > 0) {
        // If profile failed to load or role doesn't match
        if (!profile || !allowedRoles.includes(profile.account_type)) {
            return <Navigate to="/store-dashboard" replace />
        }
    }

    // 4. Access Granted! Render the page.
    return <Outlet />
}