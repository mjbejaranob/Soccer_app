# backend/app/__init__.py
"""
soccer-assess backend package.

This module provides package-level metadata and a small convenience accessor
for the application settings and logger used across the backend.
"""

from importlib.metadata import version, PackageNotFoundError
import logging

__all__ = ["__version__", "get_logger", "get_settings"]

try:
    __version__ = version("soccer-assess")
except PackageNotFoundError:
    # package not installed via pip in development; fallback to dev version
    __version__ = "0.0.0-dev"

# package-wide logger
_logger = logging.getLogger("soccer_assess_backend")
if not _logger.handlers:
    # basic console handler for development; production can reconfigure logging
    handler = logging.StreamHandler()
    formatter = logging.Formatter("%(asctime)s %(levelname)s %(name)s: %(message)s")
    handler.setFormatter(formatter)
    _logger.addHandler(handler)
_logger.setLevel(logging.INFO)


def get_logger() -> logging.Logger:
    """
    Return the package logger instance.
    """
    return _logger


def get_settings():
    """
    Convenience accessor for configuration settings.

    Importing this function avoids circular imports in some modules:
        from app import get_settings
        settings = get_settings()
    """
    # Import here to avoid import-time side effects / circular imports
    from .config import settings as _settings  # local import
    return _settings