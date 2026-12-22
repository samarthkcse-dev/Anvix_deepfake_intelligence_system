from __future__ import annotations

import base64
import io
from dataclasses import dataclass
from typing import Any

import numpy as np
from PIL import Image, ImageFilter


def _jet_colormap_lut() -> np.ndarray:
    """
    Build a 256x3 uint8 Jet colormap lookup table without requiring matplotlib.
    """
    x = np.linspace(0.0, 1.0, 256, dtype=np.float32)
    r = np.clip(1.5 - np.abs(4.0 * x - 3.0), 0.0, 1.0)
    g = np.clip(1.5 - np.abs(4.0 * x - 2.0), 0.0, 1.0)
    b = np.clip(1.5 - np.abs(4.0 * x - 1.0), 0.0, 1.0)
    return (np.stack([r, g, b], axis=-1) * 255.0).astype(np.uint8)


_JET_LUT = _jet_colormap_lut()


def _encode_png_data_uri(img: Image.Image) -> str:
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{b64}"


def render_heatmap_and_overlay(
    image: Image.Image,
    heatmap: np.ndarray,
    alpha: float = 0.45,
) -> tuple[str, str]:
    """
    Render the Jet attribution heatmap and alpha-blended overlay as PNG data URIs
    matching the Colab notebook's `display_xai` visualization (alpha=0.45).
    """
    norm = np.clip(heatmap, 0.0, 1.0)
    indices = (norm * 255.0).astype(np.uint8)
    heat_rgb = _JET_LUT[indices]
    heat_img = Image.fromarray(heat_rgb, mode="RGB")

    base_rgb = image.convert("RGB")
    if heat_img.size != base_rgb.size:
        heat_img = heat_img.resize(base_rgb.size, Image.Resampling.BILINEAR)

    overlay_img = Image.blend(base_rgb, heat_img, alpha=alpha)
    return _encode_png_data_uri(heat_img), _encode_png_data_uri(overlay_img)


@dataclass(frozen=True)
class PatchAttribution:
    rank: int
    patch_index: int
    attribution: float


@dataclass(frozen=True)
class OcclusionRegion:
    row: int
    column: int
    score_change: float
    region_label: str = ""
    occluded_score: float = 0.0


@dataclass(frozen=True)
class XaiAnalysisResult:
    predicted_index: int
    predicted_label: str
    prob_real: float
    prob_fake: float
    confidence: float
    score_margin: float
    heatmap_base64: str | None
    overlay_base64: str | None
    top_patches: list[PatchAttribution]
    occlusion_regions: list[OcclusionRegion]
    explanation: dict[str, Any]
    model_name: str | None = None


def _resolve_label_indices(id2label: dict[Any, Any]) -> tuple[int, int]:
    """Dynamically resolve real and fake class indices from model.config.id2label."""
    fake_idx = next(
        (int(i) for i, label in id2label.items() if "fake" in str(label).lower()),
        1,
    )
    real_idx = next(
        (int(i) for i, label in id2label.items() if "real" in str(label).lower()),
        0,
    )
    return real_idx, fake_idx


def build_technical_explanation(
    predicted_label: str,
    prob_real: float,
    prob_fake: float,
    top_patches: list[PatchAttribution],
    occlusion_regions: list[OcclusionRegion],
) -> dict[str, Any]:
    """
    Build the structured ANVIX Technical AI Explanation matching Cell 33 of the
    Colab notebook, without claiming forensic certainty.
    """
    fake_pct = round(prob_fake * 100.0, 4)
    real_pct = round(prob_real * 100.0, 4)
    margin = round(abs(fake_pct - real_pct), 4)
    is_fake = "fake" in predicted_label.lower()

    decision_analysis = (
        "The classifier assigned a higher output score to the Fake class. "
        "The learned visual representation was more consistent with the Fake class than the Real class."
        if is_fake
        else "The classifier assigned a higher output score to the Real class. "
        "The learned visual representation was more consistent with the Real class than the Fake class."
    )

    attribution_summary = (
        "Top contributing patch indices ranked by gradient-based attribution (Grad-CAM on last vision encoder layer)."
        if top_patches
        else "Attribution map not available."
    )

    if occlusion_regions:
        top_occ = occlusion_regions[0]
        if top_occ.score_change > 0.01:
            occlusion_summary = (
                f"Occluding {top_occ.region_label or f'Grid ({top_occ.row}, {top_occ.column})'} "
                f"reduced the {predicted_label.upper()} confidence by "
                f"{top_occ.score_change * 100:.2f} percentage points, indicating localized sensitivity."
            )
        else:
            occlusion_summary = (
                f"No single occluded region reduced {predicted_label.upper()} confidence by more than 1.0 percentage point; "
                "the model's sensitivity is distributed across multiple regions."
            )
    else:
        occlusion_summary = "Occlusion sensitivity analysis not available."

    return {
        "classification_result": {
            "predicted_class": predicted_label.upper(),
            "fake_score_pct": fake_pct,
            "real_score_pct": real_pct,
            "score_margin_pct": margin,
        },
        "decision_analysis": decision_analysis,
        "attribution_summary": attribution_summary,
        "occlusion_summary": occlusion_summary,
        "technical_interpretation": (
            "The classification is based on the model's learned visual representations and output scores. "
            "Attribution and occlusion analysis describe model sensitivity, not independently verified manipulation."
        ),
        "forensic_limitation": (
            "Model confidence is not equivalent to calibrated probability or forensic certainty. "
            "This result should be treated as AI-assisted screening, not definitive proof of authenticity."
        ),
    }


def run_siglip2_xai_and_occlusion(
    image: Image.Image,
    model: Any,
    processor: Any,
    device: str,
    torch_mod: Any,
    occlusion_grid_size: int = 4,
) -> XaiAnalysisResult:
    """
    Execute the exact Colab SigLIP2 inference + gradient-based XAI (last vision encoder layer)
    + grid-based occlusion sensitivity analysis.
    """
    import torch.nn.functional as F

    rgb_image = image.convert("RGB")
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

        with torch_mod.enable_grad():
            outputs = model(**inputs)
            logits = outputs.logits
            predicted_index = int(logits.argmax(dim=1).item())
            score = logits[0, predicted_index]
            score.backward()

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
            PatchAttribution(
                rank=rank,
                patch_index=int(idx),
                attribution=round(float(patch_norm[idx]), 4),
            )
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

        probabilities = torch_mod.softmax(logits.detach().float(), dim=1)[0].cpu().numpy()
    finally:
        handle.remove()
        model.zero_grad(set_to_none=True)

    id2label = getattr(model.config, "id2label", {0: "Real", 1: "Fake"})
    real_idx, fake_idx = _resolve_label_indices(id2label)
    predicted_label = str(id2label[predicted_index])
    prob_real = float(probabilities[real_idx])
    prob_fake = float(probabilities[fake_idx])
    confidence = float(probabilities[predicted_index])
    score_margin = abs(prob_fake - prob_real)

    # Grid-based Occlusion Sensitivity (batched inference on predicted class)
    occlusion_regions = _compute_occlusion_sensitivity(
        image=rgb_image,
        base_target_prob=confidence,
        target_idx=predicted_index,
        model=model,
        processor=processor,
        device=device,
        torch_mod=torch_mod,
        grid_size=occlusion_grid_size,
    )

    heatmap_b64, overlay_b64 = render_heatmap_and_overlay(rgb_image, heatmap, alpha=0.45)

    explanation = build_technical_explanation(
        predicted_label=predicted_label,
        prob_real=prob_real,
        prob_fake=prob_fake,
        top_patches=top_patches,
        occlusion_regions=occlusion_regions,
    )

    return XaiAnalysisResult(
        predicted_index=predicted_index,
        predicted_label=predicted_label,
        prob_real=prob_real,
        prob_fake=prob_fake,
        confidence=confidence,
        score_margin=score_margin,
        heatmap_base64=heatmap_b64,
        overlay_base64=overlay_b64,
        top_patches=top_patches,
        occlusion_regions=occlusion_regions,
        explanation=explanation,
    )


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
    torch_mod: Any,
    grid_size: int = 4,
) -> list[OcclusionRegion]:
    """
    Occlude each (row, column) cell in a `grid_size x grid_size` grid using Gaussian blur
    (avoiding artificial gray-box edges) and measure `score_change = base_target_prob - occ_target_prob`
    for the predicted class. Positive score_change indicates the region supported the prediction.
    """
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

    with torch_mod.no_grad():
        outputs = model(**inputs)
        probs = torch_mod.softmax(outputs.logits.float(), dim=1).cpu().numpy()

    regions: list[OcclusionRegion] = []
    for (r, c), row_probs in zip(coords, probs):
        occ_prob = float(row_probs[target_idx])
        score_change = round(base_target_prob - occ_prob, 4)
        regions.append(
            OcclusionRegion(
                row=r,
                column=c,
                score_change=score_change,
                region_label=_grid_region_label(r, c, grid_size),
                occluded_score=round(occ_prob, 4),
            )
        )

    regions.sort(key=lambda item: item.score_change, reverse=True)
    return regions[:5]
