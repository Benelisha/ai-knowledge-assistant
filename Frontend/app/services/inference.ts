const device = globalThis.navigator as Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};
export const supportsInference =
  typeof document !== "undefined" &&
  typeof Worker !== "undefined" &&
  typeof WebAssembly !== "undefined" &&
  !device.connection?.saveData &&
  (device.deviceMemory ?? 8) >= 4;

// useChat sends one question at a time. Reuse the worker to keep topic vectors.
let worker: Worker | undefined;
let cancelRequest: (() => void) | undefined;

export function release() {
  cancelRequest?.();
  worker?.terminate();
  worker = undefined;
}

export function semantic(question: string): Promise<number[] | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(stopWorker, 60000);
    cancelRequest = stopWorker;

    function finish(scores: number[] | null) {
      clearTimeout(timer);
      cancelRequest = undefined;
      resolve(scores);
    }

    // Keep the keyword answer if loading fails or takes too long.
    function stopWorker() {
      worker?.terminate();
      worker = undefined;
      finish(null);
    }

    try {
      if (!worker) {
        const url = new URL("./inference/model.js", document.baseURI);
        worker = new Worker(url, { type: "module" });
      }
      worker.onerror = stopWorker;
      worker.onmessage = (event) => {
        const scores = event.data;
        if (Array.isArray(scores) && scores.every(Number.isFinite)) {
          finish(scores);
        } else {
          finish(null);
        }
      };
      worker.postMessage({ question });
    } catch {
      stopWorker();
    }
  });
}
