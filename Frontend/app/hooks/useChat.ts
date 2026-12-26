import { useState, useRef } from "react";
import { search } from "../services/search";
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
      /\b(contact|how (?:can|do) i hire|send (?:you|him|doron) a message|reach out|reach you|reach him|reach doron|email|e-mail|call|phone|linkedin|whatsapp|get in touch|interview)\b/i.test(
        question,
      )
    ) {
      setContact(true);
      return;
    }
    const previous = messages.at(-1)?.notes[0]?.title || "";
    const notes = search(question, previous);
    const id = ++sequence.current;
    const turn = {
      question,
      id,
      notes,
      done: !notes.length || !ai,
      answer: notes.length
        ? undefined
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
      const answer = await refine(question, previous, notes).catch(() => "");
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
