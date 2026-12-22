import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
  secondaryAction?: ReactNode
}

export function EmptyState({ icon, title, description, action, secondaryAction }: EmptyStateProps) {
  return (
    <div className="px-6 py-14 flex flex-col items-center justify-center text-center forensic-grid-bg">
      <div className="relative mb-5">
        <div className="w-14 h-14 rounded-xl bg-surface-elevated border border-border flex items-center justify-center text-accent shadow-card-subtle">
          {icon}
        </div>
        <span
          className="absolute -inset-2 rounded-2xl border border-accent/15 pointer-events-none"
          aria-hidden="true"
        />
      </div>
      <h3 className="font-title text-title-md text-on-surface mb-1.5">{title}</h3>
      <p className="font-body text-body-sm text-on-surface-muted max-w-md mb-6 leading-relaxed">
        {description}
      </p>
      {(action || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  )
}
