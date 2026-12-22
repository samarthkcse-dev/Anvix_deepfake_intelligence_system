# ANVIX FastAPI Backend

Modular FastAPI backend for the **ANVIX** digital forensics and deepfake detection platform, prepared for the official `yermandy/GenD_PE_L` (GenD PE Large) model.

## Architecture

```text
backend/
  requirements.txt
  .env.example
  app/
    main.py                     # FastAPI app, lifespan model initialization, CORS
    core/
      config.py                 # Environment-backed settings (ANVIX_*)
    schemas/
      detection.py              # Request/response Pydantic models
    models/
      gend_adapter.py           # Singleton yermandy/GenD_PE_L model adapter
    services/
      file_service.py           # Extension/size validation, SHA-256, temp file cleanup
      detection_service.py      # Image & OpenCV video frame sampling orchestration
    api/
      routes.py                 # /, /health, /api/detect/image, /api/detect/video
```

## Endpoints

- `GET /` — Backend status, active model state, supported formats, and upload limit.
- `GET /health` — Health check reporting `model_configured` (`true` / `false`) and `model_status` (`ready` or `MODEL_NOT_CONFIGURED`).
- `POST /api/detect/image` — Multipart image upload (`JPG`, `JPEG`, `PNG`).
- `POST /api/detect/video` — Multipart video upload (`MP4`, `MOV`, `AVI`).

When `yermandy/GenD_PE_L` is not enabled or ML dependencies are not installed, detection endpoints validate the uploaded file, compute its SHA-256 digest, clean up the temporary file, and return `status: "MODEL_NOT_CONFIGURED"` without inventing predictions.

---

## Windows Setup & Run Commands (PowerShell)

1. Navigate to the `backend` directory:

```powershell
cd c:\Users\samar\Desktop\anvix_deepfake_system\backend
```

2. Create and activate a Python virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

3. Upgrade `pip` and install core API dependencies:

```powershell
python -m pip install --upgrade pip
pip install -r requirements.txt
```

4. Create your environment file from the template:

```powershell
Copy-Item .env.example .env
```

5. Start the FastAPI server on port `8000`:

```powershell
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Verify in another terminal or browser:
- http://127.0.0.1:8000/
- http://127.0.0.1:8000/health
- http://127.0.0.1:8000/docs (interactive OpenAPI docs)

---

## Enabling `yermandy/GenD_PE_L` Inference

1. Clone the official GenD repository so `from src.hf.modeling_gend import GenD` is available:

```powershell
git clone https://github.com/yermandy/deepfake-detection.git C:\path\to\deepfake-detection
```

2. With the virtual environment active, install PyTorch, Transformers, `timm`, `retina-face`, `opencv-python-headless`, and `numpy`:

```powershell
pip install torch transformers timm retina-face opencv-python-headless numpy huggingface-hub
```

3. Update `backend\.env`:

```env
ANVIX_ENABLE_MODEL=true
ANVIX_MODEL_ID=yermandy/GenD_PE_L
ANVIX_MODEL_DEVICE=auto
ANVIX_GEND_REPO_PATH=C:\path\to\deepfake-detection
ANVIX_REQUIRE_FACE_ALIGNMENT=true
ANVIX_FACE_CROP_SCALE=1.3
```

4. Restart `uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload`. Both `GenD.from_pretrained("yermandy/GenD_PE_L")` and RetinaFace are loaded **once** at startup via FastAPI lifespan and reused across all requests.
