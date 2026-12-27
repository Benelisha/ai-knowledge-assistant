import index from "../config/index.json";
import type { Note } from "../types/chat";

// Keep normalization independent of model availability.
// Only infer spelling from the published vocabulary. Never rewrite short
// acronyms, numbers, known terms or words with multiple plausible corrections.
const vocabulary = new Set([
  ...index.documents.flatMap((d) => Object.keys(d.weights)),
  ...Object.keys(index.aliases),
  ...index.blocked,
  ...index.stop,
  ...index.follow,
  "same",
  "choose",
  "leave",
  "check",
  "reader",
  "marker",
  "iphone",
  "contact",
  "interview",
  "linkedin",
  "whatsapp",
]);
// For a small vocabulary a simple scan is enough. Skip short words and filler.
const candidates = [...vocabulary].filter(
  (word) => word.length >= 5 && !index.stop.includes(word),
);

function oneEdit(shorter: string, longer: string): boolean {
  if (shorter.length > longer.length) return oneEdit(longer, shorter);
  if (longer.length - shorter.length > 1) return false;

  // Find the first mismatch, then check whether the remaining letters agree.
  let i = 0;
  while (i < shorter.length && shorter[i] === longer[i]) i++;
  if (shorter.length !== longer.length) {
    return shorter.slice(i) === longer.slice(i + 1); // missing letter
  }
  if (shorter.slice(i + 1) === longer.slice(i + 1)) return true; // replacement
  const swapped = shorter[i] === longer[i + 1] && shorter[i + 1] === longer[i];
  return swapped && shorter.slice(i + 2) === longer.slice(i + 2);
}

export function correct(word: string): string {
  if (word.length < 5 || vocabulary.has(word) || !/^[a-z]+$/.test(word))
    return word;
  let match: string | undefined;
  for (const candidate of candidates) {
    if (word[0] !== candidate[0] || !oneEdit(word, candidate)) continue;
    if (match) return word; // Two plausible corrections. Keep the original.
    match = candidate;
  }
  return match ?? word;
}

export function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(filler, " ")
    .replace(/[a-z0-9]+/g, correct);
}

const sources = [
  ...new Set(index.documents.map((d) => d.title.toLowerCase())),
].filter((title) => !title.includes(" ") && title !== "profile");
const filler =
  /\b(?:actually|also|exactly|basically|specifically|really|please|switching gears|back to|by the way|instead|involved|any chance|could you|would you)\b/g;

export function resolveQuery(text: string, last?: Note) {
  let query = text.replace(/\s+/g, " ").trim();
  const tokens: string[] = query.match(/[a-z0-9]+/g) ?? [];
  const explicit = sources.some((s) => tokens.includes(s));
  // A named topic overrides a pronoun referring to the preceding turn.
  // GitHub labels many unrelated files. Boosting all of them hides topic changes.
  const previous =
    explicit || last?.title === "GitHub" ? "" : (last?.title ?? "");
  // Location by itself is useful for a biography. In a technical follow-up
  // the interrogative should not outweigh the subject of the question.
  if (
    tokens.includes("where") &&
    tokens.some(
      (t) =>
        vocabulary.has(t) &&
        !index.stop.includes(t) &&
        !index.follow.includes(t) &&
        !["where", "based", "live", "location", "located", "doron"].includes(t),
    )
  ) {
    query = query.replace(/\bwhere\b/g, "");
  }
  if (
    previous &&
    last &&
    /\b(year|date|when|tenure)\b/.test(query) &&
    /\b(19|20)\d\d\b/.test(last.text) &&
    /\b(work|employment|leave|start|join|left|joined|tenure|there)\b/.test(
      query,
    )
  ) {
    query = previous;
  }
  return { query: query.slice(0, 220), previous };
}

// A number elsewhere in a passage is not evidence for a requested metric.
export function supported(query: string, notes: Note[]) {
  const evidence = notes.map((n) => n.text.toLowerCase()).join(" ");
  // An install count cannot substantiate income, pricing or other money claims.
  if (
    /\b(earn(?:ed|s|ings)?|gross(?:ed)?|profit|revenue|income|wages?|price|pricing|budget)\b/.test(
      query,
    ) &&
    !/[$€£]|\b(usd|brl|dollars?|euros?)\b/.test(evidence)
  )
    return [];
  if (/\bembeddings?\b/.test(query) && !/\bembeddings?\b/.test(evidence))
    return [];
  const units =
    query.match(
      /\b(daily|weekly|monthly|annual|active|concurrent|peak|average|percent|revenue|budget|profit|headcount|pricing)\b/g,
    ) ?? [];
  if (units.some((unit) => !evidence.includes(unit))) return [];
  if (
    /\b(how many|how much|size|largest|biggest|smallest)\b/.test(query) &&
    !/\d|\bmillion\b/.test(evidence)
  )
    return [];
  if (
    /\b(team|teams|people|employees|developers)\b/.test(query) &&
    /\b(how many|size|largest|biggest|smallest)\b/.test(query) &&
    !/\b\d+ (?:people|employees|developers|engineers|members)\b/.test(evidence)
  )
    return [];
  return notes;
}

// Start dates change. Route hiring questions to Doron without confusing
// a past job's start date with availability for a new role.
export function asksAvailability(text: string) {
  if (/\b(did|was|started|joined|founded)\b/.test(text)) return false;
  const requests = [
    /\b(availability|notice period|earliest start|start date)\b/,
    /\bavailable (to|for|next|now|immediately)\b/,
    /\b(can|could|would|will|soon) (he|you|doron) (be )?(available|start|join|begin)\b/,
    /\bstart (working|immediately|next|tomorrow|a new)\b/,
    /\bjoin (our|my|the) team\b/,
    /\b(is|are) (he|doron|you) available\b/,
  ];
  return requests.some((request) => request.test(text));
}
