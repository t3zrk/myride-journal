import { create } from 'zustand'

export type Appearance = 'system' | 'light' | 'dark'
const media = window.matchMedia('(prefers-color-scheme: dark)')
const key = 'myride.appearance'

function preference(value: string | null): Appearance {
  return value === 'dark' || value === 'light' ? value : 'system'
}

function apply(mode: Appearance) {
  const dark = mode === 'system' ? media.matches : mode === 'dark'
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#101318' : '#fcf8f3')
  return { mode, dark }
}

let initial: Appearance = 'system'
try { initial = preference(localStorage.getItem(key)) } catch { /* Session-only appearance */ }

export const useAppearance = create(() => apply(initial))

export function setAppearance(mode: Appearance) {
  useAppearance.setState(apply(mode))
  try { localStorage.setItem(key, mode) } catch { /* Storage may be disabled */ }
}

media.addEventListener('change', () => {
  if (useAppearance.getState().mode === 'system') useAppearance.setState(apply('system'))
})
window.addEventListener('storage', (event) => {
  if (event.key === key || event.key === null) useAppearance.setState(apply(preference(event.newValue)))
})
