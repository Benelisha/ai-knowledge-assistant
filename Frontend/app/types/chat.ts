export type Note = { id: number; title: string; text: string; url: string };
export type Turn = {
  id: number;
  question: string;
  notes: Note[];
  answer?: string;
  done: boolean;
};
