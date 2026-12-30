from __future__ import annotations

import logging
import threading
from typing import Any, Optional

from PIL import Image, ImageOps

from app.core.config import Settings
from app.services.xai_service import (
    OcclusionRegion,
    PatchAttribution,
    XaiAnalysisResult,
    build_technical_explanation,
    run_siglip2_xai_and_occlusion,
)

logger = logging.getLogger(__name__)


class ModelNotConfiguredError(RuntimeError):
    """Raised when inference is requested before SigLIP2 (cloud or local) is configured."""


class Siglip2ModelAdapter:
    """
    Adapter for `prithivMLmods/Deepfake-Detect-Siglip2` supporting:
      1. Remote Hugging Face ZeroGPU Space delegation via `gradio_client` (recommended for ₹0 cloud GPU).
      2. Direct in-process PyTorch loading (`SiglipForImageClassification` + `AutoImageProcessor`)
         when deployed on a cloud GPU/CPU FastAPI host with `ANVIX_ENABLE_MODEL=true`.

    Never loads weights on the local laptop when `ANVIX_ENABLE_MODEL=false` and `ANVIX_ZEROGPU_SPACE_ID` is empty.
    """

    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._lock = threading.Lock()
        self._model: Any = None
        self._processor: Any = None
        self._torch: Any = None
        self._remote_client: Any = None
        self._mode: str = "unconfigured"
        self._device: str = "disabled"
        self._status_detail: str = (
            "SigLIP2 cloud inference is not configured. Set ANVIX_ZEROGPU_SPACE_ID "
            "(for Hugging Face ZeroGPU) or deploy backend with ANVIX_ENABLE_MODEL=true."
        )

    @property
    def is_ready(self) -> bool:
        return (self._model is not None and self._processor is not None) or (
            self._remote_client is not None
        )

    @property
    def model_id(self) -> str:
        return self._settings.model_id

    @property
    def device(self) -> str:
        return self._device

    @property
    def status_detail(self) -> str:
        return self._status_detail

    def load(self) -> None:
        """Initialize either the remote ZeroGPU client or in-process SigLIP2 model once at startup."""
        with self._lock:
            if self.is_ready:
                return

            # Option A: Cloud ZeroGPU Space delegation (keeps local laptop free of ML weights)
            space_id = self._settings.zerogpu_space_id.strip()
            if space_id:
                try:
                    from gradio_client import Client

                    kwargs: dict[str, Any] = {"httpx_kwargs": {"timeout": 180.0}}
                    token_val = self._settings.hf_token.strip()
                    if token_val:
                        import inspect

                        sig = inspect.signature(Client.__init__)
                        if "token" in sig.parameters:
                            kwargs["token"] = token_val
                        else:
                            kwargs["hf_token"] = token_val

                    self._remote_client = Client(space_id, **kwargs)
                    self._mode = "zerogpu"
                    self._device = f"cloud:zerogpu:{space_id}"
                    self._status_detail = f"Connected to ZeroGPU Space '{space_id}'."
                    logger.info(self._status_detail)
                    return
                except Exception as exc:
                    self._remote_client = None
                    self._mode = "error"
                    self._device = "unavailable"
                    self._status_detail = (
                        f"Failed to connect to ZeroGPU Space '{space_id}': {exc}"
                    )
                    logger.warning(self._status_detail)
                    return

            # Option B: Direct cloud/server SigLIP2 loading
            if not self._settings.enable_model:
                self._mode = "unconfigured"
                self._device = "disabled"
                self._status_detail = (
                    "SigLIP2 inference is disabled locally. Configure ANVIX_ZEROGPU_SPACE_ID "
                    "for cloud ZeroGPU inference or set ANVIX_ENABLE_MODEL=true on a cloud host."
                )
                logger.info(self._status_detail)
                return

            try:
                import torch
                from transformers import AutoImageProcessor, SiglipForImageClassification
            except ImportError as exc:
                self._mode = "error"
                self._device = "unavailable"
                self._status_detail = (
                    f"Missing SigLIP2 dependencies ({exc}). "
                    "Install torch, transformers, pillow, and numpy."
                )
                logger.warning(self._status_detail)
                return

            try:
                target_device = (
                    self._settings.model_device.strip().lower()
                    if self._settings.model_device.strip().lower() != "auto"
                    else ("cuda" if torch.cuda.is_available() else "cpu")
                )
                logger.info(
                    "Loading %s on device=%s ...", self._settings.model_id, target_device
                )
                processor = AutoImageProcessor.from_pretrained(self._settings.model_id)
                model = SiglipForImageClassification.from_pretrained(self._settings.model_id)
                model.to(target_device)
                model.eval()

                self._torch = torch
                self._processor = processor
                self._model = model
                self._mode = "direct"
                self._device = target_device
                self._status_detail = f"Loaded {self._settings.model_id} on {target_device}."
                logger.info(self._status_detail)
            except Exception as exc:
                self._model = None
                self._processor = None
                self._mode = "error"
                self._device = "error"
                self._status_detail = f"Failed to load {self._settings.model_id}: {exc}"
                logger.exception("Failed to load SigLIP2 model")

    def analyze_image(self, image: Image.Image) -> XaiAnalysisResult:
        """Run SigLIP2 classification, gradient XAI, patch attribution, and occlusion sensitivity."""
        if not self.is_ready:
            raise ModelNotConfiguredError(self._status_detail)

        if self._mode == "zerogpu":
            return self._analyze_via_zerogpu(image)

        return run_siglip2_xai_and_occlusion(
            image=image,
            model=self._model,
            processor=self._processor,
            device=self._device,
            torch_mod=self._torch,
            occlusion_grid_size=self._settings.occlusion_grid_size,
        )

    def _predict_zerogpu_image(self, image: Image.Image) -> dict[str, Any]:
        import os
        import tempfile
        from gradio_client import handle_file

        tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".png")
        try:
            image.convert("RGB").save(tmp.name, format="PNG")
            tmp.close()
            return self._remote_client.predict(
                image_path=handle_file(tmp.name),
                api_name="/analyze_image",
            )
        finally:
            if not tmp.closed:
                tmp.close()
            if os.path.exists(tmp.name):
                os.unlink(tmp.name)

    def _analyze_via_zerogpu(self, image: Image.Image) -> XaiAnalysisResult:
        """Delegate image inference + XAI to the Hugging Face ZeroGPU Gradio Space."""
        try:
            result = self._predict_zerogpu_image(image)
        except Exception as exc:
            if "no_face_detected" not in str(exc).lower():
                raise
            # Tightly cropped faces often lack surrounding context for the Space's
            # face detector; pad with a neutral border and retry once.
            w, h = image.size
            pad_x = max(16, int(w * 0.35))
            pad_y = max(16, int(h * 0.35))
            padded = ImageOps.expand(
                image.convert("RGB"),
                border=(pad_x, pad_y, pad_x, pad_y),
                fill=(18, 18, 22),
            )
            result = self._predict_zerogpu_image(padded)

        top_patches = [
            PatchAttribution(
                rank=int(p["rank"]),
                patch_index=int(p["patch_index"]),
                attribution=float(p["attribution"]),
            )
            for p in result.get("top_patches", [])
        ]
        occlusion_regions = [
            OcclusionRegion(
                row=int(o["row"]),
                column=int(o["column"]),
                score_change=float(o["score_change"]),
                region_label=str(o.get("region_label", "")),
                occluded_score=float(o.get("occluded_score", 0.0)),
            )
            for o in result.get("occlusion_regions", [])
        ]

        predicted_label = str(result["predicted_label"])
        prob_real = float(result["prob_real"])
        prob_fake = float(result["prob_fake"])

        explanation = result.get("explanation") or build_technical_explanation(
            predicted_label=predicted_label,
            prob_real=prob_real,
            prob_fake=prob_fake,
            top_patches=top_patches,
            occlusion_regions=occlusion_regions,
        )
        if result.get("explanation_status") and not top_patches:
            explanation["attribution_summary"] = str(result["explanation_status"])

        raw_heatmap = result.get("heatmap_base64")
        raw_overlay = result.get("overlay_base64")

        return XaiAnalysisResult(
            predicted_index=int(result["predicted_index"]),
            predicted_label=predicted_label,
            prob_real=prob_real,
            prob_fake=prob_fake,
            confidence=float(result["confidence"]),
            score_margin=float(result["score_margin"]),
            heatmap_base64=str(raw_heatmap) if raw_heatmap else None,
            overlay_base64=str(raw_overlay) if raw_overlay else None,
            top_patches=top_patches,
            occlusion_regions=occlusion_regions,
            explanation=explanation,
            model_name=str(result["model_name"]) if result.get("model_name") else None,
        )


_siglip2_instance: Optional[Siglip2ModelAdapter] = None
_siglip2_lock = threading.Lock()


def get_siglip2_adapter(settings: Settings) -> Siglip2ModelAdapter:
    """Return the process-wide singleton Siglip2ModelAdapter instance."""
    global _siglip2_instance
    if _siglip2_instance is None:
        with _siglip2_lock:
            if _siglip2_instance is None:
                _siglip2_instance = Siglip2ModelAdapter(settings)
    return _siglip2_instance
