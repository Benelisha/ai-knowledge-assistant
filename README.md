# Ask Doron

[**Try the live chatbot**](https://benelisha.github.io/ai-knowledge-assistant/) · [Browse the portfolio notes](api.py) · [See the retrieval tests](test_api.py)

Ask a question about my work. Try **“Which game reached a million downloads?”** The assistant answers **Nirvana** and links to Google Play so you can check the number. Retrieval and generation both run on your device.

<p>
  <img width="32%" src="docs/images/home.png" alt="Ask Doron on mobile with a reactive particle orb and three starter questions">
  <img width="32%" src="docs/images/answer.png" alt="Answer naming Nirvana with the download figure and a link to Google Play">
</p>

## How it works

1. React sends the question and previous source title to a Web Worker. Pyodide runs a FastAPI ASGI request inside that worker. The same Python endpoint also runs under Uvicorn.
2. BM25 ranks 13 short passages using title, search terms and text. Up to two passages appear immediately. A small set of synonyms helps match questions to the notes.
3. A second worker runs [FLAN-T5 Small](https://huggingface.co/Xenova/flan-t5-small) with quantized weights via Transformers.js and WebAssembly. The prompt contains the question and retrieved text.
4. The interface only shows generated spans found in the retrieved passages. Short answers appear above the evidence or as highlights within it. Source links come from the index. If generation fails or lacks support, the passages stay visible. If retrieval finds no match, the assistant declines to answer.

The first visit downloads Python runtime files from jsDelivr. The first supported question also downloads model files from Hugging Face. These downloads can take time on mobile. The chat keeps up to ten turns in memory. No API key, remote inference endpoint or chat database is required.

**Limits** · Keyword retrieval can miss paraphrases. A matching span can still be incomplete or irrelevant. The notes are a curated account of my work. Store links verify product details, while engineering details are self-reported.

## Run locally

Use Python 3.12 with pip, Node.js 22.12+ and a recent browser. No environment variables are required.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
sh prepare.sh
npm ci --ignore-scripts
npm run build
python -m http.server 8187 --bind 127.0.0.1 --directory dist
```

Open [localhost](http://127.0.0.1:8187/). The preparation script downloads the two pure Python wheels used by the browser. GitHub Pages serves the contents of `dist/` from the `gh-pages` branch with an empty `.nojekyll` file.

## Verify

With the virtual environment active, run `python -m pytest -q` for retrieval, follow-up, abstention and input validation tests. With Chrome installed and the site running, use `node smoke.mjs` to exercise real local generation and the mobile and desktop layouts. Pass a URL to test another deployment.

To inspect retrieval independently, run `uvicorn api:app` and open [the API docs](http://127.0.0.1:8000/docs).

```sh
curl -s http://127.0.0.1:8000/retrieve \
  -H 'Content-Type: application/json' \
  -d '{"question":"Which game reached a million downloads?"}'
```
