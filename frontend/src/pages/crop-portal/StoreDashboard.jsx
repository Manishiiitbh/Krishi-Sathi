import { useState, useEffect } from 'react';
import { cropSupabase as supabase } from '@/lib/supabaseClient';
import {
  Plus, ShoppingCart, History, Package, Weight, IndianRupee,
  TrendingUp, TrendingDown, Loader2, AlertCircle, ChevronDown, ChevronUp
} from 'lucide-react';

export default function StoreDashboard() {
  const [crops, setCrops] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState('');
  const [price, setPrice] = useState('');
  const [weight, setWeight] = useState('');
  const [purchaseHistory, setPurchaseHistory] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [activeTab, setActiveTab] = useState('listings');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [stats, setStats] = useState({ totalSpent: 0, totalWeight: 0, activeListings: 0, totalOrders: 0 });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    await Promise.all([fetchCrops(), fetchMyListings(), fetchPurchaseHistory()]);
    setLoading(false);
  };

  const fetchCrops = async () => {
    const { data } = await supabase.from('msp_rates').select('*');
    if (data) setCrops(data);
  };

  const fetchMyListings = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data } = await supabase
      .from('store_listings')
      .select(`id, offered_price_per_kg, required_weight_kg, is_active, created_at, msp_rates ( id, crop_name, msp_per_kg )`)
      .eq('store_id', user.id)
      .order('created_at', { ascending: false });

    if (data) {
      setMyListings(data);
      setStats(prev => ({
        ...prev,
        activeListings: data.filter(l => l.is_active && l.required_weight_kg > 0).length
      }));
    }
  };

  const fetchPurchaseHistory = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data } = await supabase
      .from('transactions')
      .select(`
        id, sold_weight_kg, total_earnings, created_at,
        profiles:farmer_id ( name, id ),
        store_listings!inner (
          store_id,
          msp_rates ( crop_name )
        )
      `)
      .eq('store_listings.store_id', user.id)
      .order('created_at', { ascending: false });

    if (data) {
      setPurchaseHistory(data);
      const totalSpent = data.reduce((sum, r) => sum + (r.total_earnings || 0), 0);
      const totalWeight = data.reduce((sum, r) => sum + (r.sold_weight_kg || 0), 0);
      setStats(prev => ({
        ...prev,
        totalSpent,
        totalWeight,
        totalOrders: data.length
      }));
    }
  };

  const createListing = async (e) => {
    e.preventDefault();
    if (!selectedCrop || !price || !weight) return;

    setSubmitting(true);
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase.from('store_listings').insert([{
      store_id: user.id,
      crop_id: parseInt(selectedCrop),
      offered_price_per_kg: parseFloat(price),
      required_weight_kg: parseFloat(weight)
    }]);

    if (error) {
      alert(error.message);
    } else {
      setPrice('');
      setWeight('');
      setSelectedCrop('');
      setShowForm(false);
      await fetchMyListings();
    }
    setSubmitting(false);
  };

  const selectedMsp = crops.find(c => c.id === parseInt(selectedCrop));
  const priceDiff = selectedMsp && price ? parseFloat(price) - selectedMsp.msp_per_kg : null;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: 'var(--color-primary)' }} />
      </div>
    );
  }

  return (
    <div className="container animate-fadeIn" style={{ paddingTop: '32px', paddingBottom: '48px' }}>
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">Buyer Dashboard</h1>
        <p className="page-subtitle">Manage your crop requirements and track purchases from farmers</p>
      </div>

      {/* Stats */}
      <div className="grid-stats">
        <div className="card card-flat" style={{ borderLeft: '3px solid var(--color-primary)' }}>
          <div className="stat-card">
            <span className="stat-label">Active Listings</span>
            <span className="stat-value">{stats.activeListings}</span>
          </div>
        </div>
        <div className="card card-flat" style={{ borderLeft: '3px solid var(--color-accent)' }}>
          <div className="stat-card">
            <span className="stat-label">Total Spent</span>
            <span className="stat-value" style={{ color: 'var(--color-accent)' }}>
              {'\u20B9'}{stats.totalSpent.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
        <div className="card card-flat" style={{ borderLeft: '3px solid #0ea5e9' }}>
          <div className="stat-card">
            <span className="stat-label">Weight Procured</span>
            <span className="stat-value">{stats.totalWeight.toLocaleString('en-IN')} kg</span>
          </div>
        </div>
        <div className="card card-flat" style={{ borderLeft: '3px solid #8b5cf6' }}>
          <div className="stat-card">
            <span className="stat-label">Total Orders</span>
            <span className="stat-value">{stats.totalOrders}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="dashboard-tabs">
        <button
          className={`dashboard-tab ${activeTab === 'listings' ? 'active' : ''}`}
          onClick={() => setActiveTab('listings')}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Package size={15} /> My Listings
          </span>
        </button>
        <button
          className={`dashboard-tab ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <History size={15} /> Purchase History
          </span>
        </button>
      </div>

      {/* Create Listing */}
      {activeTab === 'listings' && (
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">Crop Requirements</h2>
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? <ChevronUp size={16} /> : <Plus size={16} />}
              {showForm ? 'Close' : 'New Requirement'}
            </button>
          </div>

          {/* New Listing Form */}
          {showForm && (
            <div className="card animate-fadeIn" style={{ marginBottom: '24px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', marginBottom: '20px' }}>
                Post a New Crop Requirement
              </h3>
              <form onSubmit={createListing}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="label" htmlFor="crop-select">Select Crop</label>
                    <select
                      id="crop-select"
                      className="select"
                      value={selectedCrop}
                      onChange={e => setSelectedCrop(e.target.value)}
                      required
                    >
                      <option value="">-- Choose a crop --</option>
                      {crops.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.crop_name} (MSP: {'\u20B9'}{c.msp_per_kg}/kg)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="label" htmlFor="offer-price">Your Offered Price ({'\u20B9'}/kg)</label>
                    <input
                      id="offer-price"
                      type="number"
                      className="input"
                      placeholder="e.g. 25"
                      value={price}
                      onChange={e => setPrice(e.target.value)}
                      required
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="form-group">
                    <label className="label" htmlFor="required-weight">Required Weight (kg)</label>
                    <input
                      id="required-weight"
                      type="number"
                      className="input"
                      placeholder="e.g. 500"
                      value={weight}
                      onChange={e => setWeight(e.target.value)}
                      required
                      min="0"
                    />
                  </div>
                </div>

                {/* MSP Comparison Preview */}
                {priceDiff !== null && selectedMsp && (
                  <div
                    className={`listing-msp-comparison ${priceDiff >= 0 ? 'listing-msp-above' : 'listing-msp-below'}`}
                    style={{ marginTop: '8px' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                      {priceDiff >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                      <span>
                        Your offer is {'\u20B9'}{Math.abs(priceDiff).toFixed(2)}/kg
                        {priceDiff >= 0 ? ' above' : ' below'} the government MSP
                        ({'\u20B9'}{selectedMsp.msp_per_kg}/kg)
                      </span>
                    </div>
                  </div>
                )}

                <div className="form-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <ShoppingCart size={16} />}
                    Post Requirement
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Active Listings Grid */}
          {myListings.length > 0 ? (
            <div className="grid-cards">
              {myListings.map(listing => {
                const isActive = listing.is_active && listing.required_weight_kg > 0;
                const mspDiff = listing.offered_price_per_kg - (listing.msp_rates?.msp_per_kg || 0);
                return (
                  <div key={listing.id} className="listing-card">
                    <div className="listing-header">
                      <div className="listing-crop">{listing.msp_rates?.crop_name || 'Unknown'}</div>
                      <span className={`badge ${isActive ? 'badge-success' : 'badge-neutral'}`}>
                        {isActive ? 'Active' : 'Fulfilled'}
                      </span>
                    </div>
                    <div className="listing-details">
                      <div className="listing-detail">
                        <span className="listing-detail-label">Your Price</span>
                        <span className="listing-detail-value">{'\u20B9'}{listing.offered_price_per_kg}/kg</span>
                      </div>
                      <div className="listing-detail">
                        <span className="listing-detail-label">Govt MSP</span>
                        <span className="listing-detail-value">{'\u20B9'}{listing.msp_rates?.msp_per_kg || '—'}/kg</span>
                      </div>
                      <div className="listing-detail">
                        <span className="listing-detail-label">Remaining Need</span>
                        <span className="listing-detail-value">{listing.required_weight_kg} kg</span>
                      </div>
                    </div>
                    <div className={`listing-msp-comparison ${mspDiff >= 0 ? 'listing-msp-above' : 'listing-msp-below'}`}>
                      <span style={{ fontWeight: 600, fontSize: '0.8125rem' }}>
                        {mspDiff >= 0
                          ? `+\u20B9${mspDiff.toFixed(2)} above MSP`
                          : `-\u20B9${Math.abs(mspDiff).toFixed(2)} below MSP`}
                      </span>
                      <div className="msp-bar">
                        <div
                          className="msp-bar-fill"
                          style={{
                            width: `${Math.min(100, Math.max(10, (listing.offered_price_per_kg / (listing.msp_rates?.msp_per_kg || 1)) * 50))}%`,
                            backgroundColor: mspDiff >= 0 ? 'var(--color-success)' : 'var(--color-danger)'
                          }}
                        />
                      </div>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
                      Posted {new Date(listing.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="card empty-state">
              <Package size={40} strokeWidth={1.5} />
              <p style={{ fontWeight: 600, marginBottom: '4px', color: 'var(--color-text-secondary)' }}>No listings yet</p>
              <p>Post your first crop requirement to start procuring from farmers.</p>
            </div>
          )}
        </div>
      )}

      {/* Purchase History Tab */}
      {activeTab === 'history' && (
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">Purchase History</h2>
            <span className="section-count">{purchaseHistory.length} transactions</span>
          </div>

          {purchaseHistory.length > 0 ? (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Farmer</th>
                    <th>Crop</th>
                    <th>Weight</th>
                    <th>Amount Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {purchaseHistory.map(record => (
                    <tr key={record.id}>
                      <td>{new Date(record.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                      <td style={{ fontWeight: 600 }}>
                        {record.profiles?.name || `Farmer (${record.profiles?.id?.substring(0, 6) || '...'})`}
                      </td>
                      <td>{record.store_listings?.msp_rates?.crop_name || 'N/A'}</td>
                      <td>{record.sold_weight_kg} kg</td>
                      <td style={{ fontWeight: 600 }}>{'\u20B9'}{record.total_earnings?.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card empty-state">
              <History size={40} strokeWidth={1.5} />
              <p style={{ fontWeight: 600, marginBottom: '4px', color: 'var(--color-text-secondary)' }}>No purchases yet</p>
              <p>Once farmers sell to your listings, purchases will appear here.</p>
            </div>
          )}
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
