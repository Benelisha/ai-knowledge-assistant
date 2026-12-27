import { useState, useRef, useEffect } from "react";
import {
  firstAnswer,
  finishAnswer,
  lastSource,
  wantsContact,
  wantsCV,
} from "../services/answer";
import { normalize } from "../services/query";
import { supportsInference, semantic, release } from "../services/inference";
import type { Turn, Runtime, Note } from "../types/chat";

export function useChat() {
  const [messages, setMessages] = useState<Turn[]>([]);
  const [value, setValue] = useState("");
  const [contact, setContact] = useState(false);
  const [runtime, setRuntime] = useState<Runtime>("Idle");
  const latestId = useRef(0);
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    return function cleanup() {
      latestId.current++;
      release();
    };
  }, []);

  function reset() {
    latestId.current++;
    setMessages([]);
    setValue("");
    if (runtime === "Loading") setRuntime("Idle");
  }

  function ask(input: string) {
    const question = input.trim().slice(0, 220);
    if (!question) return;
    setValue("");
    const text = normalize(question);
    if (!wantsCV(question) && wantsContact(text)) {
      setContact(true);
      return;
    }

    // Show the keyword result immediately, even when the model is still loading.
    const last = lastSource(messages);
    const id = ++latestId.current;
    const { turn, query, modelInput } = firstAnswer(id, question, text, last);
    const useModel = supportsInference && modelInput !== undefined;
    turn.done = !useModel;
    setMessages((history) => {
      const recent = history
        .slice(-9)
        .map((message) => ({ ...message, done: true }));
      return [...recent, turn];
    });

    if (!useModel || query === undefined) {
      if (runtime === "Loading") setRuntime("Idle");
      return;
    }
    // Only one question can use the model at a time.
    queue.current = queue.current.then(() =>
      checkModel(turn, query, modelInput, last),
    );
  }

  async function checkModel(
    turn: Turn,
    query: string,
    input: string,
    last?: Note,
  ) {
    if (turn.id !== latestId.current) return;
    setRuntime((status) => (status === "Ready" ? status : "Loading"));
    const scores = await semantic(input);
    // The user may have reset the chat or sent another question while waiting.
    if (turn.id !== latestId.current) return;
    setRuntime(scores ? "Ready" : "Unavailable");
    const reply = finishAnswer(turn, query, scores, last);
    setMessages((history) =>
      history.map((message) => (message.id === turn.id ? reply : message)),
    );
  }

  const busy = messages.at(-1)?.done === false;
  return {
    messages,
    value,
    setValue,
    ask,
    reset,
    contact,
    setContact,
    runtime,
    busy,
  };
}
