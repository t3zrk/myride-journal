import type { AnchorHTMLAttributes, ButtonHTMLAttributes, PropsWithChildren } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cn } from '../../utils/cn'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: Variant }

const styles: Record<Variant, string> = {
  primary: 'border-stone-950 bg-stone-950 text-stone-50 hover:bg-stone-800',
  secondary: 'border-stone-950 bg-stone-950 text-stone-50 hover:bg-stone-800',
  outline: 'border-stone-700 bg-transparent text-stone-950 hover:bg-stone-100',
  ghost: 'border-transparent text-stone-700 hover:bg-stone-100',
  destructive: 'border-red-700 text-red-700 hover:bg-red-50',
}

function buttonClassName(variant: Variant = 'primary', className?: string) {
  return cn(
    'journal-button inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 active:translate-y-0 disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-50',
    `journal-${variant}`, styles[variant], className,
  )
}

export function Button({ className, variant = 'primary', children, ...props }: PropsWithChildren<ButtonProps>) {
  return <button className={buttonClassName(variant, className)} {...props}>{children}</button>
}

interface ButtonLinkProps extends Omit<LinkProps, 'className'> { variant?: Variant; className?: string }

export function ButtonLink({ className, variant = 'primary', children, ...props }: PropsWithChildren<ButtonLinkProps>) {
  return <Link className={buttonClassName(variant, className)} {...props}>{children}</Link>
}

interface ExternalButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> { variant?: Variant }

export function ExternalButtonLink({ className, variant = 'primary', children, ...props }: PropsWithChildren<ExternalButtonLinkProps>) {
  return <a className={buttonClassName(variant, className)} {...props}>{children}</a>
}
