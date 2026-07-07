import { useState, useEffect } from 'react';
import { cropSupabase as supabase } from '@/lib/supabaseClient';
import {
  TrendingUp, TrendingDown, Loader2, ShoppingBag, History,
  IndianRupee, Weight, BarChart3, ArrowUpRight, ArrowDownRight, Scale
} from 'lucide-react';

export default function FarmerDashboard() {
  const [listings, setListings] = useState([]);
  const [history, setHistory] = useState([]);
  const [sellWeight, setSellWeight] = useState({});
  const [sellingId, setSellingId] = useState(null);
  const [plResult, setPlResult] = useState(null);
  const [activeTab, setActiveTab] = useState('market');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalEarnings: 0, totalWeight: 0, avgProfitPct: 0, totalSales: 0 });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    await Promise.all([fetchListings(), fetchHistory()]);
    setLoading(false);
  };

  const fetchListings = async () => {
    const { data } = await supabase
      .from('store_listings')
      .select(`id, offered_price_per_kg, required_weight_kg, msp_rates ( id, crop_name, msp_per_kg )`)
      .eq('is_active', true)
      .gt('required_weight_kg', 0);
    if (data) setListings(data);
  };

  const fetchHistory = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data } = await supabase
      .from('transactions')
      .select(`id, sold_weight_kg, total_earnings, msp_value, created_at, store_listings ( msp_rates ( crop_name ) )`)
      .eq('farmer_id', user.id)
      .order('created_at', { ascending: false });

    if (data) {
      setHistory(data);
      const totalEarnings = data.reduce((sum, r) => sum + (r.total_earnings || 0), 0);
      const totalWeight = data.reduce((sum, r) => sum + (r.sold_weight_kg || 0), 0);
      const totalMspValue = data.reduce((sum, r) => sum + (r.msp_value || 0), 0);
      const avgProfitPct = totalMspValue > 0 ? ((totalEarnings - totalMspValue) / totalMspValue * 100) : 0;
      setStats({ totalEarnings, totalWeight, avgProfitPct, totalSales: data.length });
    }
  };

  const handleSell = async (listing) => {
    const weightToSell = parseFloat(sellWeight[listing.id]);
    if (!weightToSell || weightToSell > listing.required_weight_kg || weightToSell <= 0) {
      alert('Please enter a valid weight within the required range.');
      return;
    }

    setSellingId(listing.id);
    const { data: { user } } = await supabase.auth.getUser();

    const actualEarnings = weightToSell * listing.offered_price_per_kg;
    const mspValue = weightToSell * listing.msp_rates.msp_per_kg;
    const profitOrLoss = actualEarnings - mspValue;

    const { error: txError } = await supabase.from('transactions').insert([{
      farmer_id: user.id,
      listing_id: listing.id,
      sold_weight_kg: weightToSell,
      total_earnings: actualEarnings,
      msp_value: mspValue
    }]);

    if (txError) {
      alert('Error: ' + txError.message);
      setSellingId(null);
      return;
    }

    const newWeight = listing.required_weight_kg - weightToSell;
    await supabase.from('store_listings').update({ required_weight_kg: newWeight }).eq('id', listing.id);

    setPlResult({
      crop: listing.msp_rates.crop_name,
      earnings: actualEarnings,
      mspValue,
      difference: profitOrLoss,
      weight: weightToSell
    });

    setSellWeight(prev => ({ ...prev, [listing.id]: '' }));
    setSellingId(null);
    await Promise.all([fetchListings(), fetchHistory()]);
  };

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
        <h1 className="page-title">Farmer Dashboard</h1>
        <p className="page-subtitle">Browse buyer demands, sell your produce, and track earnings vs MSP</p>
      </div>

      {/* Stats */}
      <div className="grid-stats">
        <div className="card card-flat" style={{ borderLeft: '3px solid var(--color-primary)' }}>
          <div className="stat-card">
            <span className="stat-label">Total Earnings</span>
            <span className="stat-value" style={{ color: 'var(--color-primary)' }}>
              {'\u20B9'}{stats.totalEarnings.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
        <div className="card card-flat" style={{ borderLeft: '3px solid var(--color-accent)' }}>
          <div className="stat-card">
            <span className="stat-label">Weight Sold</span>
            <span className="stat-value">{stats.totalWeight.toLocaleString('en-IN')} kg</span>
          </div>
        </div>
        <div className="card card-flat" style={{ borderLeft: `3px solid ${stats.avgProfitPct >= 0 ? 'var(--color-success)' : 'var(--color-danger)'}` }}>
          <div className="stat-card">
            <span className="stat-label">Avg vs MSP</span>
            <span className="stat-value" style={{ color: stats.avgProfitPct >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
              {stats.avgProfitPct >= 0 ? '+' : ''}{stats.avgProfitPct.toFixed(1)}%
            </span>
          </div>
        </div>
        <div className="card card-flat" style={{ borderLeft: '3px solid #0ea5e9' }}>
          <div className="stat-card">
            <span className="stat-label">Total Sales</span>
            <span className="stat-value">{stats.totalSales}</span>
          </div>
        </div>
      </div>

      {/* P&L Result Alert */}
      {plResult && (
        <div
          className={`alert ${plResult.difference >= 0 ? 'alert-success' : 'alert-warning'} animate-fadeIn`}
          style={{ marginBottom: '24px' }}
        >
          <div style={{ flexShrink: 0, marginTop: '2px' }}>
            {plResult.difference >= 0 ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, marginBottom: '4px' }}>
              Sale Complete: {plResult.weight} kg of {plResult.crop}
            </div>
            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', fontSize: '0.875rem' }}>
              <span>Earned: <strong>{'\u20B9'}{plResult.earnings.toLocaleString('en-IN')}</strong></span>
              <span>MSP Value: {'\u20B9'}{plResult.mspValue.toLocaleString('en-IN')}</span>
              <span style={{ fontWeight: 700 }}>
                {plResult.difference >= 0 ? 'Profit over MSP' : 'Below MSP'}:
                {' '}{'\u20B9'}{Math.abs(plResult.difference).toFixed(2)}
              </span>
            </div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setPlResult(null)}
            aria-label="Dismiss"
            style={{ flexShrink: 0 }}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="dashboard-tabs">
        <button
          className={`dashboard-tab ${activeTab === 'market' ? 'active' : ''}`}
          onClick={() => setActiveTab('market')}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ShoppingBag size={15} /> Market Demands
          </span>
        </button>
        <button
          className={`dashboard-tab ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <History size={15} /> Sales History
          </span>
        </button>
      </div>

      {/* Market Demands Tab */}
      {activeTab === 'market' && (
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">Available Buyer Demands</h2>
            <span className="section-count">{listings.length} active listings</span>
          </div>

          {listings.length > 0 ? (
            <div className="grid-cards">
              {listings.map(listing => {
                const mspDiff = listing.offered_price_per_kg - listing.msp_rates.msp_per_kg;
                const mspPct = ((listing.offered_price_per_kg / listing.msp_rates.msp_per_kg) * 100 - 100).toFixed(1);
                const isAboveMsp = mspDiff >= 0;

                return (
                  <div key={listing.id} className="listing-card">
                    <div className="listing-header">
                      <div className="listing-crop">{listing.msp_rates.crop_name}</div>
                      <span className={`badge ${isAboveMsp ? 'badge-success' : 'badge-danger'}`}>
                        {isAboveMsp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {isAboveMsp ? `+${mspPct}%` : `${mspPct}%`} vs MSP
                      </span>
                    </div>

                    <div className="listing-details">
                      <div className="listing-detail">
                        <span className="listing-detail-label">Buyer Offering</span>
                        <span className="listing-detail-value" style={{ color: 'var(--color-primary)', fontSize: '1rem' }}>
                          {'\u20B9'}{listing.offered_price_per_kg}/kg
                        </span>
                      </div>
                      <div className="listing-detail">
                        <span className="listing-detail-label">Govt MSP</span>
                        <span className="listing-detail-value">{'\u20B9'}{listing.msp_rates.msp_per_kg}/kg</span>
                      </div>
                      <div className="listing-detail">
                        <span className="listing-detail-label">Quantity Needed</span>
                        <span className="listing-detail-value">{listing.required_weight_kg} kg</span>
                      </div>
                    </div>

                    {/* MSP Comparison Visual */}
                    <div className={`listing-msp-comparison ${isAboveMsp ? 'listing-msp-above' : 'listing-msp-below'}`}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                        <Scale size={14} />
                        <span style={{ fontWeight: 600, fontSize: '0.8125rem' }}>MSP Comparison</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', marginBottom: '4px' }}>
                        <span>MSP: {'\u20B9'}{listing.msp_rates.msp_per_kg}</span>
                        <span style={{ fontWeight: 700 }}>
                          Offer: {'\u20B9'}{listing.offered_price_per_kg}
                          {' '}({isAboveMsp ? '+' : ''}{'\u20B9'}{mspDiff.toFixed(2)})
                        </span>
                      </div>
                      <div className="msp-bar">
                        <div
                          className="msp-bar-fill"
                          style={{
                            width: `${Math.min(100, Math.max(10, (listing.offered_price_per_kg / listing.msp_rates.msp_per_kg) * 50))}%`,
                            backgroundColor: isAboveMsp ? 'var(--color-success)' : 'var(--color-danger)'
                          }}
                        />
                      </div>
                    </div>

                    {/* Sell Form */}
                    <div className="listing-sell-form">
                      <input
                        type="number"
                        className="input"
                        placeholder={`Max ${listing.required_weight_kg} kg`}
                        value={sellWeight[listing.id] || ''}
                        onChange={(e) => setSellWeight(prev => ({ ...prev, [listing.id]: e.target.value }))}
                        min="0"
                        max={listing.required_weight_kg}
                      />
                      <button
                        className="btn btn-primary"
                        onClick={() => handleSell(listing)}
                        disabled={sellingId === listing.id}
                      >
                        {sellingId === listing.id ? (
                          <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                        ) : (
                          'Sell'
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="card empty-state">
              <ShoppingBag size={40} strokeWidth={1.5} />
              <p style={{ fontWeight: 600, marginBottom: '4px', color: 'var(--color-text-secondary)' }}>No active demands</p>
              <p>When buyers post crop requirements, they will appear here for you to sell.</p>
            </div>
          )}
        </div>
      )}

      {/* Sales History Tab */}
      {activeTab === 'history' && (
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">Your Sales & P/L History</h2>
            <span className="section-count">{history.length} transactions</span>
          </div>

          {history.length > 0 ? (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Crop</th>
                    <th>Weight</th>
                    <th>Earnings</th>
                    <th>MSP Value</th>
                    <th>P/L vs MSP</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map(record => {
                    const pAndL = record.total_earnings - record.msp_value;
                    const isProfit = pAndL >= 0;
                    return (
                      <tr key={record.id}>
                        <td>{new Date(record.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                        <td style={{ fontWeight: 600 }}>{record.store_listings?.msp_rates?.crop_name || 'N/A'}</td>
                        <td>{record.sold_weight_kg} kg</td>
                        <td style={{ fontWeight: 600 }}>{'\u20B9'}{record.total_earnings?.toLocaleString('en-IN')}</td>
                        <td>{'\u20B9'}{record.msp_value?.toLocaleString('en-IN')}</td>
                        <td>
                          <span
                            className={`badge ${isProfit ? 'badge-success' : 'badge-danger'}`}
                            style={{ fontSize: '0.8125rem' }}
                          >
                            {isProfit ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                            {isProfit ? '+' : '-'}{'\u20B9'}{Math.abs(pAndL).toFixed(2)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card empty-state">
              <History size={40} strokeWidth={1.5} />
              <p style={{ fontWeight: 600, marginBottom: '4px', color: 'var(--color-text-secondary)' }}>No sales yet</p>
              <p>Once you sell produce to a buyer, your transaction history and P/L will appear here.</p>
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
