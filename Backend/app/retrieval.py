"""Small, stateless retrieval service. Shared by the index exporter and FastAPI."""

from collections import Counter
from math import log
import re

from .knowledge import NOTES


def tokens(text):
    return re.findall(r"[a-z0-9]+", text.lower())


# BM25 walkthrough with examples of word frequency and document length
# https://www.elastic.co/blog/practical-bm25-part-2-the-bm25-algorithm-and-its-variables
# Count each occurrence inside a note, but count the note only once per word.
word_counts = []
notes_per_word = Counter()
total_length = 0

for title, url, tags, passage in NOTES:
    # Mention the title twice so a project name carries more weight.
    words = tokens(f"{title} {title} {tags} {passage}")
    counts = Counter(words)
    word_counts.append(counts)
    notes_per_word.update(counts.keys())
    total_length += len(words)

average_length = total_length / len(NOTES)

# Handwritten rules shared with the browser through index.json.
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


def weights(counts):
    """How many points should each matching word earn in this note?"""
    # Standard BM25 settings. Repetition helps less each time a word appears.
    repetition_limit = 1.2
    length_adjustment = 0.75
    relative_length = counts.total() / average_length
    length_factor = (1 - length_adjustment) + length_adjustment * relative_length

    points = {}
    for word, occurrences in counts.items():
        # Rare words help us distinguish one note from the others.
        rarity = log((len(NOTES) + 1) / (notes_per_word[word] + 0.5))
        numerator = occurrences * (repetition_limit + 1)
        denominator = occurrences + repetition_limit * length_factor
        repetition_score = numerator / denominator
        points[word] = round(rarity * repetition_score, 5)
    return points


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
# The exporter saves these notes, their points and the search rules together.
DOCUMENTS = []
for note_id, (title, url, tags, text) in enumerate(NOTES):
    DOCUMENTS.append({
        "id": note_id,
        "title": title,
        "url": url,
        "text": text,
        "weights": weights(word_counts[note_id]),
    })

CONFIG = dict(
    documents=DOCUMENTS,
    phrases=PHRASES,
    aliases=ALIASES,
    stop=sorted(STOP),
    blocked=sorted(BLOCKED),
    follow=sorted(FOLLOW),
)


# FastAPI uses the steps below. Expo runs the same steps in search.ts.
def question_words(question, previous):
    normalized = " ".join(tokens(question))
    for pattern, replacement in PHRASES:
        normalized = re.sub(r"\b" + pattern + r"\b", replacement, normalized)

    raw = set(tokens(normalized))
    terms = set()
    for word in raw:
        if word not in STOP:
            terms.add(ALIASES.get(word, word))

    # "AI experience" asks about projects. "Coding experience" asks about years.
    if terms - {"experience", "coding"}:
        terms.discard("experience")
    if terms == {"ai"}:
        terms.add("project")
    if "experience" in terms:
        terms.discard("coding")

    if not terms and previous and "more" in raw:
        terms = set(tokens(previous))
    if not terms and "this" in raw:
        terms.add("assistant")
    if not terms and raw.intersection({"doron", "you", "he"}):
        terms.add("background")
    return terms, bool(raw.intersection(FOLLOW))


def search(question, previous=""):
    terms, follows_up = question_words(question, previous)
    if not terms or terms.intersection(BLOCKED):
        return []

    # Avoid answering an unrelated question based on one familiar word.
    known_words = terms.intersection(notes_per_word)
    if len(known_words) / len(terms) < 0.45:
        return []

    matches = []
    for note in DOCUMENTS:
        score = 0
        for word in terms:
            score += note["weights"].get(word, 0)
        if score == 0:
            continue
        if follows_up and note["title"] == previous:
            score += 7
        matches.append((score, note))

    if not matches:
        return []
    matches.sort(key=lambda match: match[0], reverse=True)
    best_score = matches[0][0]
    minimum = max(0.5, best_score * 0.75)

    answers = []
    for score, note in matches[:2]:
        if score >= minimum:
            answer = note.copy()
            del answer["weights"]
            answers.append(answer)
    return answers
