"""Run from Backend after changing facts or ranking weights."""

import json
from pathlib import Path

from app.retrieval import CONFIG

target = Path(__file__).resolve().parents[1] / "Frontend/app/config/index.json"
target.write_text(
    json.dumps(CONFIG, sort_keys=True, indent=2, ensure_ascii=False) + "\n"
)
