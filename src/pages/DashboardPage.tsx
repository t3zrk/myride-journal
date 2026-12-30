import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Bike, CircleDollarSign, Fuel, MapPin, Play, Plus, ShieldCheck, Wrench } from 'lucide-react'
import { Button, ButtonLink } from '../components/ui/Button'
import { ReadinessChecklist } from '../components/ReadinessChecklist'
import { RideMap } from '../components/RideMap'
import { ServiceGauge } from '../components/ServiceGauge'
import { SyncIndicator } from '../components/SyncIndicator'
import mountainRoad from '../assets/rider/ghats.webp'
import motorcycleImage from '../assets/rider/motorcycle.webp'
import { Section } from '../components/ui/Section'
import { Input } from '../components/ui/Field'
import { Stat } from '../components/ui/Stat'
import { useDashboardData, useRideMap, useSettings } from '../hooks/useMyRideData'
import { answerStructuredQuestion, isSensitiveAssistantQuestion } from '../services/ai/assistant'
import { explainWithCloud } from '../services/ai/cloud'
import { deviceAiProviders } from '../services/ai/deviceAi'
import { deriveMilestones } from '../services/achievements'
import { estimateSafeRangeKm, fuelAnalytics } from '../services/fuel/calculations'
import { estimateServiceHealth, latestGeneralService } from '../services/maintenance'
import { formatDate, formatDuration, formatFuelVolume, formatKm, formatMileage, formatMoney } from '../utils/record'

export function DashboardPage() {
  const { data, isLoading } = useDashboardData()
  const { data: settings } = useSettings()
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [explanation, setExplanation] = useState('')
  const [aiMessage, setAiMessage] = useState('')
  const [asking, setAsking] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000)
    return () => window.clearInterval(timer)
  }, [])

  const activeTrip = data?.trips.find(trip => trip.status === 'Active')
  const recentTrip = activeTrip ?? data?.trips.filter(trip => trip.status === 'Completed').sort((a, b) => Date.parse(b.startDate) - Date.parse(a.startDate))[0]
    ?? data?.trips.filter(trip => trip.status === 'Planned').sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate))[0]
  const { data: route } = useRideMap(recentTrip?.id)
  const lastFix = route?.points.at(-1)
  const tripBike = data?.historicalMotorcycles.find(bike => bike.id === recentTrip?.motorcycleId)

  if (isLoading || !data) {
    return <div className="grid gap-5"><div className="h-52 animate-pulse rounded-[20px] bg-stone-200" /><div className="h-40 animate-pulse rounded-[20px] bg-stone-200" /></div>
  }

  const dashboard = data
  const activeMotorcycle = data.motorcycles.find((motorcycle) => motorcycle.active)
  const needsActivation = !activeMotorcycle && data.motorcycles.length > 0
  const activeFuel = activeMotorcycle ? data.fuelLogs.filter((log) => log.motorcycleId === activeMotorcycle.id) : []
  const activeMaintenance = activeMotorcycle ? data.maintenance.filter((item) => item.motorcycleId === activeMotorcycle.id) : []
  const activeAnalytics = activeMotorcycle ? fuelAnalytics(activeFuel) : undefined
  const range = estimateSafeRangeKm(activeMotorcycle?.tankCapacityLitres, activeAnalytics?.recentAverageMileage, settings?.safeRangeReservePercent)
  const lastService = activeMotorcycle ? latestGeneralService(activeMaintenance) : undefined
  const currentOdometer = activeMotorcycle ? Math.max(activeMotorcycle.currentOdometerKm, ...activeFuel.map((log) => log.odometerKm), ...activeMaintenance.map((item) => item.odometerKm)) : 0
  const serviceHealth = estimateServiceHealth(currentOdometer, activeMotorcycle?.serviceIntervalKm, lastService?.odometerKm)
  const readiness = serviceHealth === 'GOOD' ? 'READY' : serviceHealth === 'DUE' || serviceHealth === 'OVERDUE' ? 'DUE' : 'ATTENTION'
  const readinessLabel = activeMotorcycle ? readiness : 'SETUP NEEDED'
  const readinessTone = !activeMotorcycle ? 'text-stone-600' : readiness === 'READY' ? 'text-teal-800' : readiness === 'DUE' ? 'text-amber-800' : 'text-red-700'
  const showMaintenanceReminder = settings?.maintenanceRemindersEnabled && activeMotorcycle && (serviceHealth === 'DUE' || serviceHealth === 'OVERDUE')
  const milestones = deriveMilestones({ trips: data.trips, fuelLogs: data.fuelLogs, weather: data.weather, maintenance: data.maintenance })
  const activity = [
    ...data.trips.map((trip) => ({ id: trip.id, at: trip.updatedAt, title: trip.title, detail: trip.status, to: `/trips/${trip.id}` })),
    ...data.fuelLogs.map((log) => ({ id: log.id, at: log.dateTime, title: `${formatFuelVolume(log.litres)} fuel fill`, detail: formatKm(log.odometerKm), to: `/fuel?motorcycleId=${log.motorcycleId}` })),
    ...data.expenses.map((expense) => ({ id: expense.id, at: expense.date, title: `${expense.category} expense`, detail: formatMoney(expense.amount), to: '/expenses' })),
    ...data.maintenance.map((item) => ({ id: item.id, at: item.date, title: `${item.component} service`, detail: formatKm(item.odometerKm), to: `/garage/${item.motorcycleId}` })),
    ...milestones.map((item) => ({ id: `milestone-${item.label}-${item.unlockedAt}`, at: item.unlockedAt, title: item.label, detail: 'Milestone', to: '/achievements' })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5)

  function askMyRide(event: FormEvent) {
    event.preventDefault()
    const facts = answerStructuredQuestion(question, {
      stats: dashboard.stats,
      trips: dashboard.trips,
      motorcycles: dashboard.motorcycles,
      fuelLogs: dashboard.fuelLogs,
      expenses: dashboard.expenses,
      weather: dashboard.weather,
      profile: dashboard.profile,
      emergencyContacts: dashboard.emergencyContacts,
      allowSensitive: Boolean(dashboard.profile?.aiSensitiveAccess),
    })
    setAnswer(facts)
    setExplanation('')
    setAiMessage('')
    if (!settings?.aiEnabled || settings.aiProvider === 'local') return
    if (isSensitiveAssistantQuestion(question)) {
      setAiMessage('Sensitive answers stay on this device and are not sent to the cloud.')
      return
    }
    setAsking(true)
    void explainWithCloud(facts, settings.aiProvider)
      .then(setExplanation)
      .catch((error) => setAiMessage(error instanceof Error ? error.message : 'Cloud explanation is unavailable. Showing the local answer.'))
      .finally(() => setAsking(false))
  }

  return (
    <div className="rider-dashboard grid">
      <header className="rider-masthead">
        <h1 aria-label="MyRide">{data.profile?.name ? `${data.profile.name}’s log` : 'Rider’s log'}</h1>
        <div className="journal-sync"><SyncIndicator /></div>
        <div className="rider-masthead-actions">
          <ButtonLink to="/trips/new"><Plus size={22} /> Create trip</ButtonLink>
          <ButtonLink to="/fuel" variant="outline"><Fuel size={20} /> Log fuel</ButtonLink>
        </div>
      </header>

      {showMaintenanceReminder ? <section role="status" className="surface-muted flex flex-wrap items-center justify-between gap-4 border-l-[3px] border-l-amber-700 px-5 py-4"><div><p className="font-semibold text-stone-950">Maintenance {serviceHealth === 'OVERDUE' ? 'overdue' : 'due'}</p><p className="mt-1 text-sm text-stone-600">{activeMotorcycle.nickname || activeMotorcycle.model} · {formatKm(currentOdometer)}</p></div><ButtonLink to={`/garage/${activeMotorcycle.id}`} variant="outline">Open dossier</ButtonLink></section> : null}

      <article className="journey-feature">
        <img className={route?.cover ? 'journey-photo personal-cover' : 'journey-photo'} src={route?.cover || mountainRoad}
          alt="" fetchPriority="high" onError={event => { if (event.currentTarget.getAttribute('src') !== mountainRoad) event.currentTarget.src = mountainRoad }} />
        {recentTrip ? <>
          <p className="journey-kicker">{activeTrip ? 'Ride in progress' : recentTrip.status === 'Planned' ? 'Planned ride' : 'Latest ride'}
            <span>/</span><time dateTime={recentTrip.startDate}>{settings?.dateFormat === 'iso' ? formatDate(recentTrip.startDate) :
              new Date(recentTrip.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</time>
          </p>
          <h2 className="journey-title">{recentTrip.title}</h2>
          <p className="journey-route">{recentTrip.origin.label} → {recentTrip.destination.label}</p>
          {recentTrip.status !== 'Planned' && <div className="journey-facts">
            <span>{formatKm(recentTrip.distanceKm)}</span><span>{activeTrip ? formatDuration(Math.max(0, Math.floor((now - Date.parse(activeTrip.startDate)) / 60000))) : formatDuration(recentTrip.durationMinutes)}</span>
            {tripBike && <span>{tripBike.nickname || tripBike.model}</span>}
          </div>}
          {activeTrip && <p className="journey-note">{lastFix ? `Last GPS point recorded ${formatDate(lastFix.timestamp, true)}.` : 'Waiting for the first GPS point.'}</p>}
          <div className="journey-actions">
            {route && route.points.length > 1 && <Link to={`/trips/${recentTrip.id}/replay`}><Play size={18} fill="currentColor" /> Replay ride</Link>}
            <Link to={`/trips/${recentTrip.id}`}>Open trip <ArrowRight size={18} /></Link>
          </div>
        </> : <>
          <p className="journey-kicker">Your riding journal</p>
          <h2 className="journey-title">Take the<br />long way.</h2>
          <p className="journey-note"><span>No trips recorded yet.</span> Save the bends, the chai stops and the views along the way.</p>
          <div className="journey-actions"><Link to="/trips/new">Create first trip <ArrowRight size={18} /></Link></div>
        </>}
      </article>

      <div className="rider-pair">
        <RideMap key={recentTrip?.id ?? 'example'} trip={recentTrip} data={route} />
        <aside className="rider-garage" aria-label="My garage">
          <div className="flex items-center justify-between gap-2">
            <Link className="garage-tag" to="/garage">My garage</Link>
            {activeMotorcycle && <span className={`rider-status ${readinessTone}`}>{readinessLabel}</span>}
          </div>
          <h2>{activeMotorcycle ? activeMotorcycle.nickname || activeMotorcycle.model : needsActivation ? 'No active motorcycle' : 'Make it your garage.'}</h2>
          {activeMotorcycle ? <dl className="garage-dials">
            <Stat label="Odometer" value={formatKm(currentOdometer)} />
            <ServiceGauge odometer={currentOdometer} interval={activeMotorcycle.serviceIntervalKm} baseline={lastService?.odometerKm} />
          </dl> : <p className="garage-intro">{needsActivation ? 'Choose a bike in your garage and select “Set active” to see its mileage and next service.' : 'Add your bike to track mileage, fuel range and the next service.'}</p>}
          <Link className="garage-portrait" to={activeMotorcycle ? `/garage/${activeMotorcycle.id}` : '/garage'}>
            <img src={activeMotorcycle?.photoDataUrl || motorcycleImage} className={activeMotorcycle?.photoDataUrl ? 'personal-bike' : 'bike-art'} alt="" />
            <span>{activeMotorcycle ? 'Open motorcycle dossier' : 'Open garage'} <ArrowUpRight size={17} /></span>
          </Link>
        </aside>
      </div>

      <section className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <div className="rider-logbook surface-panel p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div><p className="rider-eyebrow">The logbook</p><h2 className="rider-section-heading mt-2">The road so far</h2></div>
            <MapPin className="text-teal-900" size={22} />
          </div>
          <dl className="mt-7 grid grid-cols-2 gap-5 xl:grid-cols-3">
            <Stat label="Total distance" value={formatKm(data.stats.totalDistanceKm)} />
            <Stat label="Riding time" value={formatDuration(data.stats.totalDurationMinutes)} />
            <Stat label="Trips" value={`${data.stats.tripCount}`} />
            <Stat label="Fuel" value={formatFuelVolume(data.stats.totalFuelLitres)} />
            <Stat label="Lifetime mileage" value={formatMileage(data.stats.lifetimeMileageKmPerLitre)} />
            <Stat label="Total expenses" value={formatMoney(data.stats.totalExpenses)} />
          </dl>
        </div>

        <div className="surface-panel p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div><p className="rider-eyebrow">Before you roll</p><h2 className={`rider-section-heading mt-2 ${readinessTone}`}>{readinessLabel}</h2></div>
            <ShieldCheck className="text-teal-900" size={24} />
          </div>
          <p className="mt-4 text-sm leading-6 text-stone-600">{activeMotorcycle ? 'Service readiness is derived from your odometer, service interval and qualifying service records.' : 'Activate a motorcycle to calculate service readiness.'}</p>
          {activeMotorcycle && <dl className="mt-5 grid grid-cols-2 gap-4">
            <Stat label="Recent mileage" value={formatMileage(activeAnalytics?.recentAverageMileage)} detail={`${activeAnalytics?.verifiedIntervals ?? 0} verified intervals`} />
            <Stat label="Safe range" value={range ? `~${formatKm(range)}` : 'Not enough data'} />
            <Stat label="Service status" value={serviceHealth} detail={lastService ? `Last at ${formatKm(lastService.odometerKm)}` : 'No service baseline'} />
          </dl>}
          {activeMotorcycle ? <details className="mt-5 border-t border-stone-200 pt-4"><summary className="min-h-10 cursor-pointer font-semibold text-stone-800">Open pre-ride checklist</summary><div className="mt-4"><ReadinessChecklist tripId={activeTrip?.id} motorcycleId={activeMotorcycle.id} /></div></details> : null}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,.65fr)]">
        <Section title="Recent Activity">
          <div className="divide-y divide-stone-200 border-y border-stone-200">
            {activity.map((item) => (
              <Link key={item.id} to={item.to} className="group grid min-h-16 grid-cols-[1fr_auto] items-center gap-4 py-3.5 transition hover:text-teal-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800">
                <div className="min-w-0"><p className="truncate font-semibold">{item.title}</p><p className="mt-0.5 text-xs text-stone-500">{formatDate(item.at, true)}</p></div>
                <div className="flex items-center gap-2"><span className="text-sm text-stone-600">{item.detail}</span><ArrowUpRight size={15} className="text-stone-400 transition group-hover:text-teal-900" /></div>
              </Link>
            ))}
            {activity.length === 0 ? <p className="py-5 text-sm text-stone-600">Recent trips, fuel fills, expenses and maintenance will appear here.</p> : null}
          </div>
        </Section>

        <Section title="Quick Actions">
          <div className="grid gap-2">
            <ButtonLink to="/trips/new" className="w-full justify-between rounded-xl"><span className="flex items-center gap-2"><Bike size={17} /> Create trip</span><ArrowUpRight size={16} /></ButtonLink>
            <ButtonLink to="/fuel" className="w-full justify-between rounded-xl" variant="outline"><span className="flex items-center gap-2"><Fuel size={17} /> Log fuel</span><ArrowUpRight size={16} /></ButtonLink>
            <ButtonLink to="/expenses" className="w-full justify-between rounded-xl" variant="outline"><span className="flex items-center gap-2"><CircleDollarSign size={17} /> Add expense</span><ArrowUpRight size={16} /></ButtonLink>
            <ButtonLink to="/garage" className="w-full justify-between rounded-xl" variant="outline"><span className="flex items-center gap-2"><Wrench size={17} /> Maintenance</span><ArrowUpRight size={16} /></ButtonLink>
          </div>
        </Section>
      </section>

      {settings?.aiEnabled ? <Section title="Ask MyRide"><div className="surface-panel overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-stone-50/65 px-4 py-3.5 sm:px-5"><div><p className="text-sm font-semibold text-stone-950">Ask your riding journal</p><p className="mt-0.5 text-xs text-stone-500">Answers are calculated locally before any optional model explanation.</p></div><span className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${settings.aiProvider !== 'local' ? 'border-teal-200 bg-teal-50 text-teal-950' : 'border-stone-200 bg-white text-stone-600'}`}>{settings.aiProvider === 'local' ? 'Local answer' : `${deviceAiProviders[settings.aiProvider].label} context`}</span></div><div className="p-4 sm:p-5"><form onSubmit={askMyRide} className="grid gap-3 sm:grid-cols-[1fr_auto]"><Input aria-label="Ask MyRide a question" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="What was my longest trip?" /><Button type="submit" disabled={asking}>{asking ? 'Asking...' : 'Ask'}</Button></form>{answer ? <div role="status" className="mt-5 rounded-xl border border-stone-200 bg-stone-50/70 p-4"><p className="text-[10px] font-bold uppercase tracking-[0.13em] text-teal-800">Journal answer</p><p className="mt-2 text-sm leading-6 text-stone-800">{answer}</p>{explanation ? <><div className="my-3 h-px bg-stone-200" /><p className="text-xs font-bold uppercase tracking-[0.12em] text-stone-500">Model context</p><p className="mt-1.5 text-sm leading-6 text-stone-600">{explanation}</p></> : null}</div> : null}{aiMessage ? <p role="status" className="mt-3 text-sm text-amber-800">{aiMessage}</p> : null}</div></div></Section> : null}
    </div>
  )
}
