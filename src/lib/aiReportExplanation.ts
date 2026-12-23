import type { DetectionResponse, FeatureBreakdownItem } from './forensicsApi'

const rawGeminiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim() ?? ''

const isGeminiConfigured =
  Boolean(rawGeminiKey) && !rawGeminiKey.toLowerCase().includes('your-gemini')

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent'

export interface AiForensicExplanationResult {
  narrative: string
  image_type?: string
  visual_summary?: string
  visual_ai_risk_pct?: number
  feature_breakdown?: FeatureBreakdownItem[]
}

async function encodeImageForGemini(
  file: File
): Promise<{ mimeType: string; data: string } | null> {
  if (!file.type.startsWith('image/')) return null
  try {
    const bitmap = await createImageBitmap(file)
    const maxDim = 1024
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height))
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      bitmap.close()
      return null
    }
    ctx.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
    const base64 = dataUrl.split(',')[1]
    if (!base64) return null
    return { mimeType: 'image/jpeg', data: base64 }
  } catch {
    return null
  }
}

function normalizeStatus(score: number, rawStatus?: string): 'pass' | 'warning' | 'flag' {
  if (rawStatus === 'pass' || rawStatus === 'warning' || rawStatus === 'flag') {
    return rawStatus
  }
  if (score >= 65) return 'flag'
  if (score >= 35) return 'warning'
  return 'pass'
}

/**
 * Generate a detailed, image-specific forensic explanation and feature-by-feature
 * breakdown via Gemini Vision + observed SigLIP2 metrics and occlusion data.
 */
export async function generateAiReportExplanation(
  result: DetectionResponse,
  file?: File | null
): Promise<AiForensicExplanationResult | null> {
  if (!isGeminiConfigured || result.status !== 'completed') {
    return null
  }

  const realPct =
    result.probabilities?.real !== undefined
      ? `${(result.probabilities.real * 100).toFixed(2)}%`
      : 'N/A'
  const fakePct =
    result.probabilities?.fake !== undefined
      ? `${(result.probabilities.fake * 100).toFixed(2)}%`
      : 'N/A'
  const confPct =
    result.confidence !== null ? `${(result.confidence * 100).toFixed(2)}%` : 'N/A'
  const marginPct =
    result.score_margin !== undefined && result.score_margin !== null
      ? `${(result.score_margin * 100).toFixed(2)} percentage points`
      : 'N/A'

  const topRegions = (result.occlusion_regions ?? [])
    .slice(0, 4)
    .map(
      (r) =>
        `${r.region_label || `Grid(${r.row},${r.column})`}: ${(r.score_change * 100).toFixed(2)}% confidence drop when blurred`
    )
    .join('; ')

  const encodedImage =
    result.media_type === 'image' && file ? await encodeImageForGemini(file) : null

  if (encodedImage) {
    const visionPrompt = `You are the senior digital forensics analyst for ANVIX.
Inspect the attached image INDEPENDENTLY for signs of AI generation or digital manipulation.
IMPORTANT: The automated backend classifier (${result.model_id}) is primarily trained on face-swap datasets and OFTEN outputs 95-99% "Real" on full-scene AI-generated images (Flux, Midjourney, Stable Diffusion) because the face looks clean. Do NOT defer to the classifier score if you see visual AI artifacts anywhere in the image!

Carefully inspect the ENTIRE image:
- Hands, fingers, nails, wrists, watches/jewelry
- Shoes, feet, ground/tile lines merging
- Background geometry (benches, fences, buildings, text, signs)
- Clothing folds, buttons, bag straps/zippers
- Eye catchlights, skin pores vs waxy/plastic smoothing, hair strands, lighting & shadows

Backend Classifier Telemetry (for reference only — may miss full-scene AI generation):
- Classifier Verdict: ${result.verdict ?? 'unknown'} (Real: ${realPct}, Fake: ${fakePct})
- Occlusion Sensitivity Regions: ${topRegions || 'Not available'}

Return a valid JSON object with EXACTLY this structure:
{
  "image_type": "Short category like Portrait Photo, Outdoor Full-Body Scene, Social Media Snapshot, Document",
  "visual_ai_risk_pct": 0,
  "visual_summary": "2 to 4 clear sentences summarizing what is actually visible in THIS image and whether it looks genuinely photographed or AI-generated, explicitly calling out any anatomical, object, or background anomalies.",
  "feature_breakdown": [
    {
      "category": "Eye Reflections & Gaze",
      "score_pct": 0,
      "status": "pass",
      "observation": "Specific observation about eyes/catchlights in this image (or note if not visible)."
    },
    { "category": "Facial Symmetry", "score_pct": 0, "status": "pass", "observation": "..." },
    { "category": "Skin Texture & Pores", "score_pct": 0, "status": "pass", "observation": "..." },
    { "category": "Hair & Edge Detail", "score_pct": 0, "status": "pass", "observation": "..." },
    { "category": "Lighting & Shadows", "score_pct": 0, "status": "pass", "observation": "..." },
    { "category": "Background Coherence", "score_pct": 0, "status": "pass", "observation": "..." },
    { "category": "Hands & Anatomy", "score_pct": 0, "status": "pass", "observation": "..." },
    { "category": "Text & Fine Artifacts", "score_pct": 0, "status": "pass", "observation": "..." },
    { "category": "Smile & Teeth", "score_pct": 0, "status": "pass", "observation": "..." },
    { "category": "Overall Image Quality", "score_pct": 0, "status": "pass", "observation": "..." }
  ],
  "narrative": "Plain-text 3-paragraph summary (no markdown symbols like * or #) with headings: 1. Summary for Everyday Users, 2. Visual & Technical Reasoning, 3. Verification Guidance."
}

Scoring rules:
- visual_ai_risk_pct is an integer 0-100 representing YOUR independent visual assessment of how likely this image is AI-generated or manipulated (0-25 = clearly real, 30-59 = suspicious/uncertain, 60-100 = clearly AI-generated or manipulated).
- Each feature_breakdown score_pct is 0-100 (0-34 = pass, 35-64 = warning, 65-100 = flag). Be strict on deformed hands, melted shoes, garbled accessories, or warped bench/tile geometry.`

    try {
      const response = await fetch(
        `${GEMINI_ENDPOINT}?key=${encodeURIComponent(rawGeminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  { text: visionPrompt },
                  {
                    inline_data: {
                      mime_type: encodedImage.mimeType,
                      data: encodedImage.data,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 4096,
              responseMimeType: 'application/json',
            },
          }),
        }
      )

      if (response.ok) {
        const data = (await response.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
        }
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
        if (rawText) {
          try {
            const parsed = JSON.parse(rawText) as {
              image_type?: string
              visual_ai_risk_pct?: number
              visual_summary?: string
              feature_breakdown?: Array<{
                category?: string
                score_pct?: number
                status?: string
                observation?: string
              }>
              narrative?: string
            }
            const breakdown: FeatureBreakdownItem[] | undefined = Array.isArray(
              parsed.feature_breakdown
            )
              ? parsed.feature_breakdown
                  .filter((item) => item.category && item.observation)
                  .map((item) => {
                    const score = Math.max(0, Math.min(100, Math.round(Number(item.score_pct ?? 0))))
                    return {
                      category: String(item.category),
                      score_pct: score,
                      status: normalizeStatus(score, item.status),
                      observation: String(item.observation),
                    }
                  })
              : undefined

            const visualRisk =
              parsed.visual_ai_risk_pct !== undefined && parsed.visual_ai_risk_pct !== null
                ? Math.max(0, Math.min(100, Math.round(Number(parsed.visual_ai_risk_pct))))
                : undefined

            return {
              narrative: (parsed.narrative || parsed.visual_summary || '').trim(),
              image_type: parsed.image_type?.trim() || undefined,
              visual_summary: parsed.visual_summary?.trim() || undefined,
              visual_ai_risk_pct: visualRisk,
              feature_breakdown: breakdown && breakdown.length > 0 ? breakdown : undefined,
            }
          } catch {
            // Fall through to text-only fallback if JSON parsing fails
          }
        }
      }
    } catch {
      // Fall through to text-only fallback
    }
  }

  const frameSummary =
    result.media_type === 'video' && result.frame_findings.length > 0
      ? result.frame_findings
          .map(
            (f) =>
              `Frame#${f.frame_index}(${f.timestamp_sec ?? '?'}s): ${f.verdict} (Fake ${(f.probabilities.fake * 100).toFixed(1)}%)`
          )
          .join(', ')
      : 'Single image inspection'

  const prompt = `You are the forensic report writer for ANVIX (AI-Powered Digital Forensic Intelligence).
Write a clear, detailed, well-structured explanation in plain English that BOTH an everyday user AND a technical reviewer can understand.
Do NOT use markdown symbols like *, **, or #. Use clean plain-text section headings on their own lines.

STRICT TRUTHFULNESS RULES:
- Base all numbers and findings ONLY on the Observed Data below.
- Do NOT invent specific unseen artifacts.
- Never claim 100% certainty or legal proof.

Observed Data:
- Media Type: ${result.media_type}
- File: ${result.filename}
- Active Model: ${result.model_id}
- Verdict: ${result.verdict ?? 'unknown'} (Predicted Label: ${result.predicted_label ?? 'unknown'})
- Confidence: ${confPct} (Real: ${realPct}, Fake: ${fakePct}, Margin: ${marginPct})
- Frames Analyzed: ${result.frames_analyzed}
- Frame-by-Frame Findings: ${frameSummary}
- Occlusion Sensitivity Regions: ${topRegions || 'Not available'}

Write exactly these 3 short paragraphs with their headings:
1. Summary for Everyday Users:
Explain in simple terms what the verdict means for this ${result.media_type}, and how strongly the model leaned toward ${result.predicted_label ?? 'the predicted class'}.

2. Technical Reasoning & Visual Patterns Evaluated:
Explain how the model (${result.model_id}) arrived at this score and connect this to the observed occlusion sensitivity regions${result.media_type === 'video' ? ' and frame-by-frame consistency' : ''}.

3. Verification Guidance:
Advise the user on what to check next (such as reviewing the heatmap overlay, checking source provenance, and applying human judgment).`

  try {
    const response = await fetch(
      `${GEMINI_ENDPOINT}?key=${encodeURIComponent(rawGeminiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.25,
            maxOutputTokens: 2048,
          },
        }),
      }
    )

    if (!response.ok) return null
    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
    return text ? { narrative: text } : null
  } catch {
    return null
  }
}
