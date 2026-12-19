import { usePickupSync } from './usePickupSync'
import { LocationField, LocationLink, PickupDetails, RequestList } from './Pickup'
import { Clock3 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import {
  ClipboardList,
  Copy,
  History,
  House,
  IndianRupee,
  Loader2,
  LogOut,
  PackageCheck,
  RefreshCw,
  Search,
  Store,
  Weight,
  Wheat,
  X,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { cropApi } from '@/lib/api'
import { MarketBanner, MarketEmpty, MarketTabs, rupees } from '@/components/store/MarketPanel'
import './merchant.css'

const kg = (n) => n.toLocaleString('en-IN') + ' kg'
const date = (value) => new Date(value).toLocaleDateString('en-IN', { dateStyle: 'medium' })
const statusOf = (item) => (!item.required_weight_kg ? 'Fulfilled' : item.is_active ? 'Open' : 'Closed')
const cropName = (item) => item.msp_rates?.crop_name || item.store_listings?.msp_rates?.crop_name || 'Crop'
const comparison = (price, msp) =>
  price === msp ? 'At MSP' : rupees(Math.abs(price - msp)) + (price > msp ? ' above MSP' : ' below MSP')

function RequirementDialog({ draft, crops, onDismiss, onSuccess }) {
  const ref = useRef(null)
  const { item, closing, locating } = draft
  const [location, setLocation] = useState(item?.store_location || draft.previous || null)
  const [cropId, setCropId] = useState(item?.crop_id ?? '')
  const [price, setPrice] = useState(item?.offered_price_per_kg ?? '')
  const [weight, setWeight] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const crop = crops.find((c) => String(c.id) === String(cropId))
  const budget = Math.round((Math.round(price * 100) * Math.round(weight * 1000)) / 1000) / 100

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  async function submit(e) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    const result = closing
      ? await cropApi('listings/' + item.id + '/close', 'POST', {
          required_weight_kg: item.required_weight_kg,
        })
      : locating
        ? await cropApi('listings/' + item.id + '/location', 'POST', { store_location: location })
        : await cropApi('listings', 'POST', {
            store_location: location,
            crop_id: crop.id,
            offered_price_per_kg: Number(price),
            required_weight_kg: Number(weight),
          })
    if (result.error) {
      setError(result.error.message)
      setBusy(false)
      return
    }
    onSuccess(result.data)
  }

  return (
    <dialog
      ref={ref}
      className="merchant-dialog"
      aria-labelledby="requirement-title"
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) onDismiss()
      }}
    >
      <form onSubmit={submit}>
        <div className="merchant-row">
          <h2 id="requirement-title">
            {closing ? 'Close requirement?' : locating ? 'Add store location' : 'New requirement'}
          </h2>
          <button type="button" aria-label="Dismiss" disabled={busy} onClick={onDismiss}>
            <X size={20} />
          </button>
        </div>
        {closing ? (
          <p>
            Farmers will no longer be able to sell the remaining{' '}
            <strong>
              {kg(item.required_weight_kg)} of {cropName(item)}
            </strong>{' '}
            against this offer. Pending requests will expire. Previous purchases stay in your history.
          </p>
        ) : locating ? (
          <LocationField merchant value={location} onChange={setLocation} />
        ) : (
          <>
            <label htmlFor="crop-select">Crop</label>
            <select id="crop-select" required value={cropId} onChange={(e) => setCropId(e.target.value)}>
              <option value="">Choose a crop</option>
              {crops.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.crop_name}
                </option>
              ))}
            </select>
            <div className="merchant-inputs">
              <div>
                <label htmlFor="offer-price">Offer (₹/kg)</label>
                <input
                  id="offer-price"
                  type="number"
                  placeholder="e.g. 30"
                  min="0.01"
                  step="0.01"
                  max="1000000"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="required-weight">Quantity (kg)</label>
                <input
                  id="required-weight"
                  type="number"
                  placeholder="e.g. 500"
                  min="0.001"
                  step="0.001"
                  max="1000000"
                  required
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>
            </div>
            <div className="merchant-estimate" aria-live="polite">
              <div className="merchant-row">
                <span>Reference MSP</span>
                <strong>{crop ? rupees(crop.msp_per_kg) + '/kg' : '—'}</strong>
              </div>
              {crop && price > 0 && <p>{comparison(Number(price), crop.msp_per_kg)}</p>}
              <div className="merchant-row">
                <span>Estimated total</span>
                <strong>{weight > 0 && price > 0 ? rupees(budget) : '—'}</strong>
              </div>
            </div>
            <LocationField merchant value={location} onChange={setLocation} />
            <p>Review each pickup before approving the purchase.</p>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" disabled={busy} onClick={onDismiss}>
            Cancel
          </button>
          <button
            type="submit"
            className="market-primary"
            disabled={busy || (!closing && (!location || (!locating && !crop)))}
          >
            {busy
              ? 'Saving…'
              : closing
                ? 'Close requirement'
                : locating
                  ? 'Save location'
                  : 'Post requirement'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}

function Requirement({ item, bought, edit }) {
  const remaining = item.required_weight_kg
  const total = remaining + bought
  const status = statusOf(item)
  const msp = item.msp_rates.msp_per_kg
  return (
    <article className="crop-offer">
      <div className="offer-heading">
        <Wheat size={20} />
        <h3>{cropName(item)}</h3>
        <span data-status={status}>{status}</span>
      </div>
      <div className="market-price">
        {rupees(item.offered_price_per_kg)}
        <small> / kg</small>
      </div>
      <p>
        MSP {rupees(msp)}/kg · {comparison(item.offered_price_per_kg, msp)}
      </p>
      <div className="merchant-row">
        <strong>{kg(bought)} purchased</strong>
        <small>of {kg(total)}</small>
      </div>
      <progress value={bought} max={total} aria-label={'Quantity purchased for ' + cropName(item)} />
      <div className="merchant-row">
        <span>
          {kg(remaining)} {status === 'Closed' ? 'unfilled' : 'remaining'}
        </span>
        <small>{date(item.created_at)}</small>
      </div>
      {item.store_location ? (
        <LocationLink point={item.store_location} />
      ) : (
        status === 'Open' && (
          <button className="market-link" onClick={() => edit({ item, locating: true })}>
            Add store location
          </button>
        )
      )}
      <div className="merchant-row">
        <button onClick={() => edit({ item })}>
          <Copy size={15} />
          Use again
        </button>
        {status === 'Open' && <button onClick={() => edit({ item, closing: true })}>Close offer</button>}
      </div>
    </article>
  )
}

export default function MerchantDashboard() {
  const user = useOutletContext()
  const navigate = useNavigate()
  const [data, setData] = useState({ crops: [], listings: [], history: [], requests: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('listings')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [draft, setDraft] = useState(null)
  const request = useRef(0)

  usePickupSync(() => load(true), loading || !!draft)
  async function load(quiet = false) {
    const id = ++request.current
    if (!quiet) setLoading(true)
    if (!quiet) setError('')
    const responses = await Promise.all(
      ['rates', 'listings', 'transactions', 'requests'].map((path) => cropApi(path)),
    )
    if (id !== request.current) return
    const failure = responses.find((r) => r.error)?.error
    if (failure?.status === 401) return navigate('/crop-portal', { replace: true })
    if (failure && quiet) return
    setError('')
    if (failure) setError(failure.message)
    else
      setData({
        crops: responses[0].data,
        listings: responses[1].data,
        history: responses[2].data,
        requests: responses[3].data,
      })
    setLoading(false)
  }
  useEffect(() => {
    load()
    return () => {
      request.current++
    }
  }, [])
  async function logout() {
    const result = await cropApi('logout', 'POST')
    if (result.error) return toast.error(result.error.message)
    navigate('/crop-portal', { replace: true })
  }
  function reset() {
    setFilter('')
    setQuery('')
  }
  function updated(item) {
    toast.success(
      cropName(item) +
        (draft.closing ? ' requirement closed' : draft.locating ? ' location saved' : ' requirement posted'),
    )
    setDraft(null)
    setTab('listings')
    reset()
    load()
  }
  async function decide({ id, status }) {
    const result = await cropApi('requests/' + id + '/decision', 'POST', { status })
    if (result.error) toast.error(result.error.message)
    else
      toast.success(
        status === 'approved' ? 'Purchase approved. Pickup details are in Purchases.' : 'Pickup declined',
      )
    await load()
  }
  const { crops, listings, history, requests } = data
  const purchased = new Map()
  let spent = 0,
    grams = 0
  for (const tx of history) {
    const quantity = Math.round(tx.sold_weight_kg * 1000)
    purchased.set(tx.listing_id, (purchased.get(tx.listing_id) || 0) + quantity)
    grams += quantity
    spent += Math.round(tx.total_earnings * 100)
  }
  const stats = [
    [ClipboardList, 'Open requirements', listings.filter((l) => statusOf(l) === 'Open').length],
    [Weight, 'Quantity purchased', kg(grams / 1000)],
    [IndianRupee, 'Purchase value', rupees(spent / 100)],
    [PackageCheck, 'Purchases', history.length],
  ]
  const buying = tab === 'listings'
  const rows = buying ? listings : history
  const visible = rows.filter(
    (r) =>
      (!buying || !filter || statusOf(r) === filter) &&
      cropName(r).toLowerCase().includes(query.trim().toLowerCase()),
  )
  const create = () => setDraft({ previous: listings.find((l) => l.store_location)?.store_location })
  return (
    <div className="merchant">
      <header>
        <div className="merchant-width">
          <Link to="/" className="ks-brand">
            <span />
            Krishi Sathi
          </Link>
          <span className="merchant-email">{user.email}</span>
          <Link to="/" aria-label="Home">
            <House size={17} />
            <span>Home</span>
          </Link>
          <button onClick={logout}>
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </header>
      <main className="merchant-width market-panel">
        <h1 className="sr-only">Merchant dashboard</h1>
        <MarketBanner
          icon={Store}
          image="hero-vegetables"
          label="Merchant portal"
          title="Buy crops from farmers"
          action={!loading && !error && crops.length ? 'New requirement' : null}
          onAction={create}
        >
          Post requirements and approve pickups after checking farm distances.
        </MarketBanner>
        <div className="market-stats">
          {stats.map(([Icon, label, value]) => (
            <div key={label}>
              <span>
                <Icon size={20} />
              </span>
              <div>
                <small>{label}</small>
                <strong>{loading || error ? '—' : value}</strong>
              </div>
            </div>
          ))}
        </div>
        <MarketTabs
          active={tab}
          onChange={(next) => {
            setTab(next)
            reset()
          }}
          items={[
            ['listings', ClipboardList, 'Requirements'],
            ['requests', Clock3, 'Requests (' + requests.filter((r) => r.status === 'pending').length + ')'],
            ['history', History, 'Purchases'],
          ]}
        >
          <button className="market-link" disabled={loading} onClick={() => load()}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </MarketTabs>
        {loading ? (
          <div className="market-loading" role="status">
            <Loader2 className="animate-spin" />
            Updating purchases…
          </div>
        ) : error ? (
          <MarketEmpty
            icon={RefreshCw}
            title="Couldn’t load purchases"
            action="Retry"
            onAction={() => load()}
          >
            {error}
          </MarketEmpty>
        ) : tab === 'requests' ? (
          <RequestList items={requests} onDecision={decide} />
        ) : !rows.length ? (
          <MarketEmpty
            icon={buying ? Wheat : History}
            title={buying ? 'No requirements yet' : 'No purchases yet'}
            action={buying ? 'New requirement' : 'View requirements'}
            onAction={buying ? create : () => setTab('listings')}
          >
            {buying
              ? 'Choose a crop, set your price per kg and tell farmers how much you need.'
              : 'Purchases appear here when you approve pickup requests.'}
          </MarketEmpty>
        ) : (
          <>
            <div className="market-tools">
              <strong aria-live="polite">
                {visible.length} {buying ? 'requirement' : 'purchase'}
                {visible.length === 1 ? '' : 's'}
              </strong>
              <label>
                <Search size={16} />
                <input
                  type="search"
                  aria-label="Search by crop"
                  placeholder="Search by crop"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              {buying && (
                <select
                  value={filter}
                  aria-label="Requirement status"
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="">All statuses</option>
                  {['Open', 'Fulfilled', 'Closed'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              )}
            </div>
            {!visible.length ? (
              <MarketEmpty icon={Search} title="No matches" action="Clear filters" onAction={reset}>
                Try another crop or clear your filters.
              </MarketEmpty>
            ) : buying ? (
              <div className="market-grid">
                {visible.map((item) => (
                  <Requirement
                    key={item.id}
                    item={item}
                    bought={(purchased.get(item.id) || 0) / 1000}
                    edit={setDraft}
                  />
                ))}
              </div>
            ) : (
              <div className="sale-history">
                {visible.map((tx) => (
                  <article key={tx.id}>
                    <div>
                      <strong>
                        {cropName(tx)} · {kg(tx.sold_weight_kg)}
                      </strong>
                      <small>{date(tx.created_at)}</small>
                    </div>
                    {tx.farm_location && <PickupDetails item={tx} />}
                    <div>{tx.profiles?.name || 'Farmer'}</div>
                    <span>{rupees(tx.total_earnings)}</span>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
        {draft && (
          <RequirementDialog
            draft={draft}
            crops={crops}
            onDismiss={() => setDraft(null)}
            onSuccess={updated}
          />
        )}
      </main>
    </div>
  )
}
