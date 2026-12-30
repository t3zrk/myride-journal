import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('the new-rider dashboard starts empty and leads to the first journey', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'MyRide', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Take the long way.' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Make it your garage.' })).toBeVisible()
  await expect(page.getByText('Sample route')).toBeVisible()
  await page.getByTitle('Coffee stop', { exact: true }).click()
  await expect(page.getByText('Sample journal stop')).toBeVisible()
  await page.getByRole('button', { name: 'Zoom in' }).click()
  await page.getByRole('button', { name: 'Fit route' }).click()
  const counts = await page.evaluate(async () => {
    const { repository } = await import('/src/repositories/localRepository.ts')
    return { trips: (await repository.trips.all()).length, motorcycles: (await repository.motorcycles.all()).length }
  })
  expect(counts).toEqual({ trips: 0, motorcycles: 0 })
  await page.getByRole('link', { name: 'Create first trip', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Record a New Journey' })).toBeVisible()
})

test('recorded rides stay readable and accessible across narrow and wide dashboards', async ({ page }) => {
  await page.goto('/')
  const records = await page.evaluate(async () => {
    const { repository } = await import('/src/repositories/localRepository.ts')
    const motorcycle = await repository.motorcycles.create({ manufacturer: 'Royal Enfield', model: 'Himalayan 450', nickname: 'The long-distance companion', currentOdometerKm: 6320, active: true })
    const trip = await repository.trips.create({
      title: 'A very long weekend through the Western Ghats and back home',
      motorcycleId: motorcycle.id,
      origin: { label: 'Fort Kochi, Ernakulam, Kerala' },
      destination: { label: 'Munnar highlands, Idukki, Kerala' },
      status: 'Completed', startDate: '2026-09-12T00:30:00.000Z', endDate: '2026-09-12T08:15:00.000Z',
      distanceKm: 286, durationMinutes: 465,
    })
    return { trip, motorcycle }
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const width of [320, 800, 1440]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.reload()
    await expect(page.getByRole('heading', { name: records.trip.title, exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Open trip', exact: true })).toHaveAttribute('href', `/trips/${records.trip.id}`)
    await expect(page.getByRole('link', { name: 'Open motorcycle dossier', exact: true })).toHaveAttribute('href', `/garage/${records.motorcycle.id}`)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Overflow at ${width}px`).toBe(true)
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })), `Accessibility at ${width}px`).toEqual([])
  }
  await page.getByRole('link', { name: 'Open trip', exact: true }).click()
  await expect(page.getByRole('heading', { name: records.trip.title, exact: true })).toBeVisible()
})

test('the dashboard maps only the featured ride and uses personal photos and service history', async ({ page }) => {
  await page.route('**/*.tile.openstreetmap.org/**', route => route.abort())
  await page.goto('/')
  const records = await page.evaluate(async () => {
    const { repository } = await import('/src/repositories/localRepository.ts')
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 16
    const photo = canvas.toDataURL()
    const bike = await repository.motorcycles.create({ manufacturer: 'Honda', model: 'CB350', active: true,
      currentOdometerKm: 6320, serviceIntervalKm: 5000, photoDataUrl: photo })
    const date = '2026-09-12T00:30:00.000Z'
    await repository.maintenance.create({ motorcycleId: bike.id, date, component: 'Engine oil', serviceType: 'Service', odometerKm: 3000 })
    const trip = await repository.trips.create({
      title: 'Hill road', status: 'Completed', motorcycleId: bike.id, startDate: date,
      endDate: '2026-09-12T04:30:00.000Z', origin: { label: 'Town' }, destination: { label: 'Summit' },
    })
    await repository.gpsPoints.create({ tripId: trip.id, latitude: 10, longitude: 76, timestamp: date })
    await repository.gpsPoints.create({ tripId: trip.id, latitude: 10.1, longitude: 76.2, timestamp: trip.endDate! })
    await repository.rideEvents.create({ tripId: trip.id, latitude: 10.01, longitude: 76.08, type: 'stop', title: 'Tea stall', timestamp: date })
    await repository.photos.create({ tripId: trip.id, dataUrl: photo, thumbnailDataUrl: photo, caption: 'Lookout', latitude: 10.07, longitude: 76.12, takenAt: date })
    return { photo, tripId: trip.id }
  })
  await page.reload()
  await expect(page.getByText('Sample route')).toHaveCount(0)
  await expect(page.locator('.journey-photo')).toHaveAttribute('src', records.photo)
  await expect(page.locator('.garage-portrait img')).toHaveAttribute('src', records.photo)
  await expect(page.getByText('In 1,680 km')).toBeVisible()
  await expect(page.getByRole('progressbar', { name: 'Service interval used' })).toHaveAttribute('value', '3320')
  await expect(page.getByText('Map tiles unavailable')).toBeVisible()
  await expect(page.locator('.ride-map .leaflet-overlay-pane path').last()).toBeVisible()
  await page.getByTitle('Lookout', { exact: true }).click()
  await expect(page.getByRole('link', { name: 'View in trip' })).toHaveAttribute('href', `/trips/${records.tripId}?tab=photos`)
  await page.getByRole('button', { name: 'Close popup' }).click()
  await expect(page.getByRole('link', { name: 'View in trip' })).toHaveCount(0)
  await page.getByTitle('Tea stall', { exact: true }).click()
  await expect(page.getByRole('link', { name: 'View in trip' })).toHaveAttribute('href', `/trips/${records.tripId}?tab=journal`)
  await page.getByRole('link', { name: 'Replay ride' }).click()
  await expect(page).toHaveURL(new RegExp(`/trips/${records.tripId}/replay$`))
})
