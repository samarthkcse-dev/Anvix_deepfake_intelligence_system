import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

interface CopyButtonProps {
  value: string
  label?: string
  className?: string
}

export function CopyButton({ value, label = 'Copy', className = '' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={copied ? 'Copied to clipboard' : label}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-card border border-border hover:border-primary/60 text-on-surface-muted hover:text-on-surface font-label text-label-sm transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${className}`}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-success" strokeWidth={2} />
          <span className="text-success">Copied</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>{label}</span>
        </>
      )}
    </button>
  )
}
