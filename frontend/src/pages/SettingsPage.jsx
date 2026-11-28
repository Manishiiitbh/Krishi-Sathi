import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Camera, LockKeyhole, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { Avatar } from '@/components/ProfileMenu'
import { useSession } from '@/components/Session'
import { store } from '@/lib/api'
import '@/components/public-pages.css'

async function thumbnail(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024)
    throw new Error('Choose a JPG, PNG or WebP image up to 5 MB.')
  const bitmap = await createImageBitmap(file)
  try {
    const size = Math.min(bitmap.width, bitmap.height)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 240
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#e7f1e4'
    ctx.fillRect(0, 0, 240, 240)
    ctx.drawImage(bitmap, (bitmap.width - size) / 2, (bitmap.height - size) / 2, size, size, 0, 0, 240, 240)
    return canvas.toDataURL('image/jpeg', 0.83)
  } finally {
    bitmap.close()
  }
}

function Profile({ user }) {
  const { updateUser } = useSession()
  const [photo, setPhoto] = useState(user.photo ?? null)
  const [email, setEmail] = useState(user.email)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const fileInput = useRef(null)
  async function choosePhoto(e) {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    setBusy(true)
    setError('')
    try {
      setPhoto(await thumbnail(file))
    } catch (err) {
      setError(err.name === 'Error' ? err.message : 'Could not open this image. Try another photo.')
    } finally {
      setBusy(false)
    }
  }
  async function submit(e) {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.currentTarget))
    body.photo = photo
    setBusy(true)
    setError('')
    const result = await store('profile', 'PATCH', body)
    setBusy(false)
    if (result.error)
      return setError(
        result.error.status === 409
          ? 'Check your email address or reload your account.'
          : result.error.message,
      )
    updateUser(result.data)
    setEmail(result.data.email)
    toast.success('Profile saved')
  }
  return (
    <form onSubmit={submit} className="page-panel grid min-w-0 gap-5 p-6 sm:p-8">
      <h3 className="flex items-center gap-3">
        <UserRound size={21} />
        Personal details
      </h3>
      <div id="photo" className="flex scroll-mt-28 flex-wrap items-center gap-5 border-b border-border pb-6">
        <Avatar photo={photo} size={92} />
        <div>
          <input
            ref={fileInput}
            type="file"
            className="hidden"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Profile photo"
            onChange={choosePhoto}
          />
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              className="flex items-center gap-2 rounded-full bg-[#eaf3e6] px-4 py-2 font-bold text-primary"
              disabled={busy}
              onClick={() => fileInput.current.click()}
            >
              <Camera size={17} />
              {photo ? 'Change photo' : 'Add photo'}
            </button>
            {photo && (
              <button
                type="button"
                className="font-semibold text-red-700"
                disabled={busy}
                onClick={() => setPhoto(null)}
              >
                Remove
              </button>
            )}
          </div>
          <p className="mt-2 text-xs font-normal text-muted-foreground">JPG, PNG or WebP · Up to 5 MB</p>
        </div>
      </div>
      <label>
        Full name
        <input name="full_name" autoComplete="name" required maxLength={100} defaultValue={user.full_name} />
      </label>
      <label>
        Phone number
        <input name="phone" type="tel" autoComplete="tel" required defaultValue={user.phone} />
      </label>
      <label>
        Email address
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      {email.trim().toLowerCase() !== user.email && (
        <label>
          Current password to change email
          <input
            type="password"
            name="current_password"
            autoComplete="current-password"
            required
            minLength={8}
            maxLength={256}
          />
        </label>
      )}
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className="page-button justify-self-start">
        Save changes
      </button>
    </form>
  )
}

function Password() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const { current_password, new_password, confirm } = Object.fromEntries(new FormData(form))
    if (new_password !== confirm) return setError('New passwords do not match.')
    setBusy(true)
    setError('')
    const result = await store('password', 'PATCH', { current_password, new_password })
    setBusy(false)
    if (result.error) return setError(result.error.message)
    form.reset()
    toast.success('Password changed')
  }
  return (
    <form onSubmit={submit} className="page-panel grid min-w-0 gap-5 p-6 sm:p-8">
      <h3 className="flex items-center gap-3">
        <LockKeyhole size={21} />
        Change password
      </h3>
      <p className="font-normal leading-6 text-muted-foreground">
        Use at least 8 characters. Changing your password signs you out of other sessions.
      </p>
      {[
        ['current_password', 'Current password'],
        ['new_password', 'New password'],
        ['confirm', 'Confirm new password'],
      ].map(([name, label]) => (
        <label key={name}>
          {label}
          <input
            name={name}
            type="password"
            required
            minLength={8}
            maxLength={256}
            autoComplete={name === 'current_password' ? 'current-password' : 'new-password'}
          />
        </label>
      ))}
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      <button className="page-button justify-self-start" disabled={busy} type="submit">
        Update password
      </button>
    </form>
  )
}

export default function SettingsPage() {
  const { user } = useSession()
  return (
    <main className="farm-page">
      <div className="ks-width pt-10">
        <Link
          to="/store-dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-primary"
        >
          <ArrowLeft size={16} />
          Dashboard
        </Link>
        <h1 className="!max-w-full !text-4xl">Account settings</h1>
        <div className="mt-7 grid items-start gap-6 text-sm font-semibold md:grid-cols-2 [&_label]:grid [&_label]:gap-2 [&_button:disabled]:opacity-50">
          <Profile key={user.id} user={user} />
          <Password key={'password' + user.id} />
        </div>
      </div>
    </main>
  )
}
