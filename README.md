# Ask Doron

[**Open the live chatbot**](https://benelisha.github.io/ai-knowledge-assistant/) · [Python API](Backend/app/main.py) · [Expo app](Frontend/app/screens/ChatScreen.web.tsx) · [Contact me](https://www.linkedin.com/in/doronbenelisha/)

An interactive engineering portfolio that answers questions on the visitor’s device. Try **“Which game reached a million downloads?”** You’ll get **Nirvana**, a supporting passage and a link to Google Play.

<p>
  <img width="30%" src="docs/images/home.png" alt="Mobile home screen with a particle orb, questions and Contact button">
  <img width="30%" src="docs/images/answer.png" alt="Nirvana answer and a link to the game listing">
  <img width="30%" src="docs/images/contact.png" alt="Contact panel with email, copy address and LinkedIn">
</p>

[Read the engineering walkthrough](docs/interview-guide.md) · [Review the 30-question browser test](docs/recruiter-test.md)

[Second interview with typos and unexpected follow-ups](docs/recruiter-challenge.md) · See the two remaining failures and the full transcript.

## Try a technical interview

Choose **AI projects** and follow the suggested questions about duplicate model calls, rate limits and moderation. Each answer describes a concrete implementation decision. The commercial source stays private.

For examples you can inspect here, ask **“Why BM25 instead of embeddings?”** and **“How do you evaluate your RAG system?”**. The answers link to the [ranking code](Backend/app/retrieval.py) and [shared test cases](Frontend/tests/questions.json).

## How I built it

Open **How I built it** in the footer to see the model status, change modes or inspect the weights on Hugging Face. Try “Does he coach other engineers?” in Search only and then MiniLM mode.

| Mode | What it adds | Approximate model files |
| --- | --- | ---: |
| Search only | Python exports BM25 term weights. Expo ranks the bundled passages immediately. | 0 MB |
| [MiniLM L3](https://huggingface.co/Xenova/paraphrase-MiniLM-L3-v2) | The default on supported browsers. Matches paraphrases against 34 topic vectors and labels a recovered passage **Closest match**. | 17.5 MB |
| [FLAN-T5 Small](https://huggingface.co/Xenova/flan-t5-small) | Optional RAG path. A FastAPI worker checks the sources, then the model suggests a short quote. Only text from those passages can appear. | 95 MB |

**Privacy and performance.** The first eligible question downloads the selected model from Hugging Face. File sizes exclude tokenizers and runtime assets. FLAN-T5 mode also loads Python via jsDelivr. Workers run on your device and are released when you switch modes. Search results appear independently of inference. Browsers reporting data saver or less than 4 GB of memory start in search mode. No API keys or laptop server are required.

**Why the modes differ.** FLAN-T5 cannot fix a missing source. MiniLM can recover one by meaning, but it does not write a new answer. The [comparison](docs/model-comparison.md) measures these differences and documents the limitations.

**Scope.** Native Android and iOS use the shared local search engine and contact controls. The particle canvas, Python worker and model run on the web. Keyword matching can miss paraphrases. A matching quote can still be incomplete. Product listings verify public details, while engineering contributions are self-reported.

## How the orb works

[Orb.web.tsx](Frontend/app/components/Orb.web.tsx) distributes points around a sphere using the golden angle. The browser rotates each point in 3D, applies waves to its radius and projects it onto a 2D canvas. Additive blending brightens overlapping dots. The same animation speeds up during inference without resetting the particles. Small screens use 8,500 points instead of 16,500. Reduced motion freezes the canvas.

Try asking **“How was the header made?”** to jump from an answer directly to the component. To get in touch, tap **Contact** or type **“How can I hire you?”**. The shared [chat hook](Frontend/app/hooks/useChat.ts) opens contact controls before starting either worker.

## Run locally

Use Python 3.12 with pip, Node.js 22.12+ and npm. No environment variables are required.

### Backend

```sh
cd Backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m pytest -q
uvicorn app.main:app
```

Open [Swagger UI](http://127.0.0.1:8000/docs) or send a request in another terminal.

```sh
curl -s http://127.0.0.1:8000/retrieve \
  -H 'Content-Type: application/json' \
  -d '{"question":"What is its backend?", "previous":"Storio"}'
```

The API returns ranked passages with IDs, source URLs and text. An empty result signals insufficient evidence. To update facts, edit [knowledge.py](Backend/app/knowledge.py), then run `python export_index.py` from Backend. Keep [topic labels](Frontend/app/config/topics.json) in the same order as the passages and commit the updated snapshot with the Python change.

### Frontend

In a separate terminal, start at the repository root.

```sh
cd Frontend
npm ci --ignore-scripts
npm run compile
npm test
npm run build:web
python3 -m http.server 8188 --bind 127.0.0.1 --directory web-build
```

Open [the preview](http://127.0.0.1:8188/). For development use `npm run web` or `npm start` for Expo’s device launcher. The frontend runs independently of Uvicorn. The web build stages browser dependencies, exports Metro bundles and rewrites paths for GitHub Pages. Publish the contents of `Frontend/web-build/`, including `.nojekyll`, at the root of `gh-pages`.

## Verification

- **Python** runs 62 tests covering HTTP input validation, follow-ups, retrieval, unsupported questions and snapshot freshness.
- **Expo** runs the same [46 ranking cases](Frontend/tests/questions.json) against the TypeScript implementation. These regression fixtures cover known questions. They do not measure general accuracy.
- **Chrome** checks contact links, clipboard, local generation, citations, reset and fallback with the model worker blocked. With the preview running and Chrome installed, run `npm run smoke` from Frontend. Pass a live site URL after `--` to test a deployment.
- **Native builds** can be checked with `npx expo export --platform android --platform ios --output-dir dist` from Frontend.
