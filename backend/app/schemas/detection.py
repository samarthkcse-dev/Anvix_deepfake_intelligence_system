from typing import Any, Literal, Optional
from pydantic import BaseModel, Field


ModelState = Literal["ready", "MODEL_NOT_CONFIGURED"]
VerdictType = Literal["authentic", "suspicious", "manipulated"]


class StatusResponse(BaseModel):
    service: str
    version: str
    status: Literal["online"]
    model_status: ModelState
    model_id: str
    supported_image_formats: list[str]
    supported_video_formats: list[str]
    max_upload_mb: int


class HealthResponse(BaseModel):
    status: Literal["ok"]
    model_configured: bool
    model_status: ModelState
    model_id: str
    device: str
    detail: Optional[str] = None


class ClassProbabilities(BaseModel):
    real: float = Field(..., ge=0.0, le=1.0)
    fake: float = Field(..., ge=0.0, le=1.0)


class PatchAttributionSchema(BaseModel):
    rank: int
    patch_index: int
    attribution: float


class OcclusionRegionSchema(BaseModel):
    row: int
    column: int
    score_change: float
    region_label: Optional[str] = None
    occluded_score: Optional[float] = None


class FrameFinding(BaseModel):
    frame_index: int
    timestamp_sec: Optional[float] = None
    verdict: VerdictType
    probabilities: ClassProbabilities


class DetectionResponse(BaseModel):
    status: Literal["completed", "MODEL_NOT_CONFIGURED"]
    media_type: Literal["image", "video"]
    filename: str
    content_type: Optional[str] = None
    file_size_bytes: int
    sha256: str
    model_id: str
    predicted_label: Optional[str] = None
    verdict: Optional[VerdictType] = None
    confidence: Optional[float] = Field(default=None, ge=0.0, le=1.0)
    score_margin: Optional[float] = Field(default=None, ge=0.0, le=1.0)
    probabilities: Optional[ClassProbabilities] = None
    heatmap_base64: Optional[str] = None
    overlay_base64: Optional[str] = None
    top_patches: list[PatchAttributionSchema] = Field(default_factory=list)
    occlusion_regions: list[OcclusionRegionSchema] = Field(default_factory=list)
    explanation: Optional[dict[str, Any]] = None
    frames_analyzed: int = 0
    frame_findings: list[FrameFinding] = Field(default_factory=list)
    processing_time_ms: int
    message: str
