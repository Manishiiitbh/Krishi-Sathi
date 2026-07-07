import { useState, useRef, useEffect } from 'react'
import { useMap } from 'react-leaflet'
import L from 'leaflet'

export default function LocateButton() {
  const map = useMap()
  const [locating, setLocating] = useState(false)
  const btnRef = useRef(null)

  useEffect(() => {
    if (btnRef.current) {
      L.DomEvent.disableClickPropagation(btnRef.current)
    }
  }, [])

  const handleClick = (e) => {
    e.stopPropagation()
    e.preventDefault()
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const latlng = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        map.flyTo(latlng, 14, { duration: 1.2 })
        setLocating(false)
      },
      () => {
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  return (
    <button
      ref={btnRef}
      type="button"
      className="ks-locate-text-btn"
      onClick={handleClick}
      disabled={locating}
    >
      {locating ? (
        <>
          <span className="ks-spinner-dark" />
          Locating...
        </>
      ) : (
        <>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M12 2v3"/>
            <path d="M12 19v3"/>
            <path d="M2 12h3"/>
            <path d="M19 12h3"/>
          </svg>
          Current Location
        </>
      )}
    </button>
  )
}
