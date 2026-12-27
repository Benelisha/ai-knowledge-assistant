# Ask Doron, from a keystroke to a cited answer

Open [the demo](https://benelisha.github.io/ai-knowledge-assistant/) in a supported browser. Ask “Does he coach other engineers?” MiniLM can find a Bank Hapoalim passage about mentoring junior Android developers. Run the Python example below to see why keyword search alone misses it.

That difference is the reason for using a small sentence encoder. The model helps choose the source. The sentence about mentoring was written by a person. You can see both pieces independently in the code.

## 1. What exists before a visitor arrives?

[knowledge.py](../Backend/app/knowledge.py) holds 34 public notes. Each tuple contains a display title, a link, search hints and the passage that a recruiter can read. Several notes can share a title. The position in the list determines the ID, starting at zero.

[retrieval.py](../Backend/app/retrieval.py) builds an index when Python imports the module. It lowercases words, counts the title twice to give it extra weight, then counts the hints and passage. A Counter acts like a dictionary from word to count. notes_per_word counts how many different notes contain each word. average_length is the average note length including hints and the repeated title.

[rules.py](../Backend/app/rules.py) holds the handwritten vocabulary. For example, the alias `installs` becomes `downloads` before scoring. Run `python export_index.py` from Backend after changing a rule.

The weights function calculates each term's contribution to **BM25**, a ranking algorithm. A word found in one note is usually a stronger clue than one found in twenty. Repeating a word helps a little less each time. Length normalization limits the advantage of long passages. These numbers depend only on the collection, so Python calculates them ahead of time.

[export_index.py](../Backend/export_index.py) writes the weights, passages and search rules to [index.json](../Frontend/app/config/index.json). Expo bundles that file. Each visitor gets a small searchable copy of the portfolio. Everything in it is public. A source URL gives the reader somewhere to check a claim. The app does not crawl that page.

[topics.json](../Frontend/app/config/topics.json) holds one short description per note. Topic 5 is “mentoring junior engineers in banking”. Its position points to note 5. Reordering just one list can silently send people to the wrong source. Keep them aligned when adding or moving notes.

## 2. What happens when someone presses Enter?

[Expo's entry point](../Frontend/index.tsx) starts React. One [ChatScreen](../Frontend/app/screens/ChatScreen.tsx) uses the same [components](../Frontend/app/components) on iOS, Android and the web. It calls [useChat](../Frontend/app/hooks/useChat.ts). Start with `ask(input)`. Follow `firstAnswer` in [answer.ts](../Frontend/app/services/answer.ts) for the immediate response. If MiniLM runs, `checkModel` waits for scores and `finishAnswer` decides whether to change the displayed sources.

1. Trim the question to 220 characters and clear the input. Keep the visitor's wording for the transcript.
2. [normalize](../Frontend/app/services/query.ts) removes filler and tries conservative spelling corrections. An unknown alphabetic word of at least five letters needs exactly one plausible vocabulary match with the same initial letter, one edit away. Swapped neighboring characters count as an edit.
3. Contact requests open the contact panel. Greetings and thanks have short scripted responses. These paths skip inference.
4. Find the first note of the most recent sourced turn. A named project can override that context. “Tell me more” can use a [suggested follow-up](../Frontend/app/config/profile.ts). For example, after note 0 it asks how Nirvana validates structured output. This part of the conversation is curated.
5. For a comparison such as “Nirvana vs Storio”, search each side separately. Otherwise run [search](../Frontend/app/services/search.ts) and check whether the evidence supports the requested kind of fact. A download count cannot establish revenue.
6. Render the turn. A follow-up about the same note can show just the sentence with the clearest word overlap. The hook keeps up to ten turns in memory. It does not send that transcript to the model.

## 3. Trace a keyword hit

Ask **“Which game reached a million downloads?”** in a fresh conversation. After removing “which” and “a”, three of four terms occur in the collection. That clears the 45% vocabulary coverage rule. Here are the precomputed contributions for note 0.

| Term | Notes containing it | Contribution to Nirvana |
| --- | ---: | ---: |
| game | 3 | 3.31302 |
| reached | 0 | 0 |
| million | 1 | 4.53213 |
| downloads | 2 | 3.79714 |

The sum is **11.64229**. Search keeps at most two results scoring at least the larger of 0.5 or 75% of the winner. Here the cutoff is about 8.73. The runner-up scores only 2.54037. Nirvana is the sole result. The model can finish later and the displayed answer can stay identical.

To reproduce the calculation from the repository root after [setup](../README.md), run the following in a shell with the Python environment activated.

```sh
cd Backend
python - <<'PY'
from app.retrieval import notes_per_word, DOCUMENTS, STOP, search, tokens

question = "Which game reached a million downloads?"
terms = [word for word in tokens(question) if word not in STOP]
note = DOCUMENTS[0]
for word in terms:
    print(word, notes_per_word[word], note["weights"].get(word, 0))
print(search(question))
print(search("Does he coach other engineers?"))
PY
```

This shortcut for inspecting terms works for this example. The full search function also handles phrases, aliases, blocked terms and context. A pronoun can add seven points to a matching previous title only if it already has a positive score.

## 4. Trace a semantic recovery

For **“Does he coach other engineers?”**, Python search returns an empty list. None of “coach”, “other” and “engineers” occurs as an exact indexed word. The browser can still find an answer.

[Inference setup](../Frontend/app/services/inference.ts) enables MiniLM by default when workers and WebAssembly are available, data saver is off and reported device memory is at least 4 GB. Missing memory information defaults to 8 GB for this check. Native builds use search.

The [model worker](../Frontend/workers/model.js) runs separately from React so model computation does not occupy the interface thread.

- Transformers.js loads [MiniLM L3 in ONNX format](https://huggingface.co/Xenova/paraphrase-MiniLM-L3-v2). The q8 setting selects eight-bit quantized weights, about 17.5 MB before runtime and tokenizer files. ONNX Runtime uses WebAssembly on one CPU thread.
- A tokenizer splits each topic into pieces. The encoder computes a vector for each piece in context. Mean pooling averages those vectors into 384 numbers for the whole topic. Normalization scales the result to length one. The worker keeps the 34 topic vectors for reuse and disposes of the temporary tensor.
- The same encoder processes the question. For each topic, multiply corresponding coordinates and add them. With unit vectors this dot product equals cosine similarity. Scanning 34 short vectors takes only 13,056 coordinate multiplications per question after encoding.
- [matchTopic](../Frontend/app/services/semantic.ts) can add 0.045 for a pronoun referring to the preceding source. It requires a score of at least 0.36 and a lead of at least 0.065. In a sample run, mentoring scored 0.386 and the runner-up 0.298. The lead of 0.088 passed both checks. These are similarity scores, not confidence percentages.

If search found nothing, the UI can show the winning passage as **Closest match**. If search already has results, MiniLM can only promote a note already in that set. A wrong keyword hit can therefore prevent a better semantic result. Some topics skip the model altogether. See [measured successes and misses](model-comparison.md).

## 5. How can a static page answer questions?

Static hosting describes the files the server returns. The JavaScript inside those files still runs, handles input, ranks documents and calls the local model. The browser has its own copy of the public index. GitHub Pages does not need a running Python server.

[FastAPI](../Backend/app/main.py) is an optional way to call the Python ranker. Pydantic validates a nonblank question of up to 220 characters and an optional previous title. POST /retrieve returns matching IDs, titles, URLs and passages. Run the [local example](../README.md) to inspect it. The website does not call that endpoint.

## 6. How does it stay responsive?

React state holds what changes on screen. Refs hold values that must survive rendering without causing another render. A promise queue serializes worker calls. If a second question arrives while the first model is loading, the first request may finish but its sequence number is stale. It cannot edit the new turn. Unmounting the screen releases the worker. A timeout or load failure leaves search usable.

The [orb](../Frontend/app/components/Orb.tsx) repeats one SVG ellipse 24 times, turning each copy by 7.5 degrees. A gradient colors the rings. The [drawing lesson](https://steamcoded.org/lessons/RotatingEllipsesInstructions.pdf) explains how to rotate each copy around a shared center. One animation spins the whole drawing, speeds up while busy and respects reduced motion.

GitHub Pages serves the static Expo build. Model files can require network downloads. The browser runs inference locally. The visitor's questions do not travel to a hosted inference API or the developer's laptop. Browser caching helps repeat visits, but offline startup is not guaranteed.

## 7. How to change a fact and check it

Edit the passage and hints in knowledge.py. Check its corresponding topic and any numeric follow-up IDs. From the repository root after installing dependencies and activating the Python environment, run these commands.

```sh
(cd Backend && python export_index.py && python -m pytest -q)
(cd Frontend && npm test && npm run compile && npm run build:web)
```

The Python tests cover the API and index freshness. The TypeScript suite checks shared ranking fixtures. The compiler checks types. The web build packages the workers and assets. For a real browser check, [start a preview](../README.md) and run `node tests/paraphrases.mjs` from Frontend. Read the returned passages as well as the scores. A substring test can pass even when an extra passage is distracting.

For an interview, be precise about ownership. The engineering work here is the evidence collection, ranking, model integration, browser execution, verification, interaction design and evaluation. The pretrained models come from external authors. Updating a portfolio fact requires rebuilding the index and publishing the site. It requires no model training.
