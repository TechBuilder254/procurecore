import { type ButtonHTMLAttributes, forwardRef } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
}

function variantClass(variant: Variant): string {
  switch (variant) {
    case 'primary':
      return 'bg-indigo-600 text-white hover:bg-indigo-500 focus-visible:outline-indigo-600'
    case 'secondary':
      return 'bg-slate-900 text-white hover:bg-slate-800 focus-visible:outline-slate-900'
    case 'danger':
      return 'bg-rose-600 text-white hover:bg-rose-500 focus-visible:outline-rose-600'
    case 'ghost':
    default:
      return 'bg-transparent text-slate-900 hover:bg-slate-100 focus-visible:outline-slate-300'
  }
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = 'primary', type, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type ?? 'button'}
      className={[
        'inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium',
        'transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-60',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
        variantClass(variant),
        className ?? '',
      ].join(' ')}
      {...props}
    />
  )
})

