import { formatKm } from '../utils/record'

export function ServiceGauge({ odometer, interval, baseline }: { odometer: number; interval?: number; baseline?: number }) {
  const used = baseline === undefined ? undefined : Math.max(0, odometer - baseline)
  const remaining = interval && used !== undefined ? interval - used : undefined
  return (
    <div className="service-gauge">
      <dt>Next service</dt>
      <dd>
        {remaining === undefined ? (interval ? 'Log first service' : 'Set interval') :
          remaining > 0 ? `In ${formatKm(remaining)}` : remaining === 0 ? 'Due now' : `${formatKm(-remaining)} past due`}
        {interval && used !== undefined ? <progress aria-label="Service interval used" max={interval} value={Math.min(used, interval)} /> : null}
      </dd>
    </div>
  )
}
