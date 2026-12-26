"""Small, stateless retrieval service. Runs in CPython or a browser worker."""

from collections import Counter
from math import log
import re

from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="Ask Doron")
PROFILE = "https://www.linkedin.com/in/doronbenelisha/"
GAME = "https://play.google.com/store/apps/details?id=goldtusks.doron.nirvana"
BOOK = "https://storio.web.app/"
CODE = "https://github.com/Benelisha/ai-knowledge-assistant"

# (citation, destination, search terms, passage). Only the passage goes to the model.
NOTES = [
    (
        "Nirvana",
        GAME,
        "scale reach million downloads users popular game biggest success impact",
        "Nirvana has over 1 million downloads on Google Play. Doron shipped Gemini story generation for the live game.",
    ),
    (
        "Nirvana",
        GAME,
        "ai shipped llm project built generation content validation pipeline drafts",
        "Doron built a NestJS pipeline for Nirvana that validates Gemini story drafts. Editors review the structured output before publishing versioned game content.",
    ),
    (
        "Storio",
        BOOK,
        "storio ai shipped llm project built illustration book stories generation kids",
        "Doron connected OpenAI and Gemini to Storio so readers can create personalized illustrated stories. He built the mobile app with React Native and Expo.",
    ),
    (
        "Storio",
        BOOK,
        "backend reliability failures retry prompts persistence storage database",
        "Storio uses NestJS to manage prompts and retry failed AI requests. Firebase saves each story so readers can return to it.",
    ),
    (
        "Sensepass",
        PROFILE,
        "finance fintech payments sdk enterprise migration infrastructure",
        "At Sensepass, Doron built Android payment SDKs for enterprise partners. He maintained NestJS APIs and migrated the backend from MongoDB to PostgreSQL on AWS.",
    ),
    (
        "Bank Hapoalim",
        PROFILE,
        "leadership mentoring management team agile finance banking standups",
        "At Bank Hapoalim, Doron shipped Android banking features, led daily standups and mentored junior developers.",
    ),
    (
        "Goldtusks",
        PROFILE,
        "security auth secret protection cloud fireStore editors",
        "Doron protected AI authoring tools with Firebase authentication, server-side admin checks and Google Cloud Secret Manager.",
    ),
    (
        "Goldtusks",
        PROFILE,
        "mobile unity games deployment publishing ios releases leadership",
        "Doron led Unity developers and managed CI/CD for releases on Google Play and the App Store.",
    ),
    (
        "Profile",
        PROFILE,
        "skills stack stack tools technologies coding programming frontend backend mobile",
        "Doron uses Python, FastAPI, Node.js and NestJS for APIs, React for web apps, and Kotlin and React Native for mobile development.",
    ),
    (
        "Profile",
        PROFILE,
        "who background experience years career introduction hire summary about",
        "Doron Ben-Elisha is a senior full-stack engineer with 16 years of experience. His work spans AI products, games, enterprise payments and mobile banking.",
    ),
    (
        "Profile",
        PROFILE,
        "where based location lives country city timezone",
        "Doron is based in Recife, Brazil.",
    ),
    (
        "Profile",
        PROFILE,
        "languages speak fluent",
        "Doron speaks fluent English and Hebrew and basic Spanish.",
    ),
    (
        "GitHub",
        CODE,
        "assistant chatbot rag model architecture browser privacy local fastapi source github",
        "Ask Doron runs FastAPI retrieval in a browser worker and generates answers locally with FLAN-T5. The React interface links answers to source notes.",
    ),
]


def tokens(text):
    return re.findall(r"[a-z0-9]+", text.lower())


INDEX = [
    Counter(tokens(f"{title} {title} {tags} {passage}"))
    for title, _, tags, passage in NOTES
]
DF = Counter(word for doc in INDEX for word in doc)
AVG = sum(map(Counter.total, INDEX)) / len(INDEX)
STOP = set(
    tokens(
        "a an the what how when is was are does did has have been do i tell show me he his him you your doron ben elisha "
        "in at for to it of on and or with that this from can about more give s t which use used uses work worked"
    )
)
ALIASES = dict(
    llms="llm",
    ship="shipped",
    secure="security",
    protection="security",
    technologies="stack",
    download="downloads",
    mentoring="mentored",
    mentor="mentored",
    lead="leadership",
    apps="mobile",
    projects="project",
    build="built",
    tech="stack",
    speak="fluent",
    live="based",
    retries="retry",
    payment="payments",
    sdks="sdk",
    made="built",
    developer="engineer",
    located="location",
)


class Query(BaseModel):
    question: str = Field(min_length=1, max_length=220, pattern=r"\S")
    previous: str = Field(default="", max_length=40)


def rank(query):
    raw = set(tokens(query.question))
    terms = {ALIASES.get(t, t) for t in raw - STOP}
    if "ai" in terms and "experience" in terms:
        terms.remove("experience")
    if "this" in raw and "work" in raw and not terms:
        terms = {"assistant"}
    if not terms and raw & {"doron", "you", "he"}:
        terms = {"background"}
    if not terms and "more" in raw and query.previous:
        terms = set(tokens(query.previous))
    if not terms.intersection(DF) or len(terms.intersection(DF)) < len(terms) * 0.45:
        return []
    if terms & {
        "salary",
        "age",
        "married",
        "children",
        "address",
        "revenue",
        "phone",
        "email",
    }:
        return []

    def score(i):
        doc = INDEX[i]
        norm = 1.2 * (0.25 + 0.75 * doc.total() / AVG)
        bm25 = sum(
            log((len(INDEX) + 1) / (DF[t] + 0.5)) * doc[t] * 2.2 / (doc[t] + norm)
            for t in terms
        )
        title = NOTES[i][0]
        if (
            bm25
            and title == query.previous
            and raw & {"it", "that", "its", "there", "more"}
        ):
            bm25 += 4
        return bm25

    ranked = sorted(range(len(INDEX)), key=score, reverse=True)
    top = score(ranked[0])
    return [i for i in ranked[:2] if score(i) >= max(0.5, top * 0.75)]


@app.post("/retrieve")
async def retrieve(query: Query):
    return [
        {"id": i, "title": NOTES[i][0], "url": NOTES[i][1], "text": NOTES[i][3]}
        for i in rank(query)
    ]
