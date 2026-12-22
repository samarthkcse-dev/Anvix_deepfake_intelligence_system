import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  Download,
  FileImage,
  FileText,
  FileVideo,
  FolderOpen,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { AppLayout } from '../components/AppLayout'
import { CopyButton } from '../components/ui/CopyButton'
import { EmptyState } from '../components/ui/EmptyState'
import { StatusBadge } from '../components/ui/StatusBadge'
import { Tooltip } from '../components/ui/Tooltip'
import { useAuth } from '../context/AuthContext'
import {
  deleteForensicCase,
  listForensicCases,
  type ForensicCaseRecord,
} from '../lib/casesService'
import { downloadForensicPdfReport } from '../lib/reportPdf'

const verdictTabs = [
  { value: 'all', label: 'All', accent: 'text-cyan-400' },
  { value: 'authentic', label: 'Authentic', accent: 'text-emerald-400' },
  { value: 'suspicious', label: 'Suspicious', accent: 'text-amber-400' },
  { value: 'manipulated', label: 'Manipulated', accent: 'text-rose-400' },
]

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const val = bytes / Math.pow(1024, idx)
  return `${val.toFixed(idx === 0 ? 0 : 2)} ${units[idx]}`
}

export function MyCasesPage() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [verdictFilter, setVerdictFilter] = useState('all')
  const [mediaFilter, setMediaFilter] = useState('all')

  const [cases, setCases] = useState<ForensicCaseRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [selectedCase, setSelectedCase] = useState<ForensicCaseRecord | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const fetchCases = async () => {
      if (!user) {
        setLoading(false)
        return
      }
      setLoading(true)
      setLoadError(null)
      const { data, error } = await listForensicCases(user.id)
      if (!active) return
      if (error) {
        setLoadError(error)
      } else {
        setCases(data)
      }
      setLoading(false)
    }
    void fetchCases()
    return () => {
      active = false
    }
  }, [user])

  const filteredCases = useMemo(() => {
    const q = query.trim().toLowerCase()
    return cases.filter((item) => {
      if (verdictFilter !== 'all' && item.verdict !== verdictFilter) return false
      if (mediaFilter !== 'all' && item.media_type !== mediaFilter) return false
      if (q) {
        const matchesName = item.filename.toLowerCase().includes(q)
        const matchesHash = item.sha256.toLowerCase().includes(q)
        if (!matchesName && !matchesHash) return false
      }
      return true
    })
  }, [cases, query, verdictFilter, mediaFilter])

  const hasActiveFilters =
    Boolean(query.trim()) || verdictFilter !== 'all' || mediaFilter !== 'all'

  const handleResetFilters = () => {
    setQuery('')
    setVerdictFilter('all')
    setMediaFilter('all')
  }

  const handleDelete = async (caseId: string) => {
    if (!user || deletingId) return
    setDeletingId(caseId)
    const { error } = await deleteForensicCase(caseId, user.id)
    if (!error) {
      setCases((prev) => prev.filter((c) => c.id !== caseId))
      if (selectedCase?.id === caseId) setSelectedCase(null)
    }
    setDeletingId(null)
  }

  return (
    <AppLayout
      title="My Cases"
      subtitle="Audit trail of analyzed media, SHA-256 digests, and forensic reports"
      actions={
        <Link
          to="/new-check"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md btn-gradient-primary px-3.5 py-2 font-label text-label-lg text-on-primary shadow-lg shadow-cyan-500/20 transition-all duration-state-change hover:shadow-cyan-500/40"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          <span className="hidden sm:inline">New Check</span>
        </Link>
      }
    >
      <div className="animate-fade-in space-y-6">
        {/* Compact hero */}
        <div className="relative overflow-hidden rounded-xl border border-cyan-400/20 bg-[#050914] px-5 py-4">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-16 right-0 h-40 w-40 rounded-full bg-cyan-500/15 blur-[70px]" />
            <div
              className="absolute inset-0 opacity-[0.1]"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(34,211,238,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.5) 1px, transparent 1px)',
                backgroundSize: '32px 32px',
                maskImage: 'radial-gradient(ellipse at 30% 50%, black 30%, transparent 75%)',
                WebkitMaskImage: 'radial-gradient(ellipse at 30% 50%, black 30%, transparent 75%)',
              }}
            />
          </div>
          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5">
                <Sparkles className="h-3 w-3 text-cyan-300" strokeWidth={2} />
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan-300">
                  Case audit trail
                </span>
              </div>
              <h2 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                Every check,{' '}
                <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                  forensically recorded
                </span>
              </h2>
              <p className="mt-1 font-body text-[13px] text-cyan-100/60">
                Filters apply instantly across filename, SHA-256 digest, verdict, and media type.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-md border border-emerald-400/25 bg-emerald-400/10 px-3 py-2">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2} />
              <div>
                <div className="font-mono text-[9px] uppercase tracking-wider text-emerald-300/60">
                  Recorded
                </div>
                <div className="font-mono text-sm font-semibold tabular-nums text-emerald-300">
                  {cases.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        {loadError && (
          <div className="flex items-start gap-3 rounded-lg border border-rose-500/30 bg-rose-500/10 p-4">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" strokeWidth={1.75} />
            <div className="font-body text-body-sm text-rose-200">
              Could not load saved cases from Supabase: {loadError}
            </div>
          </div>
        )}

        {/* Filter bar */}
        <div className="rounded-lg card-enterprise p-4">
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="flex w-full items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 transition-all duration-state-change focus-within:border-cyan-400/60 focus-within:ring-1 focus-within:ring-cyan-400/30 sm:w-72">
                <Search className="h-4 w-4 shrink-0 text-on-surface-muted" strokeWidth={1.75} />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search filename or SHA-256..."
                  aria-label="Search cases by filename or SHA-256"
                  className="w-full border-0 bg-transparent p-0 font-body text-body-sm text-on-surface placeholder-on-surface-muted focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search query"
                    className="text-on-surface-muted transition-colors hover:text-cyan-400"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                )}
              </div>

              <div
                role="group"
                aria-label="Filter by verdict"
                className="inline-flex max-w-full items-center overflow-x-auto rounded-md border border-border bg-surface p-1"
              >
                {verdictTabs.map((tab) => {
                  const active = verdictFilter === tab.value
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => setVerdictFilter(tab.value)}
                      className={`whitespace-nowrap rounded px-3 py-1 font-label text-label-sm transition-all duration-state-change ${
                        active
                          ? `border border-cyan-400/40 bg-cyan-400/10 ${tab.accent}`
                          : 'border border-transparent text-on-surface-muted hover:text-on-surface'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              <select
                value={mediaFilter}
                onChange={(e) => setMediaFilter(e.target.value)}
                aria-label="Filter by media type"
                className="rounded-md border border-border bg-surface px-3 py-2 font-body text-body-sm text-on-surface transition-colors duration-state-change focus:border-cyan-400/60 focus:outline-none focus:ring-1 focus:ring-cyan-400/30"
              >
                <option value="all">All Media</option>
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-2 font-label text-label-sm text-on-surface-muted transition-colors duration-state-change hover:border-cyan-400/50 hover:text-cyan-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-on-surface-muted">
              <span className="nc-blink inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" strokeWidth={1.75} />
              <span className="tabular-nums">
                {filteredCases.length} recorded case{filteredCases.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>
        </div>

        {/* Cases table */}
        <div className="overflow-hidden rounded-lg card-enterprise">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-surface-sidebar/70">
                  <th className="px-6 py-3.5 font-label text-label-sm uppercase tracking-wider text-on-surface-muted">
                    File &amp; Media
                  </th>
                  <th className="px-6 py-3.5 font-label text-label-sm uppercase tracking-wider text-on-surface-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <span>SHA-256</span>
                      <Tooltip content="Cryptographic digest linking each report to the exact evidence file." />
                    </span>
                  </th>
                  <th className="px-6 py-3.5 font-label text-label-sm uppercase tracking-wider text-on-surface-muted">
                    Verdict
                  </th>
                  <th className="px-6 py-3.5 font-label text-label-sm uppercase tracking-wider text-on-surface-muted">
                    Model Score
                  </th>
                  <th className="px-6 py-3.5 font-label text-label-sm uppercase tracking-wider text-on-surface-muted">
                    Date
                  </th>
                  <th className="px-6 py-3.5 text-right font-label text-label-sm uppercase tracking-wider text-on-surface-muted">
                    Report
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <span className="inline-flex items-center gap-2 font-body text-body-sm text-on-surface-muted">
                        <Loader2 className="h-4 w-4 animate-spin text-cyan-400" strokeWidth={2} />
                        <span>Loading recorded forensic cases...</span>
                      </span>
                    </td>
                  </tr>
                ) : filteredCases.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-0">
                      <EmptyState
                        icon={<FolderOpen className="h-6 w-6" strokeWidth={1.75} />}
                        title={
                          hasActiveFilters
                            ? 'No matching cases found'
                            : 'No forensic cases recorded'
                        }
                        description={
                          hasActiveFilters
                            ? 'No cases match your current search or filter criteria. Try clearing your filters or running a new check.'
                            : 'Submitted files, SHA-256 fingerprints, verdicts, and downloadable forensic reports will appear here.'
                        }
                        action={
                          <Link
                            to="/new-check"
                            className="inline-flex items-center gap-2 rounded-md btn-gradient-primary px-4 py-2 font-label text-label-lg text-on-primary shadow-lg shadow-cyan-500/20 transition-all duration-state-change hover:shadow-cyan-500/40"
                          >
                            <Plus className="h-4 w-4" strokeWidth={2} />
                            <span>Run a New Check</span>
                          </Link>
                        }
                        secondaryAction={
                          hasActiveFilters ? (
                            <button
                              type="button"
                              onClick={handleResetFilters}
                              className="inline-flex items-center gap-2 rounded-md border border-border bg-surface-elevated px-4 py-2 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:border-cyan-400/50"
                            >
                              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                              <span>Clear filters</span>
                            </button>
                          ) : undefined
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  filteredCases.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-border/70 transition-colors hover:bg-surface-elevated/40"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface">
                            {item.media_type === 'video' ? (
                              <FileVideo className="h-4 w-4 text-cyan-400" strokeWidth={1.75} />
                            ) : (
                              <FileImage className="h-4 w-4 text-emerald-400" strokeWidth={1.75} />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="max-w-[200px] truncate font-title text-title-sm text-on-surface">
                              {item.filename}
                            </div>
                            <div className="font-mono text-[11px] uppercase text-on-surface-muted">
                              {item.media_type} · {formatBytes(item.file_size_bytes)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs text-cyan-300/90">
                            {item.sha256.slice(0, 12)}…{item.sha256.slice(-6)}
                          </span>
                          <CopyButton value={item.sha256} />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {item.verdict ? (
                          <StatusBadge variant={item.verdict} size="sm" />
                        ) : (
                          <StatusBadge variant="pending" size="sm" />
                        )}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-on-surface">
                        {item.confidence !== null
                          ? `${(item.confidence * 100).toFixed(2)}%`
                          : 'N/A'}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-on-surface-muted">
                        {new Date(item.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedCase(item)}
                            className="inline-flex items-center gap-1 rounded border border-border bg-surface px-2.5 py-1 font-label text-label-sm text-on-surface transition-colors hover:border-cyan-400/50 hover:text-cyan-300"
                          >
                            <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <span>Report</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadForensicPdfReport(item)}
                            title="Download PDF Report"
                            className="inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 font-label text-label-sm text-cyan-300 transition-colors hover:bg-cyan-500/20"
                          >
                            <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <span>PDF</span>
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={() => void handleDelete(item.id)}
                            title="Delete case"
                            className="inline-flex items-center justify-center rounded border border-border bg-surface p-1.5 text-on-surface-muted transition-colors hover:border-rose-500/40 hover:text-rose-400 disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Forensic Report Modal */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-border bg-surface-card shadow-2xl">
            <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-sidebar px-6 py-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-400">
                  ANVIX Forensic Report
                </div>
                <h3 className="font-headline text-headline-md text-on-surface">
                  {selectedCase.filename}
                </h3>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => downloadForensicPdfReport(selectedCase)}
                  className="inline-flex items-center gap-1.5 rounded-md btn-gradient-primary px-4 py-2 font-label text-label-sm text-on-primary"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Download PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCase(null)}
                  aria-label="Close report"
                  className="rounded-md border border-border bg-surface p-2 text-on-surface-muted hover:text-on-surface"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-4">
                <div>
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                    Verdict
                  </div>
                  {selectedCase.verdict && <StatusBadge variant={selectedCase.verdict} size="md" />}
                </div>
                <div>
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                    Model Score
                  </div>
                  <div className="font-mono text-lg font-semibold text-on-surface">
                    {selectedCase.confidence !== null
                      ? `${(selectedCase.confidence * 100).toFixed(2)}%`
                      : 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                    Real / Fake
                  </div>
                  <div className="font-mono text-xs text-on-surface">
                    {selectedCase.prob_real !== null && selectedCase.prob_fake !== null
                      ? `Real ${(selectedCase.prob_real * 100).toFixed(2)}% · Fake ${(selectedCase.prob_fake * 100).toFixed(2)}%`
                      : 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                    Recorded
                  </div>
                  <div className="font-mono text-xs text-cyan-300">
                    {new Date(selectedCase.created_at).toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-surface p-4">
                <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                  SHA-256 Integrity Digest
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="break-all font-mono text-xs text-cyan-300">
                    {selectedCase.sha256}
                  </span>
                  <CopyButton value={selectedCase.sha256} />
                </div>
              </div>

              {(selectedCase.heatmap_base64 || selectedCase.overlay_base64) && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {selectedCase.heatmap_base64 && (
                    <div className="rounded-lg border border-border bg-surface p-4">
                      <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                        XAI Attribution Heatmap
                      </div>
                      <img
                        src={selectedCase.heatmap_base64}
                        alt="XAI Attribution Heatmap"
                        className="max-h-64 w-full rounded border border-border bg-[#050914] object-contain"
                      />
                    </div>
                  )}
                  {selectedCase.overlay_base64 && (
                    <div className="rounded-lg border border-border bg-surface p-4">
                      <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                        Attribution Overlay
                      </div>
                      <img
                        src={selectedCase.overlay_base64}
                        alt="Attribution Overlay"
                        className="max-h-64 w-full rounded border border-border bg-[#050914] object-contain"
                      />
                    </div>
                  )}
                </div>
              )}

              {selectedCase.explanation && (
                <div className="space-y-2.5 rounded-lg border border-border bg-surface p-4">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                    ANVIX Technical AI Explanation
                  </div>
                  {selectedCase.explanation.ai_narrative && (
                    <div className="whitespace-pre-line rounded-md border border-cyan-500/25 bg-cyan-500/[0.06] p-3.5 font-body text-body-sm leading-relaxed text-on-surface">
                      {selectedCase.explanation.ai_narrative}
                    </div>
                  )}
                  <p className="font-body text-body-sm text-on-surface">
                    {selectedCase.explanation.decision_analysis}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    {selectedCase.explanation.occlusion_summary}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    {selectedCase.explanation.technical_interpretation}
                  </p>
                  <div className="rounded border border-amber-500/30 bg-amber-500/10 p-3 font-body text-body-sm text-amber-200/90">
                    {selectedCase.explanation.forensic_limitation}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
