import type { Note } from "../types/chat";
// Native Expo uses the bundled retrieval index without Python or browser workers.
export const supportsInference = false;
export async function refine(
  _question: string,
  _previous: string,
  _notes: Note[],
) {
  return "";
}
