export type BackendVerdict = 'authentic' | 'suspicious' | 'manipulated'

export interface ClassProbabilities {
  real: number
  fake: number
}

export interface PatchAttribution {
  rank: number
  patch_index: number
  attribution: number
}

export interface OcclusionRegion {
  row: number
  column: number
  score_change: number
  region_label?: string | null
  occluded_score?: number | null
}

export interface FeatureBreakdownItem {
  category: string
  score_pct: number
  status: 'pass' | 'warning' | 'flag'
  observation: string
}

export interface TechnicalExplanation {
  classification_result: {
    predicted_class: string
    fake_score_pct: number
    real_score_pct: number
    score_margin_pct: number
  }
  decision_analysis: string
  attribution_summary: string
  occlusion_summary: string
  technical_interpretation: string
  forensic_limitation: string
  ai_narrative?: string | null
  image_type?: string | null
  visual_summary?: string | null
  visual_ai_risk_pct?: number | null
  feature_breakdown?: FeatureBreakdownItem[] | null
}

export interface FrameFinding {
  frame_index: number
  timestamp_sec: number | null
  verdict: BackendVerdict
  probabilities: ClassProbabilities
}

export interface DetectionResponse {
  status: 'completed' | 'MODEL_NOT_CONFIGURED'
  media_type: 'image' | 'video'
  filename: string
  content_type: string | null
  file_size_bytes: number
  sha256: string
  model_id: string
  predicted_label?: string | null
  verdict: BackendVerdict | null
  confidence: number | null
  score_margin?: number | null
  probabilities: ClassProbabilities | null
  heatmap_base64?: string | null
  overlay_base64?: string | null
  top_patches?: PatchAttribution[]
  occlusion_regions?: OcclusionRegion[]
  explanation?: TechnicalExplanation | null
  frames_analyzed: number
  frame_findings: FrameFinding[]
  processing_time_ms: number
  message: string
}

export const FORENSICS_API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://127.0.0.1:8000'
).replace(/\/+$/, '')

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png'])
const VIDEO_EXTENSIONS = new Set(['.mp4', '.mov', '.avi'])

function getExtension(filename: string): string {
  const dotIdx = filename.lastIndexOf('.')
  return dotIdx >= 0 ? filename.slice(dotIdx).toLowerCase() : ''
}

export async function detectMedia(file: File): Promise<DetectionResponse> {
  const ext = getExtension(file.name)
  let endpoint: string

  if (IMAGE_EXTENSIONS.has(ext)) {
    endpoint = `${FORENSICS_API_BASE_URL}/api/detect/image`
  } else if (VIDEO_EXTENSIONS.has(ext)) {
    endpoint = `${FORENSICS_API_BASE_URL}/api/detect/video`
  } else {
    throw new Error(
      `Unsupported file format (${ext || 'unknown'}). Allowed: JPG, JPEG, PNG, MP4, MOV, AVI.`
    )
  }

  const formData = new FormData()
  formData.append('file', file)

  let response: Response
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      body: formData,
    })
  } catch {
    throw new Error(
      `Unable to reach the ANVIX FastAPI backend at ${FORENSICS_API_BASE_URL}. Ensure the backend server is running.`
    )
  }

  if (!response.ok) {
    let detail = `Backend returned HTTP ${response.status}`
    try {
      const errBody = (await response.json()) as { detail?: string; message?: string }
      if (errBody.detail) detail = errBody.detail
      else if (errBody.message) detail = errBody.message
    } catch {
      // Ignore JSON parse errors on non-JSON error responses
    }
    throw new Error(detail)
  }

  return (await response.json()) as DetectionResponse
}
