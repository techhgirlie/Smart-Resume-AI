"""Shared utility functions used across routes."""
import os

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt", ".md"}
MAX_FILE_BYTES     = 5 * 1024 * 1024   # 5 MB


def validate_file(filename: str, file_bytes: bytes) -> None:
    """
    Raise ValueError if the file fails validation checks.
    Checks: extension, size, minimum content.
    """
    if not filename:
        raise ValueError("Filename is missing.")

    ext = os.path.splitext(filename.lower())[1]
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(
            f"Unsupported file type '{ext}'. "
            f"Allowed formats: {', '.join(ALLOWED_EXTENSIONS).upper()}"
        )

    if len(file_bytes) > MAX_FILE_BYTES:
        size_mb = len(file_bytes) / (1024 * 1024)
        raise ValueError(f"File is too large ({size_mb:.1f} MB). Maximum allowed size is 5 MB.")

    if len(file_bytes) < 100:
        raise ValueError("File appears to be empty or corrupted.")


def allowed_file(filename: str) -> bool:
    """Return True if the file extension is permitted."""
    return os.path.splitext(filename.lower())[1] in ALLOWED_EXTENSIONS


def truncate(text: str, max_chars: int = 60_000) -> str:
    """Safely truncate resume text before DB storage."""
    return text[:max_chars] if text else ""


def safe_int(value, default: int = 0) -> int:
    """Convert a value to int, returning default on failure."""
    try:
        return int(value)
    except (TypeError, ValueError):
        return default
