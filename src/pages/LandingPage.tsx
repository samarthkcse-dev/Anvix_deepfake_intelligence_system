import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Cpu,
  FileImage,
  FileVideo,
  Film,
  Fingerprint,
  Globe,
  HelpCircle,
  Lock,
  Newspaper,
  Scale,
  Scan,
  ShieldAlert,
  ShieldCheck,
  UploadCloud,
  UserCheck,
} from 'lucide-react'
import { PublicLayout } from '../components/PublicLayout'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useLanguage } from '../context/LanguageContext'
import { landingContent } from '../lib/landingContent'

function RevealOnScroll({
  children,
  delayMs = 0,
  className = '',
}: {
  children: ReactNode
  delayMs?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delayMs}ms` : '0ms' }}
      className={`transform transition-all duration-500 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  )
}

const samplePreviews = [
  {
    id: 'video-sample',
    fileName: 'broadcast_clip_04.mp4',
    mediaType: 'Video',
    previewImage: '/images/sample-video-frame.svg',
    resolution: '1280 × 720 · 24 fps',
    sha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
    verdict: 'manipulated' as const,
    confidence: '88.4%',
    frames: [
      { frame: 'F-01', timestamp: '00:01.2', score: 84, status: 'manipulated' as const },
      { frame: 'F-02', timestamp: '00:02.8', score: 91, status: 'manipulated' as const },
      { frame: 'F-03', timestamp: '00:04.4', score: 89, status: 'manipulated' as const },
    ],
  },
  {
    id: 'image-sample',
    fileName: 'press_photo_verification.jpg',
    mediaType: 'Image',
    previewImage: '/images/sample-image-frame.svg',
    resolution: '1920 × 1080 · RGB',
    sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    verdict: 'authentic' as const,
    confidence: '92.1%',
    frames: [
      { frame: 'IMG-01', timestamp: 'Full Frame', score: 8, status: 'authentic' as const },
      { frame: 'ROI-01', timestamp: 'Face Region', score: 11, status: 'authentic' as const },
      { frame: 'ROI-02', timestamp: 'Boundary', score: 6, status: 'authentic' as const },
    ],
  },
]

const capabilityStyles = [
  {
    icon: FileImage,
    topBar: 'from-cyan-400 via-sky-500 to-blue-600',
    iconBg: 'from-cyan-500/20 to-blue-600/15 border-cyan-400/30 text-cyan-300',
  },
  {
    icon: FileVideo,
    topBar: 'from-blue-500 via-indigo-500 to-violet-500',
    iconBg: 'from-blue-500/20 to-indigo-500/15 border-blue-400/30 text-blue-300',
  },
  {
    icon: Fingerprint,
    topBar: 'from-emerald-400 via-teal-500 to-cyan-500',
    iconBg: 'from-emerald-500/20 to-cyan-500/15 border-emerald-400/30 text-emerald-300',
  },
  {
    icon: Cpu,
    topBar: 'from-violet-400 via-indigo-500 to-sky-500',
    iconBg: 'from-violet-500/20 to-sky-500/15 border-violet-400/30 text-violet-300',
  },
]

const useCaseIcons = [Newspaper, Scale, ShieldCheck]
const pillarStyles = [
  { icon: Lock, topBar: 'from-cyan-400 to-blue-500', iconStyle: 'text-cyan-300 border-cyan-400/30 bg-cyan-500/10' },
  { icon: AlertTriangle, topBar: 'from-amber-400 to-orange-500', iconStyle: 'text-amber-300 border-amber-400/30 bg-amber-500/10' },
  { icon: UserCheck, topBar: 'from-emerald-400 to-teal-500', iconStyle: 'text-emerald-300 border-emerald-400/30 bg-emerald-500/10' },
]

export function LandingPage() {
  const { lang, setLang } = useLanguage()
  const t = landingContent[lang]

  const [activeSection, setActiveSection] = useState('hero')
  const [selectedSampleId, setSelectedSampleId] = useState<string>(samplePreviews[0].id)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)

  const navSections = [
    { id: 'hero', label: t.nav.overview },
    { id: 'global-problem', label: t.nav.globalProblem },
    { id: 'capabilities', label: t.nav.capabilities },
    { id: 'how-it-works', label: t.nav.howItWorks },
    { id: 'preview', label: t.nav.preview },
    { id: 'use-cases', label: t.nav.useCases },
    { id: 'responsible-ai', label: t.nav.responsibleAi },
    { id: 'faq', label: t.nav.faq },
  ]

  const activeSample = samplePreviews.find((c) => c.id === selectedSampleId) ?? samplePreviews[0]
  const activeSampleCopy = t.preview.sampleTabs.find((s) => s.id === activeSample.id) ?? t.preview.sampleTabs[0]

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id)
        })
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )
    navSections.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [lang])

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <PublicLayout>
      <style>{`
        .section-anchor { scroll-margin-top: 112px; }
        @keyframes anvix-scan-subtle {
          0%   { top: 0%; opacity: 0; }
          15%  { opacity: 0.75; }
          85%  { opacity: 0.75; }
          100% { top: 100%; opacity: 0; }
        }
        .anvix-scan-subtle { animation: anvix-scan-subtle 4.5s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .anvix-scan-subtle { animation: none !important; }
        }
      `}</style>

      {/* Sticky Section Sub-Navigation */}
      <div className="sticky top-16 z-20 hidden border-b border-border bg-surface-sidebar/95 backdrop-blur-sm lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-2">
          <div className="flex items-center gap-1 overflow-x-auto">
            {navSections.map((sec) => {
              const isActive = activeSection === sec.id
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 font-label text-label-sm transition-colors duration-state-change ${
                    isActive
                      ? 'bg-surface-elevated text-accent border border-border'
                      : 'text-on-surface-muted hover:text-on-surface border border-transparent'
                  }`}
                >
                  {sec.label}
                </button>
              )
            })}
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center rounded-md border border-border bg-surface-card p-0.5">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded px-2 py-1 font-label text-[11px] transition-colors ${
                  lang === 'en' ? 'bg-cyan-500/20 text-cyan-300 font-semibold' : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`rounded px-2 py-1 font-label text-[11px] transition-colors ${
                  lang === 'hi' ? 'bg-cyan-500/20 text-cyan-300 font-semibold' : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                हिंदी
              </button>
            </div>
            <Link
              to="/new-check"
              className="inline-flex items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 font-label text-label-sm text-cyan-300 transition-colors hover:bg-cyan-500/20"
            >
              <Scan className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{t.nav.analyzeMedia}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 1. HERO SECTION */}
      <section
        id="hero"
        className="section-anchor relative overflow-hidden border-b border-border bg-surface forensic-grid-bg"
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-cyan-500/30 bg-gradient-to-r from-cyan-500/10 to-blue-600/10 px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-accent" />
                <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-200">
                  {t.hero.badge}
                </span>
              </div>

              <h1 className="font-display text-4xl font-bold tracking-tight text-on-surface sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
                {t.hero.titleLine1}{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">
                  {t.hero.titleHighlight}
                </span>
              </h1>

              <p className="mt-5 max-w-2xl font-body text-base leading-relaxed text-on-surface-muted sm:text-lg">
                {t.hero.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/new-check"
                  className="inline-flex items-center gap-2 rounded-md btn-gradient-primary px-6 py-3 font-label text-label-lg text-on-primary transition-all duration-state-change"
                >
                  <UploadCloud className="h-4 w-4" strokeWidth={2} />
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </Link>
                <button
                  type="button"
                  onClick={() => scrollToSection('global-problem')}
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-surface-card px-5 py-3 font-label text-label-lg text-on-surface transition-colors hover:bg-surface-elevated"
                >
                  <Globe className="h-4 w-4 text-cyan-400" strokeWidth={1.75} />
                  <span>{t.hero.secondaryCta}</span>
                </button>
              </div>

              <p className="mt-4 font-mono text-xs text-cyan-300/90">
                {t.hero.quotaNote}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {t.hero.trustPills.map((pill) => (
                  <span
                    key={pill}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-card/80 px-3 py-1 font-label text-xs text-on-surface-muted"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2} />
                    {pill}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-xl border border-cyan-500/30 bg-surface-card shadow-card-elevated">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-sidebar">
                  <img
                    src="/images/hero-person-scan.jpg"
                    alt="ANVIX forensic facial scan overlay"
                    className="h-full w-full object-cover opacity-90"
                  />
                  <div className="anvix-scan-subtle pointer-events-none absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_rgba(34,211,238,0.8)]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-card via-transparent to-transparent" />
                  <div className="absolute left-3 top-3 rounded border border-cyan-400/40 bg-surface/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-cyan-300 backdrop-blur-sm">
                    {t.hero.scanCardBadge}
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-semibold text-on-surface">
                      {t.hero.scanCardTitle}
                    </h2>
                    <Activity className="h-4 w-4 text-cyan-400 shrink-0" strokeWidth={2} />
                  </div>
                  <p className="mt-1 font-body text-xs text-on-surface-muted">
                    {t.hero.scanCardSubtitle}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. GLOBAL DEEPFAKE CRISIS SECTION */}
      <section id="global-problem" className="section-anchor border-b border-border bg-surface-sidebar/40 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <RevealOnScroll>
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-amber-300">
                <ShieldAlert className="h-4 w-4" strokeWidth={2} />
                <span>{t.globalProblem.eyebrow}</span>
              </div>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-on-surface sm:text-4xl">
                {t.globalProblem.title}
              </h2>
              <p className="mt-3 font-body text-base leading-relaxed text-on-surface-muted">
                {t.globalProblem.subtitle}
              </p>
            </div>
          </RevealOnScroll>

          {/* Global Stats */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {t.globalProblem.stats.map((stat, idx) => (
              <RevealOnScroll key={stat.label} delayMs={idx * 80}>
                <div className="h-full rounded-xl border border-border bg-surface-card p-6 shadow-card-subtle">
                  <div className="font-display text-3xl font-bold text-cyan-300 sm:text-4xl">
                    {stat.value}
                  </div>
                  <div className="mt-1.5 font-display text-base font-semibold text-on-surface">
                    {stat.label}
                  </div>
                  <p className="mt-2 font-body text-sm leading-relaxed text-on-surface-muted">
                    {stat.detail}
                  </p>
                </div>
              </RevealOnScroll>
            ))}
          </div>

          {/* Deepfake Comparison & Global Threat Visuals */}
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <RevealOnScroll>
              <div className="overflow-hidden rounded-xl border border-border bg-surface-card shadow-card-elevated">
                <div className="relative aspect-video w-full overflow-hidden bg-surface">
                  <img
                    src="/images/deepfake-comparison.jpg"
                    alt="Real versus AI-generated deepfake portrait forensic comparison"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded border border-amber-400/40 bg-surface/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-amber-300 backdrop-blur-sm">
                    {t.globalProblem.visual1Badge}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-display text-lg font-semibold text-on-surface">
                    {t.globalProblem.visual1Title}
                  </h3>
                  <p className="mt-2 font-body text-sm leading-relaxed text-on-surface-muted">
                    {t.globalProblem.visual1Caption}
                  </p>
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={100}>
              <div className="overflow-hidden rounded-xl border border-border bg-surface-card shadow-card-elevated">
                <div className="relative aspect-video w-full overflow-hidden bg-surface">
                  <img
                    src="/images/global-threat-map.jpg"
                    alt="Global deepfake threat and verification network map"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded border border-cyan-400/40 bg-surface/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-cyan-300 backdrop-blur-sm">
                    {t.globalProblem.visual2Badge}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-display text-lg font-semibold text-on-surface">
                    {t.globalProblem.visual2Title}
                  </h3>
                  <p className="mt-2 font-body text-sm leading-relaxed text-on-surface-muted">
                    {t.globalProblem.visual2Caption}
                  </p>
                </div>
              </div>
            </RevealOnScroll>
          </div>

          {/* Real-World Impact Strip */}
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {t.globalProblem.impactPoints.map((pt) => (
              <div key={pt.title} className="rounded-lg border border-border/80 bg-surface/70 p-4">
                <h4 className="font-display text-sm font-semibold text-on-surface">{pt.title}</h4>
                <p className="mt-1 font-body text-xs leading-relaxed text-on-surface-muted">
                  {pt.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CORE CAPABILITIES */}
      <section id="capabilities" className="section-anchor border-b border-border bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <RevealOnScroll>
            <div className="max-w-2xl">
              <span className="font-mono text-xs uppercase tracking-wider text-cyan-300">
                {t.capabilities.eyebrow}
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-on-surface">
                {t.capabilities.title}
              </h2>
              <p className="mt-2 font-body text-base text-on-surface-muted">
                {t.capabilities.subtitle}
              </p>
            </div>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {t.capabilities.items.map((cap, idx) => {
              const style = capabilityStyles[idx % capabilityStyles.length]
              const Icon = style.icon
              return (
                <RevealOnScroll key={cap.code} delayMs={idx * 70}>
                  <div className="relative h-full overflow-hidden rounded-xl border border-border bg-surface-card p-6 shadow-card-subtle">
                    <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.topBar}`} />
                    <div className="flex items-start justify-between gap-4">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-lg border bg-gradient-to-br ${style.iconBg}`}>
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </div>
                      <span className="font-mono text-[11px] text-on-surface-muted">{cap.code}</span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-on-surface">
                      {cap.title}
                    </h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-on-surface-muted">
                      {cap.summary}
                    </p>
                    <ul className="mt-4 space-y-1.5 border-t border-border/70 pt-3">
                      {cap.specs.map((spec) => (
                        <li key={spec} className="flex items-center gap-2 font-mono text-xs text-on-surface-muted">
                          <ChevronRight className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </RevealOnScroll>
              )
            })}
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section id="how-it-works" className="section-anchor border-b border-border bg-surface-sidebar/40 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <RevealOnScroll>
            <div className="max-w-2xl">
              <span className="font-mono text-xs uppercase tracking-wider text-cyan-300">
                {t.howItWorks.eyebrow}
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-on-surface">
                {t.howItWorks.title}
              </h2>
              <p className="mt-2 font-body text-base text-on-surface-muted">
                {t.howItWorks.subtitle}
              </p>
            </div>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.howItWorks.steps.map((step, idx) => (
              <RevealOnScroll key={step.step} delayMs={idx * 80}>
                <div className="h-full rounded-xl border border-border bg-surface-card p-6">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-cyan-500/40 bg-cyan-500/10 font-mono text-xs font-semibold text-cyan-300">
                    {step.step}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-on-surface">
                    {step.title}
                  </h3>
                  <p className="mt-2 font-body text-sm leading-relaxed text-on-surface-muted">
                    {step.description}
                  </p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 5. ANALYSIS PREVIEW */}
      <section id="preview" className="section-anchor border-b border-border bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <RevealOnScroll>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <span className="font-mono text-xs uppercase tracking-wider text-cyan-300">
                  {t.preview.eyebrow}
                </span>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-on-surface">
                  {t.preview.title}
                </h2>
                <p className="mt-2 font-body text-base text-on-surface-muted">
                  {t.preview.subtitle}
                </p>
              </div>
              <div className="flex gap-2">
                {t.preview.sampleTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedSampleId(tab.id)}
                    className={`rounded-md border px-3.5 py-2 font-label text-xs transition-colors ${
                      selectedSampleId === tab.id
                        ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                        : 'border-border bg-surface-card text-on-surface-muted hover:text-on-surface'
                    }`}
                  >
                    {tab.tabLabel}
                  </button>
                ))}
              </div>
            </div>
          </RevealOnScroll>

          <div className="mt-8 grid grid-cols-1 gap-6 rounded-xl border border-border bg-surface-card p-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-lg border border-border bg-surface">
                <img
                  src={activeSample.previewImage}
                  alt={activeSample.fileName}
                  className="aspect-video w-full object-cover"
                />
              </div>
              <div className="mt-3 flex items-center justify-between font-mono text-xs text-on-surface-muted">
                <span>{activeSample.fileName}</span>
                <span>{activeSample.resolution}</span>
              </div>
            </div>
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <StatusBadge variant={activeSample.verdict} label={activeSampleCopy.verdictLabel} />
                  <span className="font-mono text-sm font-semibold text-on-surface">
                    {activeSample.confidence}
                  </span>
                </div>
                <p className="mt-3 font-body text-sm leading-relaxed text-on-surface-muted">
                  {activeSampleCopy.summary}
                </p>
                <div className="mt-5 space-y-2">
                  {activeSample.frames.map((f) => (
                    <div
                      key={f.frame}
                      className="flex items-center justify-between rounded-md border border-border/80 bg-surface px-3.5 py-2 font-mono text-xs"
                    >
                      <span className="text-on-surface">{f.frame} · {f.timestamp}</span>
                      <span className={f.status === 'manipulated' ? 'text-error' : 'text-success'}>
                        Fake Prob: {f.score}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-5 border-t border-border pt-3 font-mono text-[11px] text-on-surface-muted break-all">
                SHA-256: {activeSample.sha256}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. USE CASES */}
      <section id="use-cases" className="section-anchor border-b border-border bg-surface-sidebar/40 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <RevealOnScroll>
            <div className="max-w-2xl">
              <span className="font-mono text-xs uppercase tracking-wider text-cyan-300">
                {t.useCases.eyebrow}
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-on-surface">
                {t.useCases.title}
              </h2>
              <p className="mt-2 font-body text-base text-on-surface-muted">
                {t.useCases.subtitle}
              </p>
            </div>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.useCases.items.map((item, idx) => {
              const Icon = useCaseIcons[idx % useCaseIcons.length]
              return (
                <RevealOnScroll key={item.title} delayMs={idx * 70}>
                  <div className="h-full rounded-xl border border-border bg-surface-card p-6">
                    <Icon className="h-6 w-6 text-cyan-300" strokeWidth={1.75} />
                    <div className="mt-4 font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                      {item.audience}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-semibold text-on-surface">
                      {item.title}
                    </h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-on-surface-muted">
                      {item.description}
                    </p>
                  </div>
                </RevealOnScroll>
              )
            })}
          </div>
        </div>
      </section>

      {/* 7. RESPONSIBLE AI */}
      <section id="responsible-ai" className="section-anchor border-b border-border bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <RevealOnScroll>
            <div className="max-w-2xl">
              <span className="font-mono text-xs uppercase tracking-wider text-cyan-300">
                {t.responsibleAi.eyebrow}
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-on-surface">
                {t.responsibleAi.title}
              </h2>
              <p className="mt-2 font-body text-base text-on-surface-muted">
                {t.responsibleAi.subtitle}
              </p>
            </div>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.responsibleAi.pillars.map((pillar, idx) => {
              const st = pillarStyles[idx % pillarStyles.length]
              const Icon = st.icon
              return (
                <RevealOnScroll key={pillar.title} delayMs={idx * 70}>
                  <div className="relative h-full overflow-hidden rounded-xl border border-border bg-surface-card p-6">
                    <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${st.topBar}`} />
                    <div className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border ${st.iconStyle}`}>
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-on-surface">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-on-surface-muted">
                      {pillar.description}
                    </p>
                  </div>
                </RevealOnScroll>
              )
            })}
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section id="faq" className="section-anchor border-b border-border bg-surface-sidebar/40 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <span className="font-mono text-xs uppercase tracking-wider text-cyan-300">
              {t.faq.eyebrow}
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-on-surface">
              {t.faq.title}
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {t.faq.items.map((item, idx) => {
              const isOpen = openFaqIndex === idx
              return (
                <div key={item.question} className="rounded-xl border border-border bg-surface-card">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="flex items-center gap-2.5 font-display text-base font-medium text-on-surface">
                      <HelpCircle className="h-4 w-4 text-cyan-400 shrink-0" />
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-on-surface-muted transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-border/70 px-5 py-4 font-body text-sm leading-relaxed text-on-surface-muted">
                      {item.answer}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 9. CTA BANNER */}
      <section className="bg-surface py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-surface-card via-surface-card to-cyan-950/30 p-8 text-center shadow-card-elevated sm:p-12">
            <h2 className="font-display text-2xl font-bold text-on-surface sm:text-3xl">
              {t.ctaBanner.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl font-body text-base text-on-surface-muted">
              {t.ctaBanner.subtitle}
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/new-check"
                className="inline-flex items-center gap-2 rounded-md btn-gradient-primary px-6 py-3 font-label text-label-lg text-on-primary"
              >
                <UploadCloud className="h-4 w-4" strokeWidth={2} />
                <span>{t.ctaBanner.primaryBtn}</span>
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-5 py-3 font-label text-label-lg text-on-surface hover:bg-surface-elevated"
              >
                <Film className="h-4 w-4 text-cyan-400" strokeWidth={1.75} />
                <span>{t.ctaBanner.secondaryBtn}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
