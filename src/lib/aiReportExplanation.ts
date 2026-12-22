import type { DetectionResponse } from './forensicsApi'

const rawGeminiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim() ?? ''

const isGeminiConfigured =
  Boolean(rawGeminiKey) && !rawGeminiKey.toLowerCase().includes('your-gemini')

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent'

/**
 * Generate a detailed, accessible natural-language forensic explanation with
 * technical reasoning and visual-pattern context via Gemini API, grounded strictly
 * in observed model metrics, frame findings, and occlusion sensitivity data.
 */
export async function generateAiReportExplanation(
  result: DetectionResponse
): Promise<string | null> {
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
- Do NOT invent specific unseen artifacts (do not claim you saw blinking errors, audio mismatch, or specific blemishes unless supported by the data).
- Clearly distinguish between (a) what the model actually measured in this file and (b) the general visual patterns the model architecture evaluates.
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
Explain in simple terms what the verdict and Real/Fake scores mean for this ${result.media_type}, and how strongly the model leaned toward ${result.predicted_label ?? 'the predicted class'}.

2. Technical Reasoning & Visual Patterns Evaluated:
Explain how the model (${result.model_id}) arrived at this score—covering local micro-texture and boundary-blending patterns (skin grain, compression/edge transitions around facial features) alongside global structural and lighting coherence across the face—and connect this to the observed occlusion sensitivity regions${result.media_type === 'video' ? ' and frame-by-frame consistency' : ''}.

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
            maxOutputTokens: 650,
          },
        }),
      }
    )

    if (!response.ok) return null
    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
    return text || null
  } catch {
    return null
  }
}
