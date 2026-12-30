import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Bike, CircleDollarSign, Fuel, MapPin, Route, ShieldCheck, Wrench } from 'lucide-react'
import { Button, ButtonLink } from '../components/ui/Button'
import { ReadinessChecklist } from '../components/ReadinessChecklist'
import { MotorcycleArtwork, RoadArtwork } from '../components/RiderArtwork'
import { Section } from '../components/ui/Section'
import { Input } from '../components/ui/Field'
import { Stat } from '../components/ui/Stat'
import { useDashboardData, useSettings } from '../hooks/useMyRideData'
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

  if (isLoading || !data) {
    return <div className="grid gap-5"><div className="h-52 animate-pulse rounded-[20px] bg-stone-200" /><div className="h-40 animate-pulse rounded-[20px] bg-stone-200" /></div>
  }

  const dashboard = data
  const activeTrip = data.trips.find((trip) => trip.status === 'Active')
  const recentTrip = activeTrip ?? [...data.trips].filter((trip) => trip.status === 'Completed').sort((a, b) => b.startDate.localeCompare(a.startDate))[0]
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
        <div>
          <p className="rider-eyebrow">{data.profile?.name ? `${data.profile.name}’s road journal` : 'Your life. Two wheels.'}</p>
          <h1>MyRide<span aria-hidden="true">.</span></h1>
          <p className="rider-masthead-copy">Miles on the clock. Stories off the map.</p>
        </div>
        <div className="rider-masthead-actions flex flex-wrap gap-2">
          <ButtonLink to="/trips/new"><Bike size={17} /> Create trip</ButtonLink>
          <ButtonLink to="/fuel" variant="outline"><Fuel size={17} /> Log fuel</ButtonLink>
        </div>
      </header>

      {showMaintenanceReminder ? <section role="status" className="surface-muted flex flex-wrap items-center justify-between gap-4 border-l-[3px] border-l-amber-700 px-5 py-4"><div><p className="font-semibold text-stone-950">Maintenance {serviceHealth === 'OVERDUE' ? 'overdue' : 'due'}</p><p className="mt-1 text-sm text-stone-600">{activeMotorcycle.nickname || activeMotorcycle.model} · {formatKm(currentOdometer)}</p></div><ButtonLink to={`/garage/${activeMotorcycle.id}`} variant="outline">Open dossier</ButtonLink></section> : null}

      <section className="rider-hero-grid" aria-label="Your latest ride and motorcycle">
        {recentTrip ? (
          <article className="journey-feature">
            <RoadArtwork />
            <div className="journey-feature-top">
              <p className="rider-tab">{recentTrip.status === 'Active' ? 'Ride in progress' : '01 / Latest journey'}</p>
              <span className="journey-date">{formatDate(recentTrip.startDate)}</span>
            </div>
            <div className="journey-feature-copy">
              <div className="journey-route"><Route size={16} aria-hidden="true" /><span>{recentTrip.origin.label} → {recentTrip.destination.label}</span></div>
              <h2 className="journey-title">{recentTrip.title}</h2>
              {recentTrip.status === 'Active' ? <p className="journey-note">{data.activeGpsPoint ? `Last GPS point recorded ${formatDate(data.activeGpsPoint.timestamp, true)}.` : 'The trip is active. Location has not been recorded yet.'}</p> : null}
            </div>
            <dl className="journey-instruments">
              <div><dt>Distance</dt><dd className="metric-number">{formatKm(recentTrip.distanceKm)}</dd></div>
              <div><dt>Duration</dt><dd className="metric-number">{recentTrip.status === 'Active' ? formatDuration(Math.max(0, Math.floor((now - Date.parse(recentTrip.startDate)) / 60000))) : formatDuration(recentTrip.durationMinutes)}</dd></div>
              <div><dt>Motorcycle</dt><dd>{data.historicalMotorcycles.find((bike) => bike.id === recentTrip.motorcycleId)?.nickname || data.historicalMotorcycles.find((bike) => bike.id === recentTrip.motorcycleId)?.model || 'Unassigned'}</dd></div>
            </dl>
            <div className="journey-feature-footer">
              <span>{recentTrip.status === 'Active' ? 'Out on the road' : 'A ride worth remembering'}</span>
              <Link to={`/trips/${recentTrip.id}`} className="journey-open">Open trip <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </article>
        ) : (
          <article className="journey-feature journey-feature--empty">
            <RoadArtwork />
            <div className="journey-feature-top"><p className="rider-tab">01 / The road is waiting</p></div>
            <div className="journey-feature-copy">
              <h2 className="journey-title">Take the<br />long way.</h2>
              <p className="journey-note">Early starts. Unplanned detours. Chai by the road. Keep the rides you’ll want to remember.</p>
            </div>
            <div className="journey-feature-footer">
              <span>No trips recorded yet.</span>
              <Link to="/trips/new" className="journey-open">Create first trip <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </article>
        )}

        <aside className="rider-garage surface-panel flex flex-col">
          <div className="rider-garage-head flex items-start justify-between gap-3">
            <div>
              <p className="rider-eyebrow">Your riding companion</p>
              <h2 className="mt-2 text-stone-950">{activeMotorcycle ? activeMotorcycle.nickname || `${activeMotorcycle.manufacturer} ${activeMotorcycle.model}` : needsActivation ? 'No active motorcycle' : 'Make it your garage.'}</h2>
            </div>
            {activeMotorcycle ? <span className={`rider-status ${readinessTone}`}>{readinessLabel}</span> : null}
          </div>
          <div className="rider-bike-visual">
            {activeMotorcycle?.photoDataUrl ? <img src={activeMotorcycle.photoDataUrl} alt={activeMotorcycle.nickname || `${activeMotorcycle.manufacturer} ${activeMotorcycle.model}`} /> : <MotorcycleArtwork />}
          </div>
          {activeMotorcycle ? <>
            <dl className="rider-bike-stats mt-3 grid grid-cols-2 gap-x-5 gap-y-4">
              <Stat label="Odometer" value={formatKm(currentOdometer)} />
              <Stat label="Recent mileage" value={formatMileage(activeAnalytics?.recentAverageMileage)} detail={`${activeAnalytics?.verifiedIntervals ?? 0} verified intervals`} />
              <Stat label="Safe range" value={range ? `~${formatKm(range)}` : 'Not enough data'} />
              <Stat label="Service status" value={serviceHealth} detail={lastService ? `Last at ${formatKm(lastService.odometerKm)}` : 'No service baseline'} />
            </dl>
            <div className="rider-garage-link mt-auto pt-4"><ButtonLink to={`/garage/${activeMotorcycle.id}`} variant="ghost" className="px-0 text-teal-900 hover:bg-transparent">Open motorcycle dossier <ArrowUpRight size={15} /></ButtonLink></div>
          </> : <div className="rider-bike-stats text-sm leading-6 text-stone-600">
            <p>{needsActivation ? 'Choose a bike in your garage and select “Set active” to see its mileage, range and service history here.' : 'Every bike has a story. Add yours to start keeping its miles, fuel fills and service history together.'}</p>
            <ButtonLink to="/garage" variant="outline" className="mt-5">Open garage <ArrowUpRight size={15} /></ButtonLink>
          </div>}
        </aside>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <div className="rider-logbook surface-panel p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div><p className="rider-eyebrow">02 / The logbook</p><h2 className="rider-section-heading mt-2">The road so far</h2></div>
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
            <div><p className="rider-eyebrow">03 / Before you roll</p><h2 className={`rider-section-heading mt-2 ${readinessTone}`}>{readinessLabel}</h2></div>
            <ShieldCheck className="text-teal-900" size={24} />
          </div>
          <p className="mt-4 text-sm leading-6 text-stone-600">{activeMotorcycle ? 'Service readiness is derived from your odometer, service interval and qualifying service records.' : 'Activate a motorcycle to calculate service readiness.'}</p>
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
