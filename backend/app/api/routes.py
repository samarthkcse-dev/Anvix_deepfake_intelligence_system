from __future__ import annotations

from fastapi import APIRouter, Depends, File, UploadFile

from app.core.config import Settings, get_settings
from app.models.siglip2_adapter import Siglip2ModelAdapter, get_siglip2_adapter
from app.schemas.detection import DetectionResponse, HealthResponse, StatusResponse
from app.services.detection_service import DetectionService
from app.services.file_service import cleanup_staged_file, validate_and_stage_upload

router = APIRouter()


def get_adapter(settings: Settings = Depends(get_settings)) -> Siglip2ModelAdapter:
    return get_siglip2_adapter(settings)


def get_detection_service(
    settings: Settings = Depends(get_settings),
    adapter: Siglip2ModelAdapter = Depends(get_adapter),
) -> DetectionService:
    return DetectionService(settings=settings, adapter=adapter)


@router.get("/", response_model=StatusResponse, tags=["Status"])
async def backend_status(
    settings: Settings = Depends(get_settings),
    adapter: Siglip2ModelAdapter = Depends(get_adapter),
) -> StatusResponse:
    """Return backend service status and supported media capabilities."""
    return StatusResponse(
        service=settings.app_name,
        version=settings.app_version,
        status="online",
        model_status="ready" if adapter.is_ready else "MODEL_NOT_CONFIGURED",
        model_id=adapter.model_id,
        supported_image_formats=[ext.lstrip(".").upper() for ext in settings.allowed_image_extensions],
        supported_video_formats=[ext.lstrip(".").upper() for ext in settings.allowed_video_extensions],
        max_upload_mb=settings.max_upload_mb,
    )


@router.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check(
    adapter: Siglip2ModelAdapter = Depends(get_adapter),
) -> HealthResponse:
    """Health check reporting server readiness and SigLIP2 cloud/model state."""
    return HealthResponse(
        status="ok",
        model_configured=adapter.is_ready,
        model_status="ready" if adapter.is_ready else "MODEL_NOT_CONFIGURED",
        model_id=adapter.model_id,
        device=adapter.device,
        detail=adapter.status_detail,
    )


@router.post("/api/detect/image", response_model=DetectionResponse, tags=["Detection"])
async def detect_image(
    file: UploadFile = File(...),
    settings: Settings = Depends(get_settings),
    service: DetectionService = Depends(get_detection_service),
) -> DetectionResponse:
    """Validate an uploaded image (JPG, JPEG, PNG) and run SigLIP2 + XAI detection."""
    staged = await validate_and_stage_upload(
        upload=file,
        allowed_extensions=settings.allowed_image_extensions,
        max_bytes=settings.max_upload_bytes,
        media_label="image",
    )
    try:
        return service.analyze_image(staged)
    finally:
        cleanup_staged_file(staged.temp_path)


@router.post("/api/detect/video", response_model=DetectionResponse, tags=["Detection"])
async def detect_video(
    file: UploadFile = File(...),
    settings: Settings = Depends(get_settings),
    service: DetectionService = Depends(get_detection_service),
) -> DetectionResponse:
    """Validate an uploaded video (MP4, MOV, AVI), sample frames, and run SigLIP2 detection."""
    staged = await validate_and_stage_upload(
        upload=file,
        allowed_extensions=settings.allowed_video_extensions,
        max_bytes=settings.max_video_upload_bytes,
        media_label="video",
    )
    try:
        return service.analyze_video(staged)
    finally:
        cleanup_staged_file(staged.temp_path)
