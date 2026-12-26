"""Small, stateless retrieval service. Runs in CPython or a browser worker."""

from collections import Counter
from math import log
import re

from .knowledge import NOTES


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
        "in at for to it of on and or with that this from can about more give s t which anyone could were happens avoid please paying there out twice why we should would our most very ever have much many any please any some been do done professional software using know share examples use used uses work worked"
    )
)
ALIASES = dict(
    hosted="host",
    hosting="host",
    saved="saves",
    books="book",
    code="stack",
    evaluate="evaluation",
    evals="evaluation",
    test="testing",
    tested="testing",
    benchmark="benchmarks",
    duplicates="duplicate",
    cost="costs",
    cached="caching",
    timeouts="timeout",
    hallucination="hallucinations",
    animation="orb",
    animated="orb",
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
    based="location",
    timezone="location",
    reactnative="react",
    leaders="leadership",
    supervised="leadership",
    coached="mentored",
    led="leadership",
    managers="leadership",
    scale="downloads",
    popular="downloads",
    audience="downloads",
    installs="downloads",
    fintech="payments",
    banks="banking",
    migration="migrated",
    migrate="migrated",
    sql="postgresql",
    prompt="prompts",
    protect="security",
    secrets="security",
    create="built",
    created="built",
    portfolio="project",
    products="project",
    achievements="project",
    accomplished="built",
    language="languages",
    speaks="fluent",
    spoken="fluent",
    resume="background",
    hello="background",
    hi="background",
    hey="background",
    storytime="storio",
    artificial="ai",
    intelligence="ai",
    genai="ai",
    androids="android",
    games="game",
    experienced="experience",
    industries="background",
    databases="database",
    years="experience",
    strongest="skills",
    strengths="skills",
    front="frontend",
    back="backend",
    end="stack",
    frameworks="stack",
    technology="stack",
    story="stories",
    storytelling="stories",
    failure="retry",
    errors="retry",
    seniority="experience",
    designed="built",
    employers="career",
    roles="career",
    qualifications="experience",
    cv="background",
    successful="downloads",
    models="llm",
    long="experience",
    keys="security",
    apis="backend",
    developers="team",
    clients="payments",
)


# BM25 is additive. Precomputing weights gives Expo the same ranking data
# in a few KB, without requiring a Python runtime on every device.
def weights(doc):
    norm = 1.2 * (0.25 + 0.75 * doc.total() / AVG)
    return {
        term: round(
            log((len(INDEX) + 1) / (DF[term] + 0.5)) * freq * 2.2 / (freq + norm), 5
        )
        for term, freq in doc.items()
    }


BLOCKED = {
    "availability",
    "available",
    "salary",
    "age",
    "married",
    "children",
    "address",
    "revenue",
    "phone",
    "email",
    "birthday",
    "wife",
    "school",
    "degree",
    "compensation",
    "religion",
    "politics",
    "password",
    "weather",
    "capital",
    "networth",
}
FOLLOW = {
    "they",
    "them",
    "their",
    "these",
    "it",
    "that",
    "its",
    "there",
    "more",
    "this",
    "those",
}
# Disambiguate common recruiter phrases before bag-of-words scoring.
# The same ordered rules are included in the Expo snapshot.
PHRASES = [
    ("local ai", "quantized inference"),
    ("how does it work", "assistant"),
    ("your work", "background"),
    ("introduce (?:yourself|himself|doron)", "background"),
    ("before (?:banking|(?:bank )?hapoalim)", "prebanking"),
    ("(?:paying|pay|charged|charge) twice|same request", "duplicate"),
    ("tim(?:e|es|ed) out", "timeout"),
    ("flan t ?5(?: small)?", "flant5"),
    ("who (?:can|may|is allowed to) publish", "permissions authorized"),
    ("who (?:created|developed|made|trained)", "creator"),
    ("ai engineer(?:ing)?", "specialization"),
    ("rate limit(?:s|ing)?", "429"),
    ("structured outputs?", "structured markers"),
    ("switch (?:between )?(?:ai |llm )?providers", "adapter"),
    ("this (?:app|site|website|chatbot|assistant)", "assistant"),
    ("ask doron", "assistant"),
    ("(?:header|orb|particle) (?:made|built|created)", "orb"),
    ("good fit", "fit"),
    ("prevent hallucinations", "grounding"),
    ("api calls?", "api"),
    ("programming languages?", "stack"),
    ("coding languages?", "stack"),
    ("how long", "experience"),
    ("most successful project", "downloads"),
    ("api keys?", "security"),
    ("artificial intelligence", "ai"),
    ("machine learning", "ai"),
    ("front end", "frontend"),
    ("back end", "backend"),
    ("where is nirvana", "nirvana downloads"),
]
DOCUMENTS = [
    dict(id=i, title=title, url=url, text=text, weights=weights(INDEX[i]))
    for i, (title, url, _, text) in enumerate(NOTES)
]
CONFIG = dict(
    documents=DOCUMENTS,
    phrases=PHRASES,
    aliases=ALIASES,
    stop=sorted(STOP),
    blocked=sorted(BLOCKED),
    follow=sorted(FOLLOW),
)


def search(question, previous=""):
    normalized = " ".join(tokens(question))
    for pattern, replacement in PHRASES:
        normalized = re.sub(r"\b" + pattern + r"\b", replacement, normalized)
    raw = set(tokens(normalized))
    terms = {ALIASES.get(t, t) for t in raw - STOP}
    if "ai" in terms:
        terms.discard("experience")
    if terms == {"ai"}:
        terms.add("project")
    if len(terms) > 1 and "experience" in terms and terms - {"experience", "coding"}:
        terms.discard("experience")
    if "experience" in terms:
        terms.discard("coding")
    if not terms and previous and "more" in raw:
        terms = set(tokens(previous))
    if not terms and "this" in raw:
        terms = {"assistant"}
    if not terms and raw & {"doron", "you", "he"}:
        terms = {"background"}
    if not terms or terms & BLOCKED or len(terms.intersection(DF)) < len(terms) * 0.45:
        return []

    def score(doc):
        total = sum(doc["weights"].get(t, 0) for t in terms)
        # Pronouns should keep the active project, but never introduce a match.
        if total and doc["title"] == previous and raw & FOLLOW:
            total += 7
        return total

    ranked = sorted(DOCUMENTS, key=score, reverse=True)
    threshold = max(0.5, score(ranked[0]) * 0.75)
    return [
        {k: v for k, v in d.items() if k != "weights"}
        for d in ranked[:2]
        if score(d) >= threshold
    ]
