from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables or backend/.env."""

    model_config = SettingsConfigDict(
        env_prefix="ANVIX_",
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "ANVIX Forensics API"
    app_version: str = "0.2.0"

    # Comma-separated allowed CORS origins for the Vite frontend
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    # Optional regex for dynamic preview origins (e.g. Vercel preview URLs)
    cors_origin_regex: str = r"https://.*\.vercel\.app"

    # Upload validation
    max_upload_mb: int = 50
    max_video_upload_mb: int = 70
    allowed_image_extensions: tuple[str, ...] = (".jpg", ".jpeg", ".png")
    allowed_video_extensions: tuple[str, ...] = (".mp4", ".mov", ".avi")

    # Video sampling & XAI configuration
    video_sample_frames: int = 6
    occlusion_grid_size: int = 4

    # SigLIP2 Deepfake Detection Model (Cloud / ZeroGPU / Server)
    enable_model: bool = False
    model_id: str = "prithivMLmods/Deepfake-Detect-Siglip2"
    model_device: str = "auto"

    # Optional remote Hugging Face ZeroGPU Space delegation (keeps local laptop CPU-only)
    zerogpu_space_id: str = ""
    hf_token: str = ""

    # Legacy optional GenD config preserved for compatibility
    require_face_alignment: bool = False
    face_crop_scale: float = 1.3
    gend_repo_path: str = ""

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_mb * 1024 * 1024

    @property
    def max_video_upload_bytes(self) -> int:
        return self.max_video_upload_mb * 1024 * 1024

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
