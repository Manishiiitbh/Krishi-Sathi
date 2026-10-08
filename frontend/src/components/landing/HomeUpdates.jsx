import { useEffect, useRef, useState } from 'react'
import {
  CloudSun,
  TrendingUp,
  Users,
  Wind,
  Droplets,
  LocateFixed,
  MapPin,
  Search,
  X,
  LoaderCircle,
} from 'lucide-react'
import { API_BASE_URL } from '@/config/api'

const minute = 60_000
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 })
const reportDate = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Kolkata',
})
const observationTime = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'Asia/Kolkata',
})

function useFeed(path, interval) {
  const [data, setData] = useState(undefined)
  useEffect(() => {
    let active = true
    let nextAttempt = 0
    let controller
    async function refresh() {
      if (document.hidden || Date.now() < nextAttempt) return
      nextAttempt = Date.now() + minute
      controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 12000)
      try {
        const response = await fetch(API_BASE_URL + '/api/v1/home/' + path, { signal: controller.signal })
        const result = response.ok ? await response.json() : null
        if (result) nextAttempt = Date.now() + interval
        if (active) setData(result)
      } catch {
        if (active) setData(null)
      } finally {
        clearTimeout(timer)
      }
    }
    refresh()
    const poll = setInterval(refresh, minute)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      active = false
      controller?.abort()
      clearInterval(poll)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [path, interval])
  return data
}

function Card({ icon: Icon, title, subtitle, children }) {
  return (
    <article className="ks-update">
      <div className="mb-3 flex items-center gap-3">
        <div className="ks-symbol">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="ks-card-title">{title}</h3>
          <div className="text-xs text-muted-foreground">{subtitle}</div>
        </div>
      </div>
      {children}
    </article>
  )
}

const locationKey = 'ks-home-location'

function locationLabel(place) {
  return [
    ...new Set([place.city, place.state, place.country !== 'IN' && place.country].filter(Boolean)),
  ].join(', ')
}

function savedLocation() {
  try {
    const value = JSON.parse(sessionStorage.getItem(locationKey))
    if (value && typeof value.city === 'string' && Number.isFinite(value.lat) && Number.isFinite(value.lon))
      return value
  } catch {
    /* Storage is optional in private browsing. */
  }
  return null
}

function LocationPicker({ place, onChange }) {
  const [open, setOpen] = useState(!place)
  const [query, setQuery] = useState('')
  const [options, setOptions] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pending = useRef(null)
  useEffect(() => () => pending.current?.abort(), [])

  function choose(value) {
    pending.current?.abort()
    setOptions([])
    setError('')
    setBusy(false)
    setOpen(!value)
    setQuery('')
    onChange(value)
  }

  async function locate(gps) {
    if (busy) return
    setBusy(true)
    setOptions([])
    setError('')
    const controller = new AbortController()
    pending.current = controller
    try {
      let params
      if (gps) {
        if (!navigator.geolocation) throw new Error()
        const { coords } = await new Promise((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000, maximumAge: 300000 }),
        )
        params = { lat: coords.latitude.toFixed(2), lon: coords.longitude.toFixed(2) }
      } else {
        params = { q: query.trim() }
      }
      if (controller.signal.aborted) return
      const response = await fetch(API_BASE_URL + '/api/v1/home/locations?' + new URLSearchParams(params), {
        signal: controller.signal,
      })
      if (!response.ok) throw new Error()
      const places = await response.json()
      if (controller.signal.aborted) return
      if (!places.length) setError('No match. Try the nearest town or district.')
      else if (places.length === 1) choose(places[0])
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
      {open ? (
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
              disabled={busy}
              onClick={() => locate(true)}
              className="flex cursor-pointer items-center gap-2 rounded-full border bg-card px-4 py-3 text-xs font-semibold text-primary hover:bg-secondary"
            >
              <LocateFixed size={16} />
              Use my location
            </button>
            {place && (
              <button type="button" className="cursor-pointer px-2 text-xs" onClick={() => choose(place)}>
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
                  onClick={() => choose(item)}
                  className="cursor-pointer rounded-xl border bg-card px-3 py-2 text-xs hover:border-primary"
                >
                  {locationLabel(item)}
                </button>
              ))}
            </div>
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

function Weather({ place }) {
  const data = useFeed('weather?' + new URLSearchParams({ lat: place.lat, lon: place.lon }), 10 * minute)
  return (
    <Card icon={CloudSun} title="Local weather" subtitle={locationLabel(place)}>
      {data ? (
        <>
          <div className="flex flex-1 items-center justify-between gap-2">
            <div>
              <p className="text-3xl font-bold tabular-nums">{data.temp}°C</p>
              <p className="text-xs text-muted-foreground first-letter:uppercase">{data.condition}</p>
            </div>
            <div className="space-y-1.5 text-xs font-medium">
              <p className="flex items-center gap-2">
                <Droplets size={15} className="text-primary" />
                {data.humidity}% humidity
              </p>
              <p className="flex items-center gap-2">
                <Wind size={15} className="text-primary" />
                {data.wind} km/h
              </p>
            </div>
          </div>
          <p className="ks-observation">
            OpenWeather · {observationTime.format(new Date(data.observedAt))} IST
          </p>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          {data === undefined ? 'Checking weather…' : 'Weather temporarily unavailable'}
        </p>
      )}
    </Card>
  )
}

function Markets({ place }) {
  const regional = place?.country === 'IN' && place.state
  const path = regional
    ? 'markets?' + new URLSearchParams({ state: place.state, city: place.city })
    : 'markets'
  const data = useFeed(path, 30 * minute)
  const [selected, setSelected] = useState('')
  const [expanded, setExpanded] = useState(false)
  const market = data?.markets.find((m) => m.id === selected)
  const crops = market?.crops || data?.crops
  const selector = data?.markets.length ? (
    <select
      className="w-full cursor-pointer truncate bg-transparent text-xs text-primary"
      aria-label="Choose mandi"
      value={market?.id || ''}
      onChange={(e) => {
        setSelected(e.target.value)
        setExpanded(false)
      }}
    >
      <option value="">Median prices · {place.state}</option>
      {data.markets.map((m) => (
        <option key={m.id} value={m.id}>
          {m.market} · {m.district}
        </option>
      ))}
    </select>
  ) : regional && !data ? (
    place.state
  ) : (
    'Median prices · India'
  )
  return (
    <Card icon={TrendingUp} title="Mandi prices · ₹/quintal" subtitle={selector}>
      {crops?.length ? (
        <>
          <div className="ks-rate-list">
            {crops.slice(0, expanded ? undefined : 3).map(({ name, low, high, median, scope }) => (
              <div key={name} className="flex items-baseline justify-between gap-2 text-sm">
                <span className="min-w-0 break-words text-foreground/85">
                  {name}
                  {scope && <span className="ml-1 text-xs text-muted-foreground">· {scope}</span>}
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-primary">
                  {inr.format(market ? low : median)}
                  {market && high !== low && '–' + inr.format(high)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-1 pt-3 text-xs">
            <a
              href="https://api.dharun.dev/docs/mandi"
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground hover:underline"
              title="Overview shows the median of reported modal prices. Mandi ranges cover different varieties and grades."
            >
              Agmarknet · {reportDate.format(new Date(data.date))}
            </a>
            {crops.length > 3 && (
              <button
                className="cursor-pointer font-semibold text-primary hover:underline"
                aria-expanded={expanded}
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? 'Show less' : '+' + (crops.length - 3) + ' more'}
              </button>
            )}
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          {data === undefined ? 'Checking mandi reports…' : 'No recent mandi report available'}
        </p>
      )}
    </Card>
  )
}

function CommunityPreview() {
  const [history, setHistory] = useState(() => [2826, 2840, 2830, 2847, 2835, 2842, 2847])
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return
      const change = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 14))
      setHistory((previous) => {
        const last = previous.at(-1)
        const next = last + change
        return [...previous.slice(1), next < 2700 || next > 3000 ? last - change : next]
      })
    }, 5000)
    return () => clearInterval(timer)
  }, [])
  const min = Math.min(...history)
  const range = Math.max(...history) - min || 1
  const height = (count) => 45 - ((count - min) / range) * 36
  const points = history.map((count, index) => index * 20 + 2 + ',' + height(count)).join(' ')
  const change = history.at(-1) - history.at(-2)
  return (
    <Card icon={Users} title="Community" subtitle="Simulated activity">
      <div className="flex flex-1 items-center justify-between gap-2">
        <div>
          <p className="text-3xl font-bold tabular-nums">{history.at(-1).toLocaleString('en-IN')}</p>
          <p className="text-xs text-muted-foreground">Farmers online</p>
        </div>
        <svg className="ks-spark" viewBox="0 0 126 60" aria-hidden="true">
          <defs>
            <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#348656" stopOpacity=".27" />
              <stop offset="1" stopColor="#348656" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={points + ' 122,60 2,60'} fill="url(#trend-fill)" />
          <polyline points={points} stroke="#278258" strokeWidth="2.5" strokeLinejoin="round" fill="none" />
          <circle cx="122" cy={height(history.at(-1))} r="4" fill="#278258" />
        </svg>
      </div>
      <div className="ks-community-foot">
        <div aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <img key={n} src={`/images/farmer-${n}.jpg`} alt="" />
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          <span className="font-semibold text-primary">
            {change > 0 ? '+' : ''}
            {change}
          </span>{' '}
          in the last 5 seconds
        </p>
      </div>
    </Card>
  )
}

export default function HomeUpdates() {
  const [place, setPlace] = useState(savedLocation)
  function choose(next) {
    setPlace(next)
    try {
      if (next) sessionStorage.setItem(locationKey, JSON.stringify(next))
      else sessionStorage.removeItem(locationKey)
    } catch {
      /* The picker also works without browser storage. */
    }
  }
  const key = JSON.stringify(place)
  return (
    <div className="ks-width ks-updates" id="updates">
      <div className="ks-heading">
        <h2>Farm updates</h2>
        <LocationPicker place={place} onChange={choose} />
      </div>
      <div aria-label="Farm updates" role="region" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {place ? (
          <Weather key={'weather' + key} place={place} />
        ) : (
          <Card icon={CloudSun} title="Local weather" subtitle="Weather today">
            <p className="ks-weather-intro">
              Choose your location to see temperature, humidity and wind speed.
            </p>
          </Card>
        )}
        <Markets key={'markets' + key} place={place} />
        <CommunityPreview />
      </div>
    </div>
  )
}
