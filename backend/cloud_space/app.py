"""
ANVIX Cloud Inference Worker for Hugging Face Spaces (ZeroGPU).

Model: prithivMLmods/Deepfake-Detect-Siglip2
Runs full-image deepfake classification (no face-detector gate),
gradient-based vision-encoder XAI heatmaps + top patches,
and batched 4x4 Gaussian-blur Occlusion Sensitivity on cloud GPU.
"""

from __future__ import annotations

import base64
import io
import os
import traceback
from typing import Any

import gradio as gr
import numpy as np
import spaces
import torch
import torch.nn.functional as F
from huggingface_hub import login
from PIL import Image, ImageFilter
from transformers import AutoImageProcessor, SiglipForImageClassification


MODEL_NAME = "prithivMLmods/Deepfake-Detect-Siglip2"

_HF_TOKEN = (os.getenv("HF_TOKEN") or "").strip()
if _HF_TOKEN:
    try:
        login(token=_HF_TOKEN, add_to_git_credential=False)
    except Exception:
        pass

_MODEL = None
_PROCESSOR = None


def get_model_and_processor():
    global _MODEL, _PROCESSOR

    if _MODEL is None or _PROCESSOR is None:
        token = (os.getenv("HF_TOKEN") or "").strip() or None
        device = "cuda" if torch.cuda.is_available() else "cpu"
        _PROCESSOR = AutoImageProcessor.from_pretrained(MODEL_NAME, token=token)
        _MODEL = SiglipForImageClassification.from_pretrained(MODEL_NAME, token=token)
        _MODEL.to(device)
        _MODEL.eval()

    return _MODEL, _PROCESSOR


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


def _render_heatmap_and_overlay(
    image: Image.Image,
    heatmap: np.ndarray,
    alpha: float = 0.45,
) -> tuple[str, str]:
    norm = np.clip(heatmap, 0.0, 1.0)
    indices = (norm * 255.0).astype(np.uint8)
    heat_img = Image.fromarray(_JET_LUT[indices], mode="RGB")

    base_rgb = image.convert("RGB")
    if heat_img.size != base_rgb.size:
        heat_img = heat_img.resize(base_rgb.size, Image.Resampling.BILINEAR)

    overlay_img = Image.blend(base_rgb, heat_img, alpha=alpha)
    return _encode_png_uri(heat_img), _encode_png_uri(overlay_img)


def _resolve_label_indices(id2label: dict[Any, Any]) -> tuple[int, int]:
    fake_idx = next(
        (int(i) for i, label in id2label.items() if "fake" in str(label).lower()),
        1,
    )
    real_idx = next(
        (int(i) for i, label in id2label.items() if "real" in str(label).lower()),
        0,
    )
    return real_idx, fake_idx


def _grid_region_label(row: int, col: int, grid_size: int) -> str:
    v_labels = (
        ["Top", "Upper-Mid", "Lower-Mid", "Bottom"]
        if grid_size == 4
        else [f"Row {i}" for i in range(grid_size)]
    )
    h_labels = (
        ["Left", "Center-Left", "Center-Right", "Right"]
        if grid_size == 4
        else [f"Col {i}" for i in range(grid_size)]
    )
    v = v_labels[row] if row < len(v_labels) else f"Row {row}"
    h = h_labels[col] if col < len(h_labels) else f"Col {col}"
    return f"{v} {h}"


def _compute_occlusion_sensitivity(
    image: Image.Image,
    base_target_prob: float,
    target_idx: int,
    model: Any,
    processor: Any,
    device: str,
    grid_size: int = 4,
) -> list[dict[str, Any]]:
    rgb_img = image.convert("RGB")
    arr = np.array(rgb_img)
    h, w = arr.shape[:2]
    blur_radius = max(12, min(h, w) // 12)
    blurred_arr = np.array(rgb_img.filter(ImageFilter.GaussianBlur(radius=blur_radius)))

    cell_h = max(1, h // grid_size)
    cell_w = max(1, w // grid_size)

    occluded_images: list[Image.Image] = []
    coords: list[tuple[int, int]] = []

    for r in range(grid_size):
        for c in range(grid_size):
            y1 = r * cell_h
            y2 = h if r == grid_size - 1 else (r + 1) * cell_h
            x1 = c * cell_w
            x2 = w if c == grid_size - 1 else (c + 1) * cell_w

            masked = arr.copy()
            masked[y1:y2, x1:x2] = blurred_arr[y1:y2, x1:x2]
            occluded_images.append(Image.fromarray(masked))
            coords.append((r, c))

    inputs = processor(images=occluded_images, return_tensors="pt")
    inputs = {k: v.to(device) for k, v in inputs.items()}

    with torch.no_grad():
        outputs = model(**inputs)
        probs = torch.softmax(outputs.logits.float(), dim=1).cpu().numpy()

    regions: list[dict[str, Any]] = []
    for (r, c), row_probs in zip(coords, probs):
        occ_prob = float(row_probs[target_idx])
        regions.append(
            {
                "row": r,
                "column": c,
                "region_label": _grid_region_label(r, c, grid_size),
                "occluded_score": round(occ_prob, 4),
                "score_change": round(base_target_prob - occ_prob, 4),
            }
        )

    regions.sort(key=lambda item: item["score_change"], reverse=True)
    return regions[:5]


@spaces.GPU(duration=25)
def analyze_image(image_path: str) -> dict:
    if not image_path or not os.path.exists(image_path):
        raise gr.Error("Please upload a valid image.")

    try:
        with Image.open(image_path) as source:
            rgb_image = source.convert("RGB")

        model, processor = get_model_and_processor()
        device = str(next(model.parameters()).device)
        model.eval()

        captured: dict[str, Any] = {}
        target_layer = model.vision_model.encoder.layers[-1]

        def forward_hook(module: Any, inputs: Any, output: Any) -> None:
            activation = output[0] if isinstance(output, tuple) else output
            captured["activation"] = activation
            activation.register_hook(lambda grad: captured.update({"gradient": grad}))

        handle = target_layer.register_forward_hook(forward_hook)
        try:
            inputs = processor(images=rgb_image, return_tensors="pt")
            inputs = {k: v.to(device) for k, v in inputs.items()}

            model.zero_grad(set_to_none=True)
            with torch.enable_grad():
                outputs = model(**inputs)
                logits = outputs.logits
                predicted_index = int(logits.argmax(dim=1).item())
                logits[0, predicted_index].backward()

            activation = captured["activation"].detach()[0]
            gradient = captured["gradient"].detach()[0]

            weights = gradient.mean(dim=0)
            cam = F.relu((activation * weights).sum(dim=-1))

            token_count = int(cam.shape[0])
            grid_size = int(token_count**0.5)
            if grid_size * grid_size != token_count:
                grid_size = int((token_count - 1) ** 0.5)
                if grid_size * grid_size == token_count - 1:
                    cam = cam[1:]
                else:
                    raise ValueError(f"Unexpected SigLIP2 vision token count: {token_count}")

            patch_scores = cam.detach().cpu().numpy().astype(np.float32)
            patch_min = float(patch_scores.min())
            patch_max = float(patch_scores.max())
            patch_norm = (patch_scores - patch_min) / (patch_max - patch_min + 1e-8)

            top_idx = np.argsort(patch_norm)[::-1][:5]
            top_patches = [
                {
                    "rank": rank,
                    "patch_index": int(idx),
                    "attribution": round(float(patch_norm[idx]), 4),
                }
                for rank, idx in enumerate(top_idx, 1)
            ]

            cam_2d = cam.reshape(1, 1, grid_size, grid_size)
            cam_2d = cam_2d - cam_2d.min()
            cam_2d = cam_2d / (cam_2d.max() + 1e-8)
            cam_resized = F.interpolate(
                cam_2d,
                size=(rgb_image.height, rgb_image.width),
                mode="bilinear",
                align_corners=False,
            )
            heatmap = cam_resized[0, 0].cpu().numpy()
            probabilities = torch.softmax(logits.detach().float(), dim=1)[0].cpu().numpy()
        finally:
            handle.remove()
            model.zero_grad(set_to_none=True)

        id2label = getattr(model.config, "id2label", {0: "Real", 1: "Fake"})
        real_idx, fake_idx = _resolve_label_indices(id2label)
        predicted_label = str(id2label[predicted_index])
        prob_real = float(probabilities[real_idx])
        prob_fake = float(probabilities[fake_idx])
        confidence = float(probabilities[predicted_index])

        heatmap_b64, overlay_b64 = _render_heatmap_and_overlay(rgb_image, heatmap, alpha=0.45)
        occlusion_regions = _compute_occlusion_sensitivity(
            image=rgb_image,
            base_target_prob=confidence,
            target_idx=predicted_index,
            model=model,
            processor=processor,
            device=device,
            grid_size=4,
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
            "top_patches": top_patches,
            "occlusion_regions": occlusion_regions,
            "explanation_status": (
                "SigLIP2 gradient attribution and 4x4 Gaussian-blur occlusion sensitivity completed."
            ),
            "model_name": MODEL_NAME,
        }

    except gr.Error:
        raise
    except Exception as exc:
        raise gr.Error(
            f"ANVIX inference failed: {type(exc).__name__}: {exc}\n{traceback.format_exc()}"
        )


demo = gr.Interface(
    fn=analyze_image,
    inputs=gr.Image(type="filepath", label="Upload an image"),
    outputs=gr.JSON(label="ANVIX Deepfake Detection Result"),
    api_name="analyze_image",
    title="ANVIX — Deepfake Image Detection (SigLIP2 + XAI)",
    description=(
        "Cloud inference using prithivMLmods/Deepfake-Detect-Siglip2 with "
        "gradient attribution heatmaps and 4x4 occlusion sensitivity."
    ),
)


if __name__ == "__main__":
    demo.queue().launch()
