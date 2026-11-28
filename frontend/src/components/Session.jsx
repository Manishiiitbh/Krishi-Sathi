import { createContext, useContext, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { store } from '@/lib/api'

const Session = createContext(null)
export const useSession = () => useContext(Session)

export function SessionProvider({ children }) {
  const [user, setUser] = useState(undefined)
  const revision = useRef(0)

  function updateUser(next) {
    revision.current++
    setUser(next)
  }
  useEffect(() => {
    async function refresh() {
      const id = ++revision.current
      const { data, error } = await store('me')
      if (id !== revision.current) return
      if (!error || error.status === 401) setUser(data)
      else setUser((current) => current ?? null)
    }
    refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener('ks:check-session', refresh)
    return () => {
      revision.current++
      window.removeEventListener('focus', refresh)
      window.removeEventListener('ks:check-session', refresh)
    }
  }, [])

  async function logout() {
    const { error } = await store('logout', 'POST')
    if (error) return toast.error(error.message)
    window.location.replace('/')
  }
  return <Session.Provider value={{ user, updateUser, logout }}>{children}</Session.Provider>
}
