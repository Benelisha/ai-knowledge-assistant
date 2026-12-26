import type { Note } from "../types/chat";
const device = navigator as Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};
export const supportsInference =
  typeof Worker !== "undefined" &&
  typeof WebAssembly !== "undefined" &&
  !device.connection?.saveData &&
  (device.deviceMemory ?? 8) >= 4;

// One outstanding request per worker. Drop a stalled model without losing the
// evidence already rendered by Expo. Model weights are cached by Transformers.js.
function service(path: string, options?: WorkerOptions) {
  let worker: Worker | undefined;
  return (payload: unknown, timeout: number) =>
    new Promise<unknown>((resolve) => {
      worker ??= new Worker(new URL(path, document.baseURI), options);
      const abort = () => {
        clearTimeout(timer);
        worker?.terminate();
        worker = undefined;
        resolve(null);
      };
      const timer = setTimeout(abort, timeout);
      worker.onmessage = (e) => {
        clearTimeout(timer);
        resolve(e.data);
      };
      worker.onerror = abort;
      worker.postMessage(payload);
    });
}
const retrieve = service("./retrieve.js");
const generate = service("./inference/model.js", { type: "module" });
export async function refine(
  question: string,
  previous: string,
  notes: Note[],
) {
  const evidence = await retrieve({ question, previous }, 30000);
  // A stale cached worker must not attach a quote to the wrong version of a note.
  if (
    !Array.isArray(evidence) ||
    evidence.length !== notes.length ||
    !notes.every((n, i) => n.text === evidence[i].text)
  )
    return "";
  const response = await generate({ question, notes: evidence }, 90000);
  if (typeof response !== "string") return "";
  const span = response.trim().replace(/[.?!]+$/, "");
  if (span.length < 4 || /^(doron|true|false|none)$/i.test(span)) return "";
  return notes.some((n) => n.text.toLowerCase().includes(span.toLowerCase()))
    ? span
    : "";
}
