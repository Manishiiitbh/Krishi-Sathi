import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import toast from 'react-hot-toast'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import { useNavigate } from 'react-router-dom'
import LocateButton from '@/components/store/LocateButton'
import { reverseGeocode } from '@/lib/geocode'

import L from 'leaflet'
import iconImg from 'leaflet/dist/images/marker-icon.png'
import iconShadow from 'leaflet/dist/images/marker-shadow.png'

let DefaultIcon = L.icon({
  iconUrl: iconImg,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})
L.Marker.prototype.options.icon = DefaultIcon

const EQUIPMENT_IMAGES = {
  tractor: '/images/tractor.jpg',
  harvester: '/images/harvester.jpg',
  tubewell: '/images/tubewell.jpg',
  drone: '/images/drone.jpg',
}

const EQUIPMENT_TYPES = [
  { value: 'tractor', label: 'Tractor' },
  { value: 'harvester', label: 'Harvester' },
  { value: 'tubewell', label: 'Tubewell' },
  { value: 'drone', label: 'Drone' },
]

function LocationLabel({ lat, lng }) {
  const [addr, setAddr] = useState('')
  useEffect(() => {
    reverseGeocode(lat, lng).then(setAddr)
  }, [lat, lng])
  return (
    <div className="ks-machine-meta-item">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
      <span>{addr || 'Loading...'}</span>
    </div>
  )
}

export default function EquipmentLister() {
  const navigate = useNavigate()
  const [equipment, setEquipment] = useState([])
  const [bookings, setBookings] = useState([])
  const [form, setForm] = useState({ title: '', type: 'tractor', rate: '', description: '' })
  const [position, setPosition] = useState({ lat: 21.1458, lng: 79.0882 })
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [positionAddress, setPositionAddress] = useState('')

  const pinPosition = async (latlng) => {
    setPosition(latlng)
    toast.success('Location pinned!')
    const addr = await reverseGeocode(latlng.lat, latlng.lng)
    setPositionAddress(addr)
  }

  function LocationMarker() {
    useMapEvents({
      click(e) {
        pinPosition(e.latlng)
      },
    })
    return position === null ? null : <Marker position={position} />
  }

  useEffect(() => {
    fetchData()
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const latlng = { lat: pos.coords.latitude, lng: pos.coords.longitude }
      setPosition(latlng)
      const addr = await reverseGeocode(latlng.lat, latlng.lng)
      setPositionAddress(addr)
    })
  }, [])

  const fetchData = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data: equipData } = await supabase
      .from('equipment')
      .select('*')
      .eq('owner_id', user.id)

    if (equipData) setEquipment(equipData)

    const { data: bookingData } = await supabase.from('bookings').select(`
        *,
        profiles:renter_id ( full_name, email ),
        equipment:equipment_id ( title )
      `)

    if (bookingData && equipData) {
      const myIds = equipData.map((e) => e.id)
      const myOrders = bookingData.filter((b) => myIds.includes(b.equipment_id))
      setBookings(myOrders)
    }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    setLoading(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const { error } = await supabase.from('equipment').insert([
      {
        title: form.title,
        type: form.type,
        rate_per_hour: parseInt(form.rate),
        owner_id: user.id,
        lat: position.lat,
        lng: position.lng,
      },
    ])

    setLoading(false)
    if (error) toast.error(error.message)
    else {
      toast.success('Equipment listed successfully!')
      setForm({ title: '', type: 'tractor', rate: '', description: '' })
      fetchData()
      setActiveTab('overview')
    }
  }

  const handleDelete = async (id) => {
    const { error } = await supabase.from('equipment').delete().eq('id', id)
    if (error) toast.error(error.message)
    else {
      toast.success('Equipment removed')
      setDeleteConfirm(null)
      fetchData()
    }
  }

  const totalRevenue = bookings.length * 500
  const pendingBookings = bookings.filter(b => new Date(b.end_time) > new Date()).length

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'add', label: 'Add Machine' },
    { id: 'bookings', label: 'Bookings' },
    { id: 'machines', label: 'My Machines' },
  ]

  return (
    <div className="ks-page">
      <div className="ks-dashboard">
        <div className="ks-dashboard-content">
          {/* Header */}
          <div className="ks-owner-header">
            <div className="ks-owner-header-left">
              <div className="ks-owner-avatar">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </div>
              <div>
                <h1 className="ks-owner-title">Owner Dashboard</h1>
                <p className="ks-owner-subtitle">Manage your equipment, bookings, and earnings</p>
              </div>
            </div>
            <div className="ks-owner-header-actions">
              <button className="ks-btn-outline-green" onClick={() => navigate('/store-dashboard')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                Dashboard
              </button>
              <button className="ks-btn ks-btn-green-solid" onClick={() => setActiveTab('add')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
                Add Machine
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="ks-tab-bar">
            {tabs.map(tab => (
              <button
                key={tab.id}
                className={`ks-tab-item ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
                {tab.id === 'bookings' && bookings.length > 0 && (
                  <span className="ks-tab-badge">{bookings.length}</span>
                )}
              </button>
            ))}
          </div>

          {/* === OVERVIEW TAB === */}
          {activeTab === 'overview' && (
            <>
              {/* Stats Row */}
              <div className="ks-stats-row">
                <div className="ks-stat-card">
                  <div className="ks-stat-icon ks-stat-icon-green">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
                  </div>
                  <div className="ks-stat-info">
                    <span className="ks-stat-label">Total Machines</span>
                    <span className="ks-stat-value">{equipment.length}</span>
                  </div>
                </div>
                <div className="ks-stat-card">
                  <div className="ks-stat-icon ks-stat-icon-blue">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  </div>
                  <div className="ks-stat-info">
                    <span className="ks-stat-label">Total Bookings</span>
                    <span className="ks-stat-value">{bookings.length}</span>
                  </div>
                </div>
                <div className="ks-stat-card">
                  <div className="ks-stat-icon ks-stat-icon-amber">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  </div>
                  <div className="ks-stat-info">
                    <span className="ks-stat-label">Active Bookings</span>
                    <span className="ks-stat-value">{pendingBookings}</span>
                  </div>
                </div>
                <div className="ks-stat-card">
                  <div className="ks-stat-icon ks-stat-icon-emerald">
                    <span style={{ fontSize: '1.3rem', fontWeight: 800 }}>{'Rs'}</span>
                  </div>
                  <div className="ks-stat-info">
                    <span className="ks-stat-label">Est. Revenue</span>
                    <span className="ks-stat-value">Rs {totalRevenue.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions + Recent */}
              <div className="ks-overview-grid">
                <div className="ks-card ks-card-elevated">
                  <div className="ks-card-header">
                    <h3 className="ks-card-title">Recent Bookings</h3>
                    {bookings.length > 0 && (
                      <button className="ks-link-btn" onClick={() => setActiveTab('bookings')}>View all</button>
                    )}
                  </div>
                  {bookings.length > 0 ? (
                    <div className="ks-booking-list">
                      {bookings.slice(0, 5).map((b) => (
                        <div key={b.id} className="ks-booking-item">
                          <div className="ks-booking-item-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                          </div>
                          <div className="ks-booking-item-info">
                            <span className="ks-booking-item-name">{b.profiles?.full_name || 'Anonymous Farmer'}</span>
                            <span className="ks-booking-item-detail">{b.equipment?.title} - {new Date(b.start_time).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                          </div>
                          <div className="ks-booking-item-actions">
                            <span className={`ks-tag ${new Date(b.end_time) > new Date() ? 'ks-tag-green' : 'ks-tag-gray'}`}>
                              {new Date(b.end_time) > new Date() ? 'Active' : 'Completed'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="ks-empty-state">
                      <div className="ks-empty-icon">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      </div>
                      <p className="ks-empty-title">No bookings yet</p>
                      <p className="ks-empty-desc">When farmers book your equipment, they will appear here.</p>
                    </div>
                  )}
                </div>

                <div className="ks-card ks-card-elevated">
                  <div className="ks-card-header">
                    <h3 className="ks-card-title">My Machines</h3>
                    {equipment.length > 0 && (
                      <button className="ks-link-btn" onClick={() => setActiveTab('machines')}>View all</button>
                    )}
                  </div>
                  {equipment.length > 0 ? (
                    <div className="ks-mini-machine-list">
                      {equipment.slice(0, 4).map((item) => (
                        <div key={item.id} className="ks-mini-machine-item">
                          <div className="ks-mini-machine-icon ks-mini-machine-icon-img">
                            <img src={EQUIPMENT_IMAGES[item.type] || EQUIPMENT_IMAGES.tractor} alt={item.type} className="ks-mini-img" crossOrigin="anonymous" />
                          </div>
                          <div className="ks-mini-machine-info">
                            <span className="ks-mini-machine-name">{item.title}</span>
                            <span className="ks-mini-machine-type">{item.type}</span>
                          </div>
                          <span className="ks-mini-machine-rate">Rs {item.rate_per_hour}/hr</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="ks-empty-state">
                      <div className="ks-empty-icon">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="7" cy="17" r="3"/><circle cx="18" cy="15" r="4"/><path d="M5 17H3v-4l2-5h8l2 5v4h-2"/><path d="M14 17h-1"/><path d="M10 9V6l5-1v4"/></svg>
                      </div>
                      <p className="ks-empty-title">No machines listed</p>
                      <p className="ks-empty-desc">Add your first machine to start earning.</p>
                      <button className="ks-btn ks-btn-green-solid" style={{ marginTop: '16px' }} onClick={() => setActiveTab('add')}>Add Machine</button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* === ADD MACHINE TAB === */}
          {activeTab === 'add' && (
            <div className="ks-add-machine-layout">
              <div className="ks-card ks-card-elevated">
                <h3 className="ks-card-title" style={{ marginBottom: '4px' }}>List New Equipment</h3>
                <p className="ks-card-subtitle">Fill in the details and pin the location on the map.</p>

                <form onSubmit={handleAdd} className="ks-add-form">
                  <div className="ks-form-field">
                    <label className="ks-form-label">Machine Name</label>
                    <div className="ks-input-icon-wrap">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
                      <input
                        className="ks-field-input"
                        value={form.title}
                        placeholder="e.g. John Deere 5310"
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="ks-form-two-col">
                    <div className="ks-form-field">
                      <label className="ks-form-label">Equipment Type</label>
                      <div className="ks-type-grid">
                        {EQUIPMENT_TYPES.map(t => (
                          <button
                            type="button"
                            key={t.value}
                            className={`ks-type-btn-img ${form.type === t.value ? 'active' : ''}`}
                            onClick={() => setForm({ ...form, type: t.value })}
                          >
                            <img src={EQUIPMENT_IMAGES[t.value]} alt={t.label} className="ks-type-btn-image" crossOrigin="anonymous" />
                            <span>{t.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="ks-form-field">
                      <label className="ks-form-label">Rate per Hour (Rs)</label>
                      <div className="ks-input-icon-wrap">
                        <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#6b7280', lineHeight: 1 }}>{'Rs'}</span>
                        <input
                          className="ks-field-input"
                          type="number"
                          value={form.rate}
                          placeholder="500"
                          onChange={(e) => setForm({ ...form, rate: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="ks-form-field">
                    <label className="ks-form-label">Pin Equipment Location</label>
                    <p className="ks-form-hint">Click on the map or use the locate button to set the parking location of your equipment.</p>
                    <div className="ks-map-container" style={{ height: '320px', position: 'relative' }}>
                      <MapContainer
                        center={[position.lat, position.lng]}
                        zoom={position.lat !== 21.1458 ? 14 : 5}
                        scrollWheelZoom={false}
                        style={{ height: '100%', width: '100%' }}
                      >
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <LocationMarker />
                        <LocateButton />
                      </MapContainer>
                    </div>
                    {position && (
                      <div className="ks-location-badge">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                        {positionAddress || `${position.lat.toFixed(4)}, ${position.lng.toFixed(4)}`}
                      </div>
                    )}
                  </div>

                  <button className="ks-btn ks-btn-green-solid ks-btn-full ks-btn-lg" disabled={loading}>
                    {loading ? (
                      <>
                        <span className="ks-spinner" />
                        Publishing...
                      </>
                    ) : (
                      <>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
                        Publish Listing
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* === BOOKINGS TAB === */}
          {activeTab === 'bookings' && (
            <div className="ks-card ks-card-elevated">
              <div className="ks-card-header">
                <h3 className="ks-card-title">All Bookings</h3>
                <span className="ks-tag ks-tag-blue">{bookings.length} total</span>
              </div>
              {bookings.length > 0 ? (
                <div className="ks-table-wrapper">
                  <table className="ks-table ks-table-premium">
                    <thead>
                      <tr>
                        <th>Farmer</th>
                        <th>Machine</th>
                        <th>Date</th>
                        <th>Time Slot</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => {
                        const isActive = new Date(b.end_time) > new Date()
                        return (
                          <tr key={b.id}>
                            <td>
                              <div className="ks-table-user">
                                <div className="ks-table-avatar">
                                  {(b.profiles?.full_name || 'A').charAt(0)}
                                </div>
                                <div>
                                  <div className="ks-table-name">{b.profiles?.full_name || 'Anonymous'}</div>
                                  <div className="ks-table-email">{b.profiles?.email || ''}</div>
                                </div>
                              </div>
                            </td>
                            <td><span className="ks-table-machine">{b.equipment?.title}</span></td>
                            <td>{new Date(b.start_time).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                            <td>
                              <span className="ks-table-time">
                                {new Date(b.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                {' - '}
                                {new Date(b.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </td>
                            <td>
                              <span className={`ks-tag ${isActive ? 'ks-tag-green' : 'ks-tag-gray'}`}>
                                {isActive ? 'Active' : 'Completed'}
                              </span>
                            </td>
                            <td>
                              <button
                                className="ks-btn ks-btn-sm ks-btn-whatsapp"
                                onClick={() =>
                                  window.open(
                                    `https://wa.me/919876543210?text=Hello ${b.profiles?.full_name}, confirming your booking for ${b.equipment?.title}.`,
                                    '_blank'
                                  )
                                }
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                                WhatsApp
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="ks-empty-state">
                  <div className="ks-empty-icon">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  </div>
                  <p className="ks-empty-title">No bookings yet</p>
                  <p className="ks-empty-desc">When farmers book your equipment, their requests will appear here.</p>
                </div>
              )}
            </div>
          )}

          {/* === MACHINES TAB === */}
          {activeTab === 'machines' && (
            <>
              <div className="ks-machines-header">
                <h3 className="ks-card-title">{equipment.length} Machine{equipment.length !== 1 ? 's' : ''} Listed</h3>
                <button className="ks-btn ks-btn-green-solid" onClick={() => setActiveTab('add')}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
                  Add New
                </button>
              </div>
              <div className="ks-machine-grid">
                {equipment.map((item) => (
                  <div key={item.id} className="ks-machine-card-premium">
                    <div className="ks-machine-card-img-wrap">
                      <img
                        src={EQUIPMENT_IMAGES[item.type] || EQUIPMENT_IMAGES.tractor}
                        alt={item.type}
                        className="ks-machine-card-img"
                        crossOrigin="anonymous"
                      />
                      <span className="ks-tag ks-tag-green ks-machine-card-tag">{item.type}</span>
                    </div>
                    <h4 className="ks-machine-card-name">{item.title}</h4>
                    <div className="ks-machine-card-meta">
                      <div className="ks-machine-meta-item">
                        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#6b7280' }}>{'Rs'}</span>
                        <span>Rs {item.rate_per_hour}/hr</span>
                      </div>
                      {item.lat && (
                        <LocationLabel lat={item.lat} lng={item.lng} />
                      )}
                    </div>
                    <div className="ks-machine-card-actions">
                      {deleteConfirm === item.id ? (
                        <div className="ks-confirm-row">
                          <span className="ks-confirm-text">Delete?</span>
                          <button className="ks-btn ks-btn-sm ks-btn-danger" onClick={() => handleDelete(item.id)}>Yes</button>
                          <button className="ks-btn ks-btn-sm ks-btn-secondary" onClick={() => setDeleteConfirm(null)}>No</button>
                        </div>
                      ) : (
                        <button className="ks-btn-icon-danger" onClick={() => setDeleteConfirm(item.id)} aria-label="Delete">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {equipment.length === 0 && (
                  <div className="ks-card ks-card-elevated" style={{ gridColumn: '1 / -1' }}>
                    <div className="ks-empty-state">
                      <div className="ks-empty-icon">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="7" cy="17" r="3"/><circle cx="18" cy="15" r="4"/><path d="M5 17H3v-4l2-5h8l2 5v4h-2"/><path d="M14 17h-1"/><path d="M10 9V6l5-1v4"/></svg>
                      </div>
                      <p className="ks-empty-title">No machines listed yet</p>
                      <p className="ks-empty-desc">Add your first machine to start earning.</p>
                      <button className="ks-btn ks-btn-green-solid" style={{ marginTop: '16px' }} onClick={() => setActiveTab('add')}>Add Machine</button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
