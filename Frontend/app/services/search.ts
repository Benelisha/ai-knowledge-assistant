import { supported } from "./query";
import index from "../config/index.json";
import type { Note } from "../types/chat";

// BM25 adds up the points for matching words. Python already calculated them.
// https://www.elastic.co/blog/practical-bm25-part-2-the-bm25-algorithm-and-its-variables
type SearchNote = Note & { weights: Record<string, number | undefined> };
const documents: SearchNote[] = index.documents;
const aliases: Record<string, string> = index.aliases;
const vocabulary = new Set<string>();
for (const note of documents) {
  for (const word of Object.keys(note.weights)) vocabulary.add(word);
}

function words(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

function keyword(word: string) {
  return Object.hasOwn(aliases, word) ? aliases[word] : word;
}

function questionWords(question: string, previous: string) {
  let text = words(question).join(" ");
  for (const [pattern, replacement] of index.phrases) {
    const phrase = new RegExp("\\b" + pattern + "\\b", "g");
    text = text.replace(phrase, replacement);
  }

  const raw = words(text);
  const terms = new Set<string>();
  for (const word of raw) {
    if (!index.stop.includes(word)) terms.add(keyword(word));
  }

  // "AI experience" asks about projects. "Coding experience" asks about years.
  for (const term of terms) {
    if (term !== "experience" && term !== "coding") terms.delete("experience");
  }
  if (terms.size === 1 && terms.has("ai")) terms.add("project");
  if (terms.has("experience")) terms.delete("coding");

  if (!terms.size && previous && raw.includes("more")) {
    for (const word of words(previous)) terms.add(word);
  }
  if (!terms.size && raw.includes("this")) terms.add("assistant");
  if (
    !terms.size &&
    raw.some((word) => ["doron", "you", "he"].includes(word))
  ) {
    terms.add("background");
  }
  const followsUp = raw.some((word) => index.follow.includes(word));
  return { terms, followsUp };
}

export function search(question: string, previous = ""): Note[] {
  const { terms, followsUp } = questionWords(question, previous);

  // At least 45% of the keywords must appear somewhere in our notes.
  let known = 0;
  for (const word of terms) {
    if (index.blocked.includes(word)) return [];
    if (vocabulary.has(word)) known++;
  }
  if (!terms.size || known / terms.size < 0.45) return [];

  const matches: { note: Note; score: number }[] = [];
  for (const { weights, ...note } of documents) {
    let score = 0;
    for (const word of terms) {
      if (Object.hasOwn(weights, word)) score += weights[word] ?? 0;
    }
    if (score === 0) continue;
    if (followsUp && note.title === previous) score += 7;
    matches.push({ note, score });
  }

  if (!matches.length) return [];
  matches.sort((a, b) => b.score - a.score);
  const minimum = Math.max(0.5, matches[0].score * 0.75);
  const answers: Note[] = [];
  for (const match of matches.slice(0, 2)) {
    if (match.score >= minimum) answers.push(match.note);
  }
  return answers;
}

// For a follow-up, show one sentence only if it clearly wins.
function bestSentence(text: string, terms: string[]) {
  const sentences = text.match(/.+?(?:[.!?](?=\s|$)|$)/g) ?? [text];
  let best = text;
  let bestScore = 0;
  for (const sentence of sentences) {
    const sentenceWords = words(sentence);
    let hits = 0;
    for (const term of terms) {
      const prefix = term.slice(0, 5);
      if (sentenceWords.some((word) => word.startsWith(prefix))) hits++;
    }
    if (hits === bestScore) best = text;
    if (hits > bestScore) {
      bestScore = hits;
      best = sentence.trim();
    }
  }
  return best;
}

export function focusEvidence(
  notes: Note[],
  question: string,
  previous?: Note,
) {
  if (!previous || notes[0]?.title !== previous.title) return notes;
  const terms = words(question).filter(
    (word) => word.length > 3 && !index.stop.includes(word),
  );
  const result: Note[] = [];
  for (const note of notes) {
    if (result[0]?.url === note.url) continue;
    if (note.id === previous.id) {
      result.push({ ...note, text: bestSentence(note.text, terms) });
    } else {
      result.push(note);
    }
  }
  return result;
}

export function compare(parts: string[]): Note[] {
  const winners: Note[] = [];
  for (const part of parts) {
    const winner = supported(part, search(part))[0];
    if (!winner) return [];
    winners.push(winner);
  }
  if (winners[0].id !== winners[1].id) return winners;

  // Both sides found the same note. Retry using only words it didn't cover.
  const shared = documents[winners[0].id];
  const distinct: Note[] = [];
  for (const part of parts) {
    const remaining = [];
    for (const word of words(part)) {
      if (index.stop.includes(word)) continue;
      if (!Object.hasOwn(shared.weights, keyword(word))) remaining.push(word);
    }
    const alternatives = search(remaining.join(" "));
    distinct.push(supported(part, alternatives)[0] ?? shared);
  }
  if (distinct[0].id === distinct[1].id) return [winners[0]];
  return distinct;
}
