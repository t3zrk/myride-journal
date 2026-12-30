import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('the new-rider dashboard starts empty and leads to the first journey', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'MyRide', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Take the long way.' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Make it your garage.' })).toBeVisible()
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
