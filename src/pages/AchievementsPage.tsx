import { CloudRain, Compass, Gauge, MountainSnow, Wrench } from 'lucide-react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ButtonLink } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Field, Select } from '../components/ui/Field'
import { PageHeader } from '../components/ui/PageHeader'
import { Section } from '../components/ui/Section'
import { useDashboardData } from '../hooks/useMyRideData'
import { repository } from '../repositories/localRepository'
import { completedDistanceKm, deriveMilestones, lifetimeDistanceThresholds, type MilestoneCategory } from '../services/achievements'
import { formatDate, formatKm } from '../utils/record'

const badges = {
  'Distance & Endurance': Gauge,
  'Terrain & High Altitude': MountainSnow,
  'Weather & Elements': CloudRain,
  'Motorcycle Discipline': Wrench,
  'Exploration & Journey': Compass,
} satisfies Record<MilestoneCategory, typeof Compass>

export function AchievementsPage() {
  const { data } = useDashboardData()
  const { data: gpsPoints = [] } = useQuery({ queryKey: ['myride', 'achievement-gps'], queryFn: () => repository.gpsPoints.all() })
  const [category, setCategory] = useState<'All' | MilestoneCategory>('All')
  const trips = data?.trips ?? []
  const milestones = deriveMilestones({ trips, fuelLogs: data?.fuelLogs ?? [], weather: data?.weather ?? [], maintenance: data?.maintenance ?? [], gpsPoints })
  const cumulativeKm = completedDistanceKm(trips)
  const crossed = new Set(lifetimeDistanceThresholds.filter((threshold) => cumulativeKm >= threshold))

  const visible = milestones.filter((item) => category === 'All' || item.category === category).sort((a, b) => b.unlockedAt.localeCompare(a.unlockedAt))
  const upcoming = lifetimeDistanceThresholds.filter((threshold) => !crossed.has(threshold))

  return (
    <div className="grid gap-6 md:gap-8">
      <PageHeader scene="summit" eyebrow="Milestones" title="Rider Achievements & Milestones"
        description={`${formatKm(cumulativeKm)} on completed rides · ${milestones.length} unlocked`} />
      <div className="max-w-sm">
        <Field label="Category">
          <Select value={category} onChange={(event) => setCategory(event.target.value as 'All' | MilestoneCategory)}>
            <option value="All">All categories</option>
            {Object.keys(badges).map((item) => <option key={item}>{item}</option>)}
          </Select>
        </Field>
      </div>
      {visible.length ? (
        <Section title="Timeline">
          <ol className="grid gap-4 md:grid-cols-2">
            {visible.map((item) => {
              const Icon = badges[item.category]
              return (
                <li key={`${item.label}-${item.unlockedAt}`} className="surface-panel flex items-center gap-4 p-4 md:p-5">
                  <span className="ride-badge"><Icon size={26} aria-hidden="true" /></span>
                  <div className="wrap-anywhere">
                    <p className="text-xs font-semibold text-amber-800">{item.category} · {formatDate(item.unlockedAt)}</p>
                    <h3 className="mt-1 font-display text-2xl uppercase leading-tight">{item.label}</h3>
                    <p className="mt-1 text-sm text-stone-600">{item.detail}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </Section>
      ) : (
        <EmptyState title={category === 'All' ? 'No milestones yet' : 'No milestones in this category yet'}>
          <p>Your first completed trip earns a badge. Log rides, weather and bike care to unlock more.</p>
          <ButtonLink to="/trips/new" className="mt-4">Create trip</ButtonLink>
        </EmptyState>
      )}
      {category === 'All' || category === 'Distance & Endurance' ? (
        <Section title="Distance Ahead">
          <div className="grid gap-4 md:grid-cols-3">
            {upcoming.map((threshold) => (
              <div key={threshold} className="surface-panel grid gap-3 p-5">
                <p className="font-display text-2xl uppercase">{threshold.toLocaleString()} km lifetime</p>
                <progress className="h-2 w-full" aria-label={`Progress to ${threshold} km`} max={threshold} value={cumulativeKm} />
                <p className="text-sm text-stone-600">{formatKm(threshold - cumulativeKm)} remaining</p>
              </div>
            ))}
            {!upcoming.length && <p className="text-sm text-stone-600">All distance milestones unlocked.</p>}
          </div>
        </Section>
      ) : null}
    </div>
  )
}
