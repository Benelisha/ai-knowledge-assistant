"""Small, stateless retrieval service. Shared by the index exporter and FastAPI."""

from collections import Counter
from math import log
import re

from .knowledge import CV, NOTES
from .rules import ALIASES, BLOCKED, FOLLOW, PHRASES, STOP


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
    cv=CV,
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
