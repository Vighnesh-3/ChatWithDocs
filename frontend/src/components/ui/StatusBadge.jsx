import { clsx } from 'clsx'

const config = {
  Pending:    { label: 'Pending',    cls: 'bg-ink-faint/30 text-ink-muted' },
  Processing: { label: 'Processing', cls: 'bg-warning/15 text-warning animate-pulse-soft' },
  Ready:      { label: 'Ready',      cls: 'bg-success/15 text-success' },
  Failed:     { label: 'Failed',     cls: 'bg-danger/15 text-danger' },
}

export function StatusBadge({ status }) {
  const { label, cls } = config[status] ?? config.Pending
  return (
    <span className={clsx('text-xs font-medium px-2.5 py-1 rounded-full', cls)}>
      {label}
    </span>
  )
}
