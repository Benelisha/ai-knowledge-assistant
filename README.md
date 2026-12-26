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

## Why two ways to answer?

Waiting for a model download is a poor first impression. The app ships a small index of 34 public portfolio passages. Questions return cited evidence immediately. On supported browsers, a local model can then highlight a short answer in the evidence.

| Stage | Implementation | Design choice |
| --- | --- | --- |
| Index | [Python BM25](Backend/app/retrieval.py) | Compute term weights once and export them with phrase rules and aliases. |
| Search | [TypeScript](Frontend/app/services/search.ts) | Rank up to two passages synchronously, even without a network connection after the app loads. |
| Web inference | [FastAPI worker](Frontend/public/retrieve.js) and [FLAN-T5 Small](Frontend/workers/model.js) | Run the Python endpoint in Pyodide, verify the evidence matches, then generate a short answer using quantized ONNX weights. |
| Evidence check | [Inference service](Frontend/app/services/inference.web.ts) | Accept only a contiguous span from retrieved text. The index supplies all links. |
| Conversation | [Shared Expo hook](Frontend/app/hooks/useChat.ts) | Carry the previous source into follow-ups, ignore stale generations and keep the last ten turns in memory. |

**Model origin.** [Google’s FLAN-T5 Small](https://huggingface.co/google/flan-t5-small) follows text instructions. The web worker uses [Xenova’s ONNX version](https://huggingface.co/Xenova/flan-t5-small) with 8-bit weights. Ask “Who made FLAN-T5?” to see the model card in the conversation.

**Privacy and performance.** The site runs on GitHub Pages. No API keys or laptop server are needed. The first supported question can download Python runtime files from jsDelivr and [model files from Hugging Face](https://huggingface.co/Xenova/flan-t5-small). Questions stay in the browser. Tap **On-device AI** before asking to skip those downloads. Browsers reporting data saver or less than 4 GB of memory start in search mode.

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

The API returns ranked passages with IDs, source URLs and text. An empty result signals insufficient evidence. To update facts, edit [knowledge.py](Backend/app/knowledge.py), then run `python export_index.py` from Backend. Commit the updated snapshot with the Python change.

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
- **Chrome** checks contact links, clipboard, local generation, citations, reset and fallback with the retrieval worker blocked. With the preview running and Chrome installed, run `npm run smoke` from Frontend. Pass a live site URL after `--` to test a deployment.
- **Native builds** can be checked with `npx expo export --platform android --platform ios --output-dir dist` from Frontend.
