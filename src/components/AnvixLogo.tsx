import { Link } from 'react-router-dom'

interface AnvixLogoProps {
  to?: string
  subtitle?: string
}

export function AnvixLogo({ to = '/', subtitle }: AnvixLogoProps) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-3 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded"
    >
      <div className="relative w-9 h-9 rounded-md bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0 shadow-glow-primary/40 group-hover:shadow-glow-accent transition-shadow duration-state-change">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 3L4.5 20H8.2L12 11.2L15.8 20H19.5L12 3Z" fill="#FFFFFF" />
          <path d="M3 13.5H21" stroke="#06B6D4" strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="12" cy="13.5" r="1.75" fill="#0B1120" stroke="#FFFFFF" strokeWidth="1.25" />
        </svg>
      </div>
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span className="font-title text-title-md text-on-surface tracking-wider font-bold leading-tight">
            ANVIX
          </span>
          <span className="px-1.5 py-0.5 rounded bg-accent/10 border border-accent/25 font-mono text-[10px] leading-none text-accent uppercase tracking-wider">
            Labs
          </span>
        </div>
        {subtitle && (
          <span className="font-label text-label-sm text-on-surface-muted leading-tight">
            {subtitle}
          </span>
        )}
      </div>
    </Link>
  )
}
