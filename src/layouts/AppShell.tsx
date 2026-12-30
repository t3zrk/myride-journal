import { Bike, CircleDollarSign, Fuel, Gauge, Menu, Route, Settings, UserRound, Warehouse, X } from 'lucide-react'
import type { PropsWithChildren } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { SyncIndicator } from '../components/SyncIndicator'
import { ActiveTripTracker } from '../components/ActiveTripTracker'
import { RiderMark } from '../components/RiderArtwork'
import { Button } from '../components/ui/Button'
import { useUiStore } from '../stores/uiStore'
import { cn } from '../utils/cn'

const mobileNavItems = [
  { to: '/', label: 'Today', icon: Gauge },
  { to: '/trips', label: 'Trips', icon: Bike },
  { to: '/garage', label: 'Garage', icon: Warehouse },
  { to: '/expenses', label: 'Costs', icon: CircleDollarSign },
  { to: '/profile', label: 'Profile', icon: UserRound },
]

const desktopNavItems = [
  { to: '/', label: 'Overview', icon: Gauge },
  { to: '/trips', label: 'Trips', icon: Bike },
  { to: '/garage', label: 'Garage', icon: Warehouse },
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
    <div className="rider-app min-h-svh text-stone-950">
      <aside
        className={cn(
          'rider-sidebar fixed inset-y-0 left-0 z-40 flex w-[15rem] flex-col overflow-y-auto border-r border-white/10 px-4 py-7 text-white shadow-2xl transition-transform duration-200 lg:translate-x-0 lg:shadow-none',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Primary navigation"
      >
        <div className="flex items-start justify-between gap-4 px-1">
          <NavLink to="/" className="flex items-center gap-3" onClick={() => setSidebarOpen(false)}>
            <span className="rider-brand-mark shrink-0"><RiderMark /></span>
            <span>
              <span className="rider-wordmark block text-white">MyRide</span>
              <span className="mt-2 block text-[8px] font-bold uppercase tracking-[0.18em] text-[#c1cbb8]">A motorcycle journal</span>
            </span>
          </NavLink>
          <Button variant="ghost" className="h-10 min-h-10 px-2 text-white hover:bg-white/10 hover:text-white lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X size={20} />
          </Button>
        </div>

        <div className="mt-8 h-px bg-white/10" />
        <p className="mt-6 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-[#b6c1ad]">The rider’s log</p>
        <nav className="mt-2 grid gap-1" aria-label="Main pages">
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
              <item.icon className="opacity-70 transition group-hover:opacity-100" size={18} aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto px-3 pt-8">
          <div className="border-t border-white/10 pt-5">
            <Route size={25} strokeWidth={1.3} className="mb-4 text-[#e9ab85]" aria-hidden="true" />
            <p className="font-display text-[1.9rem] font-bold uppercase leading-[.98] tracking-wide text-[#f5eddb]">Take the<br />long way home.</p>
            <p className="mt-3 text-xs leading-5 text-[#b6c1ad]">For the miles, the chai stops,<br />and the stories in between.</p>
            <p className="rider-sidebar-tag mt-6">Ride. Record. Repeat.</p>
          </div>
        </div>
      </aside>

      {sidebarOpen ? <button className="fixed inset-0 z-30 bg-stone-950/35 backdrop-blur-[2px] lg:hidden" aria-label="Close menu" onClick={() => setSidebarOpen(false)} /> : null}

      <div className="lg:pl-[15rem]">
        <header className="rider-topbar sticky top-0 z-20 grid min-h-16 grid-cols-[auto_1fr_auto] items-center gap-3 border-b border-stone-300/60 px-4 backdrop-blur-xl md:px-7 lg:grid-cols-[1fr_auto] lg:px-9">
          <Button variant="ghost" className="h-10 min-h-10 px-2 lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu size={21} />
          </Button>
          <div className="min-w-0">
            <p className="flex items-center gap-2.5 truncate text-[10px] font-bold uppercase tracking-[0.15em] text-stone-500"><Route size={14} className="hidden text-[#a8492c] sm:block" aria-hidden="true" /><span>MyRide <span className="mx-1 text-stone-400">/</span> <span className="text-stone-800">{pageLabel(pathname)}</span></span></p>
          </div>
          <SyncIndicator />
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
