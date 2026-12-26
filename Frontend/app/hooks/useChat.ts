import { useState, useRef } from "react";
import { followUps } from "../config/profile";
import { search, focusEvidence } from "../services/search";
import { supportsInference, refine } from "../services/inference";
import type { Turn } from "../types/chat";

export function useChat() {
  const [messages, update] = useState<Turn[]>([]);
  const [value, set] = useState("");
  const [contact, setContact] = useState(false);
  const [ai, setAI] = useState(supportsInference);
  const sequence = useRef(0);
  const queue = useRef(Promise.resolve());
  function reset() {
    sequence.current++;
    update([]);
    set("");
  }
  function ask(input: string) {
    const question = input.trim().slice(0, 220);
    if (!question) return;
    set("");
    if (
      /\b(contact|how (?:can|do) i hire|send (?:you|him|doron) a message|reach out|reach you|reach him|reach doron|email|e-mail|schedule a call|call (?:you|him|doron)|phone|linkedin|whatsapp|get in touch|interview)\b/i.test(
        question,
      )
    ) {
      setContact(true);
      return;
    }
    // Keep the original wording in the transcript. Resolve short follow-ups
    // once so the in-memory search and Python worker see the same query.
    const last = [...messages].reverse().find((m) => m.notes.length)?.notes[0];
    const previous = last?.title || "";
    const more =
      /^(?:yes|go on|more|tell me more|please elaborate|more details)[.!? ]*$/i.test(
        question,
      );
    const query = (more && last && followUps[last.id]) || question;
    const greeting = /^(?:hi|hello|hey)[.! ]*$/i.test(question);
    const thanks = /^(?:thanks|thank you|thank you very much)[.! ]*$/i.test(
      question,
    );
    const notes = greeting || thanks ? [] : search(query, previous);
    const visible = focusEvidence(notes, query, last);
    const id = ++sequence.current;
    const turn = {
      question,
      id,
      notes: visible,
      done: !notes.length || !ai,
      answer: notes.length
        ? undefined
        : greeting
          ? "Hi! Want to explore Doron’s AI projects or his engineering background?"
          : thanks
            ? "You’re welcome. You can use Contact to reach Doron directly."
            : /salary|compensation|availability|available|start date/i.test(
                  question,
                )
              ? "I don’t have that information. Doron can confirm it directly."
              : "I couldn’t find that in Doron’s notes.",
    };
    update((history) => [
      ...history.slice(-9).map((m) => ({ ...m, done: true })),
      turn,
    ]);
    if (turn.done) return;
    // A new question can render immediately while the model downloads.
    queue.current = queue.current.then(async () => {
      if (sequence.current !== id) return;
      const span = await refine(query, previous, notes).catch(() => "");
      const answer = visible.some((n) =>
        n.text.toLowerCase().includes(span.toLowerCase()),
      )
        ? span
        : "";
      if (sequence.current === id)
        update((history) =>
          history.map((m) => (m.id === id ? { ...m, done: true, answer } : m)),
        );
    });
  }
  function toggleAI() {
    if (ai) {
      sequence.current++;
      update((history) => history.map((m) => ({ ...m, done: true })));
    }
    setAI(!ai);
  }
  return {
    messages,
    value,
    set,
    ask,
    reset,
    contact,
    setContact,
    ai,
    toggleAI,
    busy: messages.at(-1)?.done === false,
  };
}
