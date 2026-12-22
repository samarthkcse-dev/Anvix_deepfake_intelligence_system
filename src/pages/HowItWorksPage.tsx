import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  ChevronDown,
  Cpu,
  FileCheck2,
  Fingerprint,
  History,
  Info,
  Lock,
  ScanFace,
  ShieldAlert,
  UploadCloud,
  Waves,
  Zap,
} from 'lucide-react'
import { PublicLayout } from '../components/PublicLayout'

/* -------------------------------------------------------------------------- */
/*  Data                                                                      */
/* -------------------------------------------------------------------------- */

const pipeline = [
  {
    label: 'Upload File',
    detail: 'Image, video, or audio up to 50 MB',
    icon: UploadCloud,
    accent: 'text-cyan-400',
    border: 'border-cyan-400/30',
    bg: 'bg-cyan-400/10',
  },
  {
    label: 'SHA-256 Fingerprint',
    detail: 'Immediate evidence integrity hash',
    icon: Fingerprint,
    accent: 'text-violet-400',
    border: 'border-violet-400/30',
    bg: 'bg-violet-400/10',
  },
  {
    label: 'Forensic Checks',
    detail: 'Multi-signal neural & metadata scan',
    icon: Cpu,
    accent: 'text-amber-400',
    border: 'border-amber-400/30',
    bg: 'bg-amber-400/10',
  },
  {
    label: 'Verdict & Report',
    detail: 'Classification & indicator breakdown',
    icon: FileCheck2,
    accent: 'text-emerald-400',
    border: 'border-emerald-400/30',
    bg: 'bg-emerald-400/10',
  },
]

const checkCategories = [
  {
    id: 'face',
    title: 'Face & Lip Movement',
    short: 'Face',
    icon: ScanFace,
    description:
      'Physiological consistency checks across facial frames and speech alignment. Real faces obey certain physical rules; synthetic ones rarely satisfy all of them at once.',
    points: [
      'Facial expression inconsistencies across frames',
      'Unnatural blinking patterns and cadence',
      'Mouth movement irregularities and lip-sync mismatch with speech',
      'Facial lighting inconsistencies and frame-level artifacts',
    ],
    note: 'Audio-only files use an audio analysis pipeline instead of facial analysis.',
    metric: { label: 'Frames analysed', value: '1 240' },
  },
  {
    id: 'traces',
    title: 'AI-Generated Image Traces',
    short: 'AI Traces',
    icon: ShieldAlert,
    description:
      'Statistical forensics on pixel distributions, texture coherence, and frequency-domain signals that generative models leave behind.',
    points: [
      'Unusual pixel patterns and synthetic image characteristics',
      'Texture inconsistencies across surfaces',
      'Frequency-domain artifacts detected via FFT analysis',
      'Visual blending inconsistencies at object edges',
    ],
    note: 'Only indicators supported by the active model and processing pipeline are reported.',
    metric: { label: 'Signal bands', value: '24' },
  },
  {
    id: 'metadata',
    title: 'File History & Edits',
    short: 'Metadata',
    icon: History,
    description:
      'Container, camera, and encoding provenance inspected against the claimed source and timeline.',
    points: [
      'EXIF and media container metadata',
      'Camera and device information where present',
      'File format, encoding details, and timestamps',
      'Metadata removal or detectable re-encoding traces',
    ],
    note: 'Metadata alone cannot reliably establish whether a file is authentic or manipulated.',
    metric: { label: 'Fields read', value: '68' },
  },
]

const waveHeights = [
  25, 48, 72, 40, 65, 88, 52, 34, 70, 85, 45, 58, 78, 30, 62, 48, 88, 42, 55, 74, 45, 35, 58, 78,
]

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export function HowItWorksPage() {
  const [openCategory, setOpenCategory] = useState<string>('face')

  return (
    <PublicLayout>
      {/* Animation keyframes */}
      <style>{`
        @keyframes anvix-wave {
          0%, 100% { transform: scaleY(0.35); }
          50%      { transform: scaleY(1); }
        }
        .anvix-wave-bar {
          transform-origin: center;
          animation: anvix-wave 1.2s ease-in-out infinite;
        }

        @keyframes anvix-float {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-8px); }
        }
        .anvix-float { animation: anvix-float 5s ease-in-out infinite; }

        @keyframes anvix-blink {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.2; }
        }
        .anvix-blink { animation: anvix-blink 1.4s ease-in-out infinite; }

        @keyframes anvix-sweep {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        .anvix-sweep { animation: anvix-sweep 2.6s ease-in-out infinite; }

        @keyframes anvix-flow {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(400%); }
        }
        .anvix-flow { animation: anvix-flow 3s linear infinite; }

        @media (prefers-reduced-motion: reduce) {
          .anvix-wave-bar, .anvix-float, .anvix-blink, .anvix-sweep, .anvix-flow {
            animation: none !important;
          }
        }
      `}</style>

      {/* ------------------------------------------------------------------ */}
      {/* Hero                                                               */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 aurora-hero" />
          <div
            className="absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(34,211,238,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.35) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
              maskImage: 'radial-gradient(ellipse at 50% 30%, black 30%, transparent 75%)',
              WebkitMaskImage: 'radial-gradient(ellipse at 50% 30%, black 30%, transparent 75%)',
            }}
          />
          <div className="absolute -top-32 right-0 h-[460px] w-[460px] rounded-full bg-cyan-500/10 blur-[130px]" />
          <div className="absolute -bottom-40 left-0 h-[400px] w-[400px] rounded-full bg-violet-500/10 blur-[130px]" />
        </div>

        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
                </span>
                <span className="font-label text-label-sm uppercase tracking-wider text-cyan-300">
                  Methodology
                </span>
              </div>

              <h1 className="font-display text-3xl font-bold leading-[1.1] tracking-tight text-on-surface sm:text-4xl lg:text-5xl">
                How ANVIX
                <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                  {' '}checks your media
                </span>
                .
              </h1>

              <p className="mt-5 max-w-2xl font-body text-base leading-relaxed text-on-surface-muted sm:text-lg">
                ANVIX combines cryptographic file fingerprinting, multi-signal forensic
                inspection, and structured reporting to surface potential manipulation indicators
                — in under a minute, for files up to{' '}
                <span className="font-medium text-on-surface">50 MB</span>.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/new-check"
                  className="group inline-flex items-center gap-2 rounded-md btn-gradient-primary px-5 py-3 font-label text-label-lg text-on-primary shadow-lg shadow-cyan-500/20 transition-all duration-state-change hover:shadow-cyan-500/40"
                >
                  <ScanFace className="h-4 w-4" strokeWidth={2} />
                  <span>Start a Check</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-surface-card/80 px-5 py-3 font-label text-label-lg text-on-surface backdrop-blur transition-colors duration-state-change hover:border-cyan-400/50 hover:bg-surface-elevated"
                >
                  <Info className="h-4 w-4" strokeWidth={1.75} />
                  <span>About ANVIX</span>
                </Link>
              </div>
            </div>

            {/* Live pipeline mini-console */}
            <div className="lg:col-span-5">
              <div className="anvix-float relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-[#050914] shadow-[0_0_80px_-25px_rgba(34,211,238,0.5)]">
                <div className="flex items-center justify-between border-b border-cyan-400/10 bg-[#070d1c] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                    <span className="ml-2 font-mono text-[10px] tracking-[0.2em] text-cyan-200/70">
                      PIPELINE // ACTIVE
                    </span>
                  </div>
                  <span className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-300">
                    <span className="anvix-blink h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    RUNNING
                  </span>
                </div>

                <div className="relative overflow-hidden p-4">
                  <div
                    className="pointer-events-none absolute inset-0 opacity-[0.14]"
                    style={{
                      backgroundImage:
                        'linear-gradient(rgba(34,211,238,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.5) 1px, transparent 1px)',
                      backgroundSize: '24px 24px',
                    }}
                  />

                  {/* Waveform */}
                  <div className="relative mb-4 flex h-16 items-center justify-center gap-[3px] rounded-md border border-cyan-400/15 bg-[#070d1c] px-3">
                    <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-cyan-400/30 to-transparent anvix-sweep" />
                    {waveHeights.map((h, i) => (
                      <span
                        key={i}
                        className="anvix-wave-bar w-[3px] rounded-full bg-gradient-to-t from-cyan-500/40 to-cyan-300"
                        style={{ height: `${h}%`, animationDelay: `${i * 0.06}s` }}
                      />
                    ))}
                  </div>

                  <div className="relative space-y-2">
                    {pipeline.map((step, i) => {
                      const Icon = step.icon
                      return (
                        <div
                          key={step.label}
                          className="flex items-center gap-3 rounded-md border border-cyan-400/10 bg-[#070d1c] px-3 py-2"
                        >
                          <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded ${step.bg} ${step.accent}`}>
                            <Icon className="h-3.5 w-3.5" strokeWidth={2} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-100/60">
                              STAGE 0{i + 1}
                            </div>
                            <div className="truncate font-label text-[11px] text-on-surface">
                              {step.label}
                            </div>
                          </div>
                          <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" strokeWidth={2.5} />
                        </div>
                      )
                    })}
                  </div>

                  <div className="relative mt-4 flex items-center gap-2 overflow-hidden rounded border border-cyan-400/10 bg-[#070d1c] px-2.5 py-2">
                    <Fingerprint className="h-3 w-3 shrink-0 text-cyan-400" strokeWidth={2} />
                    <span className="truncate font-mono text-[10px] text-cyan-300/60">
                      sha256:9f2c4a7e1b0d3f5a8c6e2b4d7a9f1c3e5b8d0a2f4c6e8b1d3a5f7c9e0b2d4a6f
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Pipeline strip                                                     */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-b border-border bg-surface-sidebar/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="mb-8">
            <span className="font-label text-label-sm uppercase tracking-wider text-cyan-500">
              The four stages
            </span>
            <h2 className="mt-1 font-headline text-headline-lg text-on-surface">
              Every check follows the same pipeline
            </h2>
            <p className="mt-2 font-body text-body-md text-on-surface-muted">
              Cryptographic integrity first, forensic analysis second, human-readable verdict last.
            </p>
          </div>

          <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Connector */}
            <div className="pointer-events-none absolute left-0 right-0 top-[40px] hidden h-px bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent lg:block" />

            {pipeline.map((step, i) => {
              const Icon = step.icon
              return (
                <div
                  key={step.label}
                  className="group relative flex flex-col gap-3 rounded-lg card-enterprise card-enterprise-hover p-5"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-md border ${step.border} ${step.bg} ${step.accent} transition-transform duration-state-change group-hover:scale-110`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-on-surface-muted/60">
                      Stage 0{i + 1}
                    </span>
                  </div>
                  <div>
                    <div className="font-title text-title-md text-on-surface">{step.label}</div>
                    <div className="mt-0.5 font-body text-body-sm text-on-surface-muted">
                      {step.detail}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Interactive check categories                                       */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="mb-8 max-w-2xl">
            <span className="font-label text-label-sm uppercase tracking-wider text-cyan-500">
              Forensic engines
            </span>
            <h2 className="mt-1 font-headline text-headline-lg text-on-surface">
              What each check inspects
            </h2>
            <p className="mt-2 font-body text-body-md text-on-surface-muted">
              Tap a category to see the signals it evaluates. Each engine runs independently and
              reports only the indicators it actually observed.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Selector */}
            <div className="lg:col-span-4">
              <div className="flex flex-row gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
                {checkCategories.map((cat) => {
                  const Icon = cat.icon
                  const active = openCategory === cat.id
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setOpenCategory(cat.id)}
                      className={`group flex min-w-[200px] items-center gap-3 rounded-lg border p-4 text-left transition-all duration-state-change lg:min-w-0 ${
                        active
                          ? 'border-cyan-400/40 bg-cyan-400/[0.06]'
                          : 'border-border bg-surface-card hover:border-cyan-400/30 hover:bg-surface-elevated'
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md border transition-colors duration-state-change ${
                          active
                            ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-400'
                            : 'border-border bg-surface-elevated text-on-surface-muted group-hover:text-cyan-400'
                        }`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-title text-title-sm text-on-surface">{cat.title}</div>
                        <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                          {cat.metric.label}
                        </div>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform duration-state-change ${
                          active ? 'rotate-180 text-cyan-400' : 'text-on-surface-muted lg:-rotate-90'
                        }`}
                        strokeWidth={2}
                      />
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Detail panel */}
            <div className="lg:col-span-8">
              {(() => {
                const cat = checkCategories.find((c) => c.id === openCategory)!
                const Icon = cat.icon
                return (
                  <div className="h-full rounded-xl border border-border bg-surface-card p-6 lg:p-8">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-md border border-cyan-400/30 bg-cyan-400/10 text-cyan-400">
                          <Icon className="h-6 w-6" strokeWidth={1.75} />
                        </div>
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-500">
                            Engine detail
                          </div>
                          <h3 className="font-headline text-headline-md text-on-surface">
                            {cat.title}
                          </h3>
                        </div>
                      </div>
                      <div className="hidden rounded-md border border-cyan-400/20 bg-[#050914] px-3 py-1.5 text-right sm:block">
                        <div className="font-mono text-[9px] uppercase tracking-wider text-cyan-200/60">
                          {cat.metric.label}
                        </div>
                        <div className="font-mono text-sm font-semibold tabular-nums text-cyan-300">
                          {cat.metric.value}
                        </div>
                      </div>
                    </div>

                    <p className="mt-5 font-body text-body-md leading-relaxed text-on-surface-muted">
                      {cat.description}
                    </p>

                    <div className="mt-6">
                      <div className="mb-3 font-label text-label-sm uppercase tracking-wider text-on-surface-muted">
                        Inspected signals
                      </div>
                      <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {cat.points.map((pt) => (
                          <li
                            key={pt}
                            className="flex items-start gap-2.5 rounded-md border border-border bg-surface px-3 py-2.5"
                          >
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" strokeWidth={2.5} />
                            <span className="font-body text-body-sm text-on-surface-muted">{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 flex items-start gap-2.5 rounded-md border border-amber-400/20 bg-amber-400/[0.06] p-3">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" strokeWidth={2} />
                      <p className="font-body text-body-sm leading-relaxed text-on-surface-muted">
                        {cat.note}
                      </p>
                    </div>
                  </div>
                )
              })()}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Audio note                                                         */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-b border-border bg-surface-sidebar/40">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface-card p-6 sm:flex-row sm:items-center">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-violet-400/30 bg-violet-400/10 text-violet-400">
              <Waves className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div className="flex-1">
              <h3 className="font-title text-title-md text-on-surface">
                Audio-only files use a dedicated pipeline
              </h3>
              <p className="mt-1 font-body text-body-sm leading-relaxed text-on-surface-muted">
                Voice clones leave different forensic traces than faces. Audio recordings (WAV,
                up to 50 MB) are routed through a spectral &amp; prosody analysis path instead of
                facial motion checks.
              </p>
            </div>
            <div className="shrink-0 rounded-md border border-violet-400/20 bg-[#050914] px-3 py-2 text-center">
              <div className="font-mono text-[9px] uppercase tracking-wider text-violet-300/60">
                Max audio
              </div>
              <div className="font-mono text-sm font-semibold tabular-nums text-violet-300">
                50 MB
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Probabilistic note + CTA                                           */}
      {/* ------------------------------------------------------------------ */}
      <section>
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-[#050914] p-6 sm:p-8">
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -top-24 left-1/2 h-56 w-[560px] -translate-x-1/2 rounded-full bg-cyan-500/15 blur-[100px]" />
              <div
                className="absolute inset-0 opacity-[0.1]"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(34,211,238,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.5) 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              />
            </div>

            <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div className="flex max-w-2xl items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                  <Info className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="font-title text-title-md text-white">
                    Probabilistic forensic guidance
                  </h3>
                  <p className="mt-1 font-body text-body-sm leading-relaxed text-cyan-100/60">
                    AI-assisted forensic results are probabilistic indicators rather than
                    conclusive proof of authenticity or manipulation. Always evaluate findings
                    alongside source context and preserve the SHA-256 audit trail.
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2.5">
                <Link
                  to="/new-check"
                  className="group inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-cyan-400 to-sky-500 px-5 py-2.5 font-label text-label-lg font-semibold text-[#050914] shadow-lg shadow-cyan-500/30 transition-all duration-state-change hover:shadow-cyan-400/50"
                >
                  <Zap className="h-4 w-4" strokeWidth={2.25} />
                  <span>Open New Check</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2.5} />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-5 py-2.5 font-label text-label-lg text-white backdrop-blur transition-colors duration-state-change hover:border-cyan-400/40 hover:bg-white/10"
                >
                  <Lock className="h-4 w-4 text-cyan-300" strokeWidth={1.75} />
                  <span>About ANVIX</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}