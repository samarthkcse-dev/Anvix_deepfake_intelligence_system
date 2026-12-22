from __future__ import annotations

import logging
import math
import threading
from typing import Any, Optional

from PIL import Image

from app.core.config import Settings

logger = logging.getLogger(__name__)


class FaceAlignmentNotConfiguredError(RuntimeError):
    """Raised when RetinaFace face detection/alignment is required but unavailable."""


class NoFaceDetectedError(RuntimeError):
    """Raised when RetinaFace detects no face in the submitted media."""


class RetinaFaceAligner:
    """
    RetinaFace-based face detection and landmark alignment service.

    Detects the primary (largest) face, aligns it using eye landmarks, and crops
    with the configured scale factor (default 1.3x) prior to GenD preprocessing.
    """

    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._lock = threading.Lock()
        self._retinaface: Any = None
        self._cv2: Any = None
        self._np: Any = None
        self._status_detail: str = "RetinaFace face aligner has not been initialized."

    @property
    def is_ready(self) -> bool:
        return self._retinaface is not None and self._cv2 is not None and self._np is not None

    @property
    def status_detail(self) -> str:
        return self._status_detail

    def load(self) -> None:
        """Initialize RetinaFace, OpenCV, and NumPy once at startup."""
        with self._lock:
            if self.is_ready:
                return

            if not self._settings.enable_model:
                self._status_detail = (
                    "RetinaFace alignment is standby while ANVIX_ENABLE_MODEL=false."
                )
                return

            try:
                import cv2
                import numpy as np
                from retinaface import RetinaFace
            except ImportError as exc:
                self._retinaface = None
                self._cv2 = None
                self._np = None
                self._status_detail = (
                    f"RetinaFace face alignment dependencies missing ({exc}). "
                    "Install retina-face, opencv-python-headless, and numpy."
                )
                logger.warning(self._status_detail)
                return

            self._cv2 = cv2
            self._np = np
            self._retinaface = RetinaFace
            self._status_detail = "RetinaFace face detector and aligner ready."
            logger.info(self._status_detail)

    def align_face(self, image: Image.Image) -> Image.Image:
        """
        Detect the largest face via RetinaFace, align by eye landmarks, and crop
        with `face_crop_scale` (1.3x) margin. Never falls back to generic resizing.
        """
        if not self.is_ready:
            raise FaceAlignmentNotConfiguredError(self._status_detail)

        cv2 = self._cv2
        np = self._np

        rgb = np.array(image.convert("RGB"))
        bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)

        faces = self._retinaface.detect_faces(bgr)
        if not isinstance(faces, dict) or not faces:
            raise NoFaceDetectedError("No face detected in the submitted image/frame.")

        # Select the largest detected face by bounding-box area
        best_face = max(
            faces.values(),
            key=lambda f: max(0, f["facial_area"][2] - f["facial_area"][0])
            * max(0, f["facial_area"][3] - f["facial_area"][1]),
        )

        x1, y1, x2, y2 = best_face["facial_area"]
        landmarks = best_face.get("landmarks", {})
        left_eye = landmarks.get("left_eye")
        right_eye = landmarks.get("right_eye")

        h, w = rgb.shape[:2]
        aligned_rgb = rgb

        # Rotate around face center to level the inter-ocular line
        if left_eye is not None and right_eye is not None:
            dx = float(right_eye[0]) - float(left_eye[0])
            dy = float(right_eye[1]) - float(left_eye[1])
            angle_deg = math.degrees(math.atan2(dy, dx))
            cx = (float(x1) + float(x2)) / 2.0
            cy = (float(y1) + float(y2)) / 2.0
            rot_mat = cv2.getRotationMatrix2D((cx, cy), angle_deg, 1.0)
            aligned_rgb = cv2.warpAffine(
                rgb,
                rot_mat,
                (w, h),
                flags=cv2.INTER_CUBIC,
                borderMode=cv2.BORDER_REPLICATE,
            )

        # Expand bounding box by configured scale (1.3x) and crop square region
        box_w = max(1.0, float(x2 - x1))
        box_h = max(1.0, float(y2 - y1))
        side = max(box_w, box_h) * self._settings.face_crop_scale
        cx = (float(x1) + float(x2)) / 2.0
        cy = (float(y1) + float(y2)) / 2.0

        crop_x1 = max(0, int(round(cx - side / 2.0)))
        crop_y1 = max(0, int(round(cy - side / 2.0)))
        crop_x2 = min(w, int(round(cx + side / 2.0)))
        crop_y2 = min(h, int(round(cy + side / 2.0)))

        if crop_x2 <= crop_x1 or crop_y2 <= crop_y1:
            raise NoFaceDetectedError("Detected face region produced an invalid crop.")

        cropped = aligned_rgb[crop_y1:crop_y2, crop_x1:crop_x2]
        return Image.fromarray(cropped)


_aligner_instance: Optional[RetinaFaceAligner] = None
_aligner_lock = threading.Lock()


def get_face_aligner(settings: Settings) -> RetinaFaceAligner:
    """Return the process-wide singleton RetinaFaceAligner instance."""
    global _aligner_instance
    if _aligner_instance is None:
        with _aligner_lock:
            if _aligner_instance is None:
                _aligner_instance = RetinaFaceAligner(settings)
    return _aligner_instance
