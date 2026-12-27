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

// One outstanding request per worker. Drop a stalled model without losing the
// evidence already rendered by Expo. Model weights are cached by Transformers.js.
function service(path: string, options?: WorkerOptions) {
  let worker: Worker | undefined;
  let cancel: (() => void) | undefined;
  const run = (payload: unknown, timeout: number) =>
    new Promise<unknown>((resolve) => {
      worker ??= new Worker(new URL(path, document.baseURI), options);
      const abort = () => {
        clearTimeout(timer);
        worker?.terminate();
        worker = undefined;
        resolve(null);
      };
      cancel = abort;
      const timer = setTimeout(abort, timeout);
      worker.onmessage = (e) => {
        clearTimeout(timer);
        cancel = undefined;
        resolve(e.data);
      };
      worker.onerror = abort;
      worker.postMessage(payload);
    });
  return Object.assign(run, {
    stop: () => {
      cancel?.();
      cancel = undefined;
      worker?.terminate();
      worker = undefined;
    },
  });
}

const encode = service("./inference/model.js", { type: "module" });
export function release() {
  encode.stop();
}
export async function semantic(question: string): Promise<number[] | null> {
  const result = await encode({ question }, 60000);
  return Array.isArray(result) && result.every(Number.isFinite) ? result : null;
}
