export type Note = { id: number; title: string; text: string; url: string };
export type Turn = {
  id: number;
  question: string;
  notes: Note[];
  answer?: string;
  semantic?: "related" | "ranked";
  done: boolean;
};
export type Mode = "search" | "mini" | "flan";
export type Runtime = "Idle" | "Loading" | "Ready" | "Unavailable";
