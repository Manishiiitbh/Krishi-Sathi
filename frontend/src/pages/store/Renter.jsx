import { API_BASE_URL } from '@/config/api';
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet'
import DateTimePicker from '@/components/store/DateTimePicker'
import LocateButton from '@/components/store/LocateButton'
import { reverseGeocode } from '@/lib/geocode'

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
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
})

export default function RenterDashboard() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [allBookings, setAllBookings] = useState([])
  const [myBookings, setMyBookings] = useState([])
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
    // 👇 FIX: Added 'phone' to this query so Supabase actually downloads it!
    const { data: itemData } = await supabase
      .from('equipment')
      .select('*, profiles:owner_id(full_name, email, phone)')

    if (itemData) setItems(itemData)

    const { data: bookingData } = await supabase.from('bookings').select('*')
    if (bookingData) setAllBookings(bookingData)

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user && bookingData) {
      setMyBookings(bookingData.filter((b) => b.renter_id === user.id))
    }
  }

  const calculateTotal = (rate) => {
    if (!bookingTime.start || !bookingTime.end) return 0
    const hours = (new Date(bookingTime.end) - new Date(bookingTime.start)) / 36e5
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
        return (bStart < selEnd && bEnd > selStart)
      })

      if (hasOverlap) {
        return { text: 'Dates Unavailable', className: 'ks-tag-red', disabled: true }
      } else {
        return { text: 'Dates Available', className: 'ks-tag-green', disabled: false }
      }
    }

    const now = new Date()
    const isBusyRightNow = allBookings.some(
      (b) =>
        b.equipment_id === id &&
        new Date(b.start_time) <= now &&
        new Date(b.end_time) >= now
    )

    return isBusyRightNow
      ? { text: 'Busy Today', className: 'ks-tag-red', disabled: false }
      : { text: 'Available', className: 'ks-tag-green', disabled: false }
  }

  const getDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lat2) return null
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

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return toast.error('Please login to book equipment')

    // 👇 NEW: Fetch the Renter's profile to get their phone number!
    const { data: renterProfile } = await supabase
      .from('profiles')
      .select('phone')
      .eq('id', user.id)
      .single()

    const loadingToast = toast.loading('Processing your booking...')
    const totalCost = calculateTotal(item.rate_per_hour)

    const { error } = await supabase.from('bookings').insert([
      {
        equipment_id: item.id,
        renter_id: user.id,
        start_time: bookingTime.start,
        end_time: bookingTime.end,
      },
    ])

    if (error) {
      toast.dismiss(loadingToast)
      // ... existing error handling
      return
    } else {
      try {
        console.log("🚜 OWNER PHONE IS:", item.profiles?.phone);
        console.log("👤 RENTER PHONE IS:", renterProfile?.phone);

        await fetch(`${API_BASE_URL}/api/v1/book-machine`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            renterEmail: user.email,
            renterName: user.user_metadata?.full_name || 'A Farmer',
            renterPhone: renterProfile?.phone, // 👇 NEW: Send Renter's Phone
            ownerEmail: item.profiles?.email,
            ownerPhone: item.profiles?.phone,
            machineName: item.title,
            date: new Date(bookingTime.start).toDateString(),
            totalCost: totalCost,
          }),
        })
      } catch (e) {
        console.error('Email failed', e)
      }

      toast.dismiss(loadingToast)
      fetchData()
      toast.success(`Booking confirmed! Total: Rs ${totalCost}`)
    }
  }

  const filteredItems = items.filter(item => {
    const matchesType = filterType === 'all' || item.type === filterType
    const matchesSearch = !searchQuery || item.title.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesType && matchesSearch
  })

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (!myLocation) return 0
    const distA = getDistance(myLocation.lat, myLocation.lng, a.lat, a.lng) || 9999
    const distB = getDistance(myLocation.lat, myLocation.lng, b.lat, b.lng) || 9999
    return distA - distB
  })

  const types = ['all', 'tractor', 'harvester', 'tubewell', 'drone']

  return (
    <div className="ks-page">
      <div className="ks-dashboard">
        <div className="ks-dashboard-content">
          {/* Header */}
          <div className="ks-owner-header">
            <div className="ks-owner-header-left">
              <div className="ks-owner-avatar ks-owner-avatar-blue">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
              </div>
              <div>
                <h1 className="ks-owner-title">Equipment Marketplace</h1>
                <p className="ks-owner-subtitle">Browse, compare, and book farming equipment near you</p>
              </div>
            </div>
            <div className="ks-owner-header-actions">
              <button className="ks-btn-outline-green" onClick={() => navigate('/mcp')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></svg>
                Voice Chat
              </button>
              <button className="ks-btn-outline-green" onClick={() => navigate('/store-dashboard')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
                Dashboard
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="ks-tab-bar">
            <button className={`ks-tab-item ${activeTab === 'browse' ? 'active' : ''}`} onClick={() => setActiveTab('browse')}>
              Browse Equipment
            </button>
            <button className={`ks-tab-item ${activeTab === 'map' ? 'active' : ''}`} onClick={() => setActiveTab('map')}>
              Map View
            </button>
            <button className={`ks-tab-item ${activeTab === 'mybookings' ? 'active' : ''}`} onClick={() => setActiveTab('mybookings')}>
              My Bookings
              {myBookings.length > 0 && <span className="ks-tab-badge">{myBookings.length}</span>}
            </button>
          </div>

          {/* === BROWSE TAB === */}
          {activeTab === 'browse' && (
            <>
              {/* Farm location prompt */}
              {!myLocation && (
                <div className="ks-farm-prompt">
                  <div className="ks-farm-prompt-icon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                  </div>
                  <div className="ks-farm-prompt-text">
                    <strong>Pin your farm location to book equipment</strong>
                    <span>Go to the Map tab and click on the map to set your farm location. This is required before you can book any equipment.</span>
                  </div>
                  <button className="ks-btn-green-solid" onClick={() => setActiveTab('map')}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                    Open Map
                  </button>
                </div>
              )}
              {myLocation && (
                <div className="ks-farm-set-badge">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                  <span>{myAddress || `${myLocation.lat.toFixed(4)}, ${myLocation.lng.toFixed(4)}`}</span>
                  <button className="ks-link-btn" onClick={() => setActiveTab('map')}>Change</button>
                </div>
              )}

              {/* Search + Filters */}
              <div className="ks-filter-bar">
                <div className="ks-search-box">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
                  <input
                    className="ks-search-input"
                    placeholder="Search machines..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="ks-filter-chips">
                  {types.map(t => (
                    <button
                      key={t}
                      className={`ks-filter-chip ${filterType === t ? 'active' : ''}`}
                      onClick={() => setFilterType(t)}
                    >
                      {t === 'all' ? 'All Types' : t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
                <div className="ks-view-toggle">
                  <button className={`ks-view-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')} aria-label="Grid view">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
                  </button>
                  <button className={`ks-view-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')} aria-label="List view">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
                  </button>
                </div>
              </div>

              {/* Time Selector */}
              <div className="ks-booking-time-bar-premium">
                <DateTimePicker
                  label="From"
                  value={bookingTime.start}
                  onChange={(v) => setBookingTime({ ...bookingTime, start: v })}
                />
                <div className="ks-time-arrow">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5l7 7-7 7" /></svg>
                </div>
                <DateTimePicker
                  label="To"
                  value={bookingTime.end}
                  onChange={(v) => setBookingTime({ ...bookingTime, end: v })}
                  minDate={bookingTime.start}
                />
                {bookingTime.start && bookingTime.end && (
                  <div className="ks-duration-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                    {(() => {
                      const hrs = (new Date(bookingTime.end) - new Date(bookingTime.start)) / 36e5
                      return hrs > 0 ? `${hrs.toFixed(1)} hrs` : 'Invalid'
                    })()}
                  </div>
                )}
              </div>

              {/* Results count */}
              <div className="ks-results-bar">
                <span className="ks-results-count">{sortedItems.length} machine{sortedItems.length !== 1 ? 's' : ''} found</span>
                {myLocation && <span className="ks-results-sorted">Sorted by distance from your farm</span>}
              </div>

              {/* Equipment Cards */}
              <div className={viewMode === 'grid' ? 'ks-machine-grid' : 'ks-machine-list-view'}>
                {sortedItems.map((item) => {
                  const dist = myLocation ? getDistance(myLocation.lat, myLocation.lng, item.lat, item.lng) : null
                  const status = getStatus(item.id)
                  const total = calculateTotal(item.rate_per_hour)

                  return (
                    <div key={item.id} className={viewMode === 'grid' ? 'ks-rent-card' : 'ks-rent-card ks-rent-card-list'}>
                      {/* Card Image */}
                      <div className="ks-rent-card-img-wrap">
                        <img
                          src={EQUIPMENT_IMAGES[item.type] || EQUIPMENT_IMAGES.tractor}
                          alt={item.type}
                          className="ks-rent-card-img"
                          crossOrigin="anonymous"
                        />
                        <span className={`ks-tag ks-rent-card-status-tag ${status.className}`}>
                          <span className={`ks-status-dot ${status.className === 'ks-tag-green' ? 'ks-dot-green' : 'ks-dot-red'}`} />
                          {status.text}
                        </span>
                      </div>

                      {/* Card Body */}
                      <h4 className="ks-rent-card-name">{item.title}</h4>
                      <div className="ks-rent-card-owner">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                        <span>{item.profiles?.full_name || 'Owner'}</span>
                      </div>

                      <div className="ks-rent-card-details">
                        <div className="ks-rent-detail">
                          <span className="ks-rent-detail-label">Type</span>
                          <span className="ks-rent-detail-value">{item.type}</span>
                        </div>
                        <div className="ks-rent-detail">
                          <span className="ks-rent-detail-label">Rate</span>
                          <span className="ks-rent-detail-value ks-text-green">Rs {item.rate_per_hour}/hr</span>
                        </div>
                        {dist && (
                          <div className="ks-rent-detail">
                            <span className="ks-rent-detail-label">Distance</span>
                            <span className="ks-rent-detail-value">{dist} km</span>
                          </div>
                        )}
                        {total > 0 && (
                          <div className="ks-rent-detail">
                            <span className="ks-rent-detail-label">Est. Total</span>
                            <span className="ks-rent-detail-value ks-text-green-bold">Rs {total}</span>
                          </div>
                        )}
                      </div>

                      {/* --- UPDATED Card Footer --- */}
                      <div className="ks-rent-card-footer">
                        {!myLocation && !status.disabled && (
                          <p className="ks-book-hint">Pin your farm on the map to enable booking</p>
                        )}
                        <button
                          className={`ks-btn ks-btn-full ${status.disabled ? 'ks-btn-gray' : 'ks-btn-green-solid'}`}
                          onClick={() => myLocation ? bookSlot(item) : setActiveTab('map')}
                          disabled={status.disabled}
                          style={status.disabled ? { background: '#9ca3af', cursor: 'not-allowed' } : {}}
                        >
                          {status.disabled
                            ? 'Dates Unavailable'
                            : !myLocation
                              ? 'Set Farm Location First'
                              : (!bookingTime.start || !bookingTime.end)
                                ? 'Select Dates to Book'
                                : `Book for Rs ${total}`}
                        </button>
                      </div>
                    </div>
                  )
                })}
                {sortedItems.length === 0 && (
                  <div className="ks-card ks-card-elevated" style={{ gridColumn: '1 / -1' }}>
                    <div className="ks-empty-state">
                      <div className="ks-empty-icon">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
                      </div>
                      <p className="ks-empty-title">No equipment found</p>
                      <p className="ks-empty-desc">Try adjusting your search or filters.</p>
                    </div>
                  </div>
                )}
              </div>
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
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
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
                      <Marker
                        key={item.id}
                        position={[item.lat, item.lng]}
                        icon={TractorIcon}
                      >
                        <Popup>
                          <div style={{ minWidth: '180px' }}>
                            <strong style={{ fontSize: '0.95rem' }}>{item.title}</strong>
                            <div style={{ color: '#6b7280', fontSize: '0.8rem', marginTop: '4px' }}>{item.type} - Rs {item.rate_per_hour}/hr</div>
                            <div style={{ color: '#6b7280', fontSize: '0.8rem', marginTop: '2px' }}>Owner: {item.profiles?.full_name || 'N/A'}</div>
                            <button
                              onClick={() => { setActiveTab('browse'); }}
                              style={{ marginTop: '8px', padding: '6px 14px', background: '#166534', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer' }}
                            >
                              View & Book
                            </button>
                          </div>
                        </Popup>
                      </Marker>
                    ) : null
                  )}
                </MapContainer>
              </div>
            </div>
          )}

          {/* === MY BOOKINGS TAB === */}
          {activeTab === 'mybookings' && (
            <div className="ks-card ks-card-elevated">
              <div className="ks-card-header">
                <h3 className="ks-card-title">My Booking History</h3>
                <span className="ks-tag ks-tag-blue">{myBookings.length} booking{myBookings.length !== 1 ? 's' : ''}</span>
              </div>
              {myBookings.length > 0 ? (
                <div className="ks-my-bookings-list">
                  {myBookings.map((b) => {
                    const equip = items.find(i => i.id === b.equipment_id)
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
                              {new Date(b.start_time).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                              {' '}
                              {new Date(b.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              {' - '}
                              {new Date(b.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                        <div className="ks-my-booking-right">
                          <span className={`ks-tag ${isActive ? 'ks-tag-green' : 'ks-tag-gray'}`}>
                            {isActive ? 'Active' : 'Completed'}
                          </span>
                          {equip && (
                            <span className="ks-my-booking-cost">Rs {equip.rate_per_hour}/hr</span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="ks-empty-state">
                  <div className="ks-empty-icon">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                  </div>
                  <p className="ks-empty-title">No bookings yet</p>
                  <p className="ks-empty-desc">Browse equipment and make your first booking.</p>
                  <button className="ks-btn ks-btn-green-solid" style={{ marginTop: '16px' }} onClick={() => setActiveTab('browse')}>Browse Equipment</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}