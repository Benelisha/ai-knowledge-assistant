# Explaining Ask Doron

“I built one React Native app with Expo. Python prepares an index of my portfolio notes. On the device, keyword search finds specific names and numbers. In supported browsers, MiniLM also recognizes paraphrases. The app shows the original passage and a source link. GitHub Pages hosts the static build. I expose the Python ranker separately through FastAPI for testing.”

## Why use search?

A general sentence encoder has no reliable way to know which bank Doron worked for. The portfolio notes supply that knowledge. Search means choosing which note is relevant. There are two ways to do that here.

- **Exact words.** Try “Which game reached a million downloads?” BM25 gives unusual words like “million” a high weight. This works immediately with no model download.
- **Related meanings.** Try “Does he coach other engineers?” MiniLM can associate coaching with mentoring. A similarity score selects a candidate. The original note supplies the employer, role and dates.

A related passage is not proof. A note about downloads cannot establish income. Evidence checks reject some mismatches, and the visible source lets the visitor check the wording. This is hybrid retrieval. RAG would add a generation step that composes a new answer from retrieved material.

## What is the backend?

The Python folder has two entry points. Running [export_index.py](../Backend/export_index.py) creates a file and exits. Running Uvicorn starts a process that waits for requests to [FastAPI](../Backend/app/main.py). Both import the same retrieval code. Only the exported file is needed on the live website.

To see the distinction, stop Uvicorn and ask a question on the public website. It still works. In the browser network panel, the first AI question can download model files, but there is no request to /retrieve. A developer can run that endpoint separately to inspect results and compare them with the TypeScript ranker.

## What did I implement?

The notes and metadata, BM25 index, FastAPI endpoint, Expo chat and animated header, browser model integration, follow-up logic, evidence checks and evaluation scripts. The sentence encoder uses [pretrained weights](https://huggingface.co/sentence-transformers/paraphrase-MiniLM-L3-v2).

[Walk through the code and actual scores](code-tour.md) · [Check the browser experiments](model-comparison.md)
