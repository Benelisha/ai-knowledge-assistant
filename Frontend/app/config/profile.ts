export const profile = {
  name: "Doron Ben-Elisha",
  email: "doron.elisha@gmail.com",
  linkedin: "https://www.linkedin.com/in/doronbenelisha/",
  repo: "https://github.com/Benelisha/ai-knowledge-assistant",
};
export const prompts = [
  ["AI projects", "What AI has Doron shipped?"],
  ["1M downloads", "Which game reached a million downloads?"],
  ["Tech stack", "What is his tech stack?"],
] as const;

// One optional next question lets recruiters explore a trade-off without a menu.
export const followUps: Record<number, string> = {
  0: "How does Nirvana validate structured output?",
  1: "How do you reduce AI costs?",
  2: "How do you switch between providers?",
  3: "How do you deal with rate limits?",
  8: "Why BM25 instead of embeddings?",
  9: "What makes Doron an AI engineer?",
  12: "How do you evaluate your RAG system?",
  16: "How do you deal with rate limits?",
  18: "How do you handle image moderation?",
  22: "How do you evaluate your RAG system?",
  25: "What AI has Doron shipped?",
};
