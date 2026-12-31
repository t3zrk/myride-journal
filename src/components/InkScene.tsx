import { useAppearance } from '../stores/appearance'
import day from '../assets/rider/ink-day.webp'
import night from '../assets/rider/ink-night.webp'
import road from '../assets/rider/road-day.webp'
import nightRoad from '../assets/rider/road-night.webp'
import kit from '../assets/rider/kit-day.webp'
import nightKit from '../assets/rider/kit-night.webp'

const illustrations = { bike: [day, night], road: [road, nightRoad], kit: [kit, nightKit] }
export type Scene = keyof typeof illustrations

export function InkScene({ scene, photo, alt, className = '' }: {
  scene: Scene
  photo?: string
  alt?: string
  className?: string
}) {
  const { dark } = useAppearance()
  const fallback = illustrations[scene][dark ? 1 : 0]
  return <img className={`ink-scene ${className}`} src={photo || fallback} alt={photo ? alt ?? '' : ''}
    onError={({ currentTarget }) => {
      if (currentTarget.getAttribute('src') !== fallback) {
        currentTarget.alt = ''
        currentTarget.src = fallback
      }
    }} />
}
