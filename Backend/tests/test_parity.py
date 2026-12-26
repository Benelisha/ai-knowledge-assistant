"""Expo's offline ranker and the live Python ranker must agree."""

import json
from pathlib import Path

import pytest

from app.retrieval import CONFIG, search

FRONTEND = Path(__file__).resolve().parents[2] / "Frontend"
CASES = json.loads((FRONTEND / "tests/questions.json").read_text())


@pytest.mark.parametrize("question,previous,expected", CASES)
def test_ranking(question, previous, expected):
    assert [note["id"] for note in search(question, previous)] == expected


def test_export_is_current():
    assert json.loads((FRONTEND / "app/config/index.json").read_text()) == json.loads(
        json.dumps(CONFIG)
    ), "Run python export_index.py"
