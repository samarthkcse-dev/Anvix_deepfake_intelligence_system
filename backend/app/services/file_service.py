from __future__ import annotations

import hashlib
import os
import tempfile
from dataclasses import dataclass
from pathlib import Path

from fastapi import HTTPException, UploadFile, status


CHUNK_SIZE = 1024 * 1024  # 1 MB


@dataclass(frozen=True)
class StagedFile:
    """Validated temporary file on disk with computed integrity metadata."""

    temp_path: Path
    original_filename: str
    content_type: str | None
    size_bytes: int
    sha256: str


async def validate_and_stage_upload(
    upload: UploadFile,
    allowed_extensions: tuple[str, ...],
    max_bytes: int,
    media_label: str,
) -> StagedFile:
    """
    Validate file extension and size, stream to a temporary file, and compute SHA-256.
    Caller is responsible for calling `cleanup_staged_file` in a `finally` block.
    """
    filename = (upload.filename or "").strip()
    if not filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is missing a filename.",
        )

    suffix = Path(filename).suffix.lower()
    if suffix not in allowed_extensions:
        allowed_display = ", ".join(ext.lstrip(".").upper() for ext in allowed_extensions)
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported {media_label} format '{suffix or 'unknown'}'. Allowed: {allowed_display}.",
        )

    hasher = hashlib.sha256()
    total_bytes = 0
    tmp_file = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
    tmp_path = Path(tmp_file.name)

    try:
        while True:
            chunk = await upload.read(CHUNK_SIZE)
            if not chunk:
                break
            total_bytes += len(chunk)
            if total_bytes > max_bytes:
                max_mb = max_bytes // (1024 * 1024)
                raise HTTPException(
                    status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                    detail=f"File exceeds the {max_mb} MB maximum upload limit.",
                )
            hasher.update(chunk)
            tmp_file.write(chunk)
    except HTTPException:
        tmp_file.close()
        cleanup_staged_file(tmp_path)
        raise
    except Exception as exc:
        tmp_file.close()
        cleanup_staged_file(tmp_path)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to read uploaded file: {exc}",
        ) from exc
    finally:
        if not tmp_file.closed:
            tmp_file.close()
        await upload.close()

    if total_bytes == 0:
        cleanup_staged_file(tmp_path)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty (0 bytes).",
        )

    return StagedFile(
        temp_path=tmp_path,
        original_filename=filename,
        content_type=upload.content_type,
        size_bytes=total_bytes,
        sha256=hasher.hexdigest(),
    )


def cleanup_staged_file(path: Path) -> None:
    """Safely remove a temporary file if it exists."""
    try:
        if path.exists():
            os.unlink(path)
    except OSError:
        pass
