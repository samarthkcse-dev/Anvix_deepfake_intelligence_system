from __future__ import annotations

import logging
import sys
import threading
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Optional

from PIL import Image

from app.core.config import Settings

logger = logging.getLogger(__name__)

# Verified official GenD PE Large class mapping
CLASS_MAPPING: dict[str, str] = {"0": "REAL", "1": "FAKE"}


@dataclass(frozen=True)
class ModelPrediction:
    """Raw probability output from the GenD PE Large model (0=REAL, 1=FAKE)."""

    prob_real: float
    prob_fake: float


class ModelNotConfiguredError(RuntimeError):
    """Raised when inference is requested before GenD PE Large is configured."""


class GenDModelAdapter:
    """
    Dedicated adapter for the official `yermandy/GenD_PE_L` deepfake detector.

    Uses the official repository loader:
        from src.hf.modeling_gend import GenD
        model = GenD.from_pretrained("yermandy/GenD_PE_L")

    Loaded once at application startup and reused across requests.
    """

    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._lock = threading.Lock()
        self._model: Any = None
        self._torch: Any = None
        self._device: str = "uninitialized"
        self._status_detail: str = (
            "GenD PE Large model loading is disabled (ANVIX_ENABLE_MODEL=false)."
        )

    @property
    def is_ready(self) -> bool:
        return self._model is not None

    @property
    def model_id(self) -> str:
        return self._settings.model_id

    @property
    def device(self) -> str:
        return self._device

    @property
    def status_detail(self) -> str:
        return self._status_detail

    def _ensure_repo_on_sys_path(self) -> None:
        repo_path = self._settings.gend_repo_path.strip()
        if not repo_path:
            return
        resolved = str(Path(repo_path).resolve())
        if resolved not in sys.path:
            sys.path.insert(0, resolved)

    def load(self) -> None:
        """Attempt to load `yermandy/GenD_PE_L` once into memory via `src.hf.modeling_gend.GenD`."""
        with self._lock:
            if self._model is not None:
                return

            if not self._settings.enable_model:
                self._device = "disabled"
                self._status_detail = (
                    "GenD PE Large inference is disabled. Set ANVIX_ENABLE_MODEL=true, "
                    "configure ANVIX_GEND_REPO_PATH (for src.hf.modeling_gend.GenD), "
                    "and install torch, transformers, timm, and retina-face."
                )
                logger.info(self._status_detail)
                return

            self._ensure_repo_on_sys_path()

            try:
                import torch
                from src.hf.modeling_gend import GenD
            except ImportError as exc:
                self._device = "unavailable"
                self._status_detail = (
                    f"Missing GenD dependencies ({exc}). "
                    "Ensure torch, transformers, timm, and the official yermandy/deepfake-detection "
                    "repository (src.hf.modeling_gend.GenD via ANVIX_GEND_REPO_PATH) are installed."
                )
                logger.warning(self._status_detail)
                return

            try:
                target_device = self._resolve_device(torch)
                logger.info(
                    "Loading %s via GenD.from_pretrained on device=%s ...",
                    self._settings.model_id,
                    target_device,
                )
                model = GenD.from_pretrained(self._settings.model_id)
                model.to(target_device)
                model.eval()

                self._torch = torch
                self._model = model
                self._device = target_device
                self._status_detail = f"Loaded {self._settings.model_id} on {target_device}."
                logger.info(self._status_detail)
            except Exception as exc:
                self._model = None
                self._device = "error"
                self._status_detail = (
                    f"Failed to load {self._settings.model_id} via GenD.from_pretrained: {exc}"
                )
                logger.exception("Failed to load GenD_PE_L model")

    def _resolve_device(self, torch: Any) -> str:
        requested = self._settings.model_device.strip().lower()
        if requested != "auto":
            return requested
        return "cuda" if torch.cuda.is_available() else "cpu"

    def predict_images(self, images: list[Image.Image]) -> list[ModelPrediction]:
        """
        Run batch inference over aligned RGB face images using the official
        `model.feature_extractor.preprocess(img)` -> `model(tensors)` -> `softmax(dim=-1)` pipeline.
        Class mapping: index 0 = REAL, index 1 = FAKE.
        """
        if not self.is_ready or self._torch is None:
            raise ModelNotConfiguredError(self._status_detail)

        if not images:
            return []

        torch = self._torch
        rgb_images = [img.convert("RGB") for img in images]

        with torch.no_grad():
            tensors = torch.stack(
                [self._model.feature_extractor.preprocess(img) for img in rgb_images]
            ).to(self._device)
            logits = self._model(tensors)
            probs = logits.softmax(dim=-1).detach().cpu().tolist()

        predictions: list[ModelPrediction] = []
        for row in probs:
            if len(row) < 2:
                raise RuntimeError(
                    f"Unexpected GenD output shape; expected 2 logits [REAL, FAKE], got {len(row)}."
                )
            prob_real = float(row[0])  # index 0 = REAL
            prob_fake = float(row[1])  # index 1 = FAKE
            predictions.append(ModelPrediction(prob_real=prob_real, prob_fake=prob_fake))
        return predictions


_adapter_instance: Optional[GenDModelAdapter] = None
_adapter_lock = threading.Lock()


def get_gend_adapter(settings: Settings) -> GenDModelAdapter:
    """Return the process-wide singleton GenDModelAdapter instance."""
    global _adapter_instance
    if _adapter_instance is None:
        with _adapter_lock:
            if _adapter_instance is None:
                _adapter_instance = GenDModelAdapter(settings)
    return _adapter_instance
