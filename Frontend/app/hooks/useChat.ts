import { useState, useRef, useEffect } from "react";
import {
  asksAvailability,
  normalize,
  resolveQuery,
  supported,
} from "../services/query";
import { followUps } from "../config/profile";
import { search, focusEvidence, compare } from "../services/search";
import { supportsInference, semantic, release } from "../services/inference";
import { eligible, matchTopic } from "../services/semantic";
import type { Turn, Runtime } from "../types/chat";

export function useChat() {
  const [messages, update] = useState<Turn[]>([]);
  const [value, set] = useState("");
  const [contact, setContact] = useState(false);

  const [runtime, setRuntime] = useState<Runtime>("Idle");

  useEffect(
    () => () => {
      sequence.current++;
      release();
    },
    [],
  );

  const sequence = useRef(0);
  const queue = useRef(Promise.resolve());
  function reset() {
    sequence.current++;
    setRuntime((r) => (r === "Loading" ? "Idle" : r));
    update([]);
    set("");
  }
  function ask(input: string) {
    const question = input.trim().slice(0, 220);
    if (!question) return;
    set("");
    const normalized = normalize(question);
    if (
      /\b(contact|how (?:can|do) i hire|send (?:you|him|doron) a message|reach out|reach you|reach him|reach doron|email|e-mail|(?:book|schedule|arrange|set up|have) (?:a )?(?:quick |short )?call|call (?:you|him|doron)|phone|linkedin|whatsapp|get in touch|interview)\b/i.test(
        normalized,
      )
    ) {
      setContact(true);
      return;
    }
    // Keep the original wording in the transcript. Resolve short follow-ups
    // once so the search can use context without rewriting the transcript.
    const last = [...messages].reverse().find((m) => m.notes.length)?.notes[0];

    const more =
      /^(?:yes|go on|more|tell me more|please elaborate|more details)[.!? ]*$/i.test(
        question,
      );
    // Resolve a brief follow-up against the last sourced turn. When no
    // suggested question exists, continue with the last source instead.
    const { query, previous } = resolveQuery(
      (more &&
        last &&
        (followUps[last.id]?.toLowerCase() || last.title.toLowerCase())) ||
        normalized,
      last,
    );
    const availability = asksAvailability(normalized);
    const greeting = /^(?:hi|hello|hey)[.! ]*$/i.test(question);
    const thanks = /^(?:thanks|thank you|thank you very much)[.! ]*$/i.test(
      question,
    );
    const parts = query
      .split(/\b(?:vs|versus|compared (?:with|to))\b/)
      .map((s) => s.trim())
      .filter(Boolean);
    const comparing = parts.length === 2;
    // Answer comparisons from two independent sources. Never pass one side's
    // evidence off as the answer to both halves of a question.
    const notes =
      availability || greeting || thanks
        ? []
        : comparing
          ? compare(parts)
          : supported(query, search(query, previous));
    const visible = comparing ? notes : focusEvidence(notes, query, last);
    const id = ++sequence.current;
    const turn = {
      question,
      id,
      notes: visible,
      offerContact: availability,
      done:
        availability ||
        comparing ||
        greeting ||
        thanks ||
        !supportsInference ||
        !eligible(query),
      answer: availability
        ? "Doron can confirm his start date directly. Send him the role and your preferred date."
        : notes.length
          ? undefined
          : greeting
            ? "Hi! Ask about Doron’s CV, AI projects or engineering experience."
            : thanks
              ? "You’re welcome. Tap “Hire me” to reach Doron directly."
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
    if (turn.done) {
      setRuntime((r) => (r === "Loading" ? "Idle" : r));
      return;
    }
    // Search paints first. A late worker result can update only its own turn.

    queue.current = queue.current.then(async () => {
      if (sequence.current !== id) return;
      setRuntime((r) => (r === "Ready" ? r : "Loading"));
      const result = await semantic(more ? query : question).catch(() => null);
      if (sequence.current !== id) return;
      setRuntime(result === null ? "Unavailable" : "Ready");
      const patch: Partial<Turn> = { done: true };
      if (Array.isArray(result)) {
        const hit = matchTopic(query, result, visible, last);
        if (hit) {
          patch.semantic = visible.length ? "ranked" : "related";
          patch.answer = undefined;
          patch.notes = visible.length
            ? [...visible].sort(
                (a, b) => Number(b.id === hit.id) - Number(a.id === hit.id),
              )
            : [hit];
        }
      }
      update((history) =>
        history.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      );
    });
  }
  return {
    messages,
    value,
    set,
    ask,
    reset,
    contact,
    setContact,
    runtime,
    busy: messages.at(-1)?.done === false,
  };
}
