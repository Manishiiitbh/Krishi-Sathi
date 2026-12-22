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
  MailCheck,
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

function Password({ name = 'password', label = 'Password', fresh = false }) {
  const [visible, setVisible] = useState(false)
  return (
    <Field
      name={name}
      label={label}
      icon={LockKeyhole}
      type={visible ? 'text' : 'password'}
      autoComplete={fresh ? 'new-password' : 'current-password'}
      placeholder={
        name === 'confirm'
          ? 'Repeat your new password'
          : fresh
            ? 'At least 8 characters'
            : 'Enter your password'
      }
      minLength={8}
      maxLength={256}
    >
      <button
        type="button"
        aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()}
        onClick={() => setVisible(!visible)}
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </Field>
  )
}

function Verification({ challenge, recovery, loading, error, submit, resend, edit }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const elapsed = Math.floor((now - challenge.sentAt) / 1000)
  const wait = challenge.resendAfter - elapsed
  const expired = elapsed >= challenge.expiresIn
  return (
    <>
      <MailCheck className="ks-code-icon" size={52} aria-hidden="true" />
      <h1>Check your email</h1>
      <p role="status">
        {recovery ? 'If an account exists, we sent a reset code to' : 'We sent a verification code to'}{' '}
        <strong>{challenge.email}</strong>. The code expires in 10 minutes.
      </p>
      <form onSubmit={submit} aria-busy={loading}>
        <div>
          <label htmlFor="code">6-digit code</label>
          <input
            className="ks-code"
            type="text"
            id="code"
            name="code"
            autoFocus
            required
            autoComplete="one-time-code"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            placeholder="000000"
            onInput={(e) => {
              e.target.value = e.target.value.replace(/[^0-9]/g, '')
            }}
          />
        </div>
        {recovery && (
          <>
            <Password fresh label="New password" />
            <Password fresh name="confirm" label="Confirm password" />
          </>
        )}
        {(expired || error) && <p role="alert">{error || 'Your code expired. Request a new one below.'}</p>}
        <button className="ks-account-submit" type="submit" disabled={loading || expired}>
          {loading ? 'Please wait…' : recovery ? 'Reset password' : 'Verify and create account'}{' '}
          <ArrowRight size={18} />
        </button>
        <div className="ks-code-links">
          <button type="button" disabled={loading} onClick={edit}>
            Edit email
          </button>
          <button type="button" disabled={loading || wait > 0} onClick={resend}>
            {wait > 0 ? 'Resend in ' + wait + 's' : 'Resend code'}
          </button>
        </div>
      </form>
    </>
  )
}

export default function AccountForm(props) {
  const { user, updateUser } = useSession()
  const { state, pathname } = useLocation()
  const recovery = pathname.endsWith('/forgot-password')
  const [params] = useSearchParams()
  const signup = !recovery && params.get('tab') === 'signup'
  const destination = (account) =>
    !props.crop && state?.from === '/store-dashboard/sell-crops' && account.account_type === 'farmer'
      ? state.from
      : props.destination(account)
  if (!props.crop && user) return <Navigate to={destination(user)} replace />
  return (
    <Account
      updateUser={updateUser}
      recovery={recovery}
      key={recovery ? 'recovery' : signup ? 'signup' : 'signin'}
      signup={signup}
      {...props}
      destination={destination}
    />
  )
}

function Account({ updateUser, crop, signup, recovery, api, destination }) {
  const navigate = useNavigate()
  const { pathname, state } = useLocation()
  const [role, setRole] = useState('farmer')
  const form = useRef(null)
  const [challenge, setChallenge] = useState(null)
  const [complete, setComplete] = useState(false)
  const login = crop ? '/crop-portal' : '/auth'
  function edit() {
    setChallenge(null)
    setError('')
  }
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
  async function send(path, body) {
    if (loading) return
    setLoading(true)
    setError('')
    const { data, error } = await api(path, 'POST', body)
    if (!active.current) return
    setLoading(false)
    if (error) return setError(error.message)
    if (path === 'forgot-password' || path === 'register') {
      setChallenge({ ...data, email: body.email, sentAt: Date.now() })
      return
    }
    if (path === 'reset-password') {
      setChallenge(null)
      setComplete(true)
      return
    }
    if (!crop) updateUser(data)
    navigate(destination(data), { replace: true })
  }
  function requestCodeOrLogin(event) {
    event?.preventDefault()
    const body = Object.fromEntries(new FormData(form.current))
    send(recovery ? 'forgot-password' : signup ? 'register' : 'login', body)
  }
  function verify(event) {
    event.preventDefault()
    const { code, password, confirm } = Object.fromEntries(new FormData(event.currentTarget))
    if (recovery && password !== confirm)
      return setError('The passwords don’t match. Please enter them again.')
    const { email, challengeId } = challenge
    send(recovery ? 'reset-password' : 'verify-registration', { email, challengeId, code, password })
  }

  return (
    <main className="ks-account">
      <div className="ks-account-wrap">
        <button
          type="button"
          className="ks-account-back"
          disabled={loading}
          onClick={() => {
            if (challenge) return edit()
            if (recovery) return navigate(login, { replace: true, state })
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
            {complete && (
              <div role="status">
                <Check className="ks-code-icon" size={52} />
                <h1>Password updated</h1>
                <p>You can now sign in with your new password.</p>
                <Link className="ks-account-submit" replace state={state} to={login}>
                  Back to sign in <ArrowRight size={18} />
                </Link>
              </div>
            )}
            {challenge && (
              <Verification
                key={challenge.challengeId}
                challenge={challenge}
                loading={loading}
                recovery={recovery}
                error={error}
                edit={edit}
                resend={() => requestCodeOrLogin()}
                submit={verify}
              />
            )}
            <div hidden={!!challenge || complete}>
              <h1>{recovery ? 'Forgot your password?' : signup ? 'Create your account' : 'Welcome back'}</h1>
              <p>
                {recovery
                  ? 'Enter your account email to receive a six-digit password reset code.'
                  : crop
                    ? signup
                      ? 'Create a merchant account to buy crops directly from farmers.'
                      : 'Sign in to manage your crop offers and purchases.'
                    : signup
                      ? 'Choose how you’ll use Krishi Sathi.'
                      : 'Sign in to open your farming dashboard.'}
              </p>
              <form ref={form} onSubmit={requestCodeOrLogin} aria-busy={loading}>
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
                {!recovery && <Password fresh={signup} />}
                {!signup && !recovery && (
                  <Link
                    className="ks-forgot"
                    state={state}
                    to={crop ? '/crop-portal/forgot-password' : '/forgot-password'}
                  >
                    Forgot password?
                  </Link>
                )}
                {error && <p role="alert">{error}</p>}
                <button type="submit" className="ks-account-submit" disabled={loading}>
                  {loading
                    ? 'Please wait…'
                    : recovery
                      ? 'Send reset code'
                      : signup
                        ? 'Send verification code'
                        : 'Sign in'}{' '}
                  <ArrowRight size={18} />
                </button>
              </form>
              <p className="ks-switch">
                {recovery
                  ? 'Remember your password?'
                  : signup
                    ? 'Already have an account?'
                    : 'Don’t have an account?'}{' '}
                <Link
                  replace
                  state={state}
                  to={recovery ? login : signup ? pathname : pathname + '?tab=signup'}
                >
                  {signup || recovery ? 'Sign in' : 'Sign up'}
                </Link>
              </p>
              {crop && !recovery && (
                <p className="ks-switch">
                  Selling your harvest? <Link to="/store-dashboard/sell-crops">Open farmer dashboard</Link>
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
