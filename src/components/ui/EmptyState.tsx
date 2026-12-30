import { Compass } from 'lucide-react'
import type { PropsWithChildren } from 'react'

export function EmptyState({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <section className="surface-panel journal-empty px-5 py-8 text-center md:px-10 md:py-10">
      <Compass aria-hidden="true" size={42} strokeWidth={1.5} className="mx-auto mb-3 text-amber-800" />
      <h2 className="empty-state-title font-serif text-2xl text-stone-950">{title}</h2>
      <div className="mx-auto mt-3 max-w-xl text-sm leading-6 text-stone-600">{children}</div>
    </section>
  )
}
