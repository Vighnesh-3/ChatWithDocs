import { clsx } from 'clsx'
import { Spinner } from './Spinner'

export function Button({ children, variant = 'primary', loading, className, ...props }) {
  const base = variant === 'primary' ? 'btn-primary' : 'btn-ghost'
  return (
    <button className={clsx(base, className)} disabled={loading || props.disabled} {...props}>
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  )
}
