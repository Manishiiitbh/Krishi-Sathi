import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { House, UserRound, ChevronDown, LayoutDashboard, Settings, LogOut, Camera } from 'lucide-react'
import { useSession } from './Session'

export function Avatar({ photo, size = 40 }) {
  return (
    <span
      className="inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-[#dfeddf] text-[#13683e] ring-1 ring-[#13683e]/15"
      style={{ width: size, height: size }}
    >
      {photo ? (
        <img src={photo} className="size-full object-cover" alt="" />
      ) : (
        <UserRound size={size * 0.57} aria-hidden="true" />
      )}
    </span>
  )
}

export function ProfileMenu({ onOpen }) {
  const { user, logout } = useSession()
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const trigger = useRef(null)
  useEffect(() => {
    if (!open) return
    function close(e) {
      if (!root.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
    }
  }, [open])
  return (
    <div
      ref={root}
      className="relative z-40 text-sm font-semibold text-[#103d2c]"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpen(false)
          trigger.current.focus()
        }
      }}
    >
      <button
        ref={trigger}
        className="flex cursor-pointer items-center gap-2 rounded-full"
        aria-expanded={open}
        aria-label={'Account menu for ' + user.full_name}
        onClick={() => {
          if (!open) onOpen?.()
          setOpen(!open)
        }}
      >
        <span className="relative flex">
          <Avatar photo={user.photo} />
          <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-white bg-emerald-600" />
        </span>
        <span className="hidden max-w-24 truncate xl:block">{user.full_name.split(' ')[0]}</span>
        <ChevronDown size={15} />
      </button>
      {open && (
        <div
          className="ks-profile-dropdown absolute top-full right-0 mt-3 w-[min(280px,90vw)] rounded-2xl border border-border bg-white p-2 text-sm shadow-xl"
          onClick={() => setOpen(false)}
        >
          <div className="mb-1 border-b border-border p-3">
            <p className="truncate font-bold">{user.full_name}</p>
            <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
          </div>
          {[
            [House, 'Home', '/'],
            [LayoutDashboard, 'Dashboard', '/store-dashboard'],
            [Camera, user.photo ? 'Change photo' : 'Add photo', '/settings#photo'],
            [Settings, 'Settings', '/settings'],
          ].map(([Icon, label, url]) => (
            <Link className="flex items-center gap-3 rounded-xl p-3 hover:bg-secondary" key={url} to={url}>
              <Icon size={17} />
              {label}
            </Link>
          ))}
          <button
            onClick={logout}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-3 text-red-700 hover:bg-red-50"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}
