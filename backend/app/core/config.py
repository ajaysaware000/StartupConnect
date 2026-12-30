import os
from pathlib import Path
from dotenv import load_dotenv

# Find the backend folder
BACKEND_DIR = Path(__file__).resolve().parents[2]

# Load backend environment variables
ENV_FILE = BACKEND_DIR / ".env"
load_dotenv(dotenv_path=ENV_FILE)

# Supabase settings
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY")

# Check Supabase configuration
if not SUPABASE_URL or not SUPABASE_SECRET_KEY:
    raise RuntimeError(
        "SUPABASE_URL or SUPABASE_SECRET_KEY is missing "
        "in backend/.env"
    )

# FastAPI application settings
APP_TITLE = "StartupConnect API"
APP_DESCRIPTION = "AI-Enabled Digital Facilitation Platform"
APP_VERSION = "4.0.0"

# Frontend connection settings
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://startup-connect-one.vercel.app"
]