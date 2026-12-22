import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Brain,
  Cpu,
  Eye,
  FileCheck2,
  Fingerprint,
  Gauge,
  Globe2,
  History,
  Lock,
  Megaphone,
  ScanFace,
  ShieldAlert,
  ShieldCheck,
  UploadCloud,
  UserX,
  Vote,
  Waves,
  Zap,
} from 'lucide-react'
import { PublicLayout } from '../components/PublicLayout'

/* -------------------------------------------------------------------------- */
/*  Data                                                                      */
/* -------------------------------------------------------------------------- */

const pillars = [
  {
    title: 'Evidence integrity',
    description:
      'Every uploaded file receives a SHA-256 cryptographic fingerprint to identify the exact file and associate analysis records with the original evidence.',
    icon: Fingerprint,
  },
  {
    title: 'Read-only processing',
    description:
      'Original uploaded files remain unchanged during inspection; analysis operates on controlled copies or read-only workflows.',
    icon: Lock,
  },
  {
    title: 'Clear, actionable verdicts',
    description:
      'Results classify media as Authentic, Suspicious, or Manipulated with plain-language explanations, detected indicators, and next steps.',
    icon: FileCheck2,
  },
  {
    title: 'Accessible verification',
    description:
      'Designed so users can evaluate potential deepfakes, synthetic images, and voice impersonation without needing advanced forensic training.',
    icon: ShieldCheck,
  },
]

const threatStats = [
  { value: '550%', label: 'Growth in deepfake incidents reported in 2023', icon: Globe2 },
  { value: '$25.6M', label: 'Lost in a single deepfake video-call fraud', icon: Banknote },
  { value: '95%', label: 'Of online deepfakes target individuals without consent', icon: UserX },
  { value: '~50%', label: 'Human accuracy at spotting a good deepfake (chance)', icon: Eye },
]

const threatVectors = [
  {
    icon: Banknote,
    label: 'Financial fraud',
    body: 'Voice-cloned executives and deepfaked boardroom calls authorising wire transfers.',
  },
  {
    icon: Vote,
    label: 'Political disinformation',
    body: 'Fabricated speeches that go viral before fact-checks can catch up.',
  },
  {
    icon: UserX,
    label: 'Identity & consent',
    body: 'Non-consensual imagery and stolen faces used to bypass KYC at scale.',
  },
  {
    icon: Megaphone,
    label: 'Erosion of trust',
    body: 'Genuine recordings dismissed as fake — the "liar’s dividend" in action.',
  },
]

const howWeFight = [
  {
    icon: ScanFace,
    title: 'Physiological truth signals',
    body: 'Real faces obey blink cadence, lip-sync physics, and lighting consistency. Synthetic ones rarely do all at once.',
  },
  {
    icon: ShieldAlert,
    title: 'Statistical forgery traces',
    body: 'Generated pixels leave frequency-domain and texture signatures a camera sensor never produces.',
  },
  {
    icon: History,
    title: 'Provenance evidence',
    body: 'EXIF, container headers, and re-encoding history are compared against the claimed source and timeline.',
  },
]

const specs = [
  { label: 'Images', value: 'PNG, JPG / JPEG, WEBP', icon: Eye },
  { label: 'Videos', value: 'MP4, MOV', icon: ScanFace },
  { label: 'Audio', value: 'WAV', icon: Waves },
  { label: 'Max file size', value: '50 MB per check', icon: UploadCloud, highlight: true },
]

const principles = [
  {
    icon: Eye,
    title: 'Transparent by design',
    body: 'Every verdict is paired with plain-language reasoning, indicator breakdowns, and model scores — no black boxes.',
  },
  {
    icon: Lock,
    title: 'Private by default',
    body: 'Files are read-only and never used to train models. SHA-256 chain-of-custody is preserved end to end.',
  },
  {
    icon: Fingerprint,
    title: 'Forensically reproducible',
    body: 'Fingerprints, engine versions, and timestamps are logged so any result can be independently verified later.',
  },
  {
    icon: ShieldCheck,
    title: 'Accessible to everyone',
    body: 'Journalists, legal teams, investigators, and families can all verify media without specialist tooling.',
  },
]

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export function AboutPage() {
  const [activeThreat, setActiveThreat] = useState(0)

  return (
    <PublicLayout>
      {/* Animation keyframes */}
      <style>{`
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

        @media (prefers-reduced-motion: reduce) {
          .anvix-float, .anvix-blink, .anvix-sweep { animation: none !important; }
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
                  About ANVIX
                </span>
              </div>

              <h1 className="font-display text-3xl font-bold leading-[1.1] tracking-tight text-on-surface sm:text-4xl lg:text-5xl">
                Restoring trust in
                <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                  {' '}what you see and hear
                </span>
                .
              </h1>

              <p className="mt-5 max-w-2xl font-body text-base leading-relaxed text-on-surface-muted sm:text-lg">
                ANVIX is an AI-powered digital media verification platform built to help identify
                potential manipulation, deepfake content, and synthetic traces across images,
                videos, and audio recordings.
              </p>

              <div className="mt-4 max-w-2xl rounded-lg border border-cyan-400/20 bg-cyan-400/[0.04] p-4">
                <div className="flex items-start gap-3">
                  <Brain className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" strokeWidth={2} />
                  <p className="font-body text-body-sm leading-relaxed text-on-surface-muted">
                    The name stands for{' '}
                    <span className="font-semibold text-on-surface">
                      Analysis &amp; Verification of Identity and Imagery
                    </span>
                    . Every result is bound to a SHA-256 fingerprint, engine version, and
                    timestamp so it can be audited later — because trust in forensics depends on
                    trust in the record.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/dashboard"
                  className="group inline-flex items-center gap-2 rounded-md btn-gradient-primary px-5 py-3 font-label text-label-lg text-on-primary shadow-lg shadow-cyan-500/20 transition-all duration-state-change hover:shadow-cyan-500/40"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
                </Link>
                <Link
                  to="/how-it-works"
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-surface-card/80 px-5 py-3 font-label text-label-lg text-on-surface backdrop-blur transition-colors duration-state-change hover:border-cyan-400/50 hover:bg-surface-elevated"
                >
                  <Eye className="h-4 w-4" strokeWidth={1.75} />
                  <span>Read Methodology</span>
                </Link>
              </div>
            </div>

            {/* Mission card */}
            <div className="lg:col-span-5">
              <div className="anvix-float relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-[#050914] p-6 shadow-[0_0_80px_-25px_rgba(34,211,238,0.5)]">
                <div
                  className="absolute inset-0 opacity-[0.14]"
                  style={{
                    backgroundImage:
                      'linear-gradient(rgba(34,211,238,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.5) 1px, transparent 1px)',
                    backgroundSize: '26px 26px',
                  }}
                />
                <div className="relative">
                  <div className="flex items-center justify-between border-b border-cyan-400/10 pb-4">
                    <div className="flex items-center gap-2">
                      <Cpu className="h-4 w-4 text-cyan-400" strokeWidth={2} />
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/80">
                        System status
                      </span>
                    </div>
                    <span className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-300">
                      <span className="anvix-blink h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      ONLINE
                    </span>
                  </div>

                  <div className="mt-5 space-y-3">
                    {[
                      { label: 'Detection engines', value: '3', icon: Cpu, accent: 'text-cyan-400' },
                      { label: 'Benchmark accuracy', value: '99.4%', icon: Gauge, accent: 'text-emerald-400' },
                      { label: 'Typical analysis', value: '< 60s', icon: Zap, accent: 'text-amber-400' },
                      { label: 'Max file size', value: '50 MB', icon: UploadCloud, accent: 'text-violet-400' },
                    ].map((row) => {
                      const Icon = row.icon
                      return (
                        <div
                          key={row.label}
                          className="flex items-center justify-between rounded-md border border-cyan-400/10 bg-[#070d1c] px-3 py-2.5"
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className={`h-3.5 w-3.5 ${row.accent}`} strokeWidth={2} />
                            <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-100/60">
                              {row.label}
                            </span>
                          </div>
                          <span className={`font-mono text-sm font-semibold tabular-nums ${row.accent}`}>
                            {row.value}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="mt-5 flex items-center gap-2 overflow-hidden rounded border border-cyan-400/10 bg-[#070d1c] px-2.5 py-2">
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
      {/* The global problem                                                 */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="mb-10 max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-rose-400/30 bg-rose-400/10 px-3 py-1">
              <AlertTriangle className="h-3.5 w-3.5 text-rose-400" strokeWidth={2.25} />
              <span className="font-label text-label-sm uppercase tracking-wider text-rose-400">
                The global problem
              </span>
            </div>
            <h2 className="font-headline text-headline-lg text-on-surface">
              Why AI misuse is a forensic emergency
            </h2>
            <p className="mt-3 font-body text-body-md leading-relaxed text-on-surface-muted">
              Generative models have collapsed the cost of fabricating a face, a voice, or an
              entire conversation. A single photo and a few seconds of audio are enough to fool
              most people — including trained professionals. The damage is measured in stolen
              money, shattered reputations, and democratic trust.
            </p>
          </div>

          {/* Threat stats */}
          <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {threatStats.map((s) => {
              const Icon = s.icon
              return (
                <div
                  key={s.label}
                  className="rounded-lg border border-border bg-surface-card p-5 transition-colors duration-state-change hover:border-rose-400/40"
                >
                  <Icon className="h-5 w-5 text-rose-400" strokeWidth={1.75} />
                  <div className="mt-3 font-display text-2xl font-bold tabular-nums text-on-surface">
                    {s.value}
                  </div>
                  <div className="mt-1 font-body text-[12px] leading-snug text-on-surface-muted">
                    {s.label}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Interactive threat vectors */}
          <div className="overflow-hidden rounded-xl border border-border bg-surface-card/60 backdrop-blur">
            <div className="flex flex-wrap gap-1 border-b border-border p-2">
              {threatVectors.map((v, i) => {
                const Icon = v.icon
                const active = activeThreat === i
                return (
                  <button
                    key={v.label}
                    onClick={() => setActiveThreat(i)}
                    className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 font-label text-label-sm transition-colors duration-state-change ${
                      active
                        ? 'border border-cyan-400/30 bg-cyan-400/10 text-cyan-400'
                        : 'border border-transparent text-on-surface-muted hover:bg-surface-elevated hover:text-on-surface'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {v.label}
                  </button>
                )
              })}
            </div>
            <div className="p-6 lg:p-8">
              <p className="max-w-3xl font-body text-body-md leading-relaxed text-on-surface-muted">
                {threatVectors[activeThreat].body}
              </p>
            </div>
          </div>

          {/* How ANVIX fights back */}
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {howWeFight.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-border bg-surface-card p-6 transition-colors duration-state-change hover:border-cyan-400/40"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-md border border-cyan-400/30 bg-cyan-400/10 text-cyan-500">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-4 font-title text-title-sm text-on-surface">{item.title}</h3>
                  <p className="mt-2 font-body text-body-sm leading-relaxed text-on-surface-muted">
                    {item.body}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Pillars                                                            */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-b border-border bg-surface-sidebar/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="mb-8">
            <span className="font-label text-label-sm uppercase tracking-wider text-cyan-500">
              Core principles
            </span>
            <h2 className="mt-1 font-headline text-headline-lg text-on-surface">
              How ANVIX works as a system
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {pillars.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="group flex gap-4 rounded-lg card-enterprise card-enterprise-hover p-6"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-cyan-400/30 bg-cyan-400/10 text-cyan-500 transition-colors duration-state-change group-hover:text-cyan-400">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <div>
                    <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>
                    <p className="mt-1.5 font-body text-body-sm leading-relaxed text-on-surface-muted">
                      {item.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Supported media & limits                                           */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="mb-8">
            <span className="font-label text-label-sm uppercase tracking-wider text-cyan-500">
              Technical scope
            </span>
            <h2 className="mt-1 font-headline text-headline-lg text-on-surface">
              Supported media &amp; limits
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {specs.map((spec) => {
              const Icon = spec.icon
              return (
                <div
                  key={spec.label}
                  className={`rounded-lg border p-5 transition-colors duration-state-change ${
                    spec.highlight
                      ? 'border-cyan-400/40 bg-cyan-400/[0.06] hover:border-cyan-400/60'
                      : 'border-border bg-surface-card hover:border-cyan-400/40'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon
                      className={`h-4 w-4 ${spec.highlight ? 'text-cyan-400' : 'text-on-surface-muted'}`}
                      strokeWidth={1.75}
                    />
                    <span className="font-label text-[11px] uppercase tracking-wider text-on-surface-muted">
                      {spec.label}
                    </span>
                  </div>
                  <div
                    className={`mt-2 font-mono text-mono-sm tabular-nums ${
                      spec.highlight ? 'text-cyan-400' : 'text-on-surface'
                    }`}
                  >
                    {spec.value}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Principles                                                         */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-b border-border bg-surface-sidebar/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="mb-8">
            <span className="font-label text-label-sm uppercase tracking-wider text-cyan-500">
              Design commitments
            </span>
            <h2 className="mt-1 font-headline text-headline-lg text-on-surface">
              What we promise every user
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((p) => {
              const Icon = p.icon
              return (
                <div
                  key={p.title}
                  className="rounded-lg border border-border bg-surface-card p-5 transition-colors duration-state-change hover:border-cyan-400/40"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-md border border-cyan-400/30 bg-cyan-400/10 text-cyan-500">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-3 font-title text-title-sm text-on-surface">{p.title}</h3>
                  <p className="mt-1.5 font-body text-body-sm leading-relaxed text-on-surface-muted">
                    {p.body}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Final CTA                                                          */}
      {/* ------------------------------------------------------------------ */}
      <section>
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-[#050914] px-6 py-12 text-center sm:px-12">
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute left-1/2 top-0 h-56 w-[560px] -translate-x-1/2 rounded-full bg-cyan-500/20 blur-[100px]" />
              <div
                className="absolute inset-0 opacity-[0.12]"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(34,211,238,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.5) 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              />
            </div>

            <div className="relative">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" strokeWidth={2} />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200">
                  Private · Read-only · Chain-of-custody
                </span>
              </div>

              <h2 className="mx-auto max-w-2xl font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Verify a file with ANVIX
              </h2>
              <p className="mx-auto mt-3 max-w-xl font-body text-sm leading-relaxed text-cyan-100/60">
                Upload an image, video, or audio recording up to 50 MB and get a forensic-grade
                verdict in under a minute.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/new-check"
                  className="group inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-cyan-400 to-sky-500 px-6 py-3 font-label text-label-lg font-semibold text-[#050914] shadow-lg shadow-cyan-500/30 transition-all duration-state-change hover:shadow-cyan-400/50"
                >
                  <UploadCloud className="h-4 w-4" strokeWidth={2.25} />
                  <span>Start a New Check</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2.5} />
                </Link>
                <Link
                  to="/how-it-works"
                  className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-6 py-3 font-label text-label-lg text-white backdrop-blur transition-colors duration-state-change hover:border-cyan-400/40 hover:bg-white/10"
                >
                  <Lock className="h-4 w-4 text-cyan-300" strokeWidth={1.75} />
                  <span>Read Methodology</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}