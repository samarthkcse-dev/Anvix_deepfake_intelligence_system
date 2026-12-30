from __future__ import annotations

import statistics
import time
from pathlib import Path

from fastapi import HTTPException, status
from PIL import Image, UnidentifiedImageError

from app.core.config import Settings
from app.models.siglip2_adapter import ModelNotConfiguredError, Siglip2ModelAdapter
from app.schemas.detection import (
    ClassProbabilities,
    DetectionResponse,
    FrameFinding,
    OcclusionRegionSchema,
    PatchAttributionSchema,
    VerdictType,
)
from app.services.file_service import StagedFile
from app.services.xai_service import build_technical_explanation


def _is_no_face_error(exc: Exception) -> bool:
    msg = str(exc).lower()
    return "no_face_detected" in msg or "no human face" in msg


def _classify_fake_probability(prob_fake: float) -> VerdictType:
    if prob_fake >= 0.70:
        return "manipulated"
    if prob_fake >= 0.40:
        return "suspicious"
    return "authentic"


def _extract_video_frames(
    video_path: Path, max_frames: int
) -> list[tuple[int, float | None, Image.Image]]:
    """Sample up to `max_frames` evenly spaced RGB frames from a video file using OpenCV."""
    try:
        import cv2
    except ImportError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                f"Video frame extraction requires opencv-python-headless ({exc}). "
                "Install it in the backend environment."
            ),
        ) from exc

    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to decode uploaded video stream.",
        )

    try:
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
        fps = float(cap.get(cv2.CAP_PROP_FPS) or 0.0)

        if total_frames <= 0:
            indices = list(range(max_frames))
        else:
            step = max(total_frames // max_frames, 1)
            indices = list(range(0, total_frames, step))[:max_frames]

        sampled: list[tuple[int, float | None, Image.Image]] = []
        for idx in indices:
            cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
            ok, frame_bgr = cap.read()
            if not ok or frame_bgr is None:
                continue
            frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
            pil_img = Image.fromarray(frame_rgb)
            ts = round(idx / fps, 2) if fps > 0 else None
            sampled.append((idx, ts, pil_img))

        if not sampled:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No readable video frames could be extracted from the uploaded file.",
            )
        return sampled
    finally:
        cap.release()


class DetectionService:
    """Coordinates media validation, SigLIP2 classification, XAI attribution, and occlusion."""

    def __init__(self, settings: Settings, adapter: Siglip2ModelAdapter) -> None:
        self._settings = settings
        self._adapter = adapter

    def _not_configured_response(
        self,
        staged: StagedFile,
        media_type: str,
        started: float,
        reason: str,
    ) -> DetectionResponse:
        elapsed_ms = int((time.perf_counter() - started) * 1000)
        return DetectionResponse(
            status="MODEL_NOT_CONFIGURED",
            media_type=media_type,  # type: ignore[arg-type]
            filename=staged.original_filename,
            content_type=staged.content_type,
            file_size_bytes=staged.size_bytes,
            sha256=staged.sha256,
            model_id=self._adapter.model_id,
            processing_time_ms=elapsed_ms,
            message=reason,
        )

    def analyze_image(self, staged: StagedFile) -> DetectionResponse:
        started = time.perf_counter()

        try:
            with Image.open(staged.temp_path) as img:
                rgb_image = img.convert("RGB")
        except (UnidentifiedImageError, OSError) as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid or corrupted image file: {exc}",
            ) from exc

        if not self._adapter.is_ready:
            return self._not_configured_response(
                staged, "image", started, self._adapter.status_detail
            )

        try:
            xai = self._adapter.analyze_image(rgb_image)
        except ModelNotConfiguredError as exc:
            return self._not_configured_response(staged, "image", started, str(exc))
        except Exception as exc:
            if _is_no_face_error(exc):
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail=(
                        "No human face was detected in this image. "
                        "ANVIX facial deepfake detection requires a clearly visible face."
                    ),
                ) from exc
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=f"Cloud inference failed: {exc}",
            ) from exc

        verdict = _classify_fake_probability(xai.prob_fake)
        elapsed_ms = int((time.perf_counter() - started) * 1000)

        return DetectionResponse(
            status="completed",
            media_type="image",
            filename=staged.original_filename,
            content_type=staged.content_type,
            file_size_bytes=staged.size_bytes,
            sha256=staged.sha256,
            model_id=xai.model_name or self._adapter.model_id,
            predicted_label=xai.predicted_label,
            verdict=verdict,
            confidence=round(xai.confidence, 4),
            score_margin=round(xai.score_margin, 4),
            probabilities=ClassProbabilities(
                real=round(xai.prob_real, 4),
                fake=round(xai.prob_fake, 4),
            ),
            heatmap_base64=xai.heatmap_base64,
            overlay_base64=xai.overlay_base64,
            top_patches=[
                PatchAttributionSchema(
                    rank=p.rank,
                    patch_index=p.patch_index,
                    attribution=p.attribution,
                )
                for p in xai.top_patches
            ],
            occlusion_regions=[
                OcclusionRegionSchema(
                    row=o.row,
                    column=o.column,
                    score_change=o.score_change,
                    region_label=o.region_label,
                    occluded_score=o.occluded_score,
                )
                for o in xai.occlusion_regions
            ],
            explanation=xai.explanation,
            frames_analyzed=1,
            frame_findings=[
                FrameFinding(
                    frame_index=0,
                    timestamp_sec=None,
                    verdict=verdict,
                    probabilities=ClassProbabilities(
                        real=round(xai.prob_real, 4),
                        fake=round(xai.prob_fake, 4),
                    ),
                )
            ],
            processing_time_ms=elapsed_ms,
            message="Image analysis completed with SigLIP2 deepfake detection and XAI.",
        )

    def analyze_video(self, staged: StagedFile) -> DetectionResponse:
        started = time.perf_counter()

        if not self._adapter.is_ready:
            return self._not_configured_response(
                staged, "video", started, self._adapter.status_detail
            )

        sampled = _extract_video_frames(
            staged.temp_path, max_frames=self._settings.video_sample_frames
        )

        findings: list[FrameFinding] = []
        representative_xai = None
        highest_fake = -1.0

        try:
            for frame_idx, ts_sec, frame_img in sampled:
                try:
                    res = self._adapter.analyze_image(frame_img)
                except Exception as frame_exc:
                    if _is_no_face_error(frame_exc):
                        continue
                    raise
                findings.append(
                    FrameFinding(
                        frame_index=frame_idx,
                        timestamp_sec=ts_sec,
                        verdict=_classify_fake_probability(res.prob_fake),
                        probabilities=ClassProbabilities(
                            real=round(res.prob_real, 4),
                            fake=round(res.prob_fake, 4),
                        ),
                    )
                )
                if res.prob_fake > highest_fake:
                    highest_fake = res.prob_fake
                    representative_xai = res
        except ModelNotConfiguredError as exc:
            return self._not_configured_response(staged, "video", started, str(exc))
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=f"Cloud video inference failed: {exc}",
            ) from exc

        if not findings:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=(
                    "No human face was detected in any sampled video frame. "
                    "ANVIX facial deepfake detection requires a clearly visible face."
                ),
            )

        median_fake = statistics.median(f.probabilities.fake for f in findings)
        median_real = max(0.0, min(1.0, 1.0 - median_fake))
        verdict = _classify_fake_probability(median_fake)
        predicted_label = "Fake" if median_fake >= median_real else "Real"
        confidence = max(median_real, median_fake)
        elapsed_ms = int((time.perf_counter() - started) * 1000)

        explanation = build_technical_explanation(
            predicted_label=predicted_label,
            prob_real=median_real,
            prob_fake=median_fake,
            top_patches=representative_xai.top_patches if representative_xai else [],
            occlusion_regions=representative_xai.occlusion_regions if representative_xai else [],
        )

        return DetectionResponse(
            status="completed",
            media_type="video",
            filename=staged.original_filename,
            content_type=staged.content_type,
            file_size_bytes=staged.size_bytes,
            sha256=staged.sha256,
            model_id=(representative_xai.model_name if representative_xai and representative_xai.model_name else self._adapter.model_id),
            predicted_label=predicted_label,
            verdict=verdict,
            confidence=round(confidence, 4),
            score_margin=round(abs(median_fake - median_real), 4),
            probabilities=ClassProbabilities(
                real=round(median_real, 4),
                fake=round(median_fake, 4),
            ),
            heatmap_base64=representative_xai.heatmap_base64 if representative_xai else None,
            overlay_base64=representative_xai.overlay_base64 if representative_xai else None,
            top_patches=[
                PatchAttributionSchema(
                    rank=p.rank,
                    patch_index=p.patch_index,
                    attribution=p.attribution,
                )
                for p in (representative_xai.top_patches if representative_xai else [])
            ],
            occlusion_regions=[
                OcclusionRegionSchema(
                    row=o.row,
                    column=o.column,
                    score_change=o.score_change,
                    region_label=o.region_label,
                    occluded_score=o.occluded_score,
                )
                for o in (representative_xai.occlusion_regions if representative_xai else [])
            ],
            explanation=explanation,
            frames_analyzed=len(findings),
            frame_findings=findings,
            processing_time_ms=elapsed_ms,
            message=f"Video analysis completed across {len(findings)} sampled frames.",
        )
