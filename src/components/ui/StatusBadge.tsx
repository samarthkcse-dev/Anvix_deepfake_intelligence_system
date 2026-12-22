import type { ReactNode } from 'react'
import { CheckCircle2, ShieldAlert, ShieldCheck, Clock, Radio } from 'lucide-react'

export type VerdictType = 'authentic' | 'suspicious' | 'manipulated' | 'pending' | 'ready'

interface StatusBadgeProps {
  variant: VerdictType
  label?: string
  icon?: ReactNode
  size?: 'sm' | 'md'
}

const variantConfig: Record<
  VerdictType,
  { defaultLabel: string; classes: string; dotClass: string; Icon: typeof CheckCircle2 }
> = {
  authentic: {
    defaultLabel: 'Authentic',
    classes: 'text-success bg-success-container/50 border-success/40',
    dotClass: 'bg-success',
    Icon: CheckCircle2,
  },
  suspicious: {
    defaultLabel: 'Suspicious',
    classes: 'text-warning bg-warning-container/50 border-warning/40',
    dotClass: 'bg-warning',
    Icon: ShieldAlert,
  },
  manipulated: {
    defaultLabel: 'Manipulated',
    classes: 'text-error bg-error-container/50 border-error/40',
    dotClass: 'bg-error',
    Icon: ShieldCheck,
  },
  pending: {
    defaultLabel: 'Pending',
    classes: 'text-on-surface-muted bg-surface-elevated border-border',
    dotClass: 'bg-on-surface-muted',
    Icon: Clock,
  },
  ready: {
    defaultLabel: 'Ready',
    classes: 'text-accent bg-accent-container/40 border-accent/35',
    dotClass: 'bg-accent',
    Icon: Radio,
  },
}

export function StatusBadge({ variant, label, icon, size = 'sm' }: StatusBadgeProps) {
  const cfg = variantConfig[variant]
  const Icon = cfg.Icon
  const padding = size === 'sm' ? 'px-2.5 py-0.5 text-label-sm' : 'px-3 py-1 text-label-lg'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-label ${padding} ${cfg.classes}`}
    >
      {icon ?? <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />}
      <span>{label ?? cfg.defaultLabel}</span>
    </span>
  )
}
