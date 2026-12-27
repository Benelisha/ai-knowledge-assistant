"""Optional HTTP interface to the same ranking logic used for the Expo index."""

from fastapi import FastAPI
from pydantic import BaseModel, Field

from .retrieval import search

app = FastAPI(title="Ask Doron", version="2.0")


class Query(BaseModel):
    question: str = Field(min_length=1, max_length=220, pattern=r"\S")
    previous: str = Field(default="", max_length=40)


class Passage(BaseModel):
    id: int
    title: str
    url: str
    text: str


@app.post("/retrieve", response_model=list[Passage])
async def retrieve(query: Query):
    """Rank public evidence. An empty list means there is no confident match."""
    return search(query.question, query.previous)
