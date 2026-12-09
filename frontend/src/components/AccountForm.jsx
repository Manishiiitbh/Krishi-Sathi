import { useEffect, useRef, useState } from 'react'
import { Navigate, Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  Sprout,
  Store,
  User,
  Wheat,
} from 'lucide-react'
import { useSession } from './Session'
import './account.css'

function Field({ label, name, icon: Icon, children, ...props }) {
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <div className="ks-entry">
        <Icon aria-hidden="true" size={18} />
        <input id={name} name={name} required {...props} />
        {children}
      </div>
    </div>
  )
}

export default function AccountForm(props) {
  const { user, updateUser } = useSession()
  const { state } = useLocation()
  const [params] = useSearchParams()
  const signup = params.get('tab') === 'signup'
  const destination = (account) =>
    !props.crop && state?.from === '/store-dashboard/sell-crops' && account.account_type === 'farmer'
      ? state.from
      : props.destination(account)
  if (!props.crop && user) return <Navigate to={destination(user)} replace />
  return (
    <Account
      updateUser={updateUser}
      key={signup ? 'signup' : 'signin'}
      signup={signup}
      {...props}
      destination={destination}
    />
  )
}

function Account({ updateUser, crop, signup, api, destination }) {
  const navigate = useNavigate()
  const { pathname, state } = useLocation()
  const [role, setRole] = useState('farmer')
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const active = useRef(false)
  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
    }
  }, [])
  const roles = [
    ['farmer', 'Farmer', Sprout],
    ['business', 'Business', Store],
  ]
  async function submit(event) {
    event.preventDefault()
    if (loading) return
    const body = Object.fromEntries(new FormData(event.currentTarget))
    setLoading(true)
    setError('')
    const result = await api(signup ? 'register' : 'login', 'POST', body)
    if (!crop && result.data) updateUser(result.data)
    if (!active.current) return
    if (result.error) {
      setLoading(false)
      setError(result.error.message)
      return
    }
    navigate(destination(result.data), { replace: true })
  }

  return (
    <main className="ks-account">
      <div className="ks-account-wrap">
        <button
          type="button"
          className="ks-account-back"
          onClick={() => {
            if (window.history.state?.idx > 0) navigate(-1)
            else navigate('/', { replace: true })
          }}
        >
          <ArrowLeft size={18} /> Back
        </button>
        <div className="ks-account-card">
          <div className="ks-account-photo">
            <img src={crop ? '/images/harvester.jpg' : '/images/hero-farmer.jpg'} alt="" />
            <div>
              <p>
                {crop ? 'Buy direct.' : 'Smarter farming.'}
                <br />
                <em>{crop ? 'Source locally.' : 'Better harvests.'}</em>
              </p>
              <span>
                {crop
                  ? 'Post your crop requirements, set a price and track purchases from farmers.'
                  : 'Check mandi prices, book equipment and get advice for your crops.'}
              </span>
            </div>
          </div>
          <section className="ks-account-body">
            <div className="ks-account-label">
              <Wheat size={18} />
              {crop ? 'Merchant portal' : 'Krishi Sathi'}
            </div>
            <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
            <p>
              {crop
                ? signup
                  ? 'Create a merchant account to buy crops directly from farmers.'
                  : 'Sign in to manage your crop offers and purchases.'
                : signup
                  ? 'Choose how you’ll use Krishi Sathi.'
                  : 'Sign in to open your farming dashboard.'}
            </p>
            <form onSubmit={submit} aria-busy={loading}>
              {signup && !crop && (
                <fieldset>
                  <legend>Account type</legend>
                  <div className="ks-role-options">
                    {roles.map(([id, label, Icon]) => (
                      <label key={id}>
                        <input
                          type="radio"
                          name="account_type"
                          value={id}
                          checked={role === id}
                          onChange={() => setRole(id)}
                        />
                        <Icon size={19} aria-hidden="true" />
                        {label}
                        {role === id && <Check size={16} aria-hidden="true" />}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              {signup && !crop && (
                <>
                  {role === 'business' && (
                    <div>
                      <label htmlFor="business_type">Business type</label>
                      <select className="ks-entry" name="business_type" id="business_type" required>
                        <option value="tractor">Equipment rentals</option>
                        <option value="store">Farm supply store</option>
                      </select>
                    </div>
                  )}
                  <div className="ks-profile">
                    <Field
                      name="full_name"
                      label="Full name"
                      icon={User}
                      autoComplete="name"
                      placeholder="Your name"
                      maxLength={100}
                      pattern=".*\S.*"
                    />
                    <Field
                      name="phone"
                      label="Phone number"
                      icon={Phone}
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </>
              )}
              <Field
                name="email"
                label="Email address"
                icon={Mail}
                type="email"
                autoComplete="username"
                placeholder="you@example.com"
                maxLength={254}
              />
              <Field
                name="password"
                label="Password"
                icon={LockKeyhole}
                type={visible ? 'text' : 'password'}
                autoComplete={signup ? 'new-password' : 'current-password'}
                placeholder={signup ? 'At least 8 characters' : 'Enter your password'}
                minLength={8}
                maxLength={256}
              >
                <button
                  type="button"
                  aria-label={visible ? 'Hide password' : 'Show password'}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </Field>
              {error && <p role="alert">{error}</p>}
              <button type="submit" className="ks-account-submit" disabled={loading}>
                {loading ? 'Please wait…' : signup ? 'Create account' : 'Sign in'} <ArrowRight size={18} />
              </button>
            </form>
            <p className="ks-switch">
              {signup ? 'Already have an account?' : 'Don’t have an account?'}{' '}
              <Link replace state={state} to={signup ? pathname : pathname + '?tab=signup'}>
                {signup ? 'Sign in' : 'Sign up'}
              </Link>
            </p>
            {crop && (
              <p className="ks-switch">
                Selling your harvest? <Link to="/store-dashboard/sell-crops">Open farmer dashboard</Link>
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
