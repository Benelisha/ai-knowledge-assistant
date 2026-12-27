# Follow-ups, spelling errors and topic changes

I ran [these questions](../Frontend/tests/challenge.json) in order in a single Chrome session with MiniLM enabled. **30/30 checks passed** on the shared Expo build. These are development regression cases. I used failures to refine the implementation. A pass means the displayed evidence matched an expected pattern or the contact panel opened. Extra irrelevant passages can still appear.

To replay with a local preview running, use `node tests/challenge.mjs http://127.0.0.1:8188/` from Frontend. See the [separate comparison](model-comparison.md) for questions the app still misses.

| # | Question | Rendered evidence or action |
| --- | --- | --- |
| 1 | Which job involved enterprsie payment SDKs? | From 2019 to 2021 at Sensepass, Doron built Android payment SDKs for enterprise partners. He maintained NestJS APIs and migrated the backend from MongoDB to PostgreSQL on AWS. Sensepass ↗ |
| 2 | Was it iOS or Andriod there? | From 2019 to 2021 at Sensepass, Doron built Android payment SDKs for enterprise partners. Sensepass ↗ |
| 3 | And what year did he leave? | From 2019 to 2021 at Sensepass, Doron built Android payment SDKs for enterprise partners. Sensepass ↗ |
| 4 | Switching gears, what is StroiO? | Doron connected OpenAI and Gemini to Storio so readers can create personalized illustrated stories. He built the mobile app with React Native and Expo. Storio ↗ Storio uses NestJS to manage prompts and retry failed AI requests. Firebase saves each story so readers can return to it. Storio ↗ |
| 5 | Where are those books saved? | Storio uses NestJS to manage prompts and retry failed AI requests. Firebase saves each story so readers can return to it. Storio ↗ |
| 6 | How much does it cost per reader? | I couldn’t find that in Doron’s notes. |
| 7 | Back to SENSEPASS — what cloud was that on? | From 2019 to 2021 at Sensepass, Doron built Android payment SDKs for enterprise partners. He maintained NestJS APIs and migrated the backend from MongoDB to PostgreSQL on AWS. Sensepass ↗ |
| 8 | Which languages does he actually code in vs speak? | Doron uses Python, FastAPI, TypeScript, Node.js and NestJS for APIs, React for web apps, and Kotlin and React Native for mobile development. Profile ↗ Doron speaks fluent English and Hebrew and basic Spanish. Profile ↗ |
| 9 | Can he conduct a meeting in Portugese? | I couldn’t find that in Doron’s notes. |
| 10 | What was his title at Hapoallim? | Doron was a Senior Android Developer at Bank Hapoalim from 2016 to 2019. He coordinated banking releases across teams and mentored junior Android developers. Bank Hapoalim ↗ |
| 11 | Was that before or after SportArena? | Before Bank Hapoalim, Doron worked at SportArena from 2014 to 2016. He connected the Android app to remote services and improved interface responsiveness. SportArena ↗ |
| 12 | What is the biggest team he managed? | I couldn’t find that in Doron’s notes. |
| 13 | How does the chat handle two questions in flight? | Ask Doron shows evidence while MiniLM loads. Each question gets a sequence number so a slow model response cannot overwrite a newer turn. GitHub ↗ |
| 14 | What if the AI makes up a quote? | Ask Doron displays the original source text with a link. MiniLM chooses a passage and never writes a new quote. A related passage can still miss the point. GitHub ↗ |
| 15 | Is that check enough to prove correctness? | I couldn’t find that in Doron’s notes. |
| 16 | Which libary runs the ONNX weights? | Ask Doron downloads Xenova’s 8-bit ONNX conversion of paraphrase-MiniLM-L3-v2 from Hugging Face. Transformers.js runs it on the device. Questions stay local. Xenova · Hugging Face ↗ |
| 17 | Where are they hosted? | Ask Doron downloads Xenova’s 8-bit ONNX conversion of paraphrase-MiniLM-L3-v2 from Hugging Face. Transformers.js runs it on the device. Questions stay local. Xenova · Hugging Face ↗ |
| 18 | Does the same AI run in the native iPhone app? | Once the app loads, search works offline from a bundled index. Native apps use search alone. Web AI needs an initial download. Questions stay on the device. GitHub ↗ |
| 19 | How many active users does Nirvana have daily? | I couldn’t find that in Doron’s notes. |
| 20 | Could we arrange a quick call? | CONTACT |
| 21 | Who did the databse migration for payments? | From 2019 to 2021 at Sensepass, Doron built Android payment SDKs for enterprise partners. He maintained NestJS APIs and migrated the backend from MongoDB to PostgreSQL on AWS. Sensepass ↗ |
| 22 | To which engine, exactly? | From 2019 to 2021 at Sensepass, Doron built Android payment SDKs for enterprise partners. He maintained NestJS APIs and migrated the backend from MongoDB to PostgreSQL on AWS. Sensepass ↗ |
| 23 | Could you name a project using Gmeini for game content? | In Nirvana, a NestJS pipeline validates Gemini story drafts. Editors review the structured output before publishing a versioned release to players. Nirvana ↗ Nirvana has over 1 million downloads on Google Play. Doron shipped Gemini story generation for the live game. Nirvana ↗ |
| 24 | What if I resubmit the very same generation job? | In Nirvana, repeating a completed generation request with the same idempotency key returns the cached result. A test checks that Gemini is never called on that path. Nirvana ↗ |
| 25 | Which embedding model indexes those game stories? | I couldn’t find that in Doron’s notes. |
| 26 | Does Doron have hands-on experince with Kotln? | Doron builds native Android interfaces with Kotlin and Jetpack Compose. His mobile toolkit also includes Java, React Native, Expo and Unity with C#. Profile ↗ |
| 27 | How about SwiftUI instead? | I couldn’t find that in Doron’s notes. |
| 28 | Which city is Doron working out of these days? | Doron is based in Recife, Brazil. Profile ↗ |
| 29 | Does he need visa sponsorship for Canada? | I couldn’t find that in Doron’s notes. |
| 30 | Can I get his eamil? | CONTACT |
