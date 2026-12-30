import type { PropsWithChildren, ReactNode } from 'react'
import { cn } from '../../utils/cn'

export function Section({ title, action, className, children }: PropsWithChildren<{ title: string; action?: ReactNode; className?: string }>) {
  return (
    <section className={cn('py-2 md:py-3', className)}>
      <div className="journal-section mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-stone-200 pb-3">
        <h2 className="font-display text-[1.85rem] font-bold leading-none text-stone-950 md:text-[2.1rem]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}
