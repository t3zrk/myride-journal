import { ChevronDown, Fuel, House, Moon, Route, Sun, UserRound } from 'lucide-react'
import { useEffect, useRef, useState, type PropsWithChildren } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { SyncIndicator } from '../components/SyncIndicator'
import { ActiveTripTracker } from '../components/ActiveTripTracker'
import { useProfile } from '../hooks/useMyRideData'
import { setAppearance, useAppearance } from '../stores/appearance'
import helmet from '../assets/rider/helmet.webp'

function Motorcycle() {
  return <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="5" cy="16" r="3.5" /><circle cx="19" cy="16" r="3.5" />
    <path d="M5 16l4-6h6l-4 6H5m6 0L7 9H3m16 7L14 5h-3m5 3h3" />
  </svg>
}

const mobile = [
  { to: '/', label: 'Home', icon: House },
  { to: '/trips', label: 'Trips', icon: Route },
  { to: '/garage', label: 'Garage', icon: Motorcycle },
  { to: '/fuel', label: 'Fuel', icon: Fuel },
  { to: '/profile', label: 'Profile', icon: UserRound },
]
const pages = { '/': 'Overview', '/trips': 'Trips', '/garage': 'Garage', '/fuel': 'Fuel', '/expenses': 'Expenses' }

function RiderMenu() {
  const { data: profile } = useProfile()
  const [open, setOpen] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    function dismiss(event: Event) {
      if (!container.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])

  return (
    <div className="relative" ref={container} onKeyDown={event => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus() }
    }}>
      <button ref={trigger} className="account-trigger" aria-label="Rider menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <img src={profile?.photoDataUrl || helmet} alt="" />
        <span>{profile?.name?.trim().split(/\s+/)[0] || 'Rider'}</span>
        <ChevronDown size={16} />
      </button>
      {open && <nav className="account-panel" aria-label="Rider pages" onClick={() => setOpen(false)}>
        <NavLink to="/profile">Rider profile</NavLink>
        <NavLink to="/expenses" className="mobile-only">Expenses</NavLink>
        <NavLink to="/achievements">Achievements</NavLink>
        <NavLink to="/settings">Settings</NavLink>
      </nav>}
    </div>
  )
}

export function AppShell({ children }: PropsWithChildren) {
  const { pathname } = useLocation()
  const { dark } = useAppearance()
  return (
    <div className="rider-app">
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink to="/" className="wordmark" aria-label="MyRide home">MYRIDE
            <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.1">
              <rect x="1.5" y="1.5" width="25" height="25" rx="2"/>
              <path d="M6 22V7l4 5 4-5v15m4 0V6h4v8h-4l5 8M5 17h5" />
            </svg>
          </NavLink>
          <aside aria-label="Primary navigation" className="desktop-nav">
            <nav aria-label="Main pages">{Object.entries(pages).map(([to,label]) =>
              <NavLink key={to} end={to === '/'} to={to}>{label}</NavLink>)}</nav>
          </aside>
          <div className="top-tools">
            <button type="button" className="theme-toggle" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              onClick={() => setAppearance(dark ? 'light' : 'dark')}>
              {dark ? <Sun /> : <Moon />}
            </button>
            <RiderMenu key={pathname} />
          </div>
        </div>
      </header>
      <ActiveTripTracker />
      <main className={pathname === '/' ? 'page home' : 'page journal-pages'}>{children}</main>
      <footer className="journal-footer"><NavLink to="/achievements">Achievements</NavLink><NavLink to="/settings">Settings</NavLink><SyncIndicator /></footer>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {mobile.map(({to,label,icon:Icon}) => <NavLink key={to} to={to} end={to === '/'}>
          <Icon size={21} aria-hidden="true" />{label}
        </NavLink>)}
      </nav>
    </div>
  )
}
