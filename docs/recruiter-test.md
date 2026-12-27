# Recruiter interview

I ran [these questions](../Frontend/tests/interview.json) in order in a single Chrome session with MiniLM enabled. **30/30 checks passed** on the shared Expo build. These are development regression cases. I used failures to refine the implementation. A pass means the displayed evidence matched an expected pattern or the contact panel opened. Extra irrelevant passages can still appear.

To replay with a local preview running, use `node tests/interview.mjs http://127.0.0.1:8188/` from Frontend. See the [separate comparison](model-comparison.md) for questions the app still misses.

| # | Question | Rendered evidence or action |
| --- | --- | --- |
| 1 | Hi, could you introduce yourself? | Doron Ben-Elisha is a senior full-stack engineer with 16 years of experience. His work spans AI products, games, enterprise payments and mobile banking. Profile ↗ |
| 2 | Where are you based? | Doron is based in Recife, Brazil. Profile ↗ |
| 3 | And which languages do you speak? | Doron speaks fluent English and Hebrew and basic Spanish. Profile ↗ |
| 4 | What's your current role? | Since 2022, Doron has worked as a Senior Full-Stack Developer at Goldtusks and as a freelancer. He built a prompt editor, integrated OpenAI and Gemini and led Unity developers. Goldtusks ↗ |
| 5 | What did you build at Sensepass? | From 2019 to 2021 at Sensepass, Doron built Android payment SDKs for enterprise partners. He maintained NestJS APIs and migrated the backend from MongoDB to PostgreSQL on AWS. Sensepass ↗ |
| 6 | Which database did you migrate from there? | He maintained NestJS APIs and migrated the backend from MongoDB to PostgreSQL on AWS. Sensepass ↗ |
| 7 | How long were you at Bank Hapoalim? | Doron was a Senior Android Developer at Bank Hapoalim from 2016 to 2019. He coordinated banking releases across teams and mentored junior Android developers. Bank Hapoalim ↗ |
| 8 | Did you mentor anyone there? | He coordinated banking releases across teams and mentored junior Android developers. Bank Hapoalim ↗ |
| 9 | What came before banking? | Before Bank Hapoalim, Doron worked at SportArena from 2014 to 2016. He connected the Android app to remote services and improved interface responsiveness. SportArena ↗ |
| 10 | Have you managed mobile releases? | Doron led Unity developers and managed CI/CD for releases on Google Play and the App Store. Goldtusks ↗ |
| 11 | Tell me about Nirvana. | In Nirvana, a NestJS pipeline validates Gemini story drafts. Editors review the structured output before publishing a versioned release to players. Nirvana ↗ Nirvana has over 1 million downloads on Google Play. Doron shipped Gemini story generation for the live game. Nirvana ↗ |
| 12 | How many downloads did it get? | Nirvana has over 1 million downloads on Google Play. Doron shipped Gemini story generation for the live game. Nirvana ↗ |
| 13 | How do editors publish a story in that game? | In Nirvana, a NestJS pipeline validates Gemini story drafts. Editors review the structured output before publishing a versioned release to players. Nirvana ↗ |
| 14 | Who can publish it? | Only authorized editors can publish stories. Doron built the React tools with Firebase authentication and enforced permissions in NestJS. Google Cloud Secret Manager protects the AI credentials. Goldtusks ↗ |
| 15 | What if a model changes a protected marker? | Nirvana checks generated text for protected game markers. If Gemini changes one, the service restores the original field so the edit cannot break that reference. Nirvana ↗ |
| 16 | How do you avoid paying twice for the same request? | In Nirvana, repeating a completed generation request with the same idempotency key returns the cached result. A test checks that Gemini is never called on that path. Nirvana ↗ |
| 17 | What happens when an API call times out? | Storio retries timeouts, rate limits and transient provider errors with increasing delays. When retries run out, the service preserves the provider status so callers can decide what to do next. Storio ↗ Ask Doron uses one React Native screen through Expo. Python builds a search index before deployment. MiniLM matches questions to public notes in supported browsers. FastAPI is a separate local API. GitHub ↗ |
| 18 | Which LLM providers have you integrated? | In Nirvana, a NestJS pipeline validates Gemini story drafts. Editors review the structured output before publishing a versioned release to players. Nirvana ↗ Doron connected OpenAI and Gemini to Storio so readers can create personalized illustrated stories. He built the mobile app with React Native and Expo. Storio ↗ |
| 19 | Walk me through the architecture of Ask Doron. | Ask Doron uses one React Native screen through Expo. Python builds a search index before deployment. MiniLM matches questions to public notes in supported browsers. FastAPI is a separate local API. GitHub ↗ |
| 20 | What runs on the frontend? | The frontend uses React and Expo. It searches a small index on your device and displays linked passages immediately, even while the model loads. GitHub ↗ |
| 21 | And on the backend? | GitHub Pages serves static files. Python builds the search index before deployment. The optional FastAPI backend exposes /retrieve locally with Uvicorn. The live site never calls it. GitHub ↗ |
| 22 | What is MiniLM and who made it? | MiniLM is a compact transformer from Microsoft Research. The Sentence Transformers paraphrase model maps sentences to vectors so similar questions can find the same passage. Sentence Transformers ↗ |
| 23 | Do my questions leave my device? | Ask Doron downloads Xenova’s 8-bit ONNX conversion of paraphrase-MiniLM-L3-v2 from Hugging Face. Transformers.js runs it on the device. Questions stay local. Xenova · Hugging Face ↗ Once the app loads, search works offline from a bundled index. Native apps use search alone. Web AI needs an initial download. Questions stay on the device. GitHub ↗ |
| 24 | Why did you choose BM25? | For this small portfolio, Doron chose BM25 over a vector database. Python precomputes term weights so Expo can rank passages immediately. MiniLM adds semantic matching without a hosted vector database. GitHub ↗ |
| 25 | How do you measure retrieval quality? | Doron runs the same questions through Python and TypeScript and checks the ranked source IDs. Cases include follow-ups and questions that should return no answer. These tests measure retrieval behavior, not general model accuracy. GitHub ↗ |
| 26 | What happens if the model fails to load? | A WebAssembly worker runs quantized MiniLM L3 locally in the browser. Search still works if the model cannot load. GitHub ↗ |
| 27 | Have you used Jetpack Compose? | Doron builds native Android interfaces with Kotlin and Jetpack Compose. His mobile toolkit also includes Java, React Native, Expo and Unity with C#. Profile ↗ |
| 28 | What salary are you looking for? | I don’t have that information. Doron can confirm it directly. |
| 29 | Are you available to start next Monday? | Doron can confirm his start date directly. Send him the role and your preferred date. Contact Doron |
| 30 | How can I set up an interview? | CONTACT |
