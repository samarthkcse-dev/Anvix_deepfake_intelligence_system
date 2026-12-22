import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Cpu,
  FileCheck2,
  FileImage,
  FileVideo,
  Film,
  Fingerprint,
  HelpCircle,
  Lock,
  Newspaper,
  Scale,
  Scan,
  Search,
  ShieldAlert,
  ShieldCheck,
  UploadCloud,
  UserCheck,
} from 'lucide-react'
import { PublicLayout } from '../components/PublicLayout'
import { StatusBadge } from '../components/ui/StatusBadge'

/* -------------------------------------------------------------------------- */
/*  Scroll Reveal Wrapper                                                     */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/*  Navigation & Section Anchors                                              */
/* -------------------------------------------------------------------------- */

const navSections = [
  { id: 'hero', label: 'Overview' },
  { id: 'about', label: 'About' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'preview', label: 'Analysis Preview' },
  { id: 'use-cases', label: 'Use Cases' },
  { id: 'responsible-ai', label: 'Responsible AI' },
  { id: 'faq', label: 'FAQ' },
]

/* -------------------------------------------------------------------------- */
/*  Scrolling Feature Labels                                                  */
/* -------------------------------------------------------------------------- */

const scrollingLabels = [
  { label: 'Image Deepfake Detection', icon: FileImage, accent: 'text-cyan-400' },
  { label: 'Video Frame Inspection', icon: FileVideo, accent: 'text-blue-400' },
  { label: 'SHA-256 Evidence Integrity', icon: Fingerprint, accent: 'text-indigo-400' },
  { label: 'Three-Tier Verdict System', icon: ShieldCheck, accent: 'text-emerald-400' },
  { label: 'Read-Only Media Intake', icon: Lock, accent: 'text-cyan-400' },
  { label: 'Confidence Score Breakdown', icon: Activity, accent: 'text-sky-400' },
  { label: 'Frame-by-Frame Findings', icon: Film, accent: 'text-amber-400' },
  { label: 'Human-Verified Triage', icon: UserCheck, accent: 'text-emerald-400' },
]

/* -------------------------------------------------------------------------- */
/*  Core Capabilities                                                         */
/* -------------------------------------------------------------------------- */

const capabilities = [
  {
    code: 'CAP-01',
    title: 'Image Analysis',
    icon: FileImage,
    topBar: 'from-cyan-400 via-sky-500 to-blue-600',
    iconBg: 'from-cyan-500/20 to-blue-600/15 border-cyan-400/30 text-cyan-300',
    hoverBorder: 'hover:border-cyan-400/50',
    summary:
      'Evaluates still photographs (PNG, JPG, WEBP) for synthetic generation artifacts, texture irregularities, and facial boundary inconsistencies.',
    specs: ['Single-frame spatial inspection', 'Normalized 380×380 tensor input', 'Pixel & edge coherence checks'],
  },
  {
    code: 'CAP-02',
    title: 'Video Analysis',
    icon: FileVideo,
    topBar: 'from-blue-500 via-indigo-500 to-violet-500',
    iconBg: 'from-blue-500/20 to-indigo-500/15 border-blue-400/30 text-blue-300',
    hoverBorder: 'hover:border-blue-400/50',
    summary:
      'Processes video streams (MP4, MOV) across temporal intervals to surface frame-level manipulation indicators that are invisible at normal playback speed.',
    specs: ['Stream decoding & validation', 'Temporal consistency evaluation', 'Per-frame anomaly aggregation'],
  },
  {
    code: 'CAP-03',
    title: 'AI-Based Deepfake Classification',
    icon: Cpu,
    topBar: 'from-emerald-400 via-teal-500 to-cyan-500',
    iconBg: 'from-emerald-500/20 to-cyan-500/15 border-emerald-400/30 text-emerald-300',
    hoverBorder: 'hover:border-emerald-400/50',
    summary:
      'Runs deep learning classification via EfficientNet-B4 to distinguish authentic camera-captured media from synthetically altered or generated content.',
    specs: ['Probabilistic confidence scoring', 'Three-tier verdict mapping', 'Deterministic threshold logic'],
  },
  {
    code: 'CAP-04',
    title: 'Video Frame Sampling',
    icon: Film,
    topBar: 'from-violet-400 via-indigo-500 to-sky-500',
    iconBg: 'from-violet-500/20 to-sky-500/15 border-violet-400/30 text-violet-300',
    hoverBorder: 'hover:border-violet-400/50',
    summary:
      'Extracts representative frames from uploaded video at structured intervals so every check balances forensic coverage with predictable turnaround.',
    specs: ['Uniform interval extraction', 'Key-region face crop alignment', 'Frame-indexed audit trace'],
  },
]

/* -------------------------------------------------------------------------- */
/*  How It Works (4-Step Workflow)                                            */
/* -------------------------------------------------------------------------- */

const workflowSteps = [
  {
    step: '01',
    title: 'Media Upload',
    description:
      'Submit an image or video file through the intake workspace. A SHA-256 cryptographic digest is computed in-browser for evidence integrity.',
    icon: UploadCloud,
    detail: 'PNG, JPG, WEBP, MP4, MOV · Up to 50 MB',
    accentGradient: 'from-cyan-400 to-sky-500',
    iconStyle: 'from-cyan-500/20 to-sky-500/10 border-cyan-400/30 text-cyan-300',
  },
  {
    step: '02',
    title: 'Frame Extraction',
    description:
      'Images are prepared directly for preprocessing, while videos are decoded and sampled into discrete frames across the timeline.',
    icon: Film,
    detail: 'Interval frame sampling & region alignment',
    accentGradient: 'from-sky-400 to-blue-600',
    iconStyle: 'from-sky-500/20 to-blue-600/10 border-sky-400/30 text-sky-300',
  },
  {
    step: '03',
    title: 'AI Model Analysis',
    description:
      'Sampled frames are normalized and passed through the EfficientNet-B4 inference pipeline to evaluate spatial and facial manipulation cues.',
    icon: Cpu,
    detail: 'EfficientNet-B4 deep learning inference',
    accentGradient: 'from-blue-500 to-indigo-500',
    iconStyle: 'from-blue-500/20 to-indigo-500/10 border-blue-400/30 text-blue-300',
  },
  {
    step: '04',
    title: 'Detection Results',
    description:
      'Frame scores are aggregated into an overall verdict — Authentic, Suspicious, or Manipulated — with confidence metrics and frame findings.',
    icon: FileCheck2,
    detail: 'Structured verdict & frame-level breakdown',
    accentGradient: 'from-emerald-400 to-teal-500',
    iconStyle: 'from-emerald-500/20 to-teal-500/10 border-emerald-400/30 text-emerald-300',
  },
]

/* -------------------------------------------------------------------------- */
/*  Simulated Analysis Preview Data                                           */
/* -------------------------------------------------------------------------- */

interface SampleFrame {
  frame: string
  timestamp: string
  score: number
  status: 'authentic' | 'suspicious' | 'manipulated'
  note: string
}

interface SampleCase {
  id: string
  tabLabel: string
  fileName: string
  mediaType: 'Video' | 'Image'
  previewImage: string
  previewAlt: string
  resolution: string
  sha256: string
  verdict: 'manipulated' | 'authentic'
  confidence: string
  summary: string
  frames: SampleFrame[]
}

const sampleCases: SampleCase[] = [
  {
    id: 'video-sample',
    tabLabel: 'Sample 01 · Video Inspection',
    fileName: 'statement_clip_review.mp4',
    mediaType: 'Video',
    previewImage: '/images/sample-video-frame.svg',
    previewAlt: 'Simulated video frame inspection schematic highlighting facial region anomaly',
    resolution: '1280 × 720 · 24 fps',
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    verdict: 'manipulated',
    confidence: '88.4%',
    summary:
      'Simulated sample output: elevated synthetic-texture and facial-boundary scores detected across multiple sampled frames between 00:02 and 00:06.',
    frames: [
      {
        frame: 'F-001',
        timestamp: '00:00.5',
        score: 21,
        status: 'authentic',
        note: 'Baseline facial geometry consistent',
      },
      {
        frame: 'F-024',
        timestamp: '00:02.0',
        score: 84,
        status: 'manipulated',
        note: 'Jawline blending discontinuity flagged',
      },
      {
        frame: 'F-048',
        timestamp: '00:04.0',
        score: 91,
        status: 'manipulated',
        note: 'Perioral texture & lighting divergence',
      },
      {
        frame: 'F-072',
        timestamp: '00:06.0',
        score: 86,
        status: 'manipulated',
        note: 'Repeated synthesis artifacts around cheeks',
      },
      {
        frame: 'F-096',
        timestamp: '00:08.0',
        score: 58,
        status: 'suspicious',
        note: 'Moderate compression & boundary blur',
      },
    ],
  },
  {
    id: 'image-sample',
    tabLabel: 'Sample 02 · Image Inspection',
    fileName: 'press_photo_verification.jpg',
    mediaType: 'Image',
    previewImage: '/images/sample-image-frame.svg',
    previewAlt: 'Simulated still image verification schematic showing verified facial region',
    resolution: '1920 × 1080 · RGB',
    sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    verdict: 'authentic',
    confidence: '92.1%',
    summary:
      'Simulated sample output: no significant synthetic manipulation indicators observed in spatial preprocessing or EfficientNet-B4 classification.',
    frames: [
      {
        frame: 'IMG-01',
        timestamp: 'Still Frame',
        score: 8,
        status: 'authentic',
        note: 'Natural skin micro-texture and grain',
      },
      {
        frame: 'ROI-01',
        timestamp: 'Face Region',
        score: 11,
        status: 'authentic',
        note: 'Consistent illumination across face plane',
      },
      {
        frame: 'ROI-02',
        timestamp: 'Boundary',
        score: 6,
        status: 'authentic',
        note: 'No splicing or synthetic edge haloing',
      },
    ],
  },
]

/* -------------------------------------------------------------------------- */
/*  Use Cases                                                                 */
/* -------------------------------------------------------------------------- */

const useCases = [
  {
    icon: ShieldCheck,
    title: 'Digital Media Verification',
    audience: 'Editorial Teams & Platforms',
    gradient: 'from-cyan-500/15 via-transparent to-transparent',
    iconClass: 'from-cyan-500/20 to-sky-500/10 border-cyan-400/30 text-cyan-300',
    description:
      'Screen incoming user-submitted photos and video clips before publication to flag synthetic alterations early in the editorial review queue.',
  },
  {
    icon: Scale,
    title: 'Cybercrime Investigation Support',
    audience: 'Forensic Analysts & Incident Responders',
    gradient: 'from-blue-500/15 via-transparent to-transparent',
    iconClass: 'from-blue-500/20 to-indigo-500/10 border-blue-400/30 text-blue-300',
    description:
      'Assist digital investigators in triaging suspected impersonation videos or altered visual evidence while preserving SHA-256 file digests.',
  },
  {
    icon: Newspaper,
    title: 'Misinformation Verification',
    audience: 'Fact-Checkers & Researchers',
    gradient: 'from-amber-500/15 via-transparent to-transparent',
    iconClass: 'from-amber-500/20 to-orange-500/10 border-amber-400/30 text-amber-300',
    description:
      'Evaluate viral clips and fabricated public-figure imagery with structured frame-level findings to support rapid, transparent fact-checking.',
  },
  {
    icon: Search,
    title: 'Suspicious Media Analysis',
    audience: 'Organizations & Everyday Users',
    gradient: 'from-emerald-500/15 via-transparent to-transparent',
    iconClass: 'from-emerald-500/20 to-teal-500/10 border-emerald-400/30 text-emerald-300',
    description:
      'Provide a clear, accessible intake workflow when a photo or video appears altered, out of context, or inconsistent with known sources.',
  },
]

/* -------------------------------------------------------------------------- */
/*  Privacy & Responsible AI                                                  */
/* -------------------------------------------------------------------------- */

const responsiblePillars = [
  {
    icon: Lock,
    title: 'Responsible Media Handling',
    topBar: 'from-cyan-400 to-blue-500',
    iconStyle: 'from-cyan-500/20 to-blue-500/10 border-cyan-400/30 text-cyan-300',
    description:
      'Submitted files are processed in a read-only workflow. A SHA-256 cryptographic fingerprint is generated locally in the browser so the original file remains unaltered and verifiable.',
  },
  {
    icon: AlertTriangle,
    title: 'Transparent Detection Limitations',
    topBar: 'from-amber-400 to-orange-500',
    iconStyle: 'from-amber-500/20 to-orange-500/10 border-amber-400/30 text-amber-300',
    description:
      'Deepfake detection models output probabilistic estimates, not absolute proof. Heavy social-media recompression, low resolution, poor lighting, or novel generative architectures can reduce confidence.',
  },
  {
    icon: UserCheck,
    title: 'Human Verification First',
    topBar: 'from-emerald-400 to-teal-500',
    iconStyle: 'from-emerald-500/20 to-teal-500/10 border-emerald-400/30 text-emerald-300',
    description:
      'ANVIX is designed as a decision-support tool for investigators, journalists, and analysts. Automated verdicts should always be corroborated with source provenance and human judgment.',
  },
]

/* -------------------------------------------------------------------------- */
/*  FAQ                                                                       */
/* -------------------------------------------------------------------------- */

const faqItems = [
  {
    question: 'Which media formats and file sizes does ANVIX support?',
    answer:
      'ANVIX currently accepts image files in PNG, JPG/JPEG, and WEBP formats, and video files in MP4 and MOV formats, up to 50 MB per intake check.',
  },
  {
    question: 'How does the analysis workflow work from upload to verdict?',
    answer:
      'When you select a file in New Check, your browser immediately computes a SHA-256 integrity fingerprint. Videos undergo frame sampling, images and frames are preprocessed and normalized, and the EfficientNet-B4 inference pipeline produces frame-level findings and an overall classification.',
  },
  {
    question: 'What do Authentic, Suspicious, and Manipulated results mean?',
    answer:
      'Authentic indicates no significant synthetic manipulation cues were detected by the model. Suspicious reflects mixed or borderline signals that warrant secondary review. Manipulated indicates strong spatial or frame-level indicators of synthetic alteration.',
  },
  {
    question: 'Are detection results 100% accurate or legally conclusive?',
    answer:
      'No. All AI-based deepfake detection is probabilistic. Compression artifacts, low-resolution footage, or previously unseen generation methods can affect scores. Results should support—never replace—human verification and contextual investigation.',
  },
  {
    question: 'How is uploaded media privacy handled?',
    answer:
      'ANVIX follows a read-only inspection model. Files are fingerprinted with SHA-256 in your browser before submission, and submitted media is not repurposed for unauthorized model training.',
  },
]

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export function LandingPage() {
  const [activeSection, setActiveSection] = useState('hero')
  const [selectedSampleId, setSelectedSampleId] = useState<string>(sampleCases[0].id)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)

  const activeSample = sampleCases.find((c) => c.id === selectedSampleId) ?? sampleCases[0]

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
  }, [])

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

        @keyframes anvix-marquee {
          0%   { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .anvix-marquee-track {
          display: flex;
          width: max-content;
          animation: anvix-marquee 34s linear infinite;
        }
        .anvix-marquee-wrap:hover .anvix-marquee-track {
          animation-play-state: paused;
        }

        @media (prefers-reduced-motion: reduce) {
          .anvix-scan-subtle, .anvix-marquee-track { animation: none !important; }
        }
      `}</style>

      {/* Sticky Section Sub-Navigation */}
      <div className="sticky top-16 z-20 hidden border-b border-border bg-surface-sidebar/95 backdrop-blur-sm lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2">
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
          <Link
            to="/new-check"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 font-label text-label-sm text-cyan-300 transition-colors hover:bg-cyan-500/20"
          >
            <Scan className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Analyze Media</span>
          </Link>
        </div>
      </div>

      {/* ================================================================== */}
      {/* 1. HERO SECTION                                                    */}
      {/* ================================================================== */}
      <section
        id="hero"
        className="section-anchor relative overflow-hidden border-b border-border bg-surface forensic-grid-bg"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Column: Positioning & CTAs */}
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-cyan-500/30 bg-gradient-to-r from-cyan-500/10 to-blue-600/10 px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-accent" />
                <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-200">
                  AI-Powered Digital Forensics &amp; Deepfake Detection
                </span>
              </div>

              <h1 className="font-display text-4xl font-bold tracking-tight text-on-surface sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
                See Beyond{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">
                  What Looks Real.
                </span>
              </h1>

              <p className="mt-5 max-w-2xl font-body text-base leading-relaxed text-on-surface-muted sm:text-lg">
                ANVIX is a digital media verification platform built to inspect suspicious images
                and videos for synthetic manipulation. Combining cryptographic SHA-256 fingerprinting,
                frame sampling, and EfficientNet-B4 deep learning inference, ANVIX delivers clear,
                probabilistic forensic findings for analysts, journalists, and investigators.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/new-check"
                  className="inline-flex items-center gap-2 rounded-md btn-gradient-primary px-6 py-3 font-label text-label-lg text-on-primary transition-all duration-state-change"
                >
                  <UploadCloud className="h-4 w-4" strokeWidth={2} />
                  <span>Analyze Media</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </Link>
                <button
                  type="button"
                  onClick={() => scrollToSection('how-it-works')}
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-gradient-to-b from-surface-card to-surface px-6 py-3 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:border-cyan-500/50"
                >
                  <span>Explore Platform</span>
                  <ChevronRight className="h-4 w-4 text-on-surface-muted" strokeWidth={2} />
                </button>
              </div>

              {/* Grounded Platform Specs Strip */}
              <div className="mt-10 grid grid-cols-2 gap-4 border-t border-border pt-6 sm:grid-cols-3">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                    Model Backbone
                  </div>
                  <div className="mt-1 font-title text-title-md text-on-surface">
                    EfficientNet-B4
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                    Supported Media
                  </div>
                  <div className="mt-1 font-title text-title-md text-on-surface">
                    Images &amp; Video
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                    Evidence Integrity
                  </div>
                  <div className="mt-1 font-title text-title-md text-on-surface">
                    SHA-256 Intake
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Forensic Visual Card */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-lg border border-cyan-500/25 bg-gradient-to-br from-[#172033] via-[#121A2C] to-[#0B1120] shadow-card-elevated">
                <div className="h-1 w-full bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600" />
                <div className="flex items-center justify-between border-b border-border bg-surface-sidebar/80 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-accent" strokeWidth={1.75} />
                    <span className="font-mono text-mono-sm text-on-surface">
                      ANVIX // INTAKE TELEMETRY
                    </span>
                  </div>
                  <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                    Sample Schematic
                  </span>
                </div>

                <div className="space-y-4 p-5">
                  {/* Real Person Forensic Scan Viewport */}
                  <div className="relative overflow-hidden rounded-md border border-border bg-surface">
                    <div className="relative h-56 w-full overflow-hidden">
                      <img
                        src="/images/hero-person-scan.jpg"
                        alt="Sample portrait undergoing ANVIX facial region detection and deepfake scan"
                        className="block h-full w-full object-cover object-top"
                      />
                      {/* Subtle dark vignette for HUD contrast */}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1120]/70 via-transparent to-[#0B1120]/25" />

                      {/* Calibrated facial bounding box */}
                      <div className="pointer-events-none absolute left-1/2 top-[12%] h-[62%] w-[42%] -translate-x-1/2 border border-cyan-400/60 bg-cyan-400/[0.03]">
                        <span className="absolute -left-px -top-px h-3 w-3 border-l-2 border-t-2 border-cyan-300" />
                        <span className="absolute -right-px -top-px h-3 w-3 border-r-2 border-t-2 border-cyan-300" />
                        <span className="absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-cyan-300" />
                        <span className="absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-cyan-300" />

                        {/* Facial landmark nodes */}
                        {[
                          { top: '34%', left: '34%' },
                          { top: '34%', left: '66%' },
                          { top: '50%', left: '50%' },
                          { top: '68%', left: '39%' },
                          { top: '68%', left: '61%' },
                          { top: '72%', left: '50%' },
                        ].map((pt, i) => (
                          <span
                            key={i}
                            style={{ top: pt.top, left: pt.left }}
                            className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300 ring-2 ring-cyan-400/30"
                          />
                        ))}
                      </div>

                      {/* Animated scanline sweep */}
                      <div className="anvix-scan-subtle pointer-events-none absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-300 to-transparent" />

                      {/* Top-left live indicator */}
                      <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded border border-cyan-400/30 bg-[#0B1120]/85 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                        <span>FACE_ROI_LOCKED</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-border bg-surface-sidebar/90 px-3 py-1.5 font-mono text-[10px]">
                      <span className="text-on-surface-muted">ROI: 380×380 NORMALIZED</span>
                      <span className="text-accent">ARCH: EFFICIENTNET-B4</span>
                    </div>
                  </div>

                  {/* Pipeline Status Rows */}
                  <div className="space-y-2">
                    {[
                      {
                        label: 'SHA-256 Digest',
                        value: 'Computed in-browser',
                        icon: Fingerprint,
                      },
                      {
                        label: 'Video Frame Sampling',
                        value: 'Uniform interval extraction',
                        icon: Film,
                      },
                      {
                        label: 'Deepfake Classification',
                        value: 'Authentic · Suspicious · Manipulated',
                        icon: Activity,
                      },
                    ].map((row) => {
                      const RowIcon = row.icon
                      return (
                        <div
                          key={row.label}
                          className="flex items-center justify-between rounded-md border border-border bg-surface/90 px-3.5 py-2.5"
                        >
                          <div className="flex items-center gap-2.5">
                            <RowIcon className="h-4 w-4 text-accent" strokeWidth={1.75} />
                            <span className="font-label text-label-sm text-on-surface">
                              {row.label}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] text-on-surface-muted">
                            {row.value}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* SCROLLING FORENSIC LABELS TICKER                                   */}
      {/* ================================================================== */}
      <div className="anvix-marquee-wrap overflow-hidden border-b border-border bg-gradient-to-r from-[#0B1120] via-[#111A2E] to-[#0B1120] py-3.5">
        <div className="anvix-marquee-track flex items-center gap-4">
          {[...scrollingLabels, ...scrollingLabels].map((item, idx) => {
            const Icon = item.icon
            return (
              <div
                key={`${item.label}-${idx}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-surface-card/90 px-4 py-1.5"
              >
                <Icon className={`h-3.5 w-3.5 ${item.accent}`} strokeWidth={2} />
                <span className="font-mono text-[11px] uppercase tracking-wider text-on-surface">
                  {item.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* ================================================================== */}
      {/* 2. ABOUT ANVIX                                                     */}
      {/* ================================================================== */}
      <section id="about" className="section-anchor border-b border-border bg-surface-sidebar/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <RevealOnScroll className="lg:col-span-5">
              <span className="font-mono text-[11px] uppercase tracking-widest text-accent">
                01 / About ANVIX
              </span>
              <h2 className="mt-2 font-headline text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl">
                Purpose-built digital forensics for synthetic media verification
              </h2>
            </RevealOnScroll>

            <div className="space-y-4 lg:col-span-7">
              <RevealOnScroll delayMs={80}>
                <p className="font-body text-base leading-relaxed text-on-surface-muted">
                  As generative AI tools make fabricated images and face-swapped videos increasingly
                  convincing, visual inspection alone is no longer reliable.{' '}
                  <span className="font-medium text-on-surface">ANVIX</span> is an AI-powered digital
                  forensics and deepfake detection platform designed to help users evaluate whether
                  digital media exhibits signs of synthetic manipulation.
                </p>
              </RevealOnScroll>
              <RevealOnScroll delayMs={140}>
                <p className="font-body text-base leading-relaxed text-on-surface-muted">
                  Rather than presenting opaque black-box claims, ANVIX pairs cryptographic evidence
                  fingerprinting with structured frame sampling and deep learning classification—giving
                  researchers, investigators, and everyday users a disciplined, reproducible workspace
                  to triage suspicious media.
                </p>
              </RevealOnScroll>
              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
                {[
                  {
                    label: 'Read-Only Intake',
                    value: 'Original files stay intact',
                    top: 'from-cyan-400 to-sky-500',
                  },
                  {
                    label: 'Structured Triage',
                    value: '3-tier verdict framework',
                    top: 'from-blue-500 to-indigo-500',
                  },
                  {
                    label: 'Research-Oriented',
                    value: 'Built for transparent review',
                    top: 'from-emerald-400 to-teal-500',
                  },
                ].map((item, idx) => (
                  <RevealOnScroll key={item.label} delayMs={180 + idx * 75}>
                    <div className="h-full overflow-hidden rounded-md border border-border bg-gradient-to-br from-[#172033] to-[#0F172A]">
                      <div className={`h-0.5 w-full bg-gradient-to-r ${item.top}`} />
                      <div className="p-4">
                        <div className="font-title text-title-md text-on-surface">{item.label}</div>
                        <div className="mt-1 font-body text-body-sm text-on-surface-muted">
                          {item.value}
                        </div>
                      </div>
                    </div>
                  </RevealOnScroll>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 3. CORE CAPABILITIES                                               */}
      {/* ================================================================== */}
      <section id="capabilities" className="section-anchor border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <RevealOnScroll className="max-w-2xl">
            <span className="font-mono text-[11px] uppercase tracking-widest text-accent">
              02 / Core Capabilities
            </span>
            <h2 className="mt-2 font-headline text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl">
              Focused forensic inspection across images and video
            </h2>
            <p className="mt-3 font-body text-base leading-relaxed text-on-surface-muted">
              Every capability in ANVIX maps directly to the implemented visual preprocessing,
              frame extraction, and deep learning classification pipeline.
            </p>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {capabilities.map((cap, idx) => {
              const Icon = cap.icon
              return (
                <RevealOnScroll key={cap.code} delayMs={idx * 90} className="h-full">
                  <div
                    className={`flex h-full flex-col justify-between overflow-hidden rounded-lg border border-border bg-gradient-to-br from-[#172033] via-[#131C2E] to-[#0D1526] transition-all duration-state-change ${cap.hoverBorder} hover:shadow-card-elevated`}
                  >
                    <div className={`h-1 w-full bg-gradient-to-r ${cap.topBar}`} />
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center justify-between">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-md border bg-gradient-to-br ${cap.iconBg}`}
                          >
                            <Icon className="h-5 w-5" strokeWidth={1.75} />
                          </div>
                          <span className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-on-surface-muted">
                            {cap.code}
                          </span>
                        </div>
                        <h3 className="mt-4 font-headline text-headline-md text-on-surface">
                          {cap.title}
                        </h3>
                        <p className="mt-2 font-body text-body-md leading-relaxed text-on-surface-muted">
                          {cap.summary}
                        </p>
                      </div>

                      <ul className="mt-5 space-y-2 border-t border-border pt-4">
                        {cap.specs.map((spec) => (
                          <li
                            key={spec}
                            className="flex items-center gap-2 font-mono text-[12px] text-on-surface-muted"
                          >
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={2} />
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </RevealOnScroll>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 4. HOW IT WORKS                                                    */}
      {/* ================================================================== */}
      <section
        id="how-it-works"
        className="section-anchor border-b border-border bg-surface-sidebar/40"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <RevealOnScroll className="max-w-2xl">
            <span className="font-mono text-[11px] uppercase tracking-widest text-accent">
              03 / How It Works
            </span>
            <h2 className="mt-2 font-headline text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl">
              Four-stage forensic verification workflow
            </h2>
            <p className="mt-3 font-body text-base leading-relaxed text-on-surface-muted">
              From initial evidence intake to frame-level scoring, each stage is structured for
              clarity and repeatability.
            </p>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {workflowSteps.map((item, idx) => {
              const Icon = item.icon
              return (
                <RevealOnScroll key={item.step} delayMs={idx * 90} className="h-full">
                  <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-lg border border-border bg-gradient-to-br from-[#172033] via-[#131C2E] to-[#0D1526]">
                    <div className={`h-1 w-full bg-gradient-to-r ${item.accentGradient}`} />
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-semibold text-accent">
                            STEP {item.step}
                          </span>
                          {idx < workflowSteps.length - 1 && (
                            <ArrowRight
                              className="hidden h-4 w-4 text-on-surface-muted/60 lg:block"
                              strokeWidth={1.75}
                            />
                          )}
                        </div>
                        <div
                          className={`mt-4 flex h-10 w-10 items-center justify-center rounded-md border bg-gradient-to-br ${item.iconStyle}`}
                        >
                          <Icon className="h-5 w-5" strokeWidth={1.75} />
                        </div>
                        <h3 className="mt-4 font-headline text-headline-md text-on-surface">
                          {item.title}
                        </h3>
                        <p className="mt-2 font-body text-body-sm leading-relaxed text-on-surface-muted">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-border pt-3 font-mono text-[11px] text-on-surface-muted">
                        {item.detail}
                      </div>
                    </div>
                  </div>
                </RevealOnScroll>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 5. ANALYSIS PREVIEW (SIMULATED SAMPLE DATA)                        */}
      {/* ================================================================== */}
      <section id="preview" className="section-anchor border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <RevealOnScroll className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="font-mono text-[11px] uppercase tracking-widest text-accent">
                04 / Analysis Preview
              </span>
              <h2 className="mt-2 font-headline text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl">
                Interactive sample detection console
              </h2>
              <p className="mt-3 font-body text-base leading-relaxed text-on-surface-muted">
                Preview how ANVIX presents media metadata, model predictions, confidence scores, and
                frame-level findings. All figures below are{' '}
                <span className="font-medium text-on-surface">simulated sample data</span> for
                interface demonstration.
              </p>
            </div>

            {/* Sample Case Switcher */}
            <div className="inline-flex rounded-md border border-border bg-surface-sidebar p-1">
              {sampleCases.map((sample) => {
                const active = sample.id === activeSample.id
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => setSelectedSampleId(sample.id)}
                    className={`rounded px-3 py-1.5 font-label text-label-sm transition-colors ${
                      active
                        ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-on-surface border border-cyan-500/40'
                        : 'text-on-surface-muted hover:text-on-surface border border-transparent'
                    }`}
                  >
                    {sample.tabLabel}
                  </button>
                )
              })}
            </div>
          </RevealOnScroll>

          {/* Dashboard Frame */}
          <RevealOnScroll delayMs={100}>
            <div className="mt-8 overflow-hidden rounded-lg border border-border bg-gradient-to-br from-[#172033] via-[#121A2C] to-[#0B1120] shadow-card-elevated">
            <div className="h-1 w-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500" />
            {/* Top Bar with Explicit Simulated Data Label */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-sidebar/90 px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="font-mono text-mono-sm text-on-surface">
                  CASE PREVIEW // {activeSample.fileName}
                </span>
                <span className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                  Sample Data · Simulated Output
                </span>
              </div>
              <div className="font-mono text-[11px] text-on-surface-muted">
                {activeSample.mediaType} · {activeSample.resolution}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12">
              {/* Left: Visual Media Preview + Summary */}
              <div className="space-y-4 lg:col-span-5">
                <div className="overflow-hidden rounded-md border border-border bg-surface">
                  <img
                    src={activeSample.previewImage}
                    alt={activeSample.previewAlt}
                    className="block h-52 w-full object-cover"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-sidebar/90 px-3.5 py-2">
                    <span className="font-mono text-[11px] text-on-surface">
                      {activeSample.fileName}
                    </span>
                    <span className="font-mono text-[10px] text-on-surface-muted">
                      SHA-256: {activeSample.sha256.slice(0, 12)}…{activeSample.sha256.slice(-6)}
                    </span>
                  </div>
                </div>

                {/* Prediction & Confidence Card */}
                <div className="space-y-3 rounded-md border border-border bg-gradient-to-br from-[#121A2C] to-[#0B1120] p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                      Sample Prediction
                    </span>
                    <StatusBadge variant={activeSample.verdict} size="md" />
                  </div>
                  <div className="flex items-baseline justify-between border-t border-border pt-3">
                    <span className="font-label text-label-sm text-on-surface-muted">
                      Model Confidence (Simulated)
                    </span>
                    <span className="font-mono text-lg font-semibold text-on-surface">
                      {activeSample.confidence}
                    </span>
                  </div>
                  <p className="font-body text-body-sm leading-relaxed text-on-surface-muted">
                    {activeSample.summary}
                  </p>
                </div>
              </div>

              {/* Right: Frame-Level Findings Table */}
              <div className="flex flex-col justify-between rounded-md border border-border bg-surface/90 p-5 lg:col-span-7">
                <div>
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <div>
                      <h3 className="font-title text-title-md text-on-surface">
                        Frame-Level Findings (Simulated)
                      </h3>
                      <p className="font-body text-body-sm text-on-surface-muted">
                        Per-frame manipulation probability scores from EfficientNet-B4 inference.
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-on-surface-muted">
                      {activeSample.frames.length} entries
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {activeSample.frames.map((item) => {
                      const barColor =
                        item.status === 'manipulated'
                          ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                          : item.status === 'suspicious'
                            ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                            : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                      return (
                        <div
                          key={item.frame}
                          className="rounded-md border border-border bg-surface-card p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono text-xs font-semibold text-accent">
                                {item.frame}
                              </span>
                              <span className="font-mono text-[11px] text-on-surface-muted">
                                {item.timestamp}
                              </span>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono text-[11px] text-on-surface-muted">
                                Anomaly Score: {item.score}/100
                              </span>
                              <StatusBadge variant={item.status} size="sm" />
                            </div>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface">
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${item.score}%` }}
                            />
                          </div>
                          <div className="mt-2 font-body text-body-sm text-on-surface-muted">
                            {item.note}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="font-mono text-[11px] text-on-surface-muted">
                    Note: Simulated preview for UI demonstration only.
                  </span>
                  <Link
                    to="/new-check"
                    className="inline-flex items-center gap-1.5 font-label text-label-sm text-accent hover:underline"
                  >
                    <span>Open Intake Workspace</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 6. USE CASES                                                       */}
      {/* ================================================================== */}
      <section
        id="use-cases"
        className="section-anchor border-b border-border bg-surface-sidebar/40"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <RevealOnScroll className="max-w-2xl">
            <span className="font-mono text-[11px] uppercase tracking-widest text-accent">
              05 / Use Cases
            </span>
            <h2 className="mt-2 font-headline text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl">
              Built for high-stakes media verification workflows
            </h2>
            <p className="mt-3 font-body text-base leading-relaxed text-on-surface-muted">
              ANVIX supports teams and individuals who need a fast, structured way to assess
              questionable digital imagery and video.
            </p>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {useCases.map((uc, idx) => {
              const Icon = uc.icon
              return (
                <RevealOnScroll key={uc.title} delayMs={idx * 90} className="h-full">
                  <div
                    className={`h-full rounded-lg border border-border bg-gradient-to-br ${uc.gradient} bg-surface-card p-6 transition-colors duration-state-change hover:border-cyan-500/40`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-md border bg-gradient-to-br ${uc.iconClass}`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </div>
                      <div>
                        <span className="font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                          {uc.audience}
                        </span>
                        <h3 className="font-headline text-headline-md text-on-surface">{uc.title}</h3>
                      </div>
                    </div>
                    <p className="mt-4 font-body text-body-md leading-relaxed text-on-surface-muted">
                      {uc.description}
                    </p>
                  </div>
                </RevealOnScroll>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 7. PRIVACY AND RESPONSIBLE AI                                      */}
      {/* ================================================================== */}
      <section
        id="responsible-ai"
        className="section-anchor border-b border-border bg-surface"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <RevealOnScroll className="max-w-2xl">
            <span className="font-mono text-[11px] uppercase tracking-widest text-accent">
              06 / Privacy &amp; Responsible AI
            </span>
            <h2 className="mt-2 font-headline text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl">
              Designed for accountability, privacy, and human oversight
            </h2>
            <p className="mt-3 font-body text-base leading-relaxed text-on-surface-muted">
              Forensic tooling carries real-world consequences. ANVIX is engineered around clear
              boundaries on data handling, model uncertainty, and analyst responsibility.
            </p>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {responsiblePillars.map((pillar, idx) => {
              const Icon = pillar.icon
              return (
                <RevealOnScroll key={pillar.title} delayMs={idx * 90} className="h-full">
                  <div className="h-full overflow-hidden rounded-lg border border-border bg-gradient-to-br from-[#172033] via-[#131C2E] to-[#0D1526]">
                    <div className={`h-1 w-full bg-gradient-to-r ${pillar.topBar}`} />
                    <div className="p-6">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-md border bg-gradient-to-br ${pillar.iconStyle}`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </div>
                      <h3 className="mt-4 font-headline text-headline-md text-on-surface">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 font-body text-body-sm leading-relaxed text-on-surface-muted">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                </RevealOnScroll>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 8. FAQ SECTION                                                     */}
      {/* ================================================================== */}
      <section id="faq" className="section-anchor border-b border-border bg-surface-sidebar/40">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-20">
          <RevealOnScroll className="text-center">
            <span className="font-mono text-[11px] uppercase tracking-widest text-accent">
              07 / Frequently Asked Questions
            </span>
            <h2 className="mt-2 font-headline text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl">
              Platform workflow, limits, and reliability
            </h2>
          </RevealOnScroll>

          <div className="mt-10 space-y-3">
            {faqItems.map((item, idx) => {
              const isOpen = openFaqIndex === idx
              return (
                <RevealOnScroll key={item.question} delayMs={idx * 60}>
                  <div className="overflow-hidden rounded-lg border border-border bg-gradient-to-r from-[#172033] to-[#111A2D]">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-elevated/40"
                    >
                      <div className="flex items-center gap-3">
                        <HelpCircle className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.75} />
                        <span className="font-title text-title-md text-on-surface">
                          {item.question}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-on-surface-muted transition-transform duration-state-change ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        strokeWidth={2}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-border bg-surface px-5 py-4 font-body text-body-md leading-relaxed text-on-surface-muted">
                        {item.answer}
                      </div>
                    )}
                  </div>
                </RevealOnScroll>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 9. FINAL CTA                                                       */}
      {/* ================================================================== */}
      <section id="cta" className="section-anchor bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <RevealOnScroll>
            <div className="overflow-hidden rounded-xl border border-cyan-500/25 bg-gradient-to-br from-[#172033] via-[#111A2E] to-[#0B1120] text-center shadow-card-elevated">
            <div className="h-1 w-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500" />
            <div className="px-6 py-12 sm:px-12 sm:py-16">
              <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-1">
                <ShieldAlert className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
                <span className="font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                  Read-Only Intake · SHA-256 Fingerprinting
                </span>
              </div>

              <h2 className="mx-auto max-w-2xl font-display text-2xl font-bold tracking-tight text-on-surface sm:text-3xl lg:text-4xl">
                Inspect suspicious media with forensic discipline.
              </h2>
              <p className="mx-auto mt-3 max-w-xl font-body text-base leading-relaxed text-on-surface-muted">
                Upload an image or video file in the ANVIX workspace to compute its cryptographic
                fingerprint and stage it for deepfake analysis.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to="/new-check"
                  className="inline-flex items-center gap-2 rounded-md btn-gradient-primary px-6 py-3 font-label text-label-lg text-on-primary transition-all duration-state-change"
                >
                  <UploadCloud className="h-4 w-4" strokeWidth={2} />
                  <span>Analyze Media</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </Link>
                <Link
                  to="/how-it-works"
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-6 py-3 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:border-cyan-500/50 hover:bg-surface-elevated"
                >
                  <span>Read Technical Overview</span>
                </Link>
              </div>
            </div>
          </div>
          </RevealOnScroll>
        </div>
      </section>
    </PublicLayout>
  )
}
