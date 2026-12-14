import { useState, useEffect, useRef } from 'react'
import { store } from '@/lib/api'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import {
  Tractor,
  MapPin,
  CalendarDays,
  Search,
  LayoutGrid,
  List,
  Mic,
  Clock,
  UserRound,
  ArrowRight,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import { MarketBanner, MarketTabs, MarketEmpty, rupees } from '@/components/store/MarketPanel'
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet'
import DateTimePicker from '@/components/store/DateTimePicker'
import LocateButton from '@/components/store/LocateButton'
import { reverseGeocode } from '@/lib/geocode'

const bookingDates = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

const EQUIPMENT_IMAGES = {
  tractor: '/images/tractor.jpg',
  harvester: '/images/harvester.jpg',
  tubewell: '/images/tubewell.jpg',
  drone: '/images/drone.jpg',
}

import L from 'leaflet'
import icon from 'leaflet/dist/images/marker-icon.png'
import iconShadow from 'leaflet/dist/images/marker-shadow.png'

let TractorIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})
let UserIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  className: 'farm-pin',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
})

export default function RenterDashboard() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [booking, setBooking] = useState(null)
  const [sort, setSort] = useState('distance')
  const [items, setItems] = useState([])
  const [allBookings, setAllBookings] = useState([])
  const [myBookings, setMyBookings] = useState([])
  const fromTrigger = useRef(null)
  const toTrigger = useRef(null)
  const [bookingTime, setBookingTime] = useState({ start: '', end: '' })
  const [myLocation, setMyLocation] = useState(null)
  const [viewMode, setViewMode] = useState('grid')
  const [filterType, setFilterType] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('browse')
  const [myAddress, setMyAddress] = useState('')

  const pinFarmLocation = async (latlng) => {
    setMyLocation(latlng)
    toast.success('Farm location pinned!')
    const addr = await reverseGeocode(latlng.lat, latlng.lng)
    setMyAddress(addr)
  }

  function LocationPicker() {
    useMapEvents({
      click(e) {
        pinFarmLocation(e.latlng)
      },
    })
    return myLocation ? (
      <Marker position={myLocation} icon={UserIcon}>
        <Popup>{myAddress || 'My Farm'}</Popup>
      </Marker>
    ) : null
  }

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setError('')
    const [
      { data: machines, error: machinesError },
      { data: bookingData, error: bookingsError },
      { data: user, error: profileError },
    ] = await Promise.all([store('equipment'), store('bookings'), store('me')])
    setLoading(false)
    const failure = machinesError || bookingsError || profileError
    if (failure) return setError(failure.message)
    setItems(machines || [])
    setAllBookings(bookingData || [])
    if (user && bookingData) {
      setMyBookings(bookingData.filter((b) => b.renter_id === user.id))
    }
  }

  const calculateTotal = (rate) => {
    if (!bookingTime.start || !bookingTime.end) return 0
    return hours > 0 ? Math.round(hours * rate) : 0
  }

  const getStatus = (id) => {
    if (bookingTime.start && bookingTime.end) {
      const selStart = new Date(bookingTime.start)
      const selEnd = new Date(bookingTime.end)

      const hasOverlap = allBookings.some((b) => {
        if (b.equipment_id !== id) return false
        const bStart = new Date(b.start_time)
        const bEnd = new Date(b.end_time)
        return bStart < selEnd && bEnd > selStart
      })

      if (hasOverlap) {
        return { text: 'Dates Unavailable', className: 'ks-tag-red', disabled: true }
      } else {
        return { text: 'Dates Available', className: 'ks-tag-green', disabled: false }
      }
    }

    const now = new Date()
    const isBusyRightNow = allBookings.some(
      (b) => b.equipment_id === id && new Date(b.start_time) <= now && new Date(b.end_time) >= now,
    )

    return isBusyRightNow
      ? { text: 'In use now', className: 'ks-tag-red', disabled: false }
      : { text: 'Available', className: 'ks-tag-green', disabled: false }
  }

  const getDistance = (lat1, lon1, lat2, lon2) => {
    if (lat1 == null || lat2 == null) return null
    const R = 6371
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1)
  }

  const bookSlot = async (item) => {
    if (!myLocation) return toast.error('Please pin your farm location on the Map first')
    if (!bookingTime.start || !bookingTime.end) return toast.error('Please select a time slot first')

    if (booking) return
    setBooking(item.id)
    const loadingToast = toast.loading('Processing your booking...')
    const { data, error } = await store('bookings', 'POST', {
      equipment_id: item.id,
      start_time: new Date(bookingTime.start).toISOString(),
      end_time: new Date(bookingTime.end).toISOString(),
    })
    toast.dismiss(loadingToast)
    await fetchData()
    setBooking(null)
    if (error) return toast.error(error.message)
    toast.success(`Booking confirmed! Total: ${rupees(data.total_cost)}`)
  }

  const filteredItems = items.filter((item) => {
    const matchesType = filterType === 'all' || item.type === filterType
    const matchesSearch = !searchQuery || item.title.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesType && matchesSearch
  })

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (sort === 'price') return a.rate_per_hour - b.rate_per_hour
    if (!myLocation) return 0
    const distA = getDistance(myLocation.lat, myLocation.lng, a.lat, a.lng) || 9999
    const distB = getDistance(myLocation.lat, myLocation.lng, b.lat, b.lng) || 9999
    return distA - distB
  })

  function chooseDates() {
    const trigger = bookingTime.start && new Date(bookingTime.start) >= new Date() ? toTrigger : fromTrigger
    trigger.current.focus()
    trigger.current.scrollIntoView({ block: 'start' })
    if (trigger.current.getAttribute('aria-expanded') !== 'true') trigger.current.click()
  }

  const types = ['all', 'tractor', 'harvester', 'tubewell', 'drone']

  const hours = (new Date(bookingTime.end) - new Date(bookingTime.start)) / 36e5
  const invalidTime =
    Boolean(bookingTime.start && new Date(bookingTime.start) < new Date()) || hours <= 0 || hours > 8760
  return (
    <div className="market-panel rental-panel">
      <MarketBanner
        image="modern-tractor"
        icon={Tractor}
        label="Equipment rentals"
        title="Find your next machine"
        action={
          activeTab === 'map' ? 'Back to equipment' : myLocation ? 'Change farm location' : 'Pin farm on map'
        }
        onAction={() => setActiveTab(activeTab === 'map' ? 'browse' : 'map')}
      >
        {myLocation
          ? myAddress || 'Farm pinned at ' + myLocation.lat.toFixed(4) + ', ' + myLocation.lng.toFixed(4)
          : 'Pin your farm to compare distances and book equipment.'}
      </MarketBanner>
      <MarketTabs
        items={[
          ['browse', Tractor, 'Browse'],
          ['map', MapPin, 'Map'],
          ['mybookings', CalendarDays, 'My bookings'],
        ]}
        active={activeTab}
        onChange={setActiveTab}
      >
        <Link to="/mcp" className="market-link">
          <Mic size={16} />
          Voice chat
        </Link>
      </MarketTabs>
      {loading && (
        <div className="market-loading" role="status">
          <Loader2 className="animate-spin" />
          Loading equipment…
        </div>
      )}
      {error && (
        <MarketEmpty icon={RefreshCw} title="Couldn’t load rentals" action="Retry" onAction={fetchData}>
          {error}
        </MarketEmpty>
      )}
      {!loading && !error && activeTab === 'browse' && (
        <>
          <div className="rental-filters">
            <div className="rental-search">
              <div>
                <Search size={17} />
                <input
                  type="search"
                  aria-label="Search equipment"
                  placeholder="Search equipment"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="rental-types">
                {types.map((t) => (
                  <button key={t} aria-pressed={filterType === t} onClick={() => setFilterType(t)}>
                    {t === 'all' ? 'All types' : t}
                  </button>
                ))}
              </div>
            </div>
            <div className="ks-booking-time-bar-premium">
              <DateTimePicker
                triggerRef={fromTrigger}
                label="From"
                value={bookingTime.start}
                onChange={(v) => setBookingTime({ ...bookingTime, start: v })}
              />
              <div className="ks-time-arrow">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14" />
                  <path d="M12 5l7 7-7 7" />
                </svg>
              </div>
              <DateTimePicker
                triggerRef={toTrigger}
                label="To"
                value={bookingTime.end}
                onChange={(v) => setBookingTime({ ...bookingTime, end: v })}
                minDate={bookingTime.start}
              />
              {invalidTime ? (
                <span role="alert" className="below">
                  Choose a future start and a later end within one year.
                </span>
              ) : (
                hours > 0 && (
                  <span className="market-link">
                    <Clock size={16} />
                    {Number(hours.toFixed(2))} hrs
                  </span>
                )
              )}
            </div>
          </div>
          <div className="market-tools">
            <strong aria-live="polite">
              {sortedItems.length} {sortedItems.length === 1 ? 'machine' : 'machines'}
            </strong>
            <select aria-label="Sort equipment" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="distance">{myLocation ? 'Nearest first' : 'Default order'}</option>
              <option value="price">Lowest hourly rate</option>
            </select>
            <div className="rental-view">
              {[
                ['grid', LayoutGrid],
                ['list', List],
              ].map(([key, Icon]) => (
                <button
                  key={key}
                  aria-label={key + ' view'}
                  aria-pressed={viewMode === key}
                  onClick={() => setViewMode(key)}
                >
                  <Icon size={17} />
                </button>
              ))}
            </div>
          </div>
          {sortedItems.length ? (
            <div className={'market-grid ' + (viewMode === 'list' ? 'rental-list' : '')}>
              {sortedItems.map((item) => {
                const dist = myLocation && getDistance(myLocation.lat, myLocation.lng, item.lat, item.lng)
                const status = getStatus(item.id)
                const total = calculateTotal(item.rate_per_hour)
                const needsDates = !bookingTime.start || !bookingTime.end || invalidTime
                const unavailable = !needsDates && status.disabled
                return (
                  <article key={item.id} className="rental-item">
                    <div className="rental-photo">
                      <img src={EQUIPMENT_IMAGES[item.type] || EQUIPMENT_IMAGES.tractor} alt={item.type} />
                      {!invalidTime && (
                        <span className={status.className === 'ks-tag-red' ? 'below' : ''}>
                          {status.text}
                        </span>
                      )}
                    </div>
                    <div className="rental-info">
                      <small>
                        {item.type}
                        {dist && ' · ' + dist + ' km away'}
                      </small>
                      <h3>{item.title}</h3>
                      <p>
                        <UserRound size={15} />
                        {item.profiles?.full_name || 'Owner'}
                      </p>
                      <div className="market-price">
                        {rupees(item.rate_per_hour)}
                        <small> / hour</small>
                      </div>
                      <button
                        className="market-primary"
                        disabled={unavailable || !!booking}
                        onClick={() =>
                          !myLocation ? setActiveTab('map') : needsDates ? chooseDates() : bookSlot(item)
                        }
                      >
                        {booking === item.id
                          ? 'Booking…'
                          : unavailable
                            ? 'Unavailable'
                            : !myLocation
                              ? 'Set farm location'
                              : needsDates
                                ? 'Choose dates'
                                : 'Book for ' + rupees(total)}
                        {!unavailable && <ArrowRight size={16} />}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : items.length ? (
            <MarketEmpty
              icon={Search}
              title="No matching equipment"
              action="Clear filters"
              onAction={() => {
                setSearchQuery('')
                setFilterType('all')
              }}
            >
              Try another machine name or type.
            </MarketEmpty>
          ) : (
            <MarketEmpty icon={Tractor} title="No equipment listed yet" action="Refresh" onAction={fetchData}>
              Machines will appear here when owners list them for rent.
            </MarketEmpty>
          )}
        </>
      )}
      {/* === MAP TAB === */}
      {activeTab === 'map' && (
        <div className="ks-map-section">
          <div className="ks-map-info-bar">
            <div className="ks-map-info-item">
              <span className="ks-dot-blue" />
              <span>Blue marker = Equipment</span>
            </div>
            <div className="ks-map-info-item">
              <span className="ks-dot-red" />
              <span>Red marker = Your farm</span>
            </div>
            <span className="ks-map-info-hint">Click anywhere to pin your farm location</span>
          </div>
          {myAddress && (
            <div className="ks-farm-set-badge" style={{ marginBottom: 16 }}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>{myAddress}</span>
            </div>
          )}
          <div className="ks-map-container" style={{ height: '540px', position: 'relative' }}>
            <MapContainer
              center={myLocation ? [myLocation.lat, myLocation.lng] : [20.5937, 78.9629]}
              zoom={myLocation ? 12 : 5}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <LocationPicker />
              <LocateButton />
              {items.map((item) =>
                item.lat && item.lng ? (
                  <Marker key={item.id} position={[item.lat, item.lng]} icon={TractorIcon}>
                    <Popup>
                      <div style={{ minWidth: '180px' }}>
                        <strong style={{ fontSize: '0.95rem' }}>{item.title}</strong>
                        <div style={{ color: '#6b7280', fontSize: '0.8rem', marginTop: '4px' }}>
                          {item.type} - Rs {item.rate_per_hour}/hr
                        </div>
                        <div style={{ color: '#6b7280', fontSize: '0.8rem', marginTop: '2px' }}>
                          Owner: {item.profiles?.full_name || 'N/A'}
                        </div>
                        <button
                          onClick={() => {
                            setSearchQuery(item.title)
                            setFilterType(item.type)
                            setActiveTab('browse')
                          }}
                          style={{
                            marginTop: '8px',
                            padding: '6px 14px',
                            background: '#166534',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                          }}
                        >
                          View & Book
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                ) : null,
              )}
            </MapContainer>
          </div>
        </div>
      )}

      {/* === MY BOOKINGS TAB === */}
      {!loading && !error && activeTab === 'mybookings' && (
        <div className="ks-card ks-card-elevated">
          <div className="ks-card-header">
            <h3 className="ks-card-title">My Booking History</h3>
            <span className="ks-tag ks-tag-blue">
              {myBookings.length} booking{myBookings.length !== 1 ? 's' : ''}
            </span>
          </div>
          {myBookings.length > 0 ? (
            <div className="ks-my-bookings-list">
              {myBookings.map((b) => {
                const equip = items.find((i) => i.id === b.equipment_id)
                const isActive = new Date(b.end_time) > new Date()
                return (
                  <div key={b.id} className="ks-my-booking-card">
                    <div className="ks-my-booking-left">
                      <div className="ks-my-booking-icon ks-my-booking-icon-img">
                        <img
                          src={EQUIPMENT_IMAGES[equip?.type] || EQUIPMENT_IMAGES.tractor}
                          alt={equip?.type || 'equipment'}
                          className="ks-my-booking-img"
                          crossOrigin="anonymous"
                        />
                      </div>
                      <div>
                        <h4 className="ks-my-booking-name">{equip?.title || 'Equipment'}</h4>
                        <p className="ks-my-booking-date">
                          {bookingDates.formatRange(new Date(b.start_time), new Date(b.end_time))}
                        </p>
                      </div>
                    </div>
                    <div className="ks-my-booking-right">
                      <span className={`ks-tag ${isActive ? 'ks-tag-green' : 'ks-tag-gray'}`}>
                        {new Date(b.start_time) > new Date() ? 'Upcoming' : isActive ? 'Active' : 'Completed'}
                      </span>
                      <span className="ks-my-booking-cost">{rupees(b.total_cost)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="ks-empty-state">
              <div className="ks-empty-icon">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <p className="ks-empty-title">No bookings yet</p>
              <p className="ks-empty-desc">Browse equipment and make your first booking.</p>
              <button
                className="ks-btn ks-btn-green-solid"
                style={{ marginTop: '16px' }}
                onClick={() => setActiveTab('browse')}
              >
                Browse Equipment
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
