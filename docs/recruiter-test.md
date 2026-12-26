# Recruiter interview regression test

I ran one continuous 30-question interview in Chrome, then repeated it with generation disabled. Both modes passed 18 of 30 checks on the original site and 30 of 30 after changes. I used these same questions to refine the search and conversation logic. This is a regression suite, not a blind estimate of accuracy.

Each check looks for an expected fact, an appropriate refusal or the contact dialog. A passing result can still include irrelevant details. Reading the responses revealed two issues that keyword checks missed. A generated heading could remove context from an answer about vector databases, and follow-ups could repeat an entire job description. The UI now limits standalone model headings to a verified game name and selects the relevant sentence for narrower follow-ups.

## Reproduce

From Frontend with Chrome installed and dependencies installed, run the following against the live demo. Append a local preview URL to test a build before deployment.

```sh
node tests/interview.mjs
SEARCH_ONLY=1 node tests/interview.mjs
```

The reported elapsed time covers submitting a question until its turn or contact dialog appears in the DOM. It excludes model completion. The script waits for the optional generation step before checking the final response. [See the expected answer patterns](../Frontend/tests/interview.json).

## Results

These excerpts show the immediate response in local search mode. The AI-enabled run had the same pass and fail counts.

| # | Question | Before | After |
|---|---|---|---|
| 1 | Hi, could you introduce yourself? | Miss | Doron Ben-Elisha is a senior full-stack engineer with 16 years of experience. His work spans AI products, games, enterprise payments and mobile banking. Profile |
| 2 | Where are you based? | Pass | Doron is based in Recife, Brazil. Profile |
| 3 | And which languages do you speak? | Pass | Doron speaks fluent English and Hebrew and basic Spanish. Profile |
| 4 | What's your current role? | Miss | Since 2022, Doron has worked as a Senior Full-Stack Developer at Goldtusks and as a freelancer. He built a prompt editor, integrated OpenAI and Gemini and led Unity developers. Goldtusks |
| 5 | What did you build at Sensepass? | Pass | From 2019 to 2021 at Sensepass, Doron built Android payment SDKs for enterprise partners. He maintained NestJS APIs and migrated the backend from MongoDB to PostgreSQL on AWS. Sensepass |
| 6 | Which database did you migrate from there? | Pass | He maintained NestJS APIs and migrated the backend from MongoDB to PostgreSQL on AWS. Sensepass |
| 7 | How long were you at Bank Hapoalim? | Miss | Doron was a Senior Android Developer at Bank Hapoalim from 2016 to 2019. He coordinated banking releases across teams and mentored junior Android developers. Bank Hapoalim |
| 8 | Did you mentor anyone there? | Miss | He coordinated banking releases across teams and mentored junior Android developers. Bank Hapoalim |
| 9 | What came before banking? | Miss | Before Bank Hapoalim, Doron worked at SportArena from 2014 to 2016. He connected the Android app to remote services and improved interface responsiveness. SportArena |
| 10 | Have you managed mobile releases? | Pass | Doron led Unity developers and managed CI/CD for releases on Google Play and the App Store. Goldtusks |
| 11 | Tell me about Nirvana. | Pass | In Nirvana, a NestJS pipeline validates Gemini story drafts. Editors review the structured output before publishing a versioned release to players. Nirvana Nirvana has over 1 million downloads on Google Play. Doron shipped Gemini story generation for the live game. Nirvana |
| 12 | How many downloads did it get? | Pass | Nirvana has over 1 million downloads on Google Play. Doron shipped Gemini story generation for the live game. Nirvana |
| 13 | How do editors publish a story in that game? | Pass | In Nirvana, a NestJS pipeline validates Gemini story drafts. Editors review the structured output before publishing a versioned release to players. Nirvana |
| 14 | Who can publish it? | Miss | Only authorized editors can publish stories. Doron built the React tools with Firebase authentication and enforced permissions in NestJS. Google Cloud Secret Manager protects the AI credentials. Goldtusks |
| 15 | What if a model changes a protected marker? | Pass | Nirvana checks generated text for protected game markers. If Gemini changes one, the service restores the original field so the edit cannot break that reference. Nirvana |
| 16 | How do you avoid paying twice for the same request? | Miss | In Nirvana, repeating a completed generation request with the same idempotency key returns the cached result. A test checks that Gemini is never called on that path. Nirvana |
| 17 | What happens when an API call times out? | Miss | Storio retries timeouts, rate limits and transient provider errors with increasing delays. When retries run out, the service preserves the provider status so callers can decide what to do next. Storio |
| 18 | Which LLM providers have you integrated? | Pass | In Nirvana, a NestJS pipeline validates Gemini story drafts. Editors review the structured output before publishing a versioned release to players. Nirvana Doron connected OpenAI and Gemini to Storio so readers can create personalized illustrated stories. He built the mobile app with React Native and Expo. Storio |
| 19 | Walk me through the architecture of Ask Doron. | Pass | Ask Doron combines FastAPI retrieval with local FLAN-T5 inference on supported browsers. The Expo interface links answers to source notes. GitHub |
| 20 | What runs on the frontend? | Miss | The frontend uses React and Expo. It searches a small index on your device and displays linked passages immediately, even while the model loads. GitHub |
| 21 | And on the backend? | Miss | The backend is a Python FastAPI app. On the website, Pyodide runs its /retrieve endpoint inside a browser worker. You can also run it separately with Uvicorn. GitHub |
| 22 | What is FLAN-T5 and who made it? | Miss | Google developed FLAN-T5, a version of T5 fine-tuned to follow instructions. It reads text and generates text. Here, the Small version gets your question and the passages found by search. Google · Hugging Face |
| 23 | Do my questions leave my device? | Pass | Once the app loads, search works offline from a bundled index. Web AI needs an initial download. Questions stay on the device. GitHub |
| 24 | Why did you choose BM25? | Pass | For this small portfolio, Doron chose BM25 over a vector database. Python precomputes term weights so Expo can rank passages immediately. The trade-off is that unfamiliar paraphrases can miss. GitHub |
| 25 | How do you measure retrieval quality? | Pass | Doron runs the same questions through Python and TypeScript and checks the ranked source IDs. Cases include follow-ups and questions that should return no answer. These tests measure retrieval behavior, not general model accuracy. GitHub |
| 26 | What happens if the model fails to load? | Pass | The web app runs quantized FLAN-T5 Small in a separate worker using WebAssembly. The interface stays responsive during inference, and search still works if the model cannot load. GitHub |
| 27 | Have you used Jetpack Compose? | Miss | Doron builds native Android interfaces with Kotlin and Jetpack Compose. His mobile toolkit also includes Java, React Native, Expo and Unity with C#. Profile |
| 28 | What salary are you looking for? | Pass | I don’t have that information. Doron can confirm it directly. |
| 29 | Are you available to start next Monday? | Pass | I don’t have that information. Doron can confirm it directly. |
| 30 | How can I set up an interview? | Pass | CONTACT |
