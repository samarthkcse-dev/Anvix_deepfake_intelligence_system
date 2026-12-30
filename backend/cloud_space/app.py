"""
ANVIX Cloud Inference Worker for Hugging Face Spaces (ZeroGPU).

Model: KoreaPeter/ms-eff-gcvit-deepfake-b0-ff-plus-plus
Computes real class probabilities + 3x3 Gaussian-blur Occlusion Sensitivity
heatmaps, overlay, and top sensitivity regions on cloud GPU.
"""

from __future__ import annotations

import base64
import io
import os
import tempfile
import traceback
from typing import Any

import gradio as gr
import numpy as np
import spaces
import torch
from huggingface_hub import login
from PIL import Image, ImageFilter, ImageOps
from transformers import pipeline


MODEL_NAME = "KoreaPeter/ms-eff-gcvit-deepfake-b0-ff-plus-plus"

_HF_TOKEN = (os.getenv("HF_TOKEN") or "").strip()
if _HF_TOKEN:
    try:
        login(token=_HF_TOKEN, add_to_git_credential=False)
    except Exception:
        pass

_PIPELINE = None


def get_classifier():
    global _PIPELINE

    if _PIPELINE is None:
        token = (os.getenv("HF_TOKEN") or "").strip() or None
        device = "cuda" if torch.cuda.is_available() else "cpu"
        _PIPELINE = pipeline(
            "image-classification",
            model=MODEL_NAME,
            trust_remote_code=True,
            token=token,
            device=device,
        )

    return _PIPELINE


def _jet_lut() -> np.ndarray:
    x = np.linspace(0.0, 1.0, 256, dtype=np.float32)
    r = np.clip(1.5 - np.abs(4.0 * x - 3.0), 0.0, 1.0)
    g = np.clip(1.5 - np.abs(4.0 * x - 2.0), 0.0, 1.0)
    b = np.clip(1.5 - np.abs(4.0 * x - 1.0), 0.0, 1.0)
    return (np.stack([r, g, b], axis=-1) * 255.0).astype(np.uint8)


_JET_LUT = _jet_lut()


def _encode_png_uri(img: Image.Image) -> str:
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


class NoFaceDetectedError(RuntimeError):
    """Raised when the face detector cannot locate a face in the image."""


def _pad_image_for_face_detection(img: Image.Image, pad_ratio: float = 0.35) -> Image.Image:
    """Add a neutral border around tightly cropped faces so face detectors have context."""
    w, h = img.size
    pad_x = max(16, int(w * pad_ratio))
    pad_y = max(16, int(h * pad_ratio))
    return ImageOps.expand(img, border=(pad_x, pad_y, pad_x, pad_y), fill=(18, 18, 22))


def _has_real_and_fake(raw_result: Any) -> bool:
    if isinstance(raw_result, dict):
        raw_result = [raw_result]
    if not isinstance(raw_result, list):
        return False
    labels = {
        str(item.get("label", "")).strip().lower()
        for item in raw_result
        if isinstance(item, dict)
    }
    return any("fake" in lbl for lbl in labels) and any("real" in lbl for lbl in labels)


def normalize_predictions(raw_result: Any) -> dict[str, float]:
    if isinstance(raw_result, dict):
        raw_result = [raw_result]

    scores = {}
    for item in raw_result:
        if not isinstance(item, dict):
            continue

        label = str(item.get("label", "")).strip().lower()
        score = float(item.get("score", 0.0))

        if "fake" in label:
            scores["fake"] = score
        elif "real" in label:
            scores["real"] = score

    if "fake" not in scores or "real" not in scores:
        labels = [
            str(item.get("label", "")).strip().lower()
            for item in raw_result
            if isinstance(item, dict)
        ]
        if any("no_face_detected" in lbl for lbl in labels):
            raise NoFaceDetectedError(
                "no_face_detected: No human face was detected in this image. "
                "Please upload an image containing a clearly visible face."
            )
        raise RuntimeError(
            "The model did not return both 'real' and 'fake' labels. "
            f"Raw output: {raw_result}"
        )

    total = scores["real"] + scores["fake"]
    if total > 0:
        scores["real"] /= total
        scores["fake"] /= total

    return scores


def _invoke_pipeline(
    classifier: Any,
    img: Image.Image,
    conf_thres: float,
    min_face_ratio: float,
) -> Any:
    with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as temp:
        temp_path = temp.name
    try:
        img.save(temp_path, format="JPEG", quality=95)
        return classifier(
            temp_path,
            margin_ratio=0.2,
            conf_thres=conf_thres,
            min_face_ratio=min_face_ratio,
            tta_hflip=0.0,
            top_k=2,
        )
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)


def _run_classifier_on_image(
    classifier: Any, img: Image.Image, allow_fallback: bool = True
) -> dict[str, float]:
    raw = _invoke_pipeline(classifier, img, conf_thres=0.35, min_face_ratio=0.005)
    if not _has_real_and_fake(raw) and allow_fallback:
        # Tightly cropped faces often lack surrounding context for the face detector;
        # pad the image and retry with a lower detection threshold.
        padded = _pad_image_for_face_detection(img, pad_ratio=0.35)
        raw = _invoke_pipeline(classifier, padded, conf_thres=0.15, min_face_ratio=0.001)
    return normalize_predictions(raw)


def _compute_occlusion_heatmap(
    classifier: Any,
    rgb_image: Image.Image,
    predicted_label: str,
    base_confidence: float,
    grid_size: int = 3,
) -> tuple[str, str, list[dict[str, Any]]]:
    """
    Compute a real 3x3 Gaussian-blur Occlusion Sensitivity map by measuring how much
    blurring each region reduces the predicted class probability.
    """
    arr = np.array(rgb_image)
    h, w = arr.shape[:2]
    blur_radius = max(12, min(h, w) // 10)
    blurred_arr = np.array(rgb_image.filter(ImageFilter.GaussianBlur(radius=blur_radius)))

    ch, cw = max(1, h // grid_size), max(1, w // grid_size)
    v_labels = ["Top", "Center", "Bottom"]
    h_labels = ["Left", "Center", "Right"]

    sensitivity_grid = np.zeros((grid_size, grid_size), dtype=np.float32)
    regions: list[dict[str, Any]] = []

    for r in range(grid_size):
        for c in range(grid_size):
            y1, y2 = r * ch, h if r == grid_size - 1 else (r + 1) * ch
            x1, x2 = c * cw, w if c == grid_size - 1 else (c + 1) * cw
            masked = arr.copy()
            masked[y1:y2, x1:x2] = blurred_arr[y1:y2, x1:x2]

            try:
                occ_scores = _run_classifier_on_image(
                    classifier, Image.fromarray(masked), allow_fallback=False
                )
                occ_prob = float(occ_scores[predicted_label])
            except Exception:
                occ_prob = base_confidence

            drop = max(0.0, base_confidence - occ_prob)
            sensitivity_grid[r, c] = drop
            regions.append(
                {
                    "row": r,
                    "column": c,
                    "region_label": f"{v_labels[r]} {h_labels[c]}",
                    "occluded_score": round(occ_prob, 4),
                    "score_change": round(base_confidence - occ_prob, 4),
                }
            )

    regions.sort(key=lambda x: x["score_change"], reverse=True)

    max_val = float(sensitivity_grid.max())
    norm_grid = sensitivity_grid / (max_val + 1e-8) if max_val > 0 else sensitivity_grid
    heat_small = Image.fromarray((np.clip(norm_grid, 0.0, 1.0) * 255).astype(np.uint8), mode="L")
    heat_up = np.array(heat_small.resize((w, h), Image.Resampling.BILINEAR), dtype=np.uint8)
    heat_rgb = Image.fromarray(_JET_LUT[heat_up], mode="RGB")
    overlay_img = Image.blend(rgb_image, heat_rgb, alpha=0.45)

    return _encode_png_uri(heat_rgb), _encode_png_uri(overlay_img), regions[:5]


@spaces.GPU(duration=30)
def analyze_image(image_path: str) -> dict:
    if not image_path or not os.path.exists(image_path):
        raise gr.Error("Please upload a valid image.")

    try:
        with Image.open(image_path) as source:
            rgb_image = source.convert("RGB")

        classifier = get_classifier()
        scores = _run_classifier_on_image(classifier, rgb_image)

        prob_real = float(scores["real"])
        prob_fake = float(scores["fake"])

        predicted_label = "fake" if prob_fake >= prob_real else "real"
        predicted_index = 1 if predicted_label == "fake" else 0
        confidence = max(prob_real, prob_fake)

        heatmap_b64, overlay_b64, occlusion_regions = _compute_occlusion_heatmap(
            classifier=classifier,
            rgb_image=rgb_image,
            predicted_label=predicted_label,
            base_confidence=confidence,
            grid_size=3,
        )

        return {
            "predicted_index": predicted_index,
            "predicted_label": predicted_label,
            "prob_real": prob_real,
            "prob_fake": prob_fake,
            "confidence": confidence,
            "score_margin": abs(prob_fake - prob_real),
            "heatmap_base64": heatmap_b64,
            "overlay_base64": overlay_b64,
            "top_patches": [],
            "occlusion_regions": occlusion_regions,
            "explanation_status": (
                "Prediction and 3x3 Gaussian-blur occlusion sensitivity heatmap completed."
            ),
            "model_name": MODEL_NAME,
        }

    except gr.Error:
        raise
    except NoFaceDetectedError as exc:
        raise gr.Error(str(exc))
    except Exception as exc:
        raise gr.Error(
            f"ANVIX inference failed: {type(exc).__name__}: {exc}\n{traceback.format_exc()}"
        )


demo = gr.Interface(
    fn=analyze_image,
    inputs=gr.Image(type="filepath", label="Upload an image"),
    outputs=gr.JSON(label="ANVIX Deepfake Detection Result"),
    api_name="analyze_image",
    title="ANVIX — Deepfake Image Detection",
    description=(
        "Cloud inference using MS-EffGCViT-B0 (FaceForensics++ checkpoint) "
        "with Occlusion Sensitivity Heatmaps."
    ),
)


if __name__ == "__main__":
    demo.queue().launch()
