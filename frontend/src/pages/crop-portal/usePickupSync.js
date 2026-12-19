import { useEffect, useRef } from 'react'

export function usePickupSync(refresh, paused) {
  const latest = useRef(refresh)
  useEffect(() => {
    latest.current = refresh
  })
  useEffect(() => {
    if (paused) return
    function sync() {
      if (!document.hidden) latest.current()
    }
    const timer = setInterval(sync, 20000)
    window.addEventListener('focus', sync)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', sync)
    }
  }, [paused])
}
