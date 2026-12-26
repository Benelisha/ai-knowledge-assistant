import { supported } from "./query";
import index from "../config/index.json";
import type { Note } from "../types/chat";

const words = (text: string) => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
const aliases: Record<string, string> = index.aliases;
const documents: (Note & { weights: Record<string, number | undefined> })[] =
  index.documents;
const vocabulary = new Set(documents.flatMap((d) => Object.keys(d.weights)));

// Reuse Python's precomputed term weights during startup and on native devices.
// Ranking parity is exercised against the same fixtures as the API.
export function search(question: string, previous = ""): Note[] {
  let normalized = words(question).join(" ");
  for (const [pattern, replacement] of index.phrases) {
    normalized = normalized.replace(
      new RegExp("\\b" + pattern + "\\b", "g"),
      replacement,
    );
  }
  const raw = new Set(words(normalized));
  const terms = new Set(
    [...raw]
      .filter((t) => !index.stop.includes(t))
      .map((t) => (Object.hasOwn(aliases, t) ? aliases[t] : t)),
  );
  if (terms.has("ai")) terms.delete("experience");
  if (terms.size === 1 && terms.has("ai")) terms.add("project");
  if ([...terms].some((t) => t !== "experience" && t !== "coding"))
    terms.delete("experience");
  if (terms.has("experience")) terms.delete("coding");
  if (!terms.size && previous && raw.has("more"))
    words(previous).forEach((t) => terms.add(t));
  if (!terms.size && raw.has("this")) terms.add("assistant");
  if (!terms.size && ["doron", "you", "he"].some((t) => raw.has(t)))
    terms.add("background");
  const keys = [...terms];
  if (
    !keys.length ||
    keys.some((t) => index.blocked.includes(t)) ||
    keys.filter((t) => vocabulary.has(t)).length < keys.length * 0.45
  )
    return [];
  const follow = index.follow.some((t) => raw.has(t));
  const ranked = documents
    .map(({ weights, ...note }) => {
      const total = keys.reduce(
        (s, t) => s + (Object.hasOwn(weights, t) ? (weights[t] ?? 0) : 0),
        0,
      );
      return {
        note,
        score: total + (total && follow && previous === note.title ? 7 : 0),
      };
    })
    .sort((a, b) => b.score - a.score);
  return ranked
    .slice(0, 2)
    .filter((d) => d.score >= Math.max(0.5, ranked[0].score * 0.75))
    .map((d) => d.note);
}

// Keep the full passages for Python parity and model grounding. When a recruiter
// drills into the same source, display the sentence matching the new detail.
export function focusEvidence(
  notes: Note[],
  question: string,
  previous?: Note,
) {
  if (!previous || notes[0]?.title !== previous.title) return notes;
  const terms = words(question).filter(
    (t) => t.length > 3 && !index.stop.includes(t),
  );
  const focused = notes.map((note) => {
    const sentences = note.text
      .match(/.+?(?:[.!?](?=\s|$)|$)/g)
      ?.map((s) => s.trim()) ?? [note.text];
    const scored = sentences
      .map((text) => ({
        text,
        hits: terms.filter((term) =>
          words(text).some((word) => word.startsWith(term.slice(0, 5))),
        ).length,
      }))
      .sort((a, b) => b.hits - a.hits);
    if (
      note.id !== previous.id ||
      !scored[0].hits ||
      scored[0].hits === scored[1]?.hits
    )
      return note;
    return { ...note, text: scored[0].text };
  });
  return focused.filter((note, i) => i === 0 || note.url !== focused[0].url);
}

export function compare(parts: string[]): Note[] {
  const winners = parts.map((part) => supported(part, search(part))[0]);
  if (winners.some((note) => !note)) return [];
  if (winners[0].id !== winners[1].id) return winners;
  // If both halves match the same note, rank only the remaining terms.
  const shared = documents.find((doc) => doc.id === winners[0].id)!;
  const distinct = parts.map((part) => {
    const terms = words(part).filter(
      (t) =>
        !index.stop.includes(t) &&
        !Object.hasOwn(
          shared.weights,
          Object.hasOwn(aliases, t) ? aliases[t] : t,
        ),
    );
    return supported(part, search(terms.join(" ")))[0] ?? shared;
  });
  return distinct[0].id === distinct[1].id ? [winners[0]] : distinct;
}
