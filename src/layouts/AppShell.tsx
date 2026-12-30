import { Bike, CircleDollarSign, Fuel, Gauge, House, MapPin, Menu, Route, Settings, UserRound, X } from 'lucide-react'
import type { PropsWithChildren } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { SyncIndicator } from '../components/SyncIndicator'
import { ActiveTripTracker } from '../components/ActiveTripTracker'
import patch from '../assets/rider/patch.webp'
import { Button } from '../components/ui/Button'
import { useUiStore } from '../stores/uiStore'
import { cn } from '../utils/cn'

const mobileNavItems = [
  { to: '/', label: 'Today', icon: Gauge },
  { to: '/trips', label: 'Trips', icon: MapPin },
  { to: '/garage', label: 'Garage', icon: Bike },
  { to: '/expenses', label: 'Costs', icon: CircleDollarSign },
  { to: '/profile', label: 'Profile', icon: UserRound },
]

const desktopNavItems = [
  { to: '/', label: 'Overview', icon: House },
  { to: '/trips', label: 'Trips', icon: MapPin },
  { to: '/garage', label: 'Garage', icon: Bike },
  { to: '/fuel', label: 'Fuel', icon: Fuel },
  { to: '/expenses', label: 'Expenses', icon: CircleDollarSign },
  { to: '/profile', label: 'Rider profile', icon: UserRound },
  { to: '/settings', label: 'Settings', icon: Settings },
]

function pageLabel(pathname: string) {
  if (pathname === '/') return 'Overview'
  if (pathname.startsWith('/trips')) return pathname.includes('/replay') ? 'Journey replay' : 'Journeys'
  if (pathname.startsWith('/garage')) return 'Garage'
  if (pathname.startsWith('/fuel')) return 'Fuel journal'
  if (pathname.startsWith('/expenses')) return 'Riding costs'
  if (pathname.startsWith('/settings')) return 'Settings'
  if (pathname.startsWith('/achievements')) return 'Milestones'
  if (pathname.startsWith('/profile')) return 'Rider profile'
  return 'MyRide'
}

export function AppShell({ children }: PropsWithChildren) {
  const { pathname } = useLocation()
  const sidebarOpen = useUiStore((state) => state.sidebarOpen)
  const setSidebarOpen = useUiStore((state) => state.setSidebarOpen)

  return (
    <div className={cn('rider-app min-h-svh text-stone-950', pathname === '/' ? 'rider-home' : 'journal-pages')}>
      <aside
        className={cn(
          'rider-sidebar fixed inset-y-0 left-0 z-40 flex w-[15rem] flex-col overflow-y-auto border-r border-white/10 px-4 py-7 text-white shadow-2xl transition-transform duration-200 lg:translate-x-0 lg:shadow-none',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Primary navigation"
      >
        <div className="flex items-start justify-between gap-4 px-1">
          <NavLink to="/" className="rider-brand" onClick={() => setSidebarOpen(false)}>
            <svg viewBox="0 0 142 58" aria-hidden="true">
              <path fill="currentColor" d="M2 42 29 16 40 24 61 1 84 22 94 16 123 38 94 25 83 32 62 13 53 25 47 24 39 34 29 24Z" />
              <path fill="currentColor" d="M35 56C50 37 115 47 124 31C123 47 73 43 63 56Z" />
              <path fill="#e76b23" fillRule="evenodd" d="M126 37Q112 21 112 15a14 14 0 1 1 28 0Q140 22 126 37M126 9a6 6 0 1 0 0 12 6 6 0 1 0 0-12" />
            </svg>
            <span>MyRide</span>
          </NavLink>
          <Button variant="ghost" className="h-10 min-h-10 px-2 text-white hover:bg-white/10 hover:text-white lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X size={20} />
          </Button>
        </div>

        <nav className="mt-6 grid gap-1" aria-label="Main pages">
          {desktopNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => cn(
                'group flex min-h-12 items-center gap-3 rounded-r-md border-l-2 border-transparent px-3 text-sm font-semibold text-[#c1cbb8] transition duration-150 hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300',
                isActive && 'rider-nav-active',
              )}
            >
              <item.icon className="opacity-70 transition group-hover:opacity-100" size={21} aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <NavLink className="rider-patch" to="/achievements" onClick={() => setSidebarOpen(false)} aria-label="Rider achievements">
          <img src={patch} alt="" width="237" height="237" />
        </NavLink>
      </aside>

      {sidebarOpen ? <button className="fixed inset-0 z-30 bg-stone-950/35 backdrop-blur-[2px] lg:hidden" aria-label="Close menu" onClick={() => setSidebarOpen(false)} /> : null}

      <div className="rider-content lg:pl-[15rem]">
        <header className="rider-topbar sticky top-0 z-20 grid min-h-16 grid-cols-[auto_1fr_auto] items-center gap-3 border-b border-stone-300/60 px-4 backdrop-blur-xl md:px-7 lg:grid-cols-[1fr_auto] lg:px-9">
          <Button variant="ghost" className="h-10 min-h-10 px-2 lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu size={21} />
          </Button>
          <div className="min-w-0">
            <p className="flex items-center gap-2.5 truncate text-[10px] font-bold uppercase tracking-[0.15em] text-stone-500"><Route size={14} className="hidden text-[#a8492c] sm:block" aria-hidden="true" /><span>MyRide <span className="mx-1 text-stone-400">/</span> <span className="text-stone-800">{pageLabel(pathname)}</span></span></p>
          </div>
          {pathname !== '/' && <SyncIndicator />}
        </header>

        <ActiveTripTracker />

        <main className="mx-auto min-h-[calc(100svh-4rem)] w-full max-w-[90rem] px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-6 md:px-7 md:pt-8 lg:px-9 lg:pb-14 lg:pt-9">
          {children}
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-stone-200 bg-[#fffdf9]/94 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_rgb(26_24_23/0.07)] backdrop-blur-xl lg:hidden" aria-label="Mobile navigation">
          {mobileNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => cn(
                'relative flex min-h-16 flex-col items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-[0.04em] text-stone-600 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-teal-800',
                isActive && 'text-teal-900 after:absolute after:inset-x-5 after:top-0 after:h-0.5 after:rounded-full after:bg-teal-900',
              )}
            >
              <item.icon size={19} aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
