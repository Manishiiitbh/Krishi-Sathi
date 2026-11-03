import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { LocateFixed, MapPin, Search, X, LoaderCircle } from 'lucide-react'
import { API_BASE_URL } from '@/config/api'

const LocationContext = createContext(null)
export const useSiteLocation = () => useContext(LocationContext)

async function findPlaces(query, signal) {
  let params = { q: query }
  if (!query) {
    if (!navigator.geolocation) throw new Error('Location unavailable')
    const { coords } = await new Promise((resolve, reject) =>
      navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 12000, maximumAge: 0 }),
    )
    signal.throwIfAborted()
    params = { lat: coords.latitude.toFixed(2), lon: coords.longitude.toFixed(2) }
  }
  const response = await fetch(API_BASE_URL + '/api/v1/home/locations?' + new URLSearchParams(params), {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
  })
  if (!response.ok) throw new Error('Location lookup failed')
  return response.json()
}

export function SiteLocationProvider({ children }) {
  const [place, setPlace] = useState(null)
  const [status, setStatus] = useState('locating')
  const automatic = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    automatic.current = controller
    // Defer until mount is committed so Strict Mode doesn't prompt twice.
    const timer = setTimeout(async () => {
      try {
        const [current] = await findPlaces(null, controller.signal)
        if (controller.signal.aborted) return
        if (!current) throw new Error('No nearby town')
        setPlace(current)
        setStatus('ready')
      } catch {
        if (controller.signal.aborted) return
        // Keep a manually selected town available after a reload without GPS.
        try {
          const saved = JSON.parse(sessionStorage.getItem('ks-manual-town'))
          if (typeof saved?.city === 'string' && Number.isFinite(saved.lat) && Number.isFinite(saved.lon)) {
            setPlace(saved)
            setStatus('ready')
            return
          }
        } catch {
          /* Storage may be disabled. */
        }
        setStatus('unavailable')
      }
    }, 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [])

  function choose(next, manual) {
    try {
      if (manual && next) sessionStorage.setItem('ks-manual-town', JSON.stringify(next))
      else sessionStorage.removeItem('ks-manual-town')
    } catch {
      /* Storage may be disabled. */
    }
    automatic.current?.abort()
    setPlace(next)
    setStatus('ready')
  }

  return (
    <LocationContext.Provider
      value={{ place, choose, locating: status === 'locating', unavailable: status === 'unavailable' }}
    >
      {children}
    </LocationContext.Provider>
  )
}

export function locationLabel(place) {
  return [
    ...new Set([place.city, place.state, place.country !== 'IN' && place.country].filter(Boolean)),
  ].join(', ')
}

export function LocationPicker({ place, onChange, locating, unavailable, onCancel }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [options, setOptions] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pending = useRef(null)
  useEffect(() => () => pending.current?.abort(), [])

  function choose(value, manual = false) {
    pending.current?.abort()
    setOptions([])
    setError('')
    setBusy(false)
    setOpen(!value)
    setQuery('')
    onChange(value, manual)
  }

  async function locate(gps) {
    if (busy) return
    setBusy(true)
    setOptions([])
    setError('')
    const controller = new AbortController()
    pending.current = controller
    try {
      const places = await findPlaces(gps ? null : query.trim(), controller.signal)
      if (controller.signal.aborted) return
      if (!places.length) setError('No match. Try the nearest town or district.')
      else if (places.length === 1) choose(places[0], !gps)
      else setOptions(places)
    } catch {
      if (!controller.signal.aborted)
        setError(
          gps
            ? 'Location unavailable. Enter a town or district instead.'
            : 'Couldn’t find that location. Try another town.',
        )
    } finally {
      if (pending.current === controller) setBusy(false)
    }
  }

  return (
    <div className="ks-locate text-sm">
      {open || !place || onCancel ? (
        <>
          <form
            className="flex flex-wrap items-center justify-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (query.trim()) locate(false)
            }}
          >
            <div className="ks-field">
              <MapPin size={17} className="shrink-0 text-primary" />
              <input
                value={query}
                maxLength={100}
                aria-label="Town or district"
                placeholder="Enter your town or district"
                className="min-w-0 flex-1 text-sm outline-none"
                disabled={busy}
                onChange={(e) => {
                  setOpen(true)
                  setQuery(e.target.value)
                  setOptions([])
                  setError('')
                }}
              />
              <button
                type="submit"
                disabled={busy || !query.trim()}
                aria-label="Search location"
                className="cursor-pointer rounded-full bg-primary p-2 text-white disabled:opacity-50"
              >
                {busy ? <LoaderCircle size={17} className="animate-spin" /> : <Search size={17} />}
              </button>
            </div>
            <button
              type="button"
              disabled={busy || locating}
              onClick={() => locate(true)}
              className="flex cursor-pointer items-center gap-2 rounded-full border bg-card px-4 py-3 text-xs font-semibold text-primary hover:bg-secondary"
            >
              <LocateFixed size={16} />
              {locating ? 'Locating…' : 'Use my location'}
            </button>
            {(place || onCancel) && (
              <button
                type="button"
                className="cursor-pointer px-2 text-xs"
                onClick={
                  onCancel ||
                  (() => {
                    pending.current?.abort()
                    setBusy(false)
                    setOptions([])
                    setOpen(false)
                    setQuery('')
                    setError('')
                  })
                }
              >
                Cancel
              </button>
            )}
          </form>
          {options.length > 0 && (
            <div
              className="mt-3 flex flex-wrap items-center justify-center gap-2"
              aria-label="Matching locations"
            >
              {options.map((item, i) => (
                <button
                  key={i}
                  onClick={() => choose(item, true)}
                  className="cursor-pointer rounded-xl border bg-card px-3 py-2 text-xs hover:border-primary"
                >
                  {locationLabel(item)}
                </button>
              ))}
            </div>
          )}
          {unavailable && !error && !query && !busy && (
            <p className="mt-2 text-xs text-muted-foreground" role="status">
              Location unavailable. Enter a town or district.
            </p>
          )}
          {error && (
            <p className="mt-2 text-center text-xs text-destructive" role="alert">
              {error}
            </p>
          )}
        </>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            className="flex cursor-pointer items-center gap-2 rounded-full border bg-card px-4 py-2 font-medium"
            onClick={() => setOpen(true)}
          >
            <MapPin size={16} className="text-primary" />
            {locationLabel(place)}
            <span className="text-xs text-primary">Change</span>
          </button>
          <button
            className="cursor-pointer rounded-full p-1 text-muted-foreground hover:bg-secondary"
            aria-label="Clear location"
            onClick={() => choose(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
