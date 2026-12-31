import type { ReactNode } from 'react'
import { InkScene, type Scene } from '../InkScene'

interface PageHeaderProps {
  scene: Scene
  eyebrow: string
  title: string
  description?: ReactNode
  actions?: ReactNode
  photo?: string
  photoAlt?: string
}

export function PageHeader({ scene, eyebrow, title, description, actions, photo, photoAlt }: PageHeaderProps) {
  return (
    <header className={photo ? 'journal-cover has-photo' : 'journal-cover'}>
      <div className="journal-heading">
        <p className="rider-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <div className="mt-2 text-sm leading-relaxed md:text-base">{description}</div>}
      </div>
      <InkScene scene={scene} photo={photo} alt={photoAlt} className="journal-scene" />
      {actions && <div className="journal-actions flex flex-wrap gap-2">{actions}</div>}
    </header>
  )
}
