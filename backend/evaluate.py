"""
Evaluate ANVIX's active deepfake detection model (Siglip2ModelAdapter) on a labeled
image dataset (default: 80 balanced images from ComplexDataLab/OpenFakeTiny core/test).

Usage (from backend/):
    python evaluate.py
    python evaluate.py --samples 80 --dataset ComplexDataLab/OpenFakeTiny
    python evaluate.py --dataset-dir path/to/folder_with_real_and_fake_subfolders
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import statistics
import sys
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

import httpx
from PIL import Image

BACKEND_DIR = Path(__file__).resolve().parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import Settings  # noqa: E402
from app.models.siglip2_adapter import Siglip2ModelAdapter  # noqa: E402
from app.services.detection_service import _classify_fake_probability  # noqa: E402


@dataclass
class EvalSample:
    sample_id: str
    true_label: str  # "real" or "fake"
    source_model: str
    image: Image.Image


def _fetch_class_samples(
    client: httpx.Client,
    dataset: str,
    config: str,
    split: str,
    start_offset: int,
    target_label: str,
    target_count: int,
    label_map: dict[int, str],
) -> list[EvalSample]:
    """Scan rows starting at `start_offset` until `target_count` samples of `target_label` are collected."""
    collected: list[EvalSample] = []
    offset = max(0, start_offset)
    page_size = 100

    while len(collected) < target_count:
        url = (
            f"https://datasets-server.huggingface.co/rows"
            f"?dataset={dataset}&config={config}&split={split}"
            f"&offset={offset}&length={page_size}"
        )
        resp = client.get(url)
        resp.raise_for_status()
        payload = resp.json()
        rows = payload.get("rows", [])
        if not rows:
            break

        # Update label_map from features if ClassLabel is used
        for feat in payload.get("features", []):
            if feat.get("name") == "label" and isinstance(feat.get("type"), dict):
                names = feat["type"].get("names")
                if isinstance(names, list):
                    for idx_i, name in enumerate(names):
                        label_map[idx_i] = str(name).strip().lower()

        for entry in rows:
            row = entry.get("row", {})
            raw_val = row.get("label")
            if isinstance(raw_val, int) and raw_val in label_map:
                raw_label = label_map[raw_val]
            else:
                raw_label = str(raw_val).strip().lower()

            if raw_label != target_label:
                continue

            img_info = row.get("image")
            img_url = img_info.get("src") if isinstance(img_info, dict) else None
            if not img_url:
                continue

            img_resp = client.get(img_url)
            if img_resp.status_code != 200:
                continue

            try:
                pil_img = Image.open(io.BytesIO(img_resp.content)).convert("RGB")
            except Exception:
                continue

            collected.append(
                EvalSample(
                    sample_id=f"{split}_{entry.get('row_idx', offset)}",
                    true_label=raw_label,
                    source_model=str(row.get("model", dataset.split("/")[-1])),
                    image=pil_img,
                )
            )
            if len(collected) >= target_count:
                break

        offset += len(rows)

    return collected


def iter_hf_balanced_samples(
    dataset: str,
    config: str,
    split: str,
    total_samples: int,
    hf_token: str = "",
) -> list[EvalSample]:
    """Fetch a balanced (50% real, 50% fake) sample slice via Hugging Face Datasets Server."""
    target_per_class = total_samples // 2
    headers = {"Authorization": f"Bearer {hf_token}"} if hf_token else {}
    label_map: dict[int, str] = {}

    with httpx.Client(timeout=30.0, follow_redirects=True, headers=headers) as client:
        # Query split size so we can sample from both ends if classes are sorted
        num_rows = 0
        size_resp = client.get(f"https://datasets-server.huggingface.co/size?dataset={dataset}")
        if size_resp.status_code == 200:
            for sp in size_resp.json().get("size", {}).get("splits", []):
                if sp.get("config") == config and sp.get("split") == split:
                    num_rows = int(sp.get("num_rows", 0))
                    break

        fake_samples = _fetch_class_samples(
            client, dataset, config, split, 0, "fake", target_per_class, label_map
        )
        # Try near the end first if dataset is sorted by label, else fall back to 0
        real_start = max(0, num_rows - max(target_per_class * 3, 200)) if num_rows else 0
        real_samples = _fetch_class_samples(
            client, dataset, config, split, real_start, "real", target_per_class, label_map
        )
        if len(real_samples) < target_per_class and real_start > 0:
            real_samples = _fetch_class_samples(
                client, dataset, config, split, 0, "real", target_per_class, label_map
            )

    # Interleave real and fake samples
    combined: list[EvalSample] = []
    for i in range(max(len(real_samples), len(fake_samples))):
        if i < len(real_samples):
            combined.append(real_samples[i])
        if i < len(fake_samples):
            combined.append(fake_samples[i])
    return combined[:total_samples]


def iter_local_samples(dataset_dir: Path, max_samples: int) -> list[EvalSample]:
    """Load samples from a local directory containing `real/` and `fake/` subfolders."""
    exts = {".jpg", ".jpeg", ".png", ".webp"}
    samples: list[EvalSample] = []
    for label in ("real", "fake"):
        folder = dataset_dir / label
        if not folder.is_dir():
            continue
        for path in sorted(folder.rglob("*")):
            if path.suffix.lower() not in exts:
                continue
            try:
                pil_img = Image.open(path).convert("RGB")
            except Exception:
                continue
            samples.append(
                EvalSample(
                    sample_id=path.name,
                    true_label=label,
                    source_model="local",
                    image=pil_img,
                )
            )
            if len(samples) >= max_samples:
                return samples
    return samples


def compute_roc_auc(y_true: list[int], y_scores: list[float]) -> float | None:
    """Compute ROC-AUC via exact rank-sum (Mann-Whitney U) without external dependencies."""
    pos = [s for y, s in zip(y_true, y_scores) if y == 1]
    neg = [s for y, s in zip(y_true, y_scores) if y == 0]
    if not pos or not neg:
        return None

    wins = 0.0
    for p in pos:
        for n in neg:
            if p > n:
                wins += 1.0
            elif p == n:
                wins += 0.5
    return wins / (len(pos) * len(neg))


def compute_binary_metrics(y_true: list[int], y_scores: list[float], threshold: float = 0.5) -> dict:
    tp = fp = tn = fn = 0
    for y, score in zip(y_true, y_scores):
        pred = 1 if score >= threshold else 0
        if y == 1 and pred == 1:
            tp += 1
        elif y == 0 and pred == 1:
            fp += 1
        elif y == 0 and pred == 0:
            tn += 1
        else:
            fn += 1

    total = len(y_true)
    accuracy = (tp + tn) / total if total else 0.0
    precision = tp / (tp + fp) if (tp + fp) else 0.0
    recall = tp / (tp + fn) if (tp + fn) else 0.0
    specificity = tn / (tn + fp) if (tn + fp) else 0.0
    f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) else 0.0
    roc_auc = compute_roc_auc(y_true, y_scores)

    return {
        "threshold": threshold,
        "total": total,
        "tp": tp,
        "fp": fp,
        "tn": tn,
        "fn": fn,
        "accuracy": round(accuracy, 4),
        "precision_fake": round(precision, 4),
        "recall_fake": round(recall, 4),
        "specificity_real": round(specificity, 4),
        "f1_fake": round(f1, 4),
        "roc_auc": round(roc_auc, 4) if roc_auc is not None else None,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Evaluate ANVIX deepfake model on a sample dataset.")
    parser.add_argument("--dataset", default="Thien0103/DeepFake_Extracted_Face_Images", help="Hugging Face dataset ID.")
    parser.add_argument("--config", default="default", help="Hugging Face dataset config.")
    parser.add_argument("--split", default="train", help="Hugging Face dataset split.")
    parser.add_argument("--samples", type=int, default=80, help="Total number of images to evaluate.")
    parser.add_argument("--dataset-dir", type=Path, default=None, help="Optional local folder with real/ and fake/.")
    parser.add_argument("--out-dir", type=Path, default=BACKEND_DIR / "eval_results", help="Output directory.")
    args = parser.parse_args()

    settings = Settings(_env_file=str(BACKEND_DIR / ".env"))
    adapter = Siglip2ModelAdapter(settings)
    print(f"Initializing Siglip2ModelAdapter (model={settings.model_id}, space={settings.zerogpu_space_id or 'direct'})...")
    adapter.load()
    if not adapter.is_ready:
        print(f"ERROR: Model adapter is not ready: {adapter.status_detail}")
        return 1
    print(f"Adapter ready: {adapter.status_detail}")

    if args.dataset_dir:
        print(f"Loading up to {args.samples} local images from {args.dataset_dir}...")
        samples = iter_local_samples(args.dataset_dir, args.samples)
    else:
        print(f"Fetching {args.samples} balanced images from {args.dataset} ({args.config}/{args.split})...")
        samples = iter_hf_balanced_samples(
            dataset=args.dataset,
            config=args.config,
            split=args.split,
            total_samples=args.samples,
            hf_token=settings.hf_token.strip(),
        )

    if not samples:
        print("ERROR: No samples loaded.")
        return 1

    real_count = sum(1 for s in samples if s.true_label == "real")
    fake_count = sum(1 for s in samples if s.true_label == "fake")
    print(f"Loaded {len(samples)} images (real={real_count}, fake={fake_count}). Starting evaluation...")

    args.out_dir.mkdir(parents=True, exist_ok=True)
    results_rows: list[dict] = []
    y_true: list[int] = []
    y_scores: list[float] = []
    latencies_ms: list[float] = []
    verdict_matrix: dict[str, dict[str, int]] = {
        "real": {"authentic": 0, "suspicious": 0, "manipulated": 0},
        "fake": {"authentic": 0, "suspicious": 0, "manipulated": 0},
    }
    errors = 0

    for idx, sample in enumerate(samples, start=1):
        started = time.perf_counter()
        xai_res = None
        last_err = None
        for attempt in range(2):
            try:
                xai_res = adapter.analyze_image(sample.image)
                break
            except Exception as exc:
                last_err = exc
                err_str = str(exc)
                if "no_face_detected" in err_str or "ZeroGPU quota" in err_str:
                    break
                time.sleep(1.5)

        elapsed_ms = (time.perf_counter() - started) * 1000.0
        if xai_res is None:
            errors += 1
            print(f"[{idx}/{len(samples)}] {sample.sample_id} ({sample.true_label}) ERROR: {last_err}")
            results_rows.append(
                {
                    "sample_id": sample.sample_id,
                    "true_label": sample.true_label,
                    "source_model": sample.source_model,
                    "status": "error",
                    "error": str(last_err),
                }
            )
            if "ZeroGPU quota" in str(last_err):
                print("Stopping early: Hugging Face ZeroGPU quota exhausted.")
                break
            continue

        verdict = _classify_fake_probability(xai_res.prob_fake)
        true_y = 1 if sample.true_label == "fake" else 0
        pred_label_50 = "fake" if xai_res.prob_fake >= 0.50 else "real"
        correct_50 = pred_label_50 == sample.true_label

        y_true.append(true_y)
        y_scores.append(xai_res.prob_fake)
        latencies_ms.append(elapsed_ms)
        verdict_matrix[sample.true_label][verdict] += 1

        results_rows.append(
            {
                "sample_id": sample.sample_id,
                "true_label": sample.true_label,
                "source_model": sample.source_model,
                "status": "ok",
                "predicted_label": xai_res.predicted_label,
                "verdict": verdict,
                "prob_real": round(xai_res.prob_real, 4),
                "prob_fake": round(xai_res.prob_fake, 4),
                "correct_at_0_50": correct_50,
                "latency_ms": round(elapsed_ms, 1),
            }
        )
        print(
            f"[{idx}/{len(samples)}] {sample.sample_id} true={sample.true_label:<4} "
            f"prob_fake={xai_res.prob_fake:.4f} verdict={verdict:<11} "
            f"{'OK' if correct_50 else 'MISS'} ({elapsed_ms:.0f} ms)"
        )

    metrics_50 = compute_binary_metrics(y_true, y_scores, threshold=0.50)
    metrics_70 = compute_binary_metrics(y_true, y_scores, threshold=0.70)

    summary = {
        "dataset": str(args.dataset_dir) if args.dataset_dir else f"{args.dataset} ({args.config}/{args.split})",
        "model_id": settings.model_id,
        "inference_mode": adapter.device,
        "requested_samples": args.samples,
        "evaluated_samples": len(y_true),
        "errors": errors,
        "metrics_threshold_0_50": metrics_50,
        "metrics_threshold_0_70_manipulated": metrics_70,
        "verdict_breakdown": verdict_matrix,
        "latency_ms": {
            "mean": round(statistics.mean(latencies_ms), 1) if latencies_ms else None,
            "median": round(statistics.median(latencies_ms), 1) if latencies_ms else None,
            "min": round(min(latencies_ms), 1) if latencies_ms else None,
            "max": round(max(latencies_ms), 1) if latencies_ms else None,
        },
    }

    csv_path = args.out_dir / "eval_results.csv"
    json_path = args.out_dir / "eval_summary.json"

    fieldnames = [
        "sample_id",
        "true_label",
        "source_model",
        "status",
        "predicted_label",
        "verdict",
        "prob_real",
        "prob_fake",
        "correct_at_0_50",
        "latency_ms",
        "error",
    ]
    with csv_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(results_rows)

    json_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")

    print("\n=== EVALUATION SUMMARY ===")
    print(json.dumps(summary, indent=2))
    print(f"\nSaved per-sample results to: {csv_path}")
    print(f"Saved summary report to:     {json_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
