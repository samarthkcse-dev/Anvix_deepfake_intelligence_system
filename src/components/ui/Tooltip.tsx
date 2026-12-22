import { useId, useState, type ReactNode } from 'react'
import { HelpCircle } from 'lucide-react'

interface TooltipProps {
  content: string
  children?: ReactNode
  side?: 'top' | 'bottom'
  className?: string
}

export function Tooltip({ content, children, side = 'top', className = '' }: TooltipProps) {
  const [open, setOpen] = useState(false)
  const tooltipId = useId()

  const positionClasses =
    side === 'top' ? 'bottom-full left-1/2 -translate-x-1/2 mb-2' : 'top-full left-1/2 -translate-x-1/2 mt-2'

  return (
    <span
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children ?? (
        <button
          type="button"
          aria-describedby={open ? tooltipId : undefined}
          aria-label={content}
          className="inline-flex items-center justify-center text-on-surface-muted hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-full transition-colors duration-state-change"
        >
          <HelpCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      )}
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`pointer-events-none absolute z-50 w-60 px-3 py-2 rounded-md bg-surface-elevated border border-border shadow-card-elevated font-body text-body-sm text-on-surface leading-snug text-left animate-fade-in ${positionClasses}`}
        >
          {content}
        </span>
      )}
    </span>
  )
}
