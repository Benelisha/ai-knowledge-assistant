import type { Note } from "../types/chat";
export const supportsInference = false;
export function release() {}
export async function semantic(_question: string): Promise<number[] | null> {
  return null;
}
export async function refine(
  _question: string,
  _previous: string,
  _notes: Note[],
): Promise<string | null> {
  return null;
}
