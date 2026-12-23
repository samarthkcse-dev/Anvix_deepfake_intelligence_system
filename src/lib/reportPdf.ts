import { jsPDF } from 'jspdf'
import type {
  BackendVerdict,
  FrameFinding,
  OcclusionRegion,
  PatchAttribution,
  TechnicalExplanation,
} from './forensicsApi'

export interface ForensicReportInput {
  id?: string
  filename: string
  media_type: 'image' | 'video'
  file_size_bytes: number
  sha256: string
  model_id: string
  predicted_label?: string | null
  verdict: BackendVerdict | null
  confidence: number | null
  score_margin?: number | null
  prob_real: number | null
  prob_fake: number | null
  frames_analyzed: number
  processing_time_ms: number
  heatmap_base64?: string | null
  overlay_base64?: string | null
  top_patches?: PatchAttribution[]
  occlusion_regions?: OcclusionRegion[]
  explanation?: TechnicalExplanation | null
  frame_findings?: FrameFinding[]
  created_at?: string
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const val = bytes / Math.pow(1024, idx)
  return `${val.toFixed(idx === 0 ? 0 : 2)} ${units[idx]}`
}

export function downloadForensicPdfReport(report: ForensicReportInput): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 15
  const contentWidth = pageWidth - margin * 2
  let y = 18

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage()
      y = 18
    }
  }

  const drawSectionTitle = (title: string) => {
    ensureSpace(12)
    doc.setFillColor(241, 245, 249)
    doc.rect(margin, y - 4, contentWidth, 7, 'F')
    doc.setTextColor(15, 23, 42)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10.5)
    doc.text(title, margin + 2, y + 1)
    y += 7.5
  }

  // Top Header Banner
  doc.setFillColor(11, 17, 32)
  doc.rect(0, 0, pageWidth, 30, 'F')
  doc.setTextColor(34, 211, 238)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(15)
  doc.text('ANVIX — Digital Forensic Analysis Report', margin, 13)

  doc.setTextColor(148, 163, 184)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  const timestamp = report.created_at
    ? new Date(report.created_at).toLocaleString()
    : new Date().toLocaleString()
  doc.text(`Generated: ${timestamp}   |   Model: ${report.model_id}`, margin, 21.5)

  y = 37

  // Color-coded Verdict Banner
  const verdictLower = (report.verdict ?? 'unknown').toLowerCase()
  const badgeColor: [number, number, number] =
    verdictLower === 'manipulated'
      ? [220, 38, 38]
      : verdictLower === 'suspicious'
        ? [217, 119, 6]
        : [5, 150, 105]
  const bgTint: [number, number, number] =
    verdictLower === 'manipulated'
      ? [254, 242, 242]
      : verdictLower === 'suspicious'
        ? [255, 251, 235]
        : [236, 253, 245]

  doc.setDrawColor(...badgeColor)
  doc.setFillColor(...bgTint)
  doc.rect(margin, y, contentWidth, 14, 'FD')
  doc.setTextColor(...badgeColor)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11.5)
  const confStr =
    report.confidence !== null ? `${(report.confidence * 100).toFixed(1)}%` : 'N/A'
  doc.text(
    `VERDICT: ${verdictLower.toUpperCase()}${report.predicted_label ? ` (${report.predicted_label.toUpperCase()})` : ''}   |   FORENSIC SCORE: ${confStr}`,
    margin + 4,
    y + 9
  )
  y += 20

  // Section 1: Evidence & Integrity Metadata
  drawSectionTitle('1. Evidence & Integrity Metadata')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(30, 41, 59)

  const metaRows: [string, string][] = [
    ['File Name', report.filename],
    ['Media Type', `${report.media_type.toUpperCase()} (${formatBytes(report.file_size_bytes)})`],
    ['SHA-256 Digest', report.sha256],
    ['Frames Analyzed', `${report.frames_analyzed} (${report.processing_time_ms} ms)`],
  ]
  if (report.id) {
    metaRows.unshift(['Case ID', report.id])
  }

  for (const [k, v] of metaRows) {
    ensureSpace(7)
    doc.setFont('helvetica', 'bold')
    doc.text(`${k}:`, margin + 1, y)
    doc.setFont('helvetica', 'normal')
    const wrapped = doc.splitTextToSize(v, contentWidth - 38)
    doc.text(wrapped, margin + 38, y)
    y += wrapped.length * 4.5 + 1.5
  }

  y += 3

  // Section 2: Classification & Probability Summary
  drawSectionTitle('2. Classification & Probability Distribution')
  const realVal = report.prob_real ?? 0
  const fakeVal = report.prob_fake ?? 0
  const realText = report.prob_real !== null ? `${(realVal * 100).toFixed(2)}%` : 'N/A'
  const fakeText = report.prob_fake !== null ? `${(fakeVal * 100).toFixed(2)}%` : 'N/A'
  const marginText =
    report.score_margin !== undefined && report.score_margin !== null
      ? `${(report.score_margin * 100).toFixed(2)} percentage points`
      : 'N/A'

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.text(`Real Probability: ${realText}     |     Fake Probability: ${fakeText}     |     Margin: ${marginText}`, margin + 1, y)
  y += 5

  // Visual Probability Bar
  if (report.prob_real !== null && report.prob_fake !== null) {
    ensureSpace(9)
    const barW = contentWidth - 2
    const realW = Math.max(0, Math.min(barW, barW * realVal))
    doc.setFillColor(16, 185, 129)
    doc.rect(margin + 1, y, realW, 4, 'F')
    doc.setFillColor(239, 68, 68)
    doc.rect(margin + 1 + realW, y, barW - realW, 4, 'F')
    y += 9
  }

  // Section 3: AI Forensic Explanation
  if (report.explanation) {
    drawSectionTitle('3. Detailed Explanation & Visual Pattern Reasoning')
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9.5)
    doc.setTextColor(30, 41, 59)

    const fallbackPatternNote =
      'Visual Patterns Evaluated: The deepfake classifier inspects local micro-texture and boundary-blending cues (skin grain, edge transitions, and compression consistency around facial features) alongside global structural and illumination coherence across the face.'

    const expParagraphs = (
      report.explanation.ai_narrative
        ? [
            report.explanation.visual_summary
              ? `Visual Forensic Summary (${report.explanation.image_type || 'Image'}): ${report.explanation.visual_summary}`
              : null,
            report.explanation.ai_narrative,
            report.explanation.occlusion_summary,
            report.explanation.technical_interpretation,
          ]
        : [
            report.explanation.visual_summary
              ? `Visual Forensic Summary (${report.explanation.image_type || 'Image'}): ${report.explanation.visual_summary}`
              : null,
            report.explanation.decision_analysis,
            fallbackPatternNote,
            report.explanation.occlusion_summary,
            report.explanation.technical_interpretation,
          ]
    ).filter(Boolean) as string[]

    for (const para of expParagraphs) {
      const lines = doc.splitTextToSize(para, contentWidth - 2)
      ensureSpace(lines.length * 4.5 + 3)
      doc.text(lines, margin + 1, y)
      y += lines.length * 4.5 + 2.5
    }

    const breakdown = report.explanation.feature_breakdown ?? []
    if (breakdown.length > 0) {
      ensureSpace(12)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9.5)
      doc.text('Feature-by-Feature Visual Breakdown:', margin + 1, y)
      y += 5
      doc.setFontSize(8.5)
      for (const item of breakdown) {
        const obsLines = doc.splitTextToSize(item.observation, contentWidth - 8)
        ensureSpace(obsLines.length * 4 + 7)
        const tag = item.status.toUpperCase()
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(15, 23, 42)
        doc.text(`• ${item.category} [${tag} — ${item.score_pct}%]`, margin + 2, y)
        y += 4
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(71, 85, 105)
        doc.text(obsLines, margin + 5, y)
        y += obsLines.length * 4 + 2
      }
      doc.setTextColor(30, 41, 59)
    }
  }

  // Section 4: Occlusion Sensitivity & Patch Attribution
  const patches = report.top_patches ?? []
  const occlusion = report.occlusion_regions ?? []

  if (patches.length > 0 || occlusion.length > 0) {
    drawSectionTitle('4. Sensitivity & Attribution Findings')
    doc.setFontSize(9)

    if (patches.length > 0) {
      doc.setFont('helvetica', 'bold')
      doc.text('Top Contributing Patches (Gradient XAI):', margin + 1, y)
      y += 4.5
      doc.setFont('helvetica', 'normal')
      for (const p of patches) {
        ensureSpace(5)
        doc.text(
          `• Rank #${p.rank}  |  Patch ${p.patch_index}  |  Attribution: ${p.attribution.toFixed(4)}`,
          margin + 4,
          y
        )
        y += 4.5
      }
      y += 2
    }

    if (occlusion.length > 0) {
      ensureSpace(10)
      doc.setFont('helvetica', 'bold')
      doc.text('Occlusion Sensitivity Regions (Predicted Class Drop):', margin + 1, y)
      y += 4.5
      doc.setFont('helvetica', 'normal')
      for (const o of occlusion) {
        ensureSpace(5)
        const loc = o.region_label
          ? `${o.region_label} (${o.row}, ${o.column})`
          : `Grid (${o.row}, ${o.column})`
        const sign = o.score_change >= 0 ? '+' : ''
        doc.text(`• ${loc}  |  Drop: ${sign}${(o.score_change * 100).toFixed(2)}%`, margin + 4, y)
        y += 4.5
      }
      y += 3
    }
  }

  // Section 5: Visual Attribution Heatmap & Overlay (Image or Representative Video Frame)
  if (report.heatmap_base64 || report.overlay_base64) {
    drawSectionTitle(
      report.media_type === 'video'
        ? '5. Visual Attribution Maps (Highest-Risk Video Frame)'
        : '5. Visual Attribution Maps'
    )
    ensureSpace(62)

    const imgWidth = (contentWidth - 6) / 2
    const imgHeight = 52

    if (report.heatmap_base64) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8.5)
      doc.text('Attribution Heatmap', margin, y)
      doc.addImage(report.heatmap_base64, 'PNG', margin, y + 2, imgWidth, imgHeight)
    }

    if (report.overlay_base64) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8.5)
      doc.text('Attribution Overlay', margin + imgWidth + 6, y)
      doc.addImage(
        report.overlay_base64,
        'PNG',
        margin + imgWidth + 6,
        y + 2,
        imgWidth,
        imgHeight
      )
    }

    y += imgHeight + 8
  }

  // Section 6: Video Frame-by-Frame Timeline (if multiple frames)
  const frames = report.frame_findings ?? []
  if (report.media_type === 'video' && frames.length > 0) {
    drawSectionTitle('6. Video Frame-by-Frame Analysis')
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    for (const f of frames) {
      ensureSpace(5)
      const ts = f.timestamp_sec !== null ? `${f.timestamp_sec}s` : 'N/A'
      doc.text(
        `• Frame #${f.frame_index} (${ts})  —  Verdict: ${f.verdict.toUpperCase()}  |  Real: ${(f.probabilities.real * 100).toFixed(1)}%  |  Fake: ${(f.probabilities.fake * 100).toFixed(1)}%`,
        margin + 2,
        y
      )
      y += 4.5
    }
    y += 3
  }

  // Forensic Limitation Disclaimer
  ensureSpace(22)
  doc.setDrawColor(245, 158, 11)
  doc.setFillColor(254, 243, 199)
  const disclaimer =
    report.explanation?.forensic_limitation ??
    'Model confidence is not equivalent to calibrated probability or forensic certainty. This result should be treated as AI-assisted screening, not definitive proof of authenticity.'
  const discLines = doc.splitTextToSize(`Forensic Limitation: ${disclaimer}`, contentWidth - 6)
  const boxHeight = discLines.length * 4.5 + 6
  doc.rect(margin, y, contentWidth, boxHeight, 'FD')
  doc.setTextColor(120, 53, 15)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.text(discLines, margin + 3, y + 5)

  const safeBase = report.filename.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '_')
  doc.save(`ANVIX_Report_${safeBase || 'evidence'}.pdf`)
}
