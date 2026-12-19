import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, CircleMarker, useMapEvents } from 'react-leaflet'
import { MapPin, LocateFixed, Map, Clock3, ArrowUpRight, Check, X } from 'lucide-react'
import { MarketEmpty, rupees } from '@/components/store/MarketPanel'
import { useSiteLocation } from '@/components/SiteLocation'
import './pickup.css'

export function distance(a, b) {
  if (!a || !b) return Infinity
  const rad = Math.PI / 180
  const h =
    Math.sin(((a.lat - b.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((a.lng - b.lng) * rad) / 2) ** 2
  return Math.round(12742 * Math.asin(Math.min(1, Math.sqrt(h))) * 10) / 10
}

function Pin({ point, select }) {
  const map = useMapEvents({ click: (e) => select(e.latlng) })
  useEffect(() => {
    if (point) map.setView([point.lat, point.lng], Math.max(14, map.getZoom()))
  }, [point?.lat, point?.lng, map])
  return point ? (
    <CircleMarker
      center={[point.lat, point.lng]}
      radius={9}
      pathOptions={{ color: 'white', fillColor: '#11683e', fillOpacity: 1 }}
    />
  ) : null
}

export function LocationField({ value, onChange, merchant = false }) {
  const { place } = useSiteLocation()
  const [open, setOpen] = useState(false)
  const [gps, setGps] = useState('')
  const [coords, setCoords] = useState({ lat: value?.lat ?? '', lng: value?.lng ?? '' })
  const [label, setLabel] = useState(value?.label || '')
  const valid =
    coords.lat !== '' && coords.lng !== '' && Math.abs(coords.lat) <= 90 && Math.abs(coords.lng) <= 180
  const point = valid ? { lat: Number(coords.lat), lng: Number(coords.lng) } : null
  useEffect(() => {
    onChange(valid && label.trim().length >= 2 ? { ...point, label: label.trim() } : null)
  }, [coords, label, onChange])
  function select({ lat, lng }) {
    setCoords({ lat: lat.toFixed(6), lng: lng.toFixed(6) })
    setGps('')
  }
  function locate() {
    const failed = () => setGps('GPS unavailable. Pin the map or enter coordinates.')
    if (!navigator.geolocation) return failed()
    setGps('Locating…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => select({ lat: coords.latitude, lng: coords.longitude }),
      failed,
      { enableHighAccuracy: true, timeout: 12000 },
    )
  }
  return (
    <div className="pickup-field">
      <div className="pickup-line">
        <strong>
          <MapPin size={17} />
          {merchant ? 'Store location' : 'Farm pickup location'}
        </strong>
        <button type="button" disabled={gps === 'Locating…'} onClick={locate}>
          <LocateFixed size={15} />
          Use GPS
        </button>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}>
          <Map size={15} />
          {open ? 'Hide map' : 'Pin on map'}
        </button>
      </div>
      <p>
        {merchant
          ? 'Farmers will see this store address and pin.'
          : 'Use the farm entrance. Your address and pin go to the merchant when you send a request.'}
      </p>
      {gps && <p role="status">{gps}</p>}
      {open && (
        <div className="pickup-map">
          <MapContainer
            center={point ? [point.lat, point.lng] : place ? [place.lat, place.lon] : [22.7, 79]}
            zoom={point ? 15 : place ? 12 : 4}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Pin point={point} select={select} />
          </MapContainer>
          <small>Zoom in and tap the exact location.</small>
        </div>
      )}
      <div className="pickup-inputs">
        <label>
          {merchant ? 'Store address' : 'Pickup address or landmark'}
          <input
            required
            maxLength={160}
            minLength={2}
            value={label}
            placeholder={merchant ? 'Store, road and town' : 'Farm gate, village and district'}
            onChange={(e) => setLabel(e.target.value)}
          />
        </label>
        {['lat', 'lng'].map((key, i) => (
          <label key={key}>
            {i ? 'Longitude' : 'Latitude'}
            <input
              type="number"
              required
              step="any"
              min={i ? -180 : -90}
              max={i ? 180 : 90}
              placeholder={i ? '85.1234' : '25.1234'}
              value={coords[key]}
              onChange={(e) => setCoords({ ...coords, [key]: e.target.value })}
            />
          </label>
        ))}
      </div>
    </div>
  )
}

export function LocationLink({ point }) {
  return point ? (
    <a
      className="pickup-pin"
      href={`https://www.google.com/maps/search/?api=1&query=${point.lat},${point.lng}`}
      target="_blank"
      rel="noreferrer"
    >
      <MapPin size={15} />
      {point.label}
      <ArrowUpRight size={14} />
    </a>
  ) : null
}

export function PickupDetails({ item }) {
  return (
    <div className="pickup-details">
      {item.farm_location && (
        <div>
          Farm <LocationLink point={item.farm_location} />
        </div>
      )}
      <div>
        Store <LocationLink point={item.store_location} />
      </div>
      <b>{item.distance_km} km straight-line distance</b>
    </div>
  )
}

export function RequestList({ items, onDecision }) {
  const [decision, setDecision] = useState(null)
  const [busy, setBusy] = useState(false)
  const [nearest, setNearest] = useState(false)
  const rows = [...items].sort(
    (a, b) =>
      Number(b.status === 'pending') - Number(a.status === 'pending') ||
      (nearest ? a.distance_km - b.distance_km : 0),
  )
  if (!items.length)
    return (
      <MarketEmpty icon={Clock3} title="No pickup requests">
        Pending requests appear here. Approved requests move to {onDecision ? 'Purchases' : 'Sales history'}.
      </MarketEmpty>
    )
  return (
    <>
      <div className="market-tools">
        <strong>Pickup requests</strong>
        <select
          aria-label="Sort requests"
          value={nearest ? 'near' : 'recent'}
          onChange={(e) => setNearest(e.target.value === 'near')}
        >
          <option value="recent">Newest first</option>
          <option value="near">Nearest first</option>
        </select>
      </div>
      <div className="market-grid">
        {rows.map((item) => {
          const pending = item.status === 'pending'
          const approving = decision?.status === 'approved'
          return (
            <article key={item.id} className="pickup-card">
              <div className="pickup-line">
                <strong>
                  {item.store_listings.msp_rates.crop_name} · {item.sold_weight_kg} kg
                </strong>
                <span data-state={item.status}>{item.status}</span>
              </div>
              <small>
                {new Date(item.created_at).toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </small>
              <h3>
                {rupees(item.total_earnings)} <small>at {rupees(item.offered_price_per_kg)}/kg</small>
              </h3>
              <PickupDetails item={item} />
              {pending && onDecision ? (
                <>
                  <p>{item.profiles.name}</p>
                  {decision?.id === item.id ? (
                    <>
                      <p>
                        {approving
                          ? 'Approve this purchase and confirm farm pickup?'
                          : 'Decline this pickup request?'}
                      </p>
                      <div className="pickup-actions">
                        <button disabled={busy} onClick={() => setDecision(null)}>
                          Cancel
                        </button>
                        <button
                          disabled={busy}
                          onClick={async () => {
                            setBusy(true)
                            await onDecision(decision)
                            setDecision(null)
                            setBusy(false)
                          }}
                        >
                          {busy ? 'Saving…' : approving ? 'Confirm purchase' : 'Confirm decline'}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="pickup-actions">
                      <button
                        disabled={busy}
                        onClick={() => setDecision({ id: item.id, status: 'declined' })}
                      >
                        <X size={16} />
                        Decline
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => setDecision({ id: item.id, status: 'approved' })}
                      >
                        <Check size={16} />
                        Approve
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <p>
                  {pending
                    ? 'Waiting for merchant approval.'
                    : item.status === 'expired'
                      ? 'Offer closed or remaining quantity too low.'
                      : 'The merchant declined this request.'}
                </p>
              )}
            </article>
          )
        })}
      </div>
    </>
  )
}
