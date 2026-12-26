import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUp,
  ArrowUpRight,
  Mail,
  RotateCcw,
  Code2,
  Orbit,
  Layers,
  Gamepad2,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import Orb from "./Orb";
import "./style.css";

const repo = "https://github.com/Benelisha/ai-knowledge-assistant";
const prompts = [
  [Sparkles, "AI projects", "What AI has Doron shipped?"],
  [Gamepad2, "1M downloads", "Which game reached a million downloads?"],
  [Layers, "Tech stack", "What is his tech stack?"],
];
let retrieval = new Worker("./retrieve.js");
let model;
function generate(question, notes) {
  return new Promise((resolve) => {
    model ??= new Worker(new URL("./model.js", import.meta.url), {
      type: "module",
    });
    const timer = setTimeout(() => {
      model.terminate();
      model = null;
      resolve("");
    }, 60000);
    model.onmessage = ({ data }) => {
      clearTimeout(timer);
      resolve(data);
    };
    model.onerror = () => {
      clearTimeout(timer);
      resolve("");
    };
    model.postMessage({ question, notes });
  });
}
function retrieve(question, previous) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      retrieval.terminate();
      retrieval = new Worker("./retrieve.js");
      resolve(null);
    }, 30000);
    retrieval.onmessage = ({ data }) => {
      clearTimeout(timer);
      resolve(data);
    };
    retrieval.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    retrieval.postMessage({ question, previous });
  });
}

// Broad questions need the whole list, even if the model singles out one tool.
function shortAnswer(question, notes, answer) {
  return (
    answer &&
    notes.length === 1 &&
    answer.length < 64 &&
    !/stack|skills|tools|technologies|languages|projects|experience/i.test(
      question,
    )
  );
}

function Passage({ text, answer }) {
  const start = answer ? text.toLowerCase().indexOf(answer.toLowerCase()) : -1;
  if (start < 0) return <p>{text}</p>;
  const end = start + answer.length;
  return (
    <p>
      {text.slice(0, start)}
      <mark>{text.slice(start, end)}</mark>
      {text.slice(end)}
    </p>
  );
}

let queue = Promise.resolve();
function App() {
  const [value, set] = useState(""),
    [messages, update] = useState([]),
    [busy, wait] = useState(false);
  const log = useRef(),
    sequence = useRef(0);
  useEffect(() => {
    log.current?.lastElementChild?.scrollIntoView({ block: "nearest" });
  }, [messages]);
  async function ask(question) {
    question = question.trim();
    if (!question || busy) return;
    set("");
    wait(true);
    const history = messages.slice(-9);
    const id = ++sequence.current;
    const show = (answer) => update([...history, { question, ...answer }]);
    show({});
    const notes = await retrieve(
      question,
      messages.at(-1)?.notes?.[0]?.title || "",
    );
    if (!Array.isArray(notes)) {
      show({ answer: "Couldn’t load the index. Please reload." });
      wait(false);
      return;
    }
    if (!notes.length) {
      show({ answer: "I couldn’t find that in Doron’s notes." });
      wait(false);
      return;
    }
    show({ notes, id });
    wait(false);
    // Serialise WASM inference without blocking the next question.
    queue = queue.then(async () => {
      if (sequence.current !== id) return;
      const output = (await generate(question, notes))
        .trim()
        .replace(/[.?!]+$/, "");
      // Quote only contiguous evidence. Unverified generations never reach the UI.
      const match = notes.find((n) =>
        n.text.toLowerCase().includes(output.toLowerCase()),
      );
      const accepted =
        match &&
        output.length >= 4 &&
        !/^(doron|true|false|none)$/i.test(output);
      update((all) =>
        all.map((m) =>
          m.id === id
            ? { ...m, answer: accepted ? output : "", done: true }
            : m,
        ),
      );
    });
  }
  return (
    <>
      <header>
        <a
          href="https://www.linkedin.com/in/doronbenelisha/"
          target="_blank"
          rel="noreferrer"
        >
          <Orbit size={24} />
          Doron Ben-Elisha
        </a>
        <nav>
          <a
            href={repo}
            target="_blank"
            rel="noreferrer"
            title="Source code"
            aria-label="Source code"
          >
            <Code2 />
          </a>
          <a
            href="mailto:doron.elisha@gmail.com"
            title="Email Doron"
            aria-label="Email Doron"
          >
            <Mail />
          </a>
        </nav>
      </header>
      <main className={messages.length ? "chat" : ""}>
        <div className="orb">
          <Orb
            busy={busy || !!(messages.at(-1)?.notes && !messages.at(-1)?.done)}
          />
        </div>
        {!messages.length ? (
          <h1>
            Ask <em>Doron</em>
          </h1>
        ) : (
          <section ref={log} aria-live="polite">
            {messages.map(({ question, notes, answer, done }, i) => (
              <article key={i}>
                <div className="question">{question}</div>
                {notes ? (
                  <>
                    <div
                      className="evidence"
                      data-mode={
                        answer ? "generated" : done ? "source" : "loading"
                      }
                    >
                      {shortAnswer(question, notes, answer) && (
                        <strong>{answer}</strong>
                      )}
                      {notes.map((n) => (
                        <div key={n.id}>
                          <Passage
                            text={n.text}
                            answer={
                              shortAnswer(question, notes, answer) ? "" : answer
                            }
                          />
                          <a href={n.url} target="_blank" rel="noreferrer">
                            {n.title}
                            <ArrowUpRight size={13} />
                          </a>
                        </div>
                      ))}
                    </div>
                  </>
                ) : answer ? (
                  <p>{answer}</p>
                ) : (
                  <i aria-label="Searching" />
                )}
              </article>
            ))}
          </section>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(value);
          }}
        >
          {messages.length > 0 && (
            <button
              type="button"
              disabled={busy}
              aria-label="Reset chat"
              onClick={() => {
                sequence.current++;
                update([]);
                set("");
              }}
            >
              <RotateCcw size={18} />
            </button>
          )}
          <input
            aria-label="Question"
            placeholder={
              messages.length ? "Ask a follow-up…" : "Ask about my work…"
            }
            value={value}
            maxLength={220}
            onChange={(e) => set(e.target.value)}
          />
          <button
            className="send"
            aria-label="Send"
            disabled={busy || !value.trim()}
          >
            {busy ? <i /> : <ArrowUp />}
          </button>
        </form>
        {!messages.length && (
          <aside>
            {prompts.map(([Icon, label, q]) => (
              <button key={label} onClick={() => ask(q)}>
                <Icon size={15} />
                {label}
              </button>
            ))}
          </aside>
        )}
      </main>
      <footer>
        <ShieldCheck size={15} />
        On-device AI
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
