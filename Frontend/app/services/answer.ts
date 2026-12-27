import { followUps } from "../config/profile";
import type { Note, Turn } from "../types/chat";
import { asksAvailability, resolveQuery, supported } from "./query";
import { compare, focusEvidence, search } from "./search";
import { eligible, matchTopic } from "./semantic";

import { cv } from "../config/index.json";

// A request for a document takes priority over game download statistics.
export function wantsCV(question: string) {
  const text = question.toLowerCase().replaceAll("é", "e");
  const mentionsCV = /\b(cv|c\.v|resume|curriculum vitae)\b/.test(text);
  if (!mentionsCV) return false;
  if (
    /\b(download|downloadable|email|provide|request|want|need|find|pdf|file|copy|link|send|share|get|give|view|see|open|show|attach|access)\b/.test(
      text,
    )
  )
    return true;
  return /^(?:tell me about )?(?:(?:my|your|his|doron['’]s|the) )?(?:cv|c\.v|resume|curriculum vitae)(?: please)?[.!?]*$/.test(
    text,
  );
}

export function wantsContact(text: string) {
  const requests = [
    /\b(contact|email|e-mail|phone|linkedin|whatsapp|interview|get in touch)\b/,
    /\bhow (can|do) i hire\b/,
    /\bsend (you|him|doron) a message\b/,
    /\breach (out|you|him|doron)\b/,
    /\b(book|schedule|arrange|set up|have) (a )?(quick |short )?call\b/,
    /\bcall (you|him|doron)\b/,
  ];
  return requests.some((request) => request.test(text));
}

export function lastSource(messages: Turn[]) {
  for (let i = messages.length - 1; i >= 0; i--) {
    const source = messages[i].notes[0];
    if (source) return source;
  }
}

// A turn is one question and its reply. Keep the original wording for display.
export function firstAnswer(
  id: number,
  question: string,
  text: string,
  last?: Note,
) {
  const turn: Turn = { id, question, notes: [], done: true };
  if (wantsCV(question)) {
    turn.answer = cv.summary;
    turn.offerCV = true;
    return { turn };
  }
  if (asksAvailability(text)) {
    turn.offerContact = true;
    turn.answer =
      "Doron can confirm his start date directly. Send him the role and your preferred date.";
    return { turn };
  }
  if (/^(hi|hello|hey)[.! ]*$/i.test(question)) {
    turn.answer =
      "Hi! Ask about Doron’s CV, AI projects or engineering experience.";
    return { turn };
  }
  if (/^(thanks|thank you|thank you very much)[.! ]*$/i.test(question)) {
    turn.answer = "You’re welcome. Tap “Hire me” to reach Doron directly.";
    return { turn };
  }

  const more =
    /^(yes|go on|more|tell me more|please elaborate|more details)[.!? ]*$/i.test(
      question,
    );
  if (more && last) {
    const nextQuestion = followUps[last.id] || last.title;
    text = nextQuestion.toLowerCase();
  }
  const { query, previous } = resolveQuery(text, last);
  const parts = query
    .split(/\b(?:vs|versus|compared with|compared to)\b/)
    .map((part) => part.trim())
    .filter(Boolean);
  const comparing = parts.length === 2;
  if (comparing) {
    turn.notes = compare(parts);
  } else {
    const matches = search(query, previous);
    const verified = supported(query, matches);
    turn.notes = focusEvidence(verified, query, last);
  }

  if (!turn.notes.length) {
    turn.answer = "I couldn’t find that in Doron’s notes.";
    if (
      /salary|compensation|availability|available|start date/i.test(question)
    ) {
      turn.answer =
        "I don’t have that information. Doron can confirm it directly.";
    }
  }
  if (comparing || !eligible(query)) return { turn };
  const modelInput = more ? query : question;
  return { turn, query, modelInput };
}

// MiniLM can fill a missing answer or move an existing source to the front.
export function finishAnswer(
  turn: Turn,
  query: string,
  scores: number[] | null,
  last?: Note,
): Turn {
  const finished = { ...turn, done: true };
  if (!scores) return finished;
  const hit = matchTopic(query, scores, turn.notes, last);
  if (!hit) return finished;
  if (!turn.notes.length) {
    return {
      ...finished,
      answer: undefined,
      semantic: "related",
      notes: [hit],
    };
  }
  const first = turn.notes.find((note) => note.id === hit.id);
  if (!first) return finished;
  const others = turn.notes.filter((note) => note.id !== hit.id);
  return { ...finished, semantic: "ranked", notes: [first, ...others] };
}
