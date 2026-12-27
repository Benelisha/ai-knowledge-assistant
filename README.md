# Ask Doron

[Try the live portfolio](https://benelisha.github.io/ai-knowledge-assistant/) · [Code tour](docs/code-tour.md) · [Browser evaluation](docs/model-comparison.md)

Ask Doron is a live, searchable portfolio. Pick **My CV**, **AI projects** or **1M downloads**, or type a question. Choose **My CV** to download [Doron’s CV (PDF)](https://benelisha.github.io/ai-knowledge-assistant/Doron_Ben-Elisha_AI_Senior_FullStack.pdf). Each search match shows a passage from Doron’s notes and a link to its source.

Try **“Which game reached a million downloads?”** The answer links to Nirvana on Google Play. For a semantic search example, ask **“Does he coach other engineers?”** MiniLM can connect that wording to a note about mentoring junior developers.

<img src="docs/images/home.png" width="260" alt="Ask Doron home screen with gradient rings and three suggested questions"> <img src="docs/images/answer.png" width="260" alt="Nirvana download count with a Google Play source and follow-up question"> <img src="docs/images/build.png" width="260" alt="How I built it panel explaining local search and MiniLM">

## What runs where?

| Stage | Responsibility |
| --- | --- |
| Before deployment | [Python](Backend/app/retrieval.py) calculates BM25 weights for the published notes. [The exporter](Backend/export_index.py) writes a small JSON index. |
| Hosting | GitHub Pages serves the static Expo export. No Python process runs on Pages. |
| Every device | One [React Native screen](Frontend/app/screens/ChatScreen.tsx) handles chat, follow-ups, citations and contact. TypeScript ranks the bundled notes locally. |
| Supported browsers | [MiniLM L3](https://huggingface.co/Xenova/paraphrase-MiniLM-L3-v2) compares question and topic embeddings in a worker. The model files download on demand. Native iOS and Android builds use keyword search only. |
| Optional development API | [FastAPI](Backend/app/main.py) exposes the same Python ranker over HTTP for testing and reuse. The public app never calls this API. |

The assistant selects existing passages. No generative model writes replies. Questions stay local. Loading the website, fetching weights and opening external links require network access. All bundled notes are public.

## Run Expo

Use Node 24 and npm. The committed index works without Python, a server, keys or environment variables.

```sh
cd Frontend
npm ci
npm start
```

Use Expo Go for a compatible SDK 55 device or run `npm run ios` or `npm run android` with a configured simulator. For a browser run `npm run web`. The web script bundles the model worker before starting Metro.

## Optional Python service

From the repository root with Python 3.12 installed, run the following.

```sh
cd Backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m pytest -q
uvicorn app.main:app
```

Open [Swagger UI](http://127.0.0.1:8000/docs) or send a request from another terminal.

```sh
curl http://127.0.0.1:8000/retrieve -H 'Content-Type: application/json' -d '{"question":"Which game reached a million downloads?"}'
```

To change a fact, edit [knowledge.py](Backend/app/knowledge.py), check the matching [topic](Frontend/app/config/topics.json) and run `python export_index.py` in Backend. Commit the snapshot with the change. The API returns keyword matches. The client adds spelling correction, conversation context, evidence checks and browser semantic matching.

## Test and publish

From Frontend, run the following.

```sh
npm test
npm run compile
npx expo export --platform android --platform ios --output-dir dist
npm run build:web
python3 -m http.server 8188 --bind 127.0.0.1 --directory web-build
```

With Chrome installed, run `npm run smoke` and `node tests/paraphrases.mjs` in a second Frontend terminal. Publish the contents of web-build including .nojekyll at the root of gh-pages. The [interview guide](docs/interview-guide.md) covers implementation trade-offs.
