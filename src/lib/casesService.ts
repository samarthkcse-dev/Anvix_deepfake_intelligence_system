import { supabase } from './supabase'
import type {
  BackendVerdict,
  DetectionResponse,
  FrameFinding,
  OcclusionRegion,
  PatchAttribution,
  TechnicalExplanation,
} from './forensicsApi'

export interface ForensicCaseRecord {
  id: string
  user_id: string
  filename: string
  media_type: 'image' | 'video'
  file_size_bytes: number
  sha256: string
  model_id: string
  predicted_label: string | null
  verdict: BackendVerdict | null
  confidence: number | null
  score_margin: number | null
  prob_real: number | null
  prob_fake: number | null
  frames_analyzed: number
  processing_time_ms: number
  heatmap_base64: string | null
  overlay_base64: string | null
  top_patches: PatchAttribution[]
  occlusion_regions: OcclusionRegion[]
  explanation: TechnicalExplanation | null
  frame_findings: FrameFinding[]
  created_at: string
}

export async function saveForensicCase(
  userId: string,
  result: DetectionResponse
): Promise<{ data: ForensicCaseRecord | null; error: string | null }> {
  if (!supabase) {
    return { data: null, error: 'Supabase is not configured.' }
  }

  const payload = {
    user_id: userId,
    filename: result.filename,
    media_type: result.media_type,
    file_size_bytes: result.file_size_bytes,
    sha256: result.sha256,
    model_id: result.model_id,
    predicted_label: result.predicted_label ?? null,
    verdict: result.verdict ?? null,
    confidence: result.confidence ?? null,
    score_margin: result.score_margin ?? null,
    prob_real: result.probabilities?.real ?? null,
    prob_fake: result.probabilities?.fake ?? null,
    frames_analyzed: result.frames_analyzed ?? 0,
    processing_time_ms: result.processing_time_ms ?? 0,
    heatmap_base64: result.heatmap_base64 ?? null,
    overlay_base64: result.overlay_base64 ?? null,
    top_patches: result.top_patches ?? [],
    occlusion_regions: result.occlusion_regions ?? [],
    explanation: result.explanation ?? null,
    frame_findings: result.frame_findings ?? [],
  }

  const { data, error } = await supabase
    .from('forensic_cases')
    .insert(payload)
    .select()
    .single()

  if (error) {
    return { data: null, error: error.message }
  }
  return { data: data as ForensicCaseRecord, error: null }
}

export async function listForensicCases(
  userId: string
): Promise<{ data: ForensicCaseRecord[]; error: string | null }> {
  if (!supabase) {
    return { data: [], error: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase
    .from('forensic_cases')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    return { data: [], error: error.message }
  }
  return { data: (data ?? []) as ForensicCaseRecord[], error: null }
}

export async function deleteForensicCase(
  caseId: string,
  userId: string
): Promise<{ error: string | null }> {
  if (!supabase) {
    return { error: 'Supabase is not configured.' }
  }

  const { error } = await supabase
    .from('forensic_cases')
    .delete()
    .eq('id', caseId)
    .eq('user_id', userId)

  return { error: error ? error.message : null }
}
