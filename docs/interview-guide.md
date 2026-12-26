# Ask Doron · Engineering walkthrough

## A 30-second answer

“I built a portfolio chatbot that can answer questions without sending the conversation to a server. I wrote the retrieval service in Python with FastAPI and built the interface in React and Expo. Python exports a small search index so even a phone can show evidence immediately. On supported browsers, a local model reads the best passages and suggests a short answer. I check that answer against the source text before displaying it.”

## Follow one question through the app

Ask **“Which game reached a million downloads?”**

1. **React** collects the question. The shared chat hook keeps the last ten turns in memory. A contact request opens the contact panel immediately.
2. **Retrieval** normalizes words and ranks the public notes with BM25. A rare term like “downloads” carries more weight than common words. The app returns up to two strong matches. The Nirvana passage and Google Play link are visible before a model is ready.
3. **FastAPI** defines a Python endpoint called `POST /retrieve`. For the web demo, a background worker loads Python through Pyodide and calls FastAPI in memory. It checks that Python and the bundled index returned the same passages. During development, the same endpoint can run under Uvicorn at localhost. GitHub Pages only serves files.
4. **Generation** happens in another worker. Transformers.js passes the question and retrieved text to a small model. This retrieval step followed by generation is RAG. There is no training step when a fact changes.
5. **Verification** accepts a generated phrase only when it occurs in the evidence. For this question the model can answer “Nirvana.” Broad questions keep the surrounding sentence. A matching quote can still be misleading, so the source remains visible. If generation fails, the retrieved text stays on screen.

## Where does FLAN-T5 come from?

[Google’s FLAN-T5 Small](https://huggingface.co/google/flan-t5-small) is a text-to-text transformer. T5 stands for Text-to-Text Transfer Transformer. Google fine-tuned T5 on tasks written as instructions. Given a prompt, its encoder reads the text and its decoder generates an answer a token at a time.

This app uses [Xenova’s ONNX conversion on Hugging Face](https://huggingface.co/Xenova/flan-t5-small). ONNX is a portable model format. The app selects 8-bit quantized weights to reduce the download and memory requirements. Transformers.js uses ONNX Runtime and WebAssembly to run the model in the browser. Hugging Face hosts the files. It does not answer the questions.

**What I built** — the knowledge base, search, FastAPI endpoint, browser integration, evidence checks, conversational behavior, UI and tests. Google trained the underlying model.

## File map

| File | What to look for |
| --- | --- |
| [knowledge.py](../Backend/app/knowledge.py) | Each entry has a label, link, search hints and a public passage. Only passage text goes into the model prompt. |
| [retrieval.py](../Backend/app/retrieval.py) | Tokenization, aliases, BM25 weights, follow-up scoring and rejection of weak matches. |
| [main.py](../Backend/app/main.py) | FastAPI request and response validation. A question is limited to 220 characters. |
| [export_index.py](../Backend/export_index.py) | Writes the portable [index.json](../Frontend/app/config/index.json). Regenerate it after editing facts or search rules. |
| [index.tsx](../Frontend/index.tsx) | Expo entry point. Metro selects [web](../Frontend/app/screens/ChatScreen.web.tsx) or [native](../Frontend/app/screens/ChatScreen.tsx) screens. |
| [useChat.ts](../Frontend/app/hooks/useChat.ts) | Routes greetings, contact and follow-ups. Sequence numbers prevent late results from replacing newer answers. |
| [search.ts](../Frontend/app/services/search.ts) | Ranks the precomputed index locally in TypeScript, including on native devices. |
| [inference.web.ts](../Frontend/app/services/inference.web.ts) | Decides whether to run the workers, limits wait times and checks generated spans. |
| [retrieve.js](../Frontend/public/retrieve.js) | Loads Pyodide, mounts the Python files and invokes FastAPI in the browser via ASGI. |
| [model.js](../Frontend/workers/model.js) | Chooses the model, builds the prompt and limits the response to 44 new tokens. |
| [Orb.web.tsx](../Frontend/app/components/Orb.web.tsx) | Rotates a sphere of particles and draws it onto a canvas. No video or remote renderer. |
| [questions.json](../Frontend/tests/questions.json) | Expected passage IDs used by both Python and TypeScript tests. |
| [interview.mjs](../Frontend/tests/interview.mjs) | Drives Chrome like a recruiter and checks responses to [30 questions](../Frontend/tests/interview.json). |

## Trade-offs worth discussing

- **Why two search paths?** The TypeScript path gives instant results without downloading Python. Running the same Python service in the browser demonstrates the API and checks parity, at the cost of another runtime. For a lighter site I would move that comparison entirely into CI.
- **What is local?** Search works once the app is loaded. First-time inference needs network access for the runtime and weights. Questions stay on the device. Native Expo uses search alone. The website does not need my laptop.
- **How conversational is it?** The previous source can boost relevant follow-ups, and “tell me more” can select a suggested next question. The model only receives the current resolved question and passages. This keeps prompts short but limits long-range reasoning.
- **Why BM25?** The corpus is small and names matter. It is fast and easy to inspect. New paraphrases can miss. Before adding a second model for embeddings, I would compare both approaches on unseen recruiter questions and measure latency on lower-end phones.
- **How do you evaluate it?** Test source ranking, unsupported questions and real browser behavior separately. A keyword check verifies that a fact appeared. It cannot prove every sentence was correct or that an unseen question will work.
