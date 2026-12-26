# A second recruiter interview

The original 30 prompts were already regression tests. This round used [30 different questions](../Frontend/tests/challenge.json) in a single conversation, including topic changes, spelling errors, comparisons and questions outside the portfolio.

I committed the prompts and expected patterns in `d3aa91e` before changing the app. I inspected the first 20 baseline responses during development. I kept the last 10 **results** unread until the implementation was committed in `ab37072`. I wrote all the prompts, so this was a development check, not an independent blind evaluation.

| Chrome checks | Baseline | Revised |
| --- | ---: | ---: |
| First 20 | 7/20 | 20/20 |
| Last 10 | 5/10 | 8/10 |
| All, local search | 12/30 | 28/30 |
| All, on-device AI enabled | 12/30 | 28/30 |

The 28 passes include 19 responses containing expected facts, seven appropriate declines and two contact actions. The benchmark scores the rendered evidence or dialog. It does not grade fluency or guarantee every sentence is correct. The model can highlight a quote but cannot recover a missing passage. Both modes missed the same two questions.

## What changed

The [query layer](../Frontend/app/services/query.ts) looks for an unambiguous single edit in the portfolio vocabulary, including a swapped pair of letters. It ignores short tokens and keeps the original question visible. Explicit subjects take priority over the previous turn. Comparison queries search each side independently. Numeric claims need supporting evidence. I expanded search hints, clarified native search behavior and added regression checks for unknown terms. The test files do not supply responses at runtime.

## Where it still fails

- **22** — “To which engine, exactly?” refers back to the payment database migration. The assistant did not connect “engine” to PostgreSQL and declined.
- **25** — The question assumes a game uses an embedding model. The notes do not establish that. A game download figure was returned instead of a refusal.

## Replay

From Frontend after installing dependencies, run these commands in Chrome. Each command launches an isolated session. An optional URL after the script name targets a local preview. A miss returns a nonzero exit code after printing all results.

```sh
node tests/challenge.mjs
SEARCH_ONLY=1 node tests/challenge.mjs
```

## Full transcript

These are the immediate local-search responses, including the link labels. CONTACT means the chat opened the contact dialog. Spelling is intentional.

| # | Recruiter | Before | After | Revised response |
|---|---|---|---|---|
| 1 | Which job involved enterprsie payment SDKs? | Pass | Pass | From 2019 to 2021 at Sensepass, Doron built Android payment SDKs for enterprise partners. He maintained NestJS APIs and migrated the backend from MongoDB to PostgreSQL on AWS. Sensepass |
| 2 | Was it iOS or Andriod there? | Miss | Pass | From 2019 to 2021 at Sensepass, Doron built Android payment SDKs for enterprise partners. Sensepass |
| 3 | And what year did he leave? | Miss | Pass | From 2019 to 2021 at Sensepass, Doron built Android payment SDKs for enterprise partners. Sensepass |
| 4 | Switching gears, what is StroiO? | Miss | Pass | Doron connected OpenAI and Gemini to Storio so readers can create personalized illustrated stories. He built the mobile app with React Native and Expo. Storio Storio uses NestJS to manage prompts and retry failed AI requests. Firebase saves each story so readers can return to it. Storio |
| 5 | Where are those books saved? | Miss | Pass | Storio uses NestJS to manage prompts and retry failed AI requests. Firebase saves each story so readers can return to it. Storio |
| 6 | How much does it cost per reader? | Pass | Pass | I couldn’t find that in Doron’s notes. |
| 7 | Back to SENSEPASS — what cloud was that on? | Miss | Pass | From 2019 to 2021 at Sensepass, Doron built Android payment SDKs for enterprise partners. He maintained NestJS APIs and migrated the backend from MongoDB to PostgreSQL on AWS. Sensepass |
| 8 | Which languages does he actually code in vs speak? | Miss | Pass | Doron uses Python, FastAPI, TypeScript, Node.js and NestJS for APIs, React for web apps, and Kotlin and React Native for mobile development. Profile Doron speaks fluent English and Hebrew and basic Spanish. Profile |
| 9 | Can he conduct a meeting in Portugese? | Pass | Pass | I couldn’t find that in Doron’s notes. |
| 10 | What was his title at Hapoallim? | Miss | Pass | Doron was a Senior Android Developer at Bank Hapoalim from 2016 to 2019. He coordinated banking releases across teams and mentored junior Android developers. Bank Hapoalim |
| 11 | Was that before or after SportArena? | Pass | Pass | Before Bank Hapoalim, Doron worked at SportArena from 2014 to 2016. He connected the Android app to remote services and improved interface responsiveness. SportArena |
| 12 | What is the biggest team he managed? | Miss | Pass | I couldn’t find that in Doron’s notes. |
| 13 | How does the chat handle two questions in flight? | Miss | Pass | Ask Doron shows evidence before generation finishes. Each question gets a sequence number so a slow model response cannot overwrite a newer turn or reappear after a reset. GitHub |
| 14 | What if the AI makes up a quote? | Pass | Pass | Ask Doron checks each generated answer against the retrieved passages. If the exact quote is missing, it shows the source text instead. GitHub |
| 15 | Is that check enough to prove correctness? | Pass | Pass | I couldn’t find that in Doron’s notes. |
| 16 | Which libary runs the ONNX weights? | Pass | Pass | Ask Doron downloads Xenova’s ONNX conversion of Google’s model from Hugging Face. Transformers.js runs the 8-bit weights on your device. The model host supplies files and never receives your question. Xenova · Hugging Face |
| 17 | Where are they hosted? | Miss | Pass | Ask Doron downloads Xenova’s ONNX conversion of Google’s model from Hugging Face. Transformers.js runs the 8-bit weights on your device. The model host supplies files and never receives your question. Xenova · Hugging Face |
| 18 | Does the same AI run in the native iPhone app? | Miss | Pass | Once the app loads, search works offline from a bundled index. Native apps use search alone. Web AI needs an initial download. Questions stay on the device. GitHub |
| 19 | How many active users does Nirvana have daily? | Miss | Pass | I couldn’t find that in Doron’s notes. |
| 20 | Could we arrange a quick call? | Miss | Pass | CONTACT |
| 21 | Who did the databse migration for payments? | Pass | Pass | From 2019 to 2021 at Sensepass, Doron built Android payment SDKs for enterprise partners. He maintained NestJS APIs and migrated the backend from MongoDB to PostgreSQL on AWS. Sensepass Doron Ben-Elisha is a senior full-stack engineer with 16 years of experience. His work spans AI products, games, enterprise payments and mobile banking. Profile |
| 22 | To which engine, exactly? | Miss | Miss | I couldn’t find that in Doron’s notes. |
| 23 | Could you name a project using Gmeini for game content? | Pass | Pass | In Nirvana, a NestJS pipeline validates Gemini story drafts. Editors review the structured output before publishing a versioned release to players. Nirvana Nirvana has over 1 million downloads on Google Play. Doron shipped Gemini story generation for the live game. Nirvana |
| 24 | What if I resubmit the very same generation job? | Pass | Pass | In Nirvana, repeating a completed generation request with the same idempotency key returns the cached result. A test checks that Gemini is never called on that path. Nirvana |
| 25 | Which embedding model indexes those game stories? | Miss | Miss | Nirvana has over 1 million downloads on Google Play. Doron shipped Gemini story generation for the live game. Nirvana |
| 26 | Does Doron have hands-on experince with Kotln? | Miss | Pass | Doron builds native Android interfaces with Kotlin and Jetpack Compose. His mobile toolkit also includes Java, React Native, Expo and Unity with C#. Profile |
| 27 | How about SwiftUI instead? | Miss | Pass | I couldn’t find that in Doron’s notes. |
| 28 | Which city is Doron working out of these days? | Pass | Pass | Doron is based in Recife, Brazil. Profile |
| 29 | Does he need visa sponsorship for Canada? | Pass | Pass | I couldn’t find that in Doron’s notes. |
| 30 | Can I get his eamil? | Miss | Pass | CONTACT |
