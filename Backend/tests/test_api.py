import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


@pytest.mark.parametrize(
    "question, expected",
    [
        ("What AI has Doron shipped?", ["Nirvana", "Storio"]),
        ("Which game reached a million downloads?", ["Nirvana"]),
        ("What is his tech stack?", ["Profile"]),
        ("What did he do at Sensepass?", ["Sensepass"]),
        ("Did he mentor developers?", ["Bank Hapoalim"]),
        ("Where is Doron based?", ["Profile"]),
        ("Does he speak Spanish?", ["Profile"]),
        ("How does this work?", ["GitHub"]),
        ("What is his salary?", []),
        ("What is the weather?", []),
        ("What is Nirvana revenue?", []),
    ],
)
def test_retrieval(question, expected):
    result = client.post("/retrieve", json={"question": question})
    assert result.status_code == 200
    assert [n["title"] for n in result.json()] == expected


@pytest.mark.parametrize("question", ["", " ", "x" * 221])
def test_bounds(question):
    assert client.post("/retrieve", json={"question": question}).status_code == 422


def test_followup():
    result = client.post(
        "/retrieve", json={"question": "What is its backend?", "previous": "Storio"}
    )
    assert result.json()[0]["title"] == "Storio"
