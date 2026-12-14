import { useState, useEffect } from 'react'
import { store } from '@/lib/api'
import {
  Wheat,
  ShoppingBag,
  History,
  IndianRupee,
  Weight,
  Scale,
  ReceiptText,
  Loader2,
  RefreshCw,
  CheckCircle2,
  X,
} from 'lucide-react'
import { MarketBanner, MarketTabs, MarketEmpty, rupees } from '@/components/store/MarketPanel'
import toast from 'react-hot-toast'

export default function FarmerDashboard() {
  const [crop, setCrop] = useState('')
  const [sort, setSort] = useState('recent')
  const [listings, setListings] = useState([])
  const [history, setHistory] = useState([])
  const [sellWeight, setSellWeight] = useState({})
  const [sellingId, setSellingId] = useState(null)
  const [plResult, setPlResult] = useState(null)
  const [activeTab, setActiveTab] = useState('market')
  const [loadError, setLoadError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ totalEarnings: 0, totalWeight: 0, avgProfitPct: 0, totalSales: 0 })

  useEffect(() => {
    loadAll()
  }, [])

  const loadAll = async () => {
    setLoadError(null)
    setLoading(true)
    await Promise.all([fetchListings(), fetchHistory()])
    setLoading(false)
  }

  const fetchListings = async () => {
    const { data, error } = await store('crops/listings')
    if (error) setLoadError(error.message)
    if (data) setListings(data)
  }

  const fetchHistory = async () => {
    const { data, error } = await store('crops/transactions')
    if (error) setLoadError(error.message)
    if (data) {
      setHistory(data)
      const totalEarnings = data.reduce((sum, r) => sum + (r.total_earnings || 0), 0)
      const totalWeight = data.reduce((sum, r) => sum + (r.sold_weight_kg || 0), 0)
      const totalMspValue = data.reduce((sum, r) => sum + (r.msp_value || 0), 0)
      const avgProfitPct = totalMspValue > 0 ? ((totalEarnings - totalMspValue) / totalMspValue) * 100 : 0
      setStats({ totalEarnings, totalWeight, avgProfitPct, totalSales: data.length })
    }
  }

  const handleSell = async (listing) => {
    const weightToSell = parseFloat(sellWeight[listing.id])
    if (!weightToSell || weightToSell > listing.required_weight_kg || weightToSell <= 0) {
      toast.error('Please enter a valid weight within the required range.')
      return
    }

    setSellingId(listing.id)
    const { data, error: txError } = await store('crops/transactions', 'POST', {
      listing_id: listing.id,
      sold_weight_kg: weightToSell,
    })
    if (txError) {
      toast.error('Error: ' + txError.message)
      setSellingId(null)
      return
    }

    const { total_earnings: actualEarnings, msp_value: mspValue } = data
    const profitOrLoss = actualEarnings - mspValue
    setPlResult({
      crop: listing.msp_rates.crop_name,
      earnings: actualEarnings,
      mspValue,
      difference: profitOrLoss,
      weight: weightToSell,
    })

    setSellWeight((prev) => ({ ...prev, [listing.id]: '' }))
    setSellingId(null)
    await Promise.all([fetchListings(), fetchHistory()])
  }

  const crops = [...new Set(listings.map((item) => item.msp_rates.crop_name))].sort()
  const selected = crops.includes(crop) ? crop : ''
  const offers = listings.filter((item) => !selected || item.msp_rates.crop_name === selected)
  if (sort === 'price') offers.sort((a, b) => b.offered_price_per_kg - a.offered_price_per_kg)
  if (sort === 'weight') offers.sort((a, b) => b.required_weight_kg - a.required_weight_kg)
  const comparison = stats.totalSales
    ? (stats.avgProfitPct > 0 ? '+' : '') + stats.avgProfitPct.toFixed(1) + '%'
    : '—'
  return (
    <div className="market-panel">
      <MarketBanner image="fresh-produce" icon={Wheat} label="Crop marketplace" title="Sell your harvest">
        Compare merchant offers with the minimum support price (MSP) and track your sales.
      </MarketBanner>
      <div className="market-stats">
        {[
          [IndianRupee, 'Total earnings', rupees(stats.totalEarnings)],
          [Weight, 'Weight sold', stats.totalWeight.toLocaleString('en-IN') + ' kg'],
          [Scale, 'Earnings vs MSP', comparison],
          [ReceiptText, 'Sales completed', stats.totalSales],
        ].map(([Icon, label, value]) => (
          <div key={label}>
            <span>
              <Icon size={20} />
            </span>
            <div>
              <small>{label}</small>
              <strong>{loading ? '…' : value}</strong>
            </div>
          </div>
        ))}
      </div>
      {plResult && (
        <div role="status" className="market-receipt">
          <CheckCircle2 size={21} />
          <div>
            <strong>
              Sold {plResult.weight} kg of {plResult.crop} for {rupees(plResult.earnings)}
            </strong>
            <p>
              MSP value {rupees(plResult.mspValue)} ·{' '}
              {plResult.difference === 0
                ? 'At MSP'
                : rupees(Math.abs(plResult.difference)) +
                  (plResult.difference > 0 ? ' above MSP' : ' below MSP')}
            </p>
          </div>
          <button aria-label="Dismiss" onClick={() => setPlResult(null)}>
            <X size={18} />
          </button>
        </div>
      )}
      <MarketTabs
        items={[
          ['market', ShoppingBag, 'Merchant offers'],
          ['history', History, 'Sales history'],
        ]}
        active={activeTab}
        onChange={setActiveTab}
      >
        <button className="market-link" disabled={loading || !!sellingId} onClick={loadAll}>
          <RefreshCw size={15} /> Refresh
        </button>
      </MarketTabs>
      {loading ? (
        <div className="market-loading" role="status">
          <Loader2 className="animate-spin" />
          Updating market…
        </div>
      ) : loadError ? (
        <MarketEmpty icon={RefreshCw} title="Couldn’t load sales" action="Retry" onAction={loadAll}>
          {loadError}
        </MarketEmpty>
      ) : activeTab === 'market' ? (
        listings.length ? (
          <>
            <div className="market-tools">
              <strong aria-live="polite">
                {offers.length} open {offers.length === 1 ? 'offer' : 'offers'}
              </strong>
              <select aria-label="Filter by crop" value={selected} onChange={(e) => setCrop(e.target.value)}>
                <option value="">All crops</option>
                {crops.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
              <select aria-label="Sort offers" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="recent">Newest first</option>
                <option value="price">Highest price</option>
                <option value="weight">Largest quantity</option>
              </select>
            </div>
            <div className="market-grid">
              {offers.map((item) => {
                const {
                  id,
                  required_weight_kg: max,
                  offered_price_per_kg: rate,
                  msp_rates: { crop_name: name, msp_per_kg: msp },
                } = item
                const weight = Number(sellWeight[id])
                const valid =
                  weight > 0 && weight <= max && Number.isInteger(Number((weight * 1000).toFixed(8)))
                const earnings = Math.round((Math.round(rate * 100) * Math.round(weight * 1000)) / 1000) / 100
                return (
                  <article key={id} className="crop-offer">
                    <div className="offer-heading">
                      <Wheat size={21} />
                      <h3>{name}</h3>
                      <span className={rate < msp ? 'below' : ''}>
                        {rate === msp
                          ? 'At MSP'
                          : Math.abs((rate / msp - 1) * 100).toFixed(1) +
                            (rate > msp ? '% above MSP' : '% below MSP')}
                      </span>
                    </div>
                    <div className="market-price">
                      {rupees(rate)}
                      <small> / kg</small>
                    </div>
                    <dl>
                      <div>
                        <dt>MSP per kg</dt>
                        <dd>{rupees(msp)}</dd>
                      </div>
                      <div>
                        <dt>Quantity needed</dt>
                        <dd>{max.toLocaleString('en-IN')} kg</dd>
                      </div>
                    </dl>
                    <form
                      className="listing-sell-form"
                      onSubmit={(e) => {
                        e.preventDefault()
                        if (valid && !sellingId) handleSell(item)
                      }}
                    >
                      <label htmlFor={'kg-' + id}>Weight to sell (kg)</label>
                      <div>
                        <input
                          id={'kg-' + id}
                          required
                          type="number"
                          step="0.001"
                          min="0.001"
                          max={max}
                          value={sellWeight[id] || ''}
                          onChange={(e) => setSellWeight((prev) => ({ ...prev, [id]: e.target.value }))}
                          placeholder={'Max ' + max + ' kg'}
                        />
                        <button className="market-primary" disabled={!!sellingId || !valid}>
                          {sellingId === id ? 'Selling…' : 'Sell'}
                        </button>
                      </div>
                      <output>
                        {valid
                          ? 'Estimated earnings ' + rupees(earnings)
                          : weight > max
                            ? 'Only ' + max + ' kg needed'
                            : 'Enter a weight to see your earnings'}
                      </output>
                    </form>
                  </article>
                )
              })}
            </div>
          </>
        ) : (
          <MarketEmpty icon={ShoppingBag} title="No open offers yet">
            New purchase requests will appear here when merchants post them.
          </MarketEmpty>
        )
      ) : history.length ? (
        <div className="sale-history">
          {history.map((record) => {
            const diff = record.total_earnings - record.msp_value
            return (
              <article key={record.id}>
                <div>
                  <strong>
                    {record.store_listings?.msp_rates?.crop_name} · {record.sold_weight_kg} kg
                  </strong>
                  <small>
                    {new Date(record.created_at).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </small>
                </div>
                <div>
                  <strong>{rupees(record.total_earnings)}</strong>
                  <small>MSP value {rupees(record.msp_value)}</small>
                </div>
                <span className={diff < 0 ? 'below' : ''}>
                  {diff === 0 ? 'At MSP' : rupees(Math.abs(diff)) + (diff > 0 ? ' above MSP' : ' below MSP')}
                </span>
              </article>
            )
          })}
        </div>
      ) : (
        <MarketEmpty
          icon={History}
          title="No sales yet"
          action="Browse offers"
          onAction={() => setActiveTab('market')}
        >
          Your completed sales and earnings will appear here.
        </MarketEmpty>
      )}
    </div>
  )
}
