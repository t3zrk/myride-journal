import type { ReactNode } from 'react'
import compass from '../../assets/rider/compass.webp'
import fuel from '../../assets/rider/fuel.webp'
import gauge from '../../assets/rider/gauge.webp'
import ghats from '../../assets/rider/ghats.webp'
import rider from '../../assets/rider/rider.webp'
import summit from '../../assets/rider/summit.webp'
import switchbacks from '../../assets/rider/switchbacks.webp'
import wallet from '../../assets/rider/wallet.webp'
import workshop from '../../assets/rider/workshop.webp'

const scenes = { compass, fuel, gauge, ghats, rider, summit, switchbacks, wallet, workshop }

interface PageHeaderProps {
  scene: keyof typeof scenes
  eyebrow: string
  title: string
  description?: ReactNode
  actions?: ReactNode
  photo?: string
  photoAlt?: string
}

export function PageHeader({ scene, eyebrow, title, description, actions, photo, photoAlt }: PageHeaderProps) {
  return (
    <header className="journal-cover">
      <img
        className="journal-scene"
        src={photo || scenes[scene]}
        alt={photo ? photoAlt ?? '' : ''}
        onError={photo ? ({ currentTarget }) => {
          if (currentTarget.getAttribute('src') !== scenes[scene]) {
            currentTarget.alt = ''
            currentTarget.src = scenes[scene]
          }
        } : undefined}
      />
      <div className="journal-heading">
        <p>{eyebrow}</p>
        <h1>{title}</h1>
        {description && <div className="mt-2 text-sm leading-relaxed md:text-base">{description}</div>}
      </div>
      {actions && <div className="journal-actions flex flex-wrap gap-2">{actions}</div>}
    </header>
  )
}
