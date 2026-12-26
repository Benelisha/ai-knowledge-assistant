import { useState, useRef, useEffect } from "react";
import { normalize, resolveQuery, supported } from "../services/query";
import { followUps } from "../config/profile";
import { search, focusEvidence, compare } from "../services/search";
import {
  supportsInference,
  refine,
  semantic,
  release,
} from "../services/inference";
import { eligible, matchTopic } from "../services/semantic";
import type { Turn, Mode, Runtime } from "../types/chat";

export function useChat() {
  const [messages, update] = useState<Turn[]>([]);
  const [value, set] = useState("");
  const [contact, setContact] = useState(false);
  const [mode, setMode] = useState<Mode>(supportsInference ? "mini" : "search");
  const [runtime, setRuntime] = useState<Runtime>("Idle");
  const generation = useRef(0);
  useEffect(
    () => () => {
      generation.current++;
      release();
    },
    [],
  );
  const ai = mode !== "search";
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
    // once so the in-memory search and Python worker see the same query.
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
      greeting || thanks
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
      done:
        comparing ||
        greeting ||
        thanks ||
        !ai ||
        (mode === "flan" ? !notes.length : !eligible(query)),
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
    // Search paints first. A late worker result can update only its own turn.
    const workerGeneration = generation.current;
    queue.current = queue.current.then(async () => {
      if (sequence.current !== id) return;
      setRuntime((r) => (r === "Ready" ? r : "Loading"));
      const result =
        mode === "mini"
          ? await semantic(more ? query : question).catch(() => null)
          : await refine(query, previous, notes).catch(() => null);
      if (generation.current !== workerGeneration) return;
      setRuntime(result === null ? "Unavailable" : "Ready");
      if (sequence.current !== id) return;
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
      } else if (
        typeof result === "string" &&
        visible.some((n) => n.text.toLowerCase().includes(result.toLowerCase()))
      ) {
        patch.answer = result;
      }
      update((history) =>
        history.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      );
    });
  }
  function selectMode(next: Mode) {
    if (next === mode) return;
    generation.current++;
    sequence.current++;
    release();
    queue.current = Promise.resolve();
    update((history) => history.map((m) => ({ ...m, done: true })));
    setRuntime("Idle");
    setMode(next);
  }
  function toggleAI() {
    selectMode(ai ? "search" : "mini");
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
    mode,
    runtime,
    selectMode,
    busy: messages.at(-1)?.done === false,
  };
}
