import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Download,
  FileImage,
  FileSearch,
  FileVideo,
  Fingerprint,
  FolderOpen,
  Gauge,
  History,
  Lock,
  Plus,
  Scan,
  ScanFace,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Zap,
} from 'lucide-react'
import { AppLayout } from '../components/AppLayout'
import { EmptyState } from '../components/ui/EmptyState'
import { StatusBadge } from '../components/ui/StatusBadge'
import { Tooltip } from '../components/ui/Tooltip'
import { useAuth } from '../context/AuthContext'
import { listForensicCases, type ForensicCaseRecord } from '../lib/casesService'
import { downloadForensicPdfReport } from '../lib/reportPdf'

/* -------------------------------------------------------------------------- */
/*  Data                                                                      */
/* -------------------------------------------------------------------------- */

const summaryCards = [
  {
    label: 'Total Checks',
    value: '0',
    icon: Scan,
    tone: 'text-cyan-400',
    ring: 'from-cyan-400 to-sky-500',
    borderAccent: 'border-t-cyan-400/60',
    tooltip: 'Total number of media files submitted for forensic inspection.',
  },
  {
    label: 'Authentic',
    value: '0',
    icon: CheckCircle2,
    tone: 'text-emerald-400',
    ring: 'from-emerald-400 to-teal-500',
    borderAccent: 'border-t-emerald-400/60',
    tooltip: 'Files with no significant indicators of AI generation or manipulation.',
  },
  {
    label: 'Suspicious',
    value: '0',
    icon: ShieldAlert,
    tone: 'text-amber-400',
    ring: 'from-amber-400 to-orange-500',
    borderAccent: 'border-t-amber-400/60',
    tooltip: 'Files with mixed signals or missing metadata requiring analyst review.',
  },
  {
    label: 'Manipulated',
    value: '0',
    icon: ShieldCheck,
    tone: 'text-rose-400',
    ring: 'from-rose-400 to-red-500',
    borderAccent: 'border-t-rose-400/60',
    tooltip: 'Files exhibiting strong indicators of synthetic media or tampering.',
  },
]

const quickActions = [
  {
    label: 'Upload Media',
    description: 'Image, video, or audio up to 50 MB',
    icon: UploadCloud,
    href: '/new-check',
    accent: 'text-cyan-400',
    ring: 'from-cyan-400/20 to-sky-500/10',
  },
  {
    label: 'Browse Cases',
    description: 'Review previous forensic reports',
    icon: FolderOpen,
    href: '/cases',
    accent: 'text-violet-400',
    ring: 'from-violet-400/20 to-fuchsia-500/10',
  },
  {
    label: 'Read Methodology',
    description: 'How the detection engines work',
    icon: FileSearch,
    href: '/how-it-works',
    accent: 'text-emerald-400',
    ring: 'from-emerald-400/20 to-teal-500/10',
  },
  {
    label: 'Configure Scan',
    description: 'Set default engines & preferences',
    icon: Settings,
    href: '/settings',
    accent: 'text-amber-400',
    ring: 'from-amber-400/20 to-orange-500/10',
  },
]

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export function DashboardPage() {
  const { user, profile } = useAuth()
  const [cases, setCases] = useState<ForensicCaseRecord[]>([])

  useEffect(() => {
    let active = true
    if (!user) return
    void listForensicCases(user.id).then(({ data }) => {
      if (active) setCases(data)
    })
    return () => {
      active = false
    }
  }, [user])

  const counts = {
    total: cases.length,
    authentic: cases.filter((c) => c.verdict === 'authentic').length,
    suspicious: cases.filter((c) => c.verdict === 'suspicious').length,
    manipulated: cases.filter((c) => c.verdict === 'manipulated').length,
  }

  const dynamicSummaryValues: Record<string, string> = {
    'Total Checks': String(counts.total),
    Authentic: String(counts.authentic),
    Suspicious: String(counts.suspicious),
    Manipulated: String(counts.manipulated),
  }

  const firstName =
    (
      profile?.full_name?.trim() ||
      (user?.user_metadata?.full_name as string | undefined)?.trim() ||
      ''
    ).split(/\s+/)[0] || 'Analyst'

  const engines = [
    {
      label: 'Face & Lip Movement',
      enabled: profile ? profile.default_face_check : true,
      icon: ScanFace,
      accent: 'text-cyan-400',
    },
    {
      label: 'AI-Generated Traces',
      enabled: profile ? profile.default_ai_trace : true,
      icon: ShieldAlert,
      accent: 'text-violet-400',
    },
    {
      label: 'File History & Edits',
      enabled: profile ? profile.default_file_history : true,
      icon: History,
      accent: 'text-emerald-400',
    },
  ]

  const activeEngines = engines.filter((e) => e.enabled).length

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Forensic verification overview and pipeline readiness"
    >
      {/* Animation keyframes */}
      <style>{`
        @keyframes dash-blink {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.2; }
        }
        .dash-blink { animation: dash-blink 1.6s ease-in-out infinite; }

        @keyframes dash-pulse-ring {
          0%   { transform: scale(0.9); opacity: 0.7; }
          100% { transform: scale(1.4); opacity: 0; }
        }
        .dash-pulse::after {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 9999px;
          background: currentColor;
          animation: dash-pulse-ring 2s ease-out infinite;
        }

        @keyframes dash-float {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-5px); }
        }
        .dash-float { animation: dash-float 6s ease-in-out infinite; }

        @media (prefers-reduced-motion: reduce) {
          .dash-blink, .dash-pulse::after, .dash-float { animation: none !important; }
        }
      `}</style>

      <div className="animate-fade-in space-y-6">
        {/* ---------------------------------------------------------------- */}
        {/* Hero banner                                                      */}
        {/* ---------------------------------------------------------------- */}
        <div className="relative overflow-hidden rounded-xl border border-cyan-400/20 bg-[#050914] p-6 sm:p-7">
          {/* Ambient backdrop */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-24 right-0 h-56 w-56 rounded-full bg-cyan-500/20 blur-[90px]" />
            <div className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-violet-500/20 blur-[90px]" />
            <div
              className="absolute inset-0 opacity-[0.1]"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(34,211,238,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.5) 1px, transparent 1px)',
                backgroundSize: '36px 36px',
                maskImage: 'radial-gradient(ellipse at 40% 40%, black 30%, transparent 75%)',
                WebkitMaskImage: 'radial-gradient(ellipse at 40% 40%, black 30%, transparent 75%)',
              }}
            />
          </div>

          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
                  Workspace Ready · {activeEngines}/3 engines armed
                </span>
              </div>

              <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Welcome back,{' '}
                <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                  {firstName}
                </span>
              </h1>

              <p className="font-body text-body-sm leading-relaxed text-cyan-100/60">
                Upload a photo, video, or audio recording (up to 50 MB) to generate a SHA-256
                integrity fingerprint and run multi-signal forensic checks.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/cases"
                className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-4 py-2.5 font-label text-label-lg text-white backdrop-blur transition-colors duration-state-change hover:border-cyan-400/40 hover:bg-white/10"
              >
                <FolderOpen className="h-4 w-4 text-cyan-300" strokeWidth={1.75} />
                <span>My Cases</span>
              </Link>
              <Link
                to="/new-check"
                className="group inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-cyan-400 to-sky-500 px-5 py-2.5 font-label text-label-lg font-semibold text-[#050914] shadow-lg shadow-cyan-500/30 transition-all duration-state-change hover:shadow-cyan-400/50"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                <span>New Check</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2.5} />
              </Link>
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Summary metrics                                                  */}
        {/* ---------------------------------------------------------------- */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.label}
                className={`group relative overflow-hidden rounded-lg card-enterprise border-t-2 ${card.borderAccent} p-5 transition-all duration-state-change hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/5`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="mb-1.5 flex items-center gap-1.5 font-label text-label-sm uppercase tracking-wider text-on-surface-muted">
                      <span>{card.label}</span>
                      <Tooltip content={card.tooltip} />
                    </div>
                    <div className="font-display text-3xl font-bold tabular-nums text-on-surface">
                      {dynamicSummaryValues[card.label] ?? card.value}
                    </div>
                  </div>
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surface-elevated transition-transform duration-state-change group-hover:scale-110 ${card.tone}`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1.5">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-surface-elevated">
                    <div className={`h-full w-0 rounded-full bg-gradient-to-r ${card.ring}`} />
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-muted/60">
                    Idle
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Verdict distribution + Scan profile                              */}
        {/* ---------------------------------------------------------------- */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Verdict distribution */}
          <section className="flex flex-col justify-between gap-5 rounded-lg card-enterprise p-6 lg:col-span-7">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-headline text-headline-md text-on-surface">
                  Verdict Distribution
                </h3>
                <p className="mt-0.5 font-body text-body-sm text-on-surface-muted">
                  Classification breakdown across completed forensic checks
                </p>
              </div>
              <span className="rounded border border-border bg-surface px-2.5 py-1 font-mono text-[11px] tabular-nums text-on-surface-muted">
                0 analyses
              </span>
            </div>

            <div className="flex flex-col items-center gap-8 py-2 sm:flex-row">
              {/* Animated ring */}
              <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                  <defs>
                    <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#22d3ee" />
                      <stop offset="50%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#a78bfa" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="#0e1a2e"
                    strokeWidth="10"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="url(#ringGradient)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray="301.6"
                    strokeDashoffset="301.6"
                    className="transition-all duration-1000"
                    opacity="0.25"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-display text-2xl font-bold tabular-nums text-on-surface">
                    0
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                    Total checks
                  </span>
                </div>
              </div>

              <div className="w-full flex-1 space-y-3">
                {[
                  { label: 'Authentic', color: 'bg-emerald-400', glow: 'shadow-emerald-400/40', count: 0, total: 0 },
                  { label: 'Suspicious', color: 'bg-amber-400', glow: 'shadow-amber-400/40', count: 0, total: 0 },
                  { label: 'Manipulated', color: 'bg-rose-400', glow: 'shadow-rose-400/40', count: 0, total: 0 },
                ].map((item) => (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-center justify-between font-body text-body-sm">
                      <span className="inline-flex items-center gap-2 text-on-surface">
                        <span className={`h-2 w-2 rounded-full ${item.color} ${item.glow} shadow-sm`} />
                        <span>{item.label}</span>
                      </span>
                      <span className="font-mono text-mono-sm tabular-nums text-on-surface-muted">
                        {item.count} <span className="text-on-surface-muted/50">(0%)</span>
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full border border-border/60 bg-surface">
                      <div className={`h-full w-0 rounded-full ${item.color}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-border pt-3 font-body text-body-sm text-on-surface-muted">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" strokeWidth={1.75} />
              <span>Submit your first check to populate this chart.</span>
            </div>
          </section>

          {/* Scan profile */}
          <section className="flex flex-col justify-between gap-4 rounded-lg card-enterprise p-6 lg:col-span-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-headline text-headline-md text-on-surface">
                  Default Scan Profile
                </h3>
                <p className="mt-0.5 font-body text-body-sm text-on-surface-muted">
                  Pre-selected engines for new checks
                </p>
              </div>
              <Link
                to="/settings"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5 font-label text-label-sm text-on-surface-muted transition-colors duration-state-change hover:border-cyan-400/50 hover:text-cyan-400"
              >
                <Settings className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Configure</span>
              </Link>
            </div>

            <div className="space-y-2.5">
              {engines.map((eng) => {
                const Icon = eng.icon
                return (
                  <div
                    key={eng.label}
                    className="group flex items-center justify-between rounded-md border border-border bg-surface p-3 transition-colors duration-state-change hover:border-cyan-400/30"
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded border border-border bg-surface-elevated transition-transform duration-state-change group-hover:scale-110 ${eng.accent}`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </div>
                      <span className="font-body text-body-sm text-on-surface">{eng.label}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-label text-[11px] ${
                        eng.enabled
                          ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-400'
                          : 'border-border bg-surface-elevated text-on-surface-muted'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          eng.enabled ? 'bg-emerald-400 dash-blink' : 'bg-on-surface-muted/40'
                        }`}
                      />
                      {eng.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                )
              })}
            </div>

            <Link
              to="/new-check"
              className="group inline-flex items-center justify-between rounded-md border border-cyan-400/30 bg-cyan-400/[0.06] px-4 py-2.5 font-label text-label-lg text-cyan-400 transition-all duration-state-change hover:border-cyan-400/60 hover:bg-cyan-400/10"
            >
              <span className="inline-flex items-center gap-2">
                <Zap className="h-4 w-4" strokeWidth={2} />
                Launch forensic check
              </span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            </Link>
          </section>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Quick actions                                                    */}
        {/* ---------------------------------------------------------------- */}
        <section>
          <div className="mb-4 flex items-end justify-between">
            <div>
              <span className="font-label text-label-sm uppercase tracking-wider text-cyan-500">
                Quick actions
              </span>
              <h3 className="mt-1 font-headline text-headline-md text-on-surface">
                Jump straight in
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action) => {
              const Icon = action.icon
              return (
                <Link
                  key={action.label}
                  to={action.href}
                  className="group relative overflow-hidden rounded-lg card-enterprise p-5 transition-all duration-state-change hover:-translate-y-0.5 hover:border-cyan-400/40 hover:shadow-lg hover:shadow-cyan-500/5"
                >
                  <div
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-state-change group-hover:opacity-100 ${action.ring}`}
                  />
                  <div className="relative">
                    <div className="flex items-start justify-between">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface-elevated transition-transform duration-state-change group-hover:scale-110 ${action.accent}`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </div>
                      <ArrowUpRight
                        className="h-4 w-4 text-on-surface-muted transition-all duration-state-change group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-400"
                        strokeWidth={2}
                      />
                    </div>
                    <div className="mt-3 font-title text-title-sm text-on-surface">
                      {action.label}
                    </div>
                    <div className="mt-1 font-body text-[12px] leading-snug text-on-surface-muted">
                      {action.description}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* Recent cases                                                     */}
        {/* ---------------------------------------------------------------- */}
        <section className="overflow-hidden rounded-lg card-enterprise">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Recent Cases</h2>
              <p className="mt-0.5 font-body text-body-sm text-on-surface-muted">
                Latest verified media and forensic reports
              </p>
            </div>
            <Link
              to="/cases"
              className="inline-flex items-center gap-1 font-label text-label-lg text-cyan-500 transition-colors hover:text-cyan-400 hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </div>

          {cases.length === 0 ? (
            <EmptyState
              icon={<FolderOpen className="h-6 w-6" strokeWidth={1.75} />}
              title="No cases recorded yet"
              description="Your recent forensic checks, SHA-256 fingerprints, and verification reports will appear here once you submit media for analysis."
              action={
                <Link
                  to="/new-check"
                  className="inline-flex items-center gap-2 rounded-md btn-gradient-primary px-4 py-2 font-label text-label-lg text-on-primary shadow-lg shadow-cyan-500/20 transition-all duration-state-change hover:shadow-cyan-500/40"
                >
                  <Scan className="h-4 w-4" strokeWidth={1.75} />
                  <span>Start your first check</span>
                </Link>
              }
              secondaryAction={
                <Link
                  to="/how-it-works"
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-surface-elevated px-4 py-2 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:border-cyan-400/50"
                >
                  <span>How it works</span>
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-border/70">
              {cases.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-surface-elevated/40"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface">
                      {item.media_type === 'video' ? (
                        <FileVideo className="h-4 w-4 text-cyan-400" strokeWidth={1.75} />
                      ) : (
                        <FileImage className="h-4 w-4 text-emerald-400" strokeWidth={1.75} />
                      )}
                    </div>
                    <div>
                      <div className="font-title text-title-sm text-on-surface">
                        {item.filename}
                      </div>
                      <div className="font-mono text-[11px] text-on-surface-muted">
                        SHA-256: {item.sha256.slice(0, 12)}… ·{' '}
                        {new Date(item.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {item.verdict && <StatusBadge variant={item.verdict} size="sm" />}
                    <button
                      type="button"
                      onClick={() => downloadForensicPdfReport(item)}
                      className="inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 font-label text-label-sm text-cyan-300 transition-colors hover:bg-cyan-500/20"
                    >
                      <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>PDF</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* System status strip                                              */}
        {/* ---------------------------------------------------------------- */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Cpu,
              label: 'Detection engines',
              value: `${activeEngines} / 3 active`,
              accent: 'text-cyan-400',
              status: 'ok',
            },
            {
              icon: Gauge,
              label: 'Avg. analysis time',
              value: '< 60s',
              accent: 'text-emerald-400',
              status: 'ok',
            },
            {
              icon: Lock,
              label: 'Processing mode',
              value: 'Read-only',
              accent: 'text-violet-400',
              status: 'ok',
            },
            {
              icon: Fingerprint,
              label: 'Integrity hash',
              value: 'SHA-256',
              accent: 'text-amber-400',
              status: 'ok',
            },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-lg border border-border bg-surface-card p-4"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface-elevated ${item.accent}`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                    {item.label}
                  </div>
                  <div className="truncate font-label text-label-lg text-on-surface">
                    {item.value}
                  </div>
                </div>
                <span className="dash-blink h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
              </div>
            )
          })}
        </div>
      </div>
    </AppLayout>
  )
}