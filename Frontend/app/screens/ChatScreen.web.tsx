import { useEffect, useRef, useState } from "react";
import ArrowUp from "lucide-react/icons/arrow-up";
import ArrowUpRight from "lucide-react/icons/arrow-up-right";
import Mail from "lucide-react/icons/mail";
import RotateCcw from "lucide-react/icons/rotate-ccw";
import Code2 from "lucide-react/icons/code-2";
import { BuildInfo } from "../components/BuildInfo.web";
import Orbit from "lucide-react/icons/orbit";
import Layers from "lucide-react/icons/layers";
import Gamepad2 from "lucide-react/icons/gamepad-2";
import Sparkles from "lucide-react/icons/sparkles";
import ShieldCheck from "lucide-react/icons/shield-check";
import Orb from "../components/Orb.web";
import { Contact } from "../components/Contact.web";
import { useChat } from "../hooks/useChat";
import { profile, prompts, followUps } from "../config/profile";
import type { Note } from "../types/chat";
import "../theme/web.css";

const icons = [Sparkles, Gamepad2, Layers];
// Broad questions need the whole list, even if the model singles out one tool.
function shortAnswer(question: string, notes: Note[], answer?: string) {
  return (
    answer &&
    notes.length === 1 &&
    answer.length < 64 &&
    // A matched phrase can mean the opposite when removed from context.
    // Only promote a verified project name for a direct identification question.
    /^which game/i.test(question) &&
    answer.toLowerCase() === notes[0].title.toLowerCase()
  );
}

function Passage({ text, answer }: { text: string; answer?: string }) {
  const start = answer ? text.toLowerCase().indexOf(answer.toLowerCase()) : -1;
  if (!answer || start < 0) return <p>{text}</p>;
  const end = start + answer.length;
  return (
    <p>
      {text.slice(0, start)}
      <mark>{text.slice(start, end)}</mark>
      {text.slice(end)}
    </p>
  );
}

export default function ChatScreen() {
  const {
    messages,
    value,
    set,
    ask,
    reset,
    contact,
    setContact,
    busy,
    toggleAI,
    mode,
    runtime,
    selectMode,
    ai,
  } = useChat();
  const [info, showInfo] = useState(false);
  const log = useRef<HTMLElement>(null);
  useEffect(() => {
    log.current?.lastElementChild?.scrollIntoView({ block: "nearest" });
  }, [messages]);
  const next = followUps[messages.at(-1)?.notes[0]?.id ?? -1];
  return (
    <div className="portfolio">
      <header>
        <a href={profile.linkedin} target="_blank" rel="noreferrer">
          <Orbit size={23} />
          {profile.name}
        </a>
        <nav>
          <a
            href={profile.repo}
            aria-label="Source code"
            target="_blank"
            rel="noreferrer"
          >
            <Code2 />
          </a>
          <button className="contact" onClick={() => setContact(true)}>
            <Mail size={16} /> Contact
          </button>
        </nav>
      </header>
      <main className={messages.length ? "chat" : ""}>
        <div className="orb">
          <Orb busy={busy} />
        </div>
        {!messages.length ? (
          <h1>
            Ask <em>Doron</em>
          </h1>
        ) : (
          <section ref={log} aria-live="polite">
            {messages.map(({ question, notes, answer, done, semantic }, i) => (
              <article key={i} data-mode={done ? "done" : "loading"}>
                <div className="question">{question}</div>
                {notes.length ? (
                  <>
                    <div
                      className="evidence"
                      data-mode={
                        semantic
                          ? "semantic"
                          : answer
                            ? "generated"
                            : done
                              ? "source"
                              : "loading"
                      }
                    >
                      {semantic === "related" && <small>Closest match</small>}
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
                ) : answer && done ? (
                  <p>{answer}</p>
                ) : (
                  <i aria-label="Searching" />
                )}
                {i === messages.length - 1 && next && (
                  <button className="followUp" onClick={() => ask(next)}>
                    {next}
                    <ArrowUpRight size={15} />
                  </button>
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

              aria-label="Reset chat"
              onClick={reset}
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
          <button className="send" aria-label="Send" disabled={!value.trim()}>
            <ArrowUp />
          </button>
        </form>
        {!messages.length && (
          <aside>
            {prompts.map(([label, q], i) => {
              const Icon = icons[i];
              return (
                <button key={label} onClick={() => ask(q)}>
                  <Icon size={15} />
                  {label}
                </button>
              );
            })}
          </aside>
        )}
      </main>
      <footer>
        <button
          aria-pressed={ai}
          title="Toggle local AI. Search always works."
          onClick={toggleAI}
        >
          <ShieldCheck size={15} />
          {ai ? "On-device AI" : "Local search"}
        </button>
        <span aria-hidden="true">·</span>
        <button onClick={() => showInfo(true)}>
          <Code2 size={16} />
          How I built it
        </button>
      </footer>
      {info && (
        <BuildInfo
          mode={mode}
          runtime={runtime}
          select={selectMode}
          close={() => showInfo(false)}
        />
      )}
      {contact && <Contact close={() => setContact(false)} />}
    </div>
  );
}
