import { useEffect, useRef } from "react";
import Check from "lucide-react/icons/check";
import X from "lucide-react/icons/x";
import Arrow from "lucide-react/icons/arrow-up-right";
import { profile } from "../config/profile";
import type { Mode, Runtime } from "../types/chat";

const models = {
  mini: {
    name: "MiniLM L3",
    size: "17.5 MB",
    description:
      "Matches paraphrases to portfolio topics. If a keyword search misses, a confident match appears with its source.",
    url: "https://huggingface.co/Xenova/paraphrase-MiniLM-L3-v2",
  },
  flan: {
    name: "FLAN-T5 Small",
    size: "95 MB",
    description:
      "FastAPI checks the passages in a Python browser worker. FLAN-T5 suggests a short answer. Only words found in the source can appear.",
    url: "https://huggingface.co/Xenova/flan-t5-small",
  },
  search: {
    name: "Search only",
    size: "0 MB",
    description: "Uses the bundled BM25 index without downloading a model.",
    url: "",
  },
};
type Props = {
  mode: Mode;
  runtime: Runtime;
  select: (mode: Mode) => void;
  close: () => void;
};

export function BuildInfo({ mode, runtime, select, close }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const model = models[mode];
  const status =
    mode === "search"
      ? "No model"
      : runtime === "Idle"
        ? "Loads on demand"
        : runtime === "Unavailable"
          ? "Search fallback"
          : runtime;
  return (
    <dialog
      className="build"
      aria-label="How I built it"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="card">
        <div className="row">
          <b>How I built it</b>
          <button aria-label="Close" onClick={close}>
            <X size={18} />
          </button>
        </div>
        <p>
          I built the interface in React and Expo. Python scores my notes with
          BM25 so your browser can search them instantly.
        </p>
        <div className="row">
          <b>On this device</b>
          <small role="status">{status}</small>
        </div>
        <div className="choices">
          {(Object.keys(models) as Mode[]).map((key) => (
            <button
              key={key}
              aria-pressed={mode === key}
              onClick={() => select(key)}
            >
              {mode === key && <Check size={15} />}
              {models[key].name}
              <span>{models[key].size}</span>
            </button>
          ))}
        </div>
        <p>{model.description}</p>
        <p>Questions stay on your device. Sizes exclude the Transformers.js and WebAssembly runtime.</p>
        <div className="row">
          <a
            href={profile.repo + "/blob/main/docs/interview-guide.md"}
            target="_blank"
            rel="noreferrer"
          >
            Code walkthrough <Arrow size={14} />
          </a>
          {model.url && (
            <a href={model.url} target="_blank" rel="noreferrer">
              Hugging Face <Arrow size={14} />
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}
