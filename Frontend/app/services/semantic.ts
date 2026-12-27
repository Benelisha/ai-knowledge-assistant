import index from "../config/index.json";
import type { Note } from "../types/chat";
import { supported } from "./query";

// Similarity is not a probability. Treat it as a way to suggest a source,
// never a reason to override an explicit refusal or invent a numeric fact.
export function eligible(text: string) {
  const words = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  return (
    !words.some((w) => index.blocked.includes(w)) &&
    !/\b(visa|college|university|school|sponsorship|price|cost per|weekends?|start date|location of|how much|how many|salary|team size)\b/i.test(
      text,
    )
  );
}

export function matchTopic(
  question: string,
  scores: number[],
  notes: Note[],
  last?: Note,
): Note | undefined {
  if (scores.length !== index.documents.length || !eligible(question)) return;
  const follows = /\b(it|its|there|those|that|they|this)\b/i.test(question);
  const ranked = [];
  for (const [id, similarity] of scores.entries()) {
    const note = index.documents[id];
    let score = similarity;
    if (follows && last?.title === note.title && last.url === note.url) {
      score += 0.045;
    }
    ranked.push({ id, score });
  }
  ranked.sort((a, b) => b.score - a.score);

  // Require both a good match and a clear lead over the second choice.
  const [top, second] = ranked;
  if (top.score < 0.36 || top.score - second.score < 0.065) return;
  const { id, title, text, url } = index.documents[top.id];
  if (notes.length && !notes.some((n) => n.id === id)) return;
  return supported(question, [{ id, title, text, url }])[0];
}
