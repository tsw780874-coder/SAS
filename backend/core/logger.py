"""
SAS Structured Logger — replaces scattered print() with traceable, level-controlled logging.

Usage:
  from core.logger import get_logger
  logger = get_logger(__name__)
  logger.info("Planner dispatched", extra={"trace_id": "x8829", "symbol": "NVDA"})
"""
import sys
import logging
from typing import Optional


def get_logger(name: str, level: Optional[str] = None) -> logging.Logger:
    """
    Get a structured logger instance.

    Format: [timestamp] [LEVEL] [module] message | extras
    """
    from config import get_settings

    settings = get_settings()
    log_level = level or settings.log_level

    logger = logging.getLogger(name)
    if not logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        handler.setFormatter(
            logging.Formatter(
                "[%(asctime)s] [%(levelname)-5s] [%(name)s] %(message)s",
                datefmt="%Y-%m-%d %H:%M:%S",
            )
        )
        logger.addHandler(handler)

    logger.setLevel(getattr(logging, log_level.upper(), logging.INFO))
    logger.propagate = False

    return logger
