export const profile = {
  name: "Doron Ben-Elisha",
  email: "doron.elisha@gmail.com",
  linkedin: "https://www.linkedin.com/in/doronbenelisha/",
  repo: "https://github.com/Benelisha/ai-knowledge-assistant",
};
export const prompts = [
  ["My CV", "Tell me about Doron’s CV."],
  ["AI projects", "What AI has Doron shipped?"],
  ["1M downloads", "Which game reached a million downloads?"],
] as const;

// One optional next question lets recruiters explore a trade-off without a menu.
export const followUps: Record<number, string> = {
  4: "How did he protect API keys?",
  5: "What came before banking?",
  6: "How does Nirvana validate structured output?",
  26: "What AI has Doron shipped?",
  28: "And on the backend?",
  29: "What is MiniLM?",
  30: "Which Xenova weights does this use?",
  0: "How does Nirvana validate structured output?",
  1: "How do you reduce AI costs?",
  2: "How do you switch between providers?",
  3: "How do you deal with rate limits?",
  8: "Why BM25 instead of embeddings?",
  9: "What is his tech stack?",
  12: "How do you evaluate your retrieval system?",
  16: "How do you deal with rate limits?",
  18: "How do you handle image moderation?",
  22: "How do you evaluate your retrieval system?",
  25: "What AI has Doron shipped?",
};
