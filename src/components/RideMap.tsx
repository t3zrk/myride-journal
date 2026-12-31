import { useEffect, useMemo, useState } from 'react'
import { CRS, divIcon, type LatLngTuple, type LatLngBoundsLiteral } from 'leaflet'
import { ImageOverlay, MapContainer, Marker, Polyline, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { Crosshair } from 'lucide-react'
import { Link } from 'react-router-dom'
import contours from '../assets/rider/contours.webp'
import type { useRideMap } from '../hooks/useMyRideData'
import type { Trip } from '../types/myride'

type RouteData = ReturnType<typeof useRideMap>['data']
type Pin = { id: string; position: LatLngTuple; label: string; kind: 'start' | 'finish' | 'stop' | 'photo'; thumbnail?: string; detail?: string }

// Local illustration coordinates only. The demo never enters the journal or GPS queries.
const demoArea: LatLngBoundsLiteral = [[-31, -85], [96, 185]]
const example: LatLngTuple[] = [
  [8, 11], [12, 12], [13, 15], [17, 14], [19, 17], [20, 22], [22, 23], [20, 26],
  [22, 28], [21, 30], [26, 33], [25, 37], [28, 39], [32, 39], [30, 42], [31, 44],
  [29, 46], [31, 49], [35, 50], [36, 54], [38, 53], [39, 55], [41, 54], [44, 58],
  [44, 61], [48, 64], [49, 67], [46, 69], [47, 73], [50, 74], [52, 77], [55, 79],
  [54, 81], [56, 82], [55, 86], [57, 89],
]
const demoPins: Pin[] = [
  { id: 'start', kind: 'start', position: example[0], label: 'Kochi', detail: 'Sample ride start' },
  { id: 'coffee', kind: 'stop', position: example[18], label: 'Coffee stop', detail: 'Sample journal stop' },
  { id: 'end', kind: 'finish', position: example.at(-1)!, label: 'Munnar', detail: 'Sample destination' },
]

function buildRoute(trip: Trip, data: RouteData) {
  const points = data?.points ?? []
  const step = Math.max(1, Math.ceil(points.length / 1500))
  const line: LatLngTuple[] = points.filter((_, i) => i % step === 0 || i === points.length - 1)
    .map(p => [p.latitude, p.longitude])
  const pins: Pin[] = []
  function add(location: { latitude?: number; longitude?: number }, pin: Omit<Pin, 'position'>) {
    if (location.latitude !== undefined && location.longitude !== undefined) {
      pins.push({ ...pin, position: [location.latitude, location.longitude] })
    }
  }
  add(points[0] ?? trip.origin, { id: 'start', kind: 'start', label: trip.origin.label, detail: points.length ? 'First GPS point' : 'Planned origin' })
  if (points.length > 1 || !points.length || trip.status !== 'Completed') {
    const active = trip.status === 'Active'
    add(points.length > 1 ? points.at(-1)! : trip.destination, {
      id: 'end', kind: 'finish', label: active && points.length > 1 ? 'Latest position' : trip.destination.label,
      detail: points.length > 1 ? 'Last GPS point' : 'Planned destination',
    })
  }
  for (const stop of data?.stops ?? []) add(stop, { id: stop.id, kind: 'stop', label: stop.label, detail: 'Planned stop' })
  for (const event of data?.events ?? []) add(event, { id: event.id, kind: 'stop', label: event.title, detail: event.locationName ?? 'Journal entry' })
  for (const photo of data?.photos ?? []) add(photo, { id: photo.id, kind: 'photo', label: photo.caption || 'Ride photo', thumbnail: photo.thumbnailDataUrl })
  return { line, pins }
}

const icons = {
  start: divIcon({ className: 'ride-pin start', iconSize: [20, 20] }),
  finish: divIcon({ className: 'ride-pin finish', iconSize: [20, 20] }),
  stop: divIcon({ className: 'ride-pin stop', html: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9H17V15Q17 20 12 20H8Q3 20 3 15ZM17 10H19Q24 10 21 14L17 15M6 2V6M10 2V6M14 2V6"/></svg>', iconSize: [26, 26] }),
  photo: divIcon({ className: 'ride-pin photo', html: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 6H7L9 3H15L17 6H22V21H2Z"/><circle cx="12" cy="13" r="4"/></svg>', iconSize: [28, 28] }),
}

function FitRoute({ bounds, demo }: { bounds: LatLngTuple[]; demo: boolean }) {
  const map = useMap()
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      // Leaflet's bounds correction can otherwise pan back to the old center during resize.
      if (demo) map.setMaxBounds([])
      map.invalidateSize({ pan: false, animate: false })
      map.fitBounds(bounds, { padding: [36, 42], maxZoom: demo ? 5 : 15, animate: false })
      if (demo) map.setMaxBounds(demoArea)
    })
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [bounds, demo, map])
  return <button className="route-fit" type="button" aria-label="Fit route" title="Fit route"
    onClick={() => map.fitBounds(bounds, { padding: [36, 42], maxZoom: demo ? 5 : 15, animate: false })}>
    <Crosshair size={20} />
  </button>
}

export function RideMap({ trip, data }: { trip?: Trip; data: RouteData }) {
  const [tileError, setTileError] = useState(false)
  const { line, pins } = useMemo(() => trip ? buildRoute(trip, data) : { line: example, pins: demoPins }, [trip, data])
  const bounds = useMemo(() => [...line, ...pins.map(pin => pin.position)], [line, pins])
  const demo = !trip
  if (trip && !bounds.length) return <section className="route-panel route-empty" aria-label="Route map">
    <div><h2>Route map</h2><p>{!data ? 'Loading route…' : 'No locations recorded. Add coordinates to the trip or capture GPS points as you ride.'}</p>
      <Link to={`/trips/${trip.id}?tab=gps`}>Open GPS track →</Link></div>
  </section>

  return <section className={demo ? 'route-panel route-demo' : 'route-panel'} aria-label="Route map">
    <MapContainer className="ride-map" crs={demo ? CRS.Simple : CRS.EPSG3857} center={bounds[0]}
      zoom={demo ? 2 : 10} fadeAnimation={false} trackResize={false} zoomSnap={0.1} minZoom={demo ? 1 : 0} maxZoom={demo ? 6 : 19}
      scrollWheelZoom={false} attributionControl={!demo}>
      {demo ? <ImageOverlay url={contours} bounds={demoArea} /> :
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          eventHandlers={{ tileerror: () => setTileError(true), tileload: () => setTileError(false) }} />}
      {line.length > 1 && <>
        <Polyline positions={line} interactive={false} pathOptions={{ color: 'var(--paper)', weight: 7 }} />
        <Polyline positions={line} interactive={false} pathOptions={{ color: 'var(--route)', weight: 4 }} />
      </>}
      {pins.map(pin => <Marker key={pin.id} position={pin.position} icon={icons[pin.kind]} title={pin.label}>
        {(demo || pin.kind === 'start' || pin.kind === 'finish') &&
          <Tooltip permanent direction={demo && pin.kind === 'stop' ? 'top' : 'auto'} offset={[pin.kind === 'stop' ? 0 : 6, demo && pin.kind === 'stop' ? -8 : 0]} className="ride-label">{pin.label}</Tooltip>}
        <Popup>
          <strong>{pin.label}</strong>
          {pin.detail && <div>{pin.detail}</div>}
          {pin.thumbnail && <img className="mt-2 max-h-28" alt={pin.label} src={pin.thumbnail} />}
          {trip && <Link to={`/trips/${trip.id}?tab=${pin.kind === 'photo' ? 'photos' : pin.kind === 'stop' ? 'journal' : 'gps'}`}>View in trip →</Link>}
        </Popup>
      </Marker>)}
      <FitRoute bounds={bounds} demo={demo} />
    </MapContainer>
    <div className="route-caption">{demo ? 'Sample route' : tileError ? 'Map tiles unavailable' : line.length > 1 ? 'GPS track' : 'Saved locations'}</div>
  </section>
}
