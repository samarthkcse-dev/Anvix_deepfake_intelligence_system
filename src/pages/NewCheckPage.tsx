import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cpu,
  Crown,
  Download,
  FileAudio,
  FileImage,
  FileVideo,
  Fingerprint,
  History,
  Info,
  Loader2,
  Save,
  ScanFace,
  ShieldAlert,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
  Zap,
} from 'lucide-react'
import { AppLayout } from '../components/AppLayout'
import { CopyButton } from '../components/ui/CopyButton'
import { StatusBadge } from '../components/ui/StatusBadge'
import { Tooltip } from '../components/ui/Tooltip'
import { useAuth } from '../context/AuthContext'
import { generateAiReportExplanation } from '../lib/aiReportExplanation'
import { saveForensicCase } from '../lib/casesService'
import { detectMedia, type DetectionResponse } from '../lib/forensicsApi'
import { downloadForensicPdfReport } from '../lib/reportPdf'

const ACCEPTED_EXTENSIONS = '.png,.jpg,.jpeg,.mp4,.mov,.avi'
const MAX_IMAGE_BYTES = 50 * 1024 * 1024 // 50 MB cap for images
const MAX_VIDEO_BYTES = 70 * 1024 * 1024 // 70 MB cap for videos
const IMAGE_CHECK_COST = 200
const VIDEO_CHECK_COST = 250

function isVideoFile(file: File): boolean {
  const lower = file.name.toLowerCase()
  return (
    file.type.startsWith('video/') ||
    lower.endsWith('.mp4') ||
    lower.endsWith('.mov') ||
    lower.endsWith('.avi')
  )
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const val = bytes / Math.pow(1024, idx)
  return `${val.toFixed(idx === 0 ? 0 : 2)} ${units[idx]}`
}

async function computeSha256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer()
  const digest = await crypto.subtle.digest('SHA-256', buffer)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function getVerdictPresentation(scanResult: DetectionResponse) {
  const verdict = scanResult.verdict ?? 'suspicious'
  if (verdict === 'authentic') {
    const pct = Math.round((scanResult.probabilities?.real ?? scanResult.confidence ?? 0) * 1000) / 10
    return {
      headline: 'Likely Authentic (Real)',
      summary:
        'No strong manipulation indicators were detected. The model classifies this media as authentic.',
      meterLabel: 'Authenticity Confidence',
      meterPct: pct,
      barClass: 'bg-success',
      containerClass: 'border-success/35 bg-success-container/20',
    }
  }
  if (verdict === 'manipulated') {
    const pct = Math.round((scanResult.probabilities?.fake ?? scanResult.confidence ?? 0) * 1000) / 10
    return {
      headline: 'Likely Manipulated (AI / Deepfake)',
      summary: 'Strong synthetic or manipulation indicators were detected in this media.',
      meterLabel: 'Manipulation Confidence',
      meterPct: pct,
      barClass: 'bg-error',
      containerClass: 'border-error/35 bg-error-container/20',
    }
  }
  const pct = Math.round((scanResult.probabilities?.fake ?? scanResult.confidence ?? 0) * 1000) / 10
  return {
    headline: 'Inconclusive / Suspicious',
    summary:
      'Mixed forensic signals detected. Manual review is recommended before drawing conclusions.',
    meterLabel: 'Manipulation Risk',
    meterPct: pct,
    barClass: 'bg-warning',
    containerClass: 'border-warning/35 bg-warning-container/20',
  }
}

export function NewCheckPage() {
  const { user, profile, deductCredits } = useAuth()
  const inputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [sha256, setSha256] = useState<string | null>(null)
  const [hashStatus, setHashStatus] = useState<'idle' | 'computing' | 'done'>('idle')
  const [fileError, setFileError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [scanElapsedMs, setScanElapsedMs] = useState(0)
  const [scanResult, setScanResult] = useState<DetectionResponse | null>(null)
  const [scanError, setScanError] = useState<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [saveError, setSaveError] = useState<string | null>(null)
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false)
  const [showProModal, setShowProModal] = useState(false)

  const [checks, setChecks] = useState({
    faceAndLip: true,
    aiImageTraces: true,
    fileHistory: true,
  })

  useEffect(() => {
    if (profile) {
      setChecks({
        faceAndLip: profile.default_face_check,
        aiImageTraces: profile.default_ai_trace,
        fileHistory: profile.default_file_history,
      })
    }
  }, [profile])

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(selectedFile)
    setPreviewUrl(url)
    return () => {
      URL.revokeObjectURL(url)
    }
  }, [selectedFile])

  useEffect(() => {
    if (!isScanning) {
      setScanElapsedMs(0)
      return
    }
    const started = performance.now()
    const timer = window.setInterval(() => {
      setScanElapsedMs(Math.round(performance.now() - started))
    }, 100)
    return () => window.clearInterval(timer)
  }, [isScanning])

  const handleFileSelected = async (file: File | null) => {
    setScanResult(null)
    setScanError(null)
    setIsScanning(false)
    setFileError(null)
    setSha256(null)

    if (!file) {
      setSelectedFile(null)
      setHashStatus('idle')
      return
    }

    const isVideo = isVideoFile(file)
    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES
    const maxLabel = isVideo ? '70 MB' : '50 MB'

    if (file.size > maxBytes) {
      setSelectedFile(null)
      setHashStatus('idle')
      setFileError(
        `This file is ${formatBytes(file.size)} — the maximum allowed size for ${isVideo ? 'videos' : 'images'} is ${maxLabel}. Please choose a smaller file.`
      )
      return
    }

    setSelectedFile(file)
    setHashStatus('computing')
    try {
      const hex = await computeSha256(file)
      setSha256(hex)
      setHashStatus('done')
    } catch {
      setHashStatus('idle')
      setFileError('Could not compute SHA-256 fingerprint in this browser.')
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0] ?? null
    void handleFileSelected(file)
  }

  const handleSaveCase = async (resultToSave: DetectionResponse) => {
    if (!user) return
    setSaveStatus('saving')
    setSaveError(null)
    const { error } = await saveForensicCase(user.id, resultToSave)
    if (error) {
      setSaveStatus('error')
      setSaveError(error)
    } else {
      setSaveStatus('saved')
    }
  }

  const handleRunScan = async () => {
    if (!selectedFile || !canRunCheck || isScanning) return
    if (!hasEnoughCredits) {
      setScanError(
        `Your free credits are over (${userCredits} remaining, ${checkCost} required). Come back next month for your free refresh, or buy ANVIX Pro to continue scanning.`
      )
      setShowProModal(true)
      return
    }

    setIsScanning(true)
    setScanResult(null)
    setScanError(null)
    setSaveStatus('idle')
    setSaveError(null)
    setShowTechnicalDetails(false)

    try {
      const result = await detectMedia(selectedFile)
      if (result.status === 'completed') {
        const aiResult = await generateAiReportExplanation(result, selectedFile)
        if (aiResult && result.explanation) {
          const breakdown = aiResult.feature_breakdown ?? []
          const flagCount = breakdown.filter((b) => b.status === 'flag').length
          const warningCount = breakdown.filter((b) => b.status === 'warning').length
          const visualRiskPct = aiResult.visual_ai_risk_pct

          result.explanation = {
            ...result.explanation,
            ai_narrative: aiResult.narrative,
            image_type: aiResult.image_type ?? null,
            visual_summary: aiResult.visual_summary ?? null,
            visual_ai_risk_pct: visualRiskPct ?? null,
            feature_breakdown: breakdown.length > 0 ? breakdown : null,
          }

          if (visualRiskPct !== undefined) {
            const visualRisk = visualRiskPct / 100
            if (visualRiskPct >= 65 || flagCount >= 1) {
              const fusedFake = Math.max(result.probabilities?.fake ?? 0, visualRisk)
              result.verdict = 'manipulated'
              result.predicted_label = 'fake'
              result.confidence = Number(fusedFake.toFixed(4))
              result.probabilities = {
                real: Number((1 - fusedFake).toFixed(4)),
                fake: Number(fusedFake.toFixed(4)),
              }
              result.score_margin = Number(Math.abs(1 - 2 * fusedFake).toFixed(4))
            } else if (
              (visualRiskPct >= 35 || warningCount >= 2) &&
              result.verdict === 'authentic'
            ) {
              const fusedFake = Math.max(result.probabilities?.fake ?? 0, visualRisk)
              result.verdict = 'suspicious'
              result.predicted_label = 'suspicious'
              result.confidence = Number(Math.max(fusedFake, 1 - fusedFake).toFixed(4))
              result.probabilities = {
                real: Number((1 - fusedFake).toFixed(4)),
                fake: Number(fusedFake.toFixed(4)),
              }
              result.score_margin = Number(Math.abs(1 - 2 * fusedFake).toFixed(4))
            }
          }
        }
        const { error: creditErr } = await deductCredits(checkCost)
        if (creditErr && creditErr !== 'INSUFFICIENT_CREDITS') {
          setSaveError(creditErr)
          setSaveStatus('error')
        }
      }
      setScanResult(result)
      if (result.status === 'completed' && user) {
        void handleSaveCase(result)
      }
    } catch (err) {
      setScanError(
        err instanceof Error ? err.message : 'An unexpected error occurred during forensic scan.'
      )
    } finally {
      setIsScanning(false)
    }
  }

  const renderFileIcon = (type: string) => {
    if (type.startsWith('video/')) {
      return <FileVideo className="h-5 w-5 text-cyan-400" strokeWidth={1.75} />
    }
    if (type.startsWith('audio/')) {
      return <FileAudio className="h-5 w-5 text-violet-400" strokeWidth={1.75} />
    }
    return <FileImage className="h-5 w-5 text-emerald-400" strokeWidth={1.75} />
  }

  const selectedCount = [checks.faceAndLip, checks.aiImageTraces, checks.fileHistory].filter(
    Boolean
  ).length

  const userCredits = profile?.credits ?? 1000
  const checkCost = selectedFile && isVideoFile(selectedFile) ? VIDEO_CHECK_COST : IMAGE_CHECK_COST
  const hasEnoughCredits = userCredits >= checkCost
  const canRunCheck = Boolean(selectedFile) && selectedCount > 0 && hasEnoughCredits

  const currentStep = scanResult || scanError ? 3 : selectedFile ? 2 : 1

  const checkOptions = [
    {
      key: 'faceAndLip' as const,
      title: 'Face & Lip Movement',
      description: 'Expression, blinking, lip-sync, and facial lighting checks.',
      tooltip: 'Evaluates frame-by-frame facial landmarks, blink cadence, and audio-lip alignment.',
      icon: ScanFace,
      accent: 'text-cyan-400',
      border: 'border-cyan-400/40',
      bg: 'bg-cyan-400/10',
    },
    {
      key: 'aiImageTraces' as const,
      title: 'AI-Generated Traces',
      description: 'Pixel, texture, frequency-domain, and blending checks.',
      tooltip: 'Detects synthetic generation artifacts in frequency spectra and pixel distributions.',
      icon: ShieldAlert,
      accent: 'text-violet-400',
      border: 'border-violet-400/40',
      bg: 'bg-violet-400/10',
    },
    {
      key: 'fileHistory' as const,
      title: 'File History & Edits',
      description: 'EXIF metadata, device info, timestamps, and re-encoding traces.',
      tooltip: 'Audits container headers, EXIF/XMP fields, and software re-encoding signatures.',
      icon: History,
      accent: 'text-emerald-400',
      border: 'border-emerald-400/40',
      bg: 'bg-emerald-400/10',
    },
  ]

  return (
    <AppLayout
      title="New Check"
      subtitle="Upload media, compute SHA-256 fingerprint, and configure forensic engines"
    >
      {/* Animation keyframes */}
      <style>{`
        @keyframes nc-blink {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.2; }
        }
        .nc-blink { animation: nc-blink 1.4s ease-in-out infinite; }

        @keyframes nc-scan {
          0%   { top: 0%;   opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .nc-scanline { animation: nc-scan 3.5s linear infinite; }

        @keyframes nc-pulse-ring {
          0%   { transform: scale(0.9); opacity: 0.6; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        .nc-pulse-ring { animation: nc-pulse-ring 2s ease-out infinite; }

        @media (prefers-reduced-motion: reduce) {
          .nc-blink, .nc-scanline, .nc-pulse-ring { animation: none !important; }
        }
      `}</style>

      <div className="mx-auto max-w-5xl animate-fade-in space-y-6">
        {/* Hero strip */}
        <div className="relative overflow-hidden rounded-xl border border-cyan-400/20 bg-[#050914] p-6">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-20 right-0 h-48 w-48 rounded-full bg-cyan-500/15 blur-[80px]" />
            <div className="absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-violet-500/15 blur-[80px]" />
            <div
              className="absolute inset-0 opacity-[0.1]"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(34,211,238,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.5) 1px, transparent 1px)',
                backgroundSize: '32px 32px',
                maskImage: 'radial-gradient(ellipse at 40% 40%, black 30%, transparent 75%)',
                WebkitMaskImage: 'radial-gradient(ellipse at 40% 40%, black 30%, transparent 75%)',
              }}
            />
          </div>
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1 backdrop-blur">
                <Sparkles className="h-3 w-3 text-cyan-300" strokeWidth={2} />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                  Forensic intake
                </span>
              </div>
              <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Submit media for{' '}
                <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                  deepfake analysis
                </span>
              </h1>
              <p className="mt-1.5 max-w-xl font-body text-body-sm leading-relaxed text-cyan-100/60">
                Every upload is fingerprinted with SHA-256 before analysis. Files up to 50 MB.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-cyan-400/15 bg-[#070d1c]/80 px-3 py-2 backdrop-blur">
              <Cpu className="h-4 w-4 text-cyan-400" strokeWidth={1.75} />
              <div>
                <div className="font-mono text-[9px] uppercase tracking-wider text-cyan-200/60">
                  Engines
                </div>
                <div className="font-mono text-sm font-semibold tabular-nums text-cyan-300">
                  {selectedCount}/3
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Stepper */}
        <div className="rounded-lg card-enterprise p-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              { step: 1, label: 'Upload & Fingerprint' },
              { step: 2, label: 'Configure Checks' },
              { step: 3, label: 'Analysis & Results' },
            ].map((item, idx) => {
              const isDone = currentStep > item.step
              const isActive = currentStep === item.step
              return (
                <div key={item.step} className="relative flex items-center gap-2.5 min-w-0">
                  <div
                    className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-xs transition-all duration-state-change ${
                      isDone
                        ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-400'
                        : isActive
                          ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-300'
                          : 'border-border bg-surface text-on-surface-muted'
                    }`}
                  >
                    {isActive && (
                      <span className="nc-pulse-ring absolute inset-0 rounded-full border border-cyan-400/60" />
                    )}
                    {isDone ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : item.step}
                  </div>
                  <span
                    className={`truncate font-label text-label-sm sm:text-label-lg ${
                      isActive || isDone ? 'text-on-surface' : 'text-on-surface-muted'
                    }`}
                  >
                    {item.label}
                  </span>
                  {idx < 2 && (
                    <div
                      className={`absolute -right-1 top-1/2 hidden h-px w-4 -translate-y-1/2 sm:block ${
                        isDone ? 'bg-emerald-400/40' : 'bg-border'
                      }`}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Step 1: Upload */}
        <section className="rounded-lg card-enterprise p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-mono-sm text-cyan-500">STEP 01</span>
              <h2 className="font-headline text-headline-md text-on-surface">Upload your file</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1 font-mono text-[11px] tabular-nums text-cyan-300">
                Images 50 MB · Video 70 MB
              </span>
              <Tooltip content="The SHA-256 fingerprint is computed locally in your browser before any upload, preserving chain-of-custody." />
            </div>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_EXTENSIONS}
            onChange={(e) => void handleFileSelected(e.target.files?.[0] ?? null)}
            className="hidden"
            aria-label="Select media file"
          />

          {fileError && (
            <div className="mb-4 flex items-start gap-2.5 rounded-md border border-rose-400/40 bg-rose-400/10 p-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" strokeWidth={2} />
              <span className="font-body text-body-sm text-rose-200">{fileError}</span>
            </div>
          )}

          {!selectedFile ? (
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  inputRef.current?.click()
                }
              }}
              className={`relative cursor-pointer overflow-hidden rounded-lg border-2 border-dashed text-center transition-all duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 ${
                isDragging
                  ? 'border-cyan-400 bg-cyan-400/[0.08] scale-[0.995]'
                  : 'border-border bg-surface/80 hover:border-cyan-400/60 hover:bg-surface'
              }`}
            >
              {isDragging && (
                <div className="nc-scanline pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent">
                  <div className="absolute inset-x-0 bottom-0 h-px bg-cyan-300 shadow-[0_0_12px_2px_rgba(34,211,238,0.8)]" />
                </div>
              )}

              <div className="p-10">
                <div
                  className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border shadow-card-subtle transition-all duration-state-change ${
                    isDragging
                      ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-300'
                      : 'border-border bg-surface-card text-cyan-400'
                  }`}
                >
                  <UploadCloud className="h-6 w-6" strokeWidth={1.75} />
                </div>
                <p className="mb-1 font-title text-title-md text-on-surface">
                  {isDragging ? 'Release to inspect' : 'Drop a file here, or click to browse'}
                </p>
                <p className="mb-4 font-body text-body-sm text-on-surface-muted">
                  PNG, JPG / JPEG (up to 50 MB) · MP4, MOV, AVI (up to 70 MB)
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-card px-3 py-1 font-mono text-[11px] text-on-surface-muted">
                  <Fingerprint className="h-3.5 w-3.5 text-cyan-400" strokeWidth={1.75} />
                  <span>SHA-256 generated automatically</span>
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-4 rounded-lg border border-border bg-surface p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border bg-surface-card">
                    {renderFileIcon(selectedFile.type)}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-title text-title-md text-on-surface">
                      {selectedFile.name}
                    </div>
                    <div className="font-mono text-mono-sm tabular-nums text-on-surface-muted">
                      {formatBytes(selectedFile.size)} · {selectedFile.type || 'unknown'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (inputRef.current) inputRef.current.value = ''
                    void handleFileSelected(null)
                  }}
                  aria-label="Remove selected file"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-border bg-surface-card px-3 py-1.5 font-label text-label-sm text-on-surface-muted transition-colors duration-state-change hover:border-rose-400/60 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Remove</span>
                </button>
              </div>

              {previewUrl && (
                <div className="flex items-center justify-center overflow-hidden rounded-md border border-border bg-[#050914] p-3">
                  {selectedFile.type.startsWith('image/') && (
                    <img
                      src={previewUrl}
                      alt={selectedFile.name}
                      className="max-h-60 rounded object-contain"
                    />
                  )}
                  {selectedFile.type.startsWith('video/') && (
                    <video
                      src={previewUrl}
                      controls
                      className="max-h-64 w-full rounded bg-black"
                    />
                  )}
                  {selectedFile.type.startsWith('audio/') && (
                    <audio src={previewUrl} controls className="w-full" />
                  )}
                </div>
              )}

              <div className="flex flex-col gap-2 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex shrink-0 items-center gap-1.5 font-label text-label-sm text-on-surface-muted">
                  <Fingerprint className="h-3.5 w-3.5 text-cyan-400" strokeWidth={1.75} />
                  <span>SHA-256 Fingerprint</span>
                </span>
                <div className="flex min-w-0 items-center gap-2">
                  <span className="break-all font-mono text-mono-sm tabular-nums text-on-surface">
                    {hashStatus === 'computing' && (
                      <span className="inline-flex items-center gap-1.5 text-cyan-400">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                        <span>Computing SHA-256...</span>
                      </span>
                    )}
                    {hashStatus === 'done' && sha256}
                  </span>
                  {hashStatus === 'done' && sha256 && <CopyButton value={sha256} />}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Step 2: Configure checks */}
        <section className="rounded-lg card-enterprise p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono text-mono-sm text-cyan-500">STEP 02</span>
              <h2 className="font-headline text-headline-md text-on-surface">
                Choose what to check
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setChecks({ faceAndLip: true, aiImageTraces: true, fileHistory: true })
                }
                className="rounded border border-border bg-surface px-2.5 py-1 font-label text-label-sm text-on-surface-muted transition-colors duration-state-change hover:border-cyan-400/50 hover:text-cyan-400"
              >
                Select all
              </button>
              <span className="font-mono text-[11px] tabular-nums text-on-surface-muted">
                {selectedCount}/3 active
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {checkOptions.map((opt) => {
              const Icon = opt.icon
              const checked = checks[opt.key]
              return (
                <label
                  key={opt.key}
                  className={`group relative cursor-pointer overflow-hidden rounded-lg border p-4 transition-all duration-state-change ${
                    checked
                      ? `${opt.border} ${opt.bg} shadow-card-subtle`
                      : 'border-border bg-surface hover:border-cyan-400/30 hover:bg-surface-elevated'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setChecks((c) => ({ ...c, [opt.key]: e.target.checked }))
                    }
                    className="mt-1 rounded border-border bg-surface-card text-cyan-400 focus:ring-cyan-400"
                  />
                  <div className="mt-2">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-title text-title-md text-on-surface">
                        <Icon className={`h-4 w-4 shrink-0 ${opt.accent}`} strokeWidth={1.75} />
                        <span className="text-[13px]">{opt.title}</span>
                      </div>
                      <Tooltip content={opt.tooltip} />
                    </div>
                    <p className="font-body text-body-sm leading-snug text-on-surface-muted">
                      {opt.description}
                    </p>
                  </div>
                  {checked && (
                    <div className="absolute right-2 top-2">
                      <CheckCircle2 className={`h-4 w-4 ${opt.accent}`} strokeWidth={2} />
                    </div>
                  )}
                </label>
              )
            })}
          </div>

          {!hasEnoughCredits && (
            <div className="mt-5 flex flex-col gap-3 rounded-lg border border-warning/40 bg-warning-container/20 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Crown className="mt-0.5 h-5 w-5 shrink-0 text-warning" strokeWidth={1.75} />
                <div>
                  <div className="font-label text-label-lg text-on-surface">
                    Your free credits are over
                  </div>
                  <p className="mt-0.5 font-body text-body-sm text-on-surface-muted">
                    You have {userCredits} credits left ({checkCost} required for this scan). Come
                    back next month for your free credit refresh, or buy ANVIX Pro to continue
                    scanning right away.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowProModal(true)}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md btn-gradient-primary px-4 py-2 font-label text-label-sm text-on-primary shadow-sm transition-all duration-state-change"
              >
                <Crown className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Buy ANVIX Pro</span>
              </button>
            </div>
          )}

          <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-body text-body-sm text-on-surface-muted">
              {!selectedFile
                ? `Upload a media file in Step 01 to enable forensic scanning (${userCredits} credits available).`
                : !hasEnoughCredits
                  ? `Free credits exhausted (${userCredits} remaining, ${checkCost} required). Come back next month or buy Pro.`
                  : selectedCount === 0
                    ? 'Select at least one forensic engine to run.'
                    : `Ready to inspect ${selectedFile.name} (${checkCost} credits · ${userCredits} remaining).`}
            </span>
            <button
              type="button"
              disabled={!canRunCheck || isScanning}
              onClick={handleRunScan}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md btn-gradient-primary px-5 py-2.5 font-label text-label-lg text-on-primary shadow-lg shadow-cyan-500/20 transition-all duration-state-change hover:shadow-cyan-500/40 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isScanning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                  <span>Staging evidence...</span>
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4" strokeWidth={2} />
                  <span>Run Forensic Scan</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Step 3: Results */}
        <section className="rounded-lg card-enterprise p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <span className="font-mono text-mono-sm text-cyan-500">STEP 03</span>
              <h2 className="font-headline text-headline-md text-on-surface">
                Analysis &amp; results
              </h2>
            </div>
            {isScanning && <StatusBadge variant="pending" label="Analyzing..." />}
            {!isScanning && scanError && <StatusBadge variant="suspicious" label="Scan Error" />}
            {!isScanning && scanResult?.status === 'MODEL_NOT_CONFIGURED' && (
              <StatusBadge variant="pending" label="Model Not Configured" />
            )}
            {!isScanning && scanResult?.status === 'completed' && scanResult.verdict && (
              <StatusBadge variant={scanResult.verdict} />
            )}
          </div>

          {isScanning && selectedFile ? (
            <div className="relative overflow-hidden rounded-lg border border-cyan-400/35 bg-[#050914] p-6">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.1]"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(34,211,238,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.5) 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                }}
              />
              <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Animated Scan Viewport */}
                <div className="lg:col-span-5">
                  <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-md border border-cyan-400/30 bg-[#080E1E]">
                    {previewUrl && !isVideoFile(selectedFile) ? (
                      <img
                        src={previewUrl}
                        alt="Scanning media preview"
                        className="h-full w-full object-contain opacity-80"
                      />
                    ) : previewUrl && isVideoFile(selectedFile) ? (
                      <video
                        src={previewUrl}
                        muted
                        autoPlay
                        loop
                        playsInline
                        className="h-full w-full object-contain opacity-80"
                      />
                    ) : (
                      renderFileIcon(selectedFile.type)
                    )}

                    {/* Animated scanline sweep */}
                    <div className="nc-scanline pointer-events-none absolute inset-x-0 h-14 bg-gradient-to-b from-transparent via-cyan-400/25 to-transparent">
                      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-cyan-300 shadow-[0_0_12px_2px_rgba(34,211,238,0.8)]" />
                    </div>

                    {/* Corner reticles */}
                    <span className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l-2 border-t-2 border-cyan-400/80" />
                    <span className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r-2 border-t-2 border-cyan-400/80" />
                    <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-cyan-400/80" />
                    <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-cyan-400/80" />

                    <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded border border-cyan-400/30 bg-[#050914]/90 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                      <span className="nc-blink h-1.5 w-1.5 rounded-full bg-cyan-400" />
                      <span>{isVideoFile(selectedFile) ? 'VIDEO_SCAN' : 'IMAGE_SCAN'}</span>
                    </div>

                    <div className="absolute bottom-3 right-3 rounded border border-border bg-[#050914]/90 px-2 py-0.5 font-mono text-[10px] tabular-nums text-cyan-200">
                      {(scanElapsedMs / 1000).toFixed(1)}s
                    </div>
                  </div>
                </div>

                {/* Right: Live Technical Stages & Telemetry */}
                <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded border border-border bg-surface/80 px-3 py-2">
                      <div className="font-mono text-[10px] uppercase text-on-surface-muted">
                        Target Media
                      </div>
                      <div className="truncate font-mono text-xs text-on-surface">
                        {isVideoFile(selectedFile) ? 'VIDEO' : 'IMAGE'} · {formatBytes(selectedFile.size)}
                      </div>
                    </div>
                    <div className="rounded border border-border bg-surface/80 px-3 py-2">
                      <div className="font-mono text-[10px] uppercase text-on-surface-muted">
                        SHA-256 Prefix
                      </div>
                      <div className="truncate font-mono text-xs text-cyan-300">
                        {sha256 ? `${sha256.slice(0, 14)}…` : 'Computing'}
                      </div>
                    </div>
                    <div className="col-span-2 rounded border border-border bg-surface/80 px-3 py-2 sm:col-span-1">
                      <div className="font-mono text-[10px] uppercase text-on-surface-muted">
                        Inference Target
                      </div>
                      <div className="truncate font-mono text-xs text-emerald-300">
                        Cloud GPU
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {(isVideoFile(selectedFile)
                      ? [
                          {
                            label: 'Validating video stream & SHA-256 integrity',
                            detail: 'Container check & temporary staging',
                            thresholdMs: 0,
                          },
                          {
                            label: 'Sampling evenly spaced video frames (OpenCV)',
                            detail: 'Extracting temporal frames for face detection',
                            thresholdMs: 1200,
                          },
                          {
                            label: 'Running cloud GPU deepfake classification',
                            detail: 'Per-frame face crop & probability inference',
                            thresholdMs: 3500,
                          },
                          {
                            label: 'Computing median score, heatmap & AI report',
                            detail: 'Aggregating frame findings & occlusion map',
                            thresholdMs: 8500,
                          },
                        ]
                      : [
                          {
                            label: 'Validating image & SHA-256 integrity',
                            detail: 'RGB normalization & cryptographic digest',
                            thresholdMs: 0,
                          },
                          {
                            label: 'Dispatching to ANVIX Cloud GPU worker',
                            detail: 'Securely streaming image to ZeroGPU inference',
                            thresholdMs: 1000,
                          },
                          {
                            label: 'Running deepfake classifier & 3×3 occlusion scan',
                            detail: 'Evaluating facial patterns & regional sensitivity',
                            thresholdMs: 2500,
                          },
                          {
                            label: 'Synthesizing technical AI explanation & report',
                            detail: 'Formatting attribution overlay & verdict summary',
                            thresholdMs: 6000,
                          },
                        ]
                    ).map((stage, idx, arr) => {
                      const nextThreshold = arr[idx + 1]?.thresholdMs ?? Number.MAX_SAFE_INTEGER
                      const isDone = scanElapsedMs >= nextThreshold
                      const isActive = scanElapsedMs >= stage.thresholdMs && !isDone
                      return (
                        <div
                          key={stage.label}
                          className={`flex items-center justify-between gap-3 rounded-md border px-3.5 py-2.5 transition-colors ${
                            isActive
                              ? 'border-cyan-400/50 bg-cyan-400/10'
                              : isDone
                                ? 'border-emerald-400/30 bg-emerald-400/[0.06]'
                                : 'border-border bg-surface/50 opacity-55'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {isDone ? (
                              <CheckCircle2
                                className="h-4 w-4 shrink-0 text-emerald-400"
                                strokeWidth={2}
                              />
                            ) : isActive ? (
                              <Loader2
                                className="h-4 w-4 shrink-0 animate-spin text-cyan-400"
                                strokeWidth={2}
                              />
                            ) : (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-on-surface-muted/50 mx-1" />
                            )}
                            <div className="min-w-0">
                              <div className="truncate font-label text-label-sm text-on-surface">
                                {stage.label}
                              </div>
                              <div className="truncate font-mono text-[10px] text-on-surface-muted">
                                {stage.detail}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`shrink-0 font-mono text-[10px] uppercase ${
                              isDone
                                ? 'text-emerald-400'
                                : isActive
                                  ? 'text-cyan-300'
                                  : 'text-on-surface-muted'
                            }`}
                          >
                            {isDone ? 'Done' : isActive ? 'Running' : 'Queued'}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          ) : scanError ? (
            <div className="animate-fade-in space-y-4">
              <div className="flex items-start gap-3.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-5">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" strokeWidth={1.75} />
                <div className="space-y-1">
                  <h3 className="font-title text-title-md text-on-surface">
                    Forensic scan failed
                  </h3>
                  <p className="font-body text-body-sm leading-relaxed text-rose-200/90">
                    {scanError}
                  </p>
                </div>
              </div>
            </div>
          ) : !scanResult ? (
            <div className="relative overflow-hidden rounded-lg border border-border bg-[#050914] p-10 text-center">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.08]"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(34,211,238,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.5) 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                }}
              />
              <div className="relative">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-400/10">
                  <span className="nc-blink h-2 w-2 rounded-full bg-cyan-400" />
                </div>
                <p className="mx-auto max-w-lg font-body text-body-sm text-cyan-100/60">
                  No analysis has been run yet. Upload a file and start a forensic scan to view
                  the verdict classification, model confidence score, detected indicators, and
                  technical metadata.
                </p>
              </div>
            </div>
          ) : scanResult.status === 'MODEL_NOT_CONFIGURED' ? (
            <div className="animate-fade-in space-y-4">
              <div className="flex items-start gap-3.5 rounded-lg border border-cyan-400/30 bg-cyan-400/[0.06] p-5">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" strokeWidth={1.75} />
                <div className="space-y-1">
                  <h3 className="font-title text-title-md text-on-surface">
                    MODEL_NOT_CONFIGURED — {scanResult.model_id}
                  </h3>
                  <p className="font-body text-body-sm leading-relaxed text-on-surface-muted">
                    {scanResult.message}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-3">
                <div>
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                    Validated Media
                  </div>
                  <div className="truncate font-body text-body-sm text-on-surface">
                    {scanResult.filename} ({formatBytes(scanResult.file_size_bytes)})
                  </div>
                </div>
                <div>
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                    Backend SHA-256 Digest
                  </div>
                  <div className="truncate font-mono text-[11px] text-cyan-300/80">
                    {scanResult.sha256}
                  </div>
                </div>
                <div className="flex items-center sm:justify-end">
                  <Link
                    to="/cases"
                    className="group inline-flex items-center gap-1.5 font-label text-label-sm text-cyan-400 transition-colors hover:text-cyan-300"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Go to My Cases</span>
                    <ChevronRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={2}
                    />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="animate-fade-in space-y-4">
              {(() => {
                const vp = getVerdictPresentation(scanResult)
                return (
                  <div className={`rounded-lg border p-5 ${vp.containerClass}`}>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          {scanResult.verdict && (
                            <StatusBadge variant={scanResult.verdict} size="md" />
                          )}
                          <h3 className="font-display text-lg font-semibold text-on-surface">
                            {vp.headline}
                          </h3>
                        </div>
                        <p className="font-body text-body-sm text-on-surface-muted">{vp.summary}</p>
                      </div>
                      <div className="shrink-0 text-left sm:text-right">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                          Processing Time
                        </div>
                        <div className="font-mono text-xs text-cyan-300">
                          {scanResult.processing_time_ms} ms ({scanResult.frames_analyzed} frame
                          {scanResult.frames_analyzed === 1 ? '' : 's'})
                        </div>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-mono uppercase tracking-wider text-on-surface-muted">
                          {vp.meterLabel}
                        </span>
                        <span className="font-mono font-semibold text-on-surface">
                          {vp.meterPct.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-elevated">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${vp.barClass}`}
                          style={{ width: `${Math.min(100, Math.max(0, vp.meterPct))}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-4 border-t border-border/60 pt-3">
                      <button
                        type="button"
                        onClick={() => setShowTechnicalDetails((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-on-surface-muted transition-colors hover:text-on-surface"
                      >
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${
                            showTechnicalDetails ? 'rotate-180' : ''
                          }`}
                          strokeWidth={2}
                        />
                        <span>
                          {showTechnicalDetails
                            ? 'Hide Technical Model Details'
                            : 'Show Technical Model Details'}
                        </span>
                      </button>

                      {showTechnicalDetails && (
                        <div className="mt-3 grid grid-cols-1 gap-3 rounded-md border border-border bg-surface/80 p-3 sm:grid-cols-3">
                          <div>
                            <div className="mb-0.5 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                              Model Confidence
                            </div>
                            <div className="font-mono text-xs text-on-surface">
                              {scanResult.confidence !== null
                                ? `${(scanResult.confidence * 100).toFixed(2)}%`
                                : 'N/A'}
                              {scanResult.score_margin !== undefined &&
                                scanResult.score_margin !== null &&
                                ` (Margin: ${(scanResult.score_margin * 100).toFixed(2)} pts)`}
                            </div>
                          </div>
                          <div>
                            <div className="mb-0.5 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                              Raw Class Probabilities
                            </div>
                            <div className="font-mono text-xs text-on-surface">
                              {scanResult.probabilities
                                ? `Real ${(scanResult.probabilities.real * 100).toFixed(2)}% · Fake ${(scanResult.probabilities.fake * 100).toFixed(2)}%`
                                : 'N/A'}
                            </div>
                          </div>
                          <div>
                            <div className="mb-0.5 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                              Model ID
                            </div>
                            <div className="truncate font-mono text-xs text-on-surface-muted">
                              {scanResult.model_id}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })()}

              {(scanResult.heatmap_base64 || scanResult.overlay_base64) && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {scanResult.heatmap_base64 && (
                    <div className="rounded-lg border border-border bg-surface p-4">
                      <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                        XAI Attribution Heatmap
                      </div>
                      <img
                        src={scanResult.heatmap_base64}
                        alt="Gradient-based XAI attribution heatmap"
                        className="max-h-72 w-full rounded border border-border object-contain bg-[#050914]"
                      />
                    </div>
                  )}
                  {scanResult.overlay_base64 && (
                    <div className="rounded-lg border border-border bg-surface p-4">
                      <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                        Attribution Overlay
                      </div>
                      <img
                        src={scanResult.overlay_base64}
                        alt="Attribution heatmap overlay on analyzed image"
                        className="max-h-72 w-full rounded border border-border object-contain bg-[#050914]"
                      />
                    </div>
                  )}
                </div>
              )}

              {((scanResult.top_patches && scanResult.top_patches.length > 0) ||
                (scanResult.occlusion_regions && scanResult.occlusion_regions.length > 0)) && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {scanResult.top_patches && scanResult.top_patches.length > 0 && (
                    <div className="rounded-lg border border-border bg-surface p-4 space-y-2.5">
                      <div className="font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                        Patch-Level Attribution (Top 5)
                      </div>
                      <div className="space-y-1.5">
                        {scanResult.top_patches.map((patch) => (
                          <div
                            key={patch.rank}
                            className="flex items-center justify-between rounded border border-border bg-surface-card px-3 py-1.5 font-mono text-xs"
                          >
                            <span className="text-cyan-400">
                              Rank #{patch.rank} · Patch {patch.patch_index}
                            </span>
                            <span className="text-on-surface">{patch.attribution.toFixed(4)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {scanResult.occlusion_regions && scanResult.occlusion_regions.length > 0 && (
                    <div className="rounded-lg border border-border bg-surface p-4 space-y-2.5">
                      <div className="font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                        Occlusion Sensitivity (Predicted Class Drop)
                      </div>
                      <div className="space-y-1.5">
                        {scanResult.occlusion_regions.map((region, idx) => (
                          <div
                            key={`${region.row}-${region.column}-${idx}`}
                            className="flex items-center justify-between rounded border border-border bg-surface-card px-3 py-1.5 font-mono text-xs"
                          >
                            <span className="text-violet-300">
                              {region.region_label
                                ? `${region.region_label} (${region.row}, ${region.column})`
                                : `Grid (${region.row}, ${region.column})`}
                            </span>
                            <span className="text-on-surface">
                              Drop: {region.score_change >= 0 ? '+' : ''}
                              {(region.score_change * 100).toFixed(2)}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {scanResult.explanation && (
                <div className="rounded-lg border border-border bg-surface p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                      ANVIX Technical AI Explanation
                    </div>
                    {scanResult.explanation.image_type && (
                      <span className="rounded-full border border-border bg-surface-card px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                        Image Type: {scanResult.explanation.image_type}
                      </span>
                    )}
                  </div>

                  {scanResult.explanation.visual_summary && (
                    <div className="rounded-md border border-cyan-500/25 bg-cyan-500/[0.06] p-4">
                      <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                        Visual Forensic Summary (Image-Specific)
                      </div>
                      <p className="font-body text-body-sm leading-relaxed text-on-surface">
                        {scanResult.explanation.visual_summary}
                      </p>
                    </div>
                  )}

                  {scanResult.explanation.feature_breakdown &&
                    scanResult.explanation.feature_breakdown.length > 0 && (
                      <div className="space-y-2.5">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                          Detailed Feature-by-Feature Breakdown
                        </div>
                        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                          {scanResult.explanation.feature_breakdown.map((item) => {
                            const isFlag = item.status === 'flag'
                            const isWarning = item.status === 'warning'
                            const cardBorder = isFlag
                              ? 'border-error/45 bg-error-container/15'
                              : isWarning
                                ? 'border-warning/45 bg-warning-container/15'
                                : 'border-border bg-surface-card'
                            const scoreColor = isFlag
                              ? 'text-error'
                              : isWarning
                                ? 'text-warning'
                                : 'text-success'
                            const badgeClasses = isFlag
                              ? 'bg-error text-white'
                              : isWarning
                                ? 'bg-warning text-black'
                                : 'bg-success/20 text-success border border-success/30'
                            const badgeLabel = isFlag ? 'FLAG' : isWarning ? 'WARNING' : 'PASS'

                            return (
                              <div
                                key={item.category}
                                className={`rounded-lg border p-3.5 transition-colors ${cardBorder}`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="font-label text-label-md text-on-surface">
                                      {item.category}
                                    </span>
                                    <span
                                      className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${badgeClasses}`}
                                    >
                                      {badgeLabel}
                                    </span>
                                  </div>
                                  <span className={`font-mono text-sm font-bold ${scoreColor}`}>
                                    {item.score_pct}%
                                  </span>
                                </div>
                                <p className="mt-2 font-body text-xs leading-relaxed text-on-surface-muted">
                                  {item.observation}
                                </p>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}

                  {scanResult.explanation.ai_narrative && (
                    <div className="whitespace-pre-line rounded-md border border-border bg-surface-card p-4 font-body text-body-sm leading-relaxed text-on-surface">
                      {scanResult.explanation.ai_narrative}
                    </div>
                  )}
                  <p className="font-body text-body-sm leading-relaxed text-on-surface">
                    {scanResult.explanation.decision_analysis}
                  </p>
                  <p className="font-body text-body-sm leading-relaxed text-on-surface-muted">
                    {scanResult.explanation.occlusion_summary}
                  </p>
                  <p className="font-body text-body-sm leading-relaxed text-on-surface-muted">
                    {scanResult.explanation.technical_interpretation}
                  </p>
                  <div className="rounded border border-amber-500/30 bg-amber-500/10 p-3 font-body text-body-sm text-amber-200/90">
                    {scanResult.explanation.forensic_limitation}
                  </div>
                </div>
              )}

              {scanResult.frame_findings.length > 0 && (
                <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                    Frame-Level Findings ({scanResult.model_id})
                  </div>
                  <div className="space-y-2">
                    {scanResult.frame_findings.map((frame) => (
                      <div
                        key={frame.frame_index}
                        className="flex flex-wrap items-center justify-between gap-2 rounded border border-border bg-surface-card px-3 py-2"
                      >
                        <div className="flex items-center gap-3 font-mono text-xs text-on-surface">
                          <span className="text-cyan-400">Frame #{frame.frame_index}</span>
                          {frame.timestamp_sec !== null && (
                            <span className="text-on-surface-muted">{frame.timestamp_sec}s</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-[11px] text-on-surface-muted">
                            Fake {(frame.probabilities.fake * 100).toFixed(1)}%
                          </span>
                          <StatusBadge variant={frame.verdict} size="sm" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface p-4">
                <div className="flex flex-wrap items-center gap-3">
                  {saveStatus === 'saving' && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-400">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2} />
                      <span>Saving check to Supabase...</span>
                    </span>
                  )}
                  {saveStatus === 'saved' && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
                      <span>Saved to My Cases (Supabase)</span>
                    </span>
                  )}
                  {saveStatus === 'error' && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-rose-400">
                        Save failed: {saveError}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleSaveCase(scanResult)}
                        className="inline-flex items-center gap-1 rounded border border-border bg-surface-card px-2.5 py-1 font-label text-label-sm text-cyan-400 hover:border-cyan-400/50"
                      >
                        <Save className="h-3 w-3" strokeWidth={2} />
                        <span>Retry Save</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      downloadForensicPdfReport({
                        filename: scanResult.filename,
                        media_type: scanResult.media_type,
                        file_size_bytes: scanResult.file_size_bytes,
                        sha256: scanResult.sha256,
                        model_id: scanResult.model_id,
                        predicted_label: scanResult.predicted_label,
                        verdict: scanResult.verdict,
                        confidence: scanResult.confidence,
                        score_margin: scanResult.score_margin,
                        prob_real: scanResult.probabilities?.real ?? null,
                        prob_fake: scanResult.probabilities?.fake ?? null,
                        frames_analyzed: scanResult.frames_analyzed,
                        processing_time_ms: scanResult.processing_time_ms,
                        heatmap_base64: scanResult.heatmap_base64,
                        overlay_base64: scanResult.overlay_base64,
                        top_patches: scanResult.top_patches,
                        occlusion_regions: scanResult.occlusion_regions,
                        explanation: scanResult.explanation,
                        frame_findings: scanResult.frame_findings,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-md btn-gradient-primary px-4 py-2 font-label text-label-sm text-on-primary shadow-sm transition-all duration-state-change"
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>Download PDF Report</span>
                  </button>
                  <Link
                    to="/cases"
                    className="group inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-card px-3.5 py-2 font-label text-label-sm text-cyan-400 transition-colors hover:border-cyan-400/50 hover:text-cyan-300"
                  >
                    <span>Go to My Cases</span>
                    <ChevronRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={2}
                    />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                    Analyzed Evidence
                  </div>
                  <div className="truncate font-body text-body-sm text-on-surface">
                    {scanResult.filename}
                  </div>
                </div>
                <div>
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                    Backend SHA-256 Digest
                  </div>
                  <div className="truncate font-mono text-[11px] text-cyan-300/80">
                    {scanResult.sha256}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {showProModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="anvix-pro-modal-title"
        >
          <div className="relative w-full max-w-lg rounded-xl border border-border bg-surface-card p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowProModal(false)}
              className="absolute right-4 top-4 rounded-md p-1 text-on-surface-muted transition-colors hover:bg-surface-elevated hover:text-on-surface"
              aria-label="Close upgrade modal"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-warning-container/40 text-warning">
                <Crown className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <h2
                  id="anvix-pro-modal-title"
                  className="font-display text-lg font-semibold text-on-surface"
                >
                  Free Monthly Credits Exhausted
                </h2>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Come back next month for a free refresh, or upgrade to ANVIX Pro.
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-surface p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                  Free Plan
                </div>
                <div className="mt-1 font-display text-base font-semibold text-on-surface">
                  1,000 Credits / mo
                </div>
                <ul className="mt-2.5 space-y-1.5 font-body text-xs text-on-surface-muted">
                  <li>• 4–5 forensic scans per month</li>
                  <li>• Standard GPU inference queue</li>
                  <li>• Automatic refresh next month</li>
                </ul>
              </div>
              <div className="rounded-lg border border-cyan-500/40 bg-cyan-950/20 p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                  ANVIX Pro
                </div>
                <div className="mt-1 font-display text-base font-semibold text-on-surface">
                  25,000 Credits / mo
                </div>
                <ul className="mt-2.5 space-y-1.5 font-body text-xs text-on-surface">
                  <li>• 100+ image & video scans</li>
                  <li>• Priority cloud GPU processing</li>
                  <li>• Full PDF forensic reports</li>
                </ul>
              </div>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowProModal(false)}
                className="rounded-md border border-border bg-surface px-4 py-2 font-label text-label-sm text-on-surface-muted transition-colors hover:text-on-surface"
              >
                Come Back Next Month
              </button>
              <Link
                to="/settings"
                onClick={() => setShowProModal(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-md btn-gradient-primary px-4 py-2 font-label text-label-sm text-on-primary shadow-sm"
              >
                <Crown className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Upgrade to Pro</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}