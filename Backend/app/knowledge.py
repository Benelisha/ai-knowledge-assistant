"""Public portfolio facts only. Search hints help rank the passages."""

# A file request should always point to the actual CV, even without MiniLM.
CV = {
    "file": "Doron_Ben-Elisha_AI_Senior_FullStack.pdf",
    "summary": "Doron Ben-Elisha is a senior full-stack engineer with 16 years of experience. His work spans AI products, games, enterprise payments and mobile banking.",
}

PROFILE = "https://www.linkedin.com/in/doronbenelisha/"
GAME = "https://play.google.com/store/apps/details?id=goldtusks.doron.nirvana"
BOOK = "https://storio.web.app/"
CODE = "https://github.com/Benelisha/ai-knowledge-assistant"

# (citation, destination, search terms, passage). Only the passage is shown as evidence.
NOTES = [
    (
        "Nirvana",
        GAME,
        "scale reach million downloads users popular game biggest success impact",
        "Nirvana has over 1 million downloads on Google Play. Doron shipped Gemini story generation for the live game.",
    ),
    (
        "Nirvana",
        GAME,
        "nirvana ai shipped llm llm project built built generation content validation pipeline drafts publish story",
        "In Nirvana, a NestJS pipeline validates Gemini story drafts. Editors review the structured output before publishing a versioned release to players.",
    ),
    (
        "Storio",
        BOOK,
        "storio ai shipped llm llm project built illustration creative education book stories generation kids",
        "Doron connected OpenAI and Gemini to Storio so readers can create personalized illustrated stories. He built the mobile app with React Native and Expo.",
    ),
    (
        "Storio",
        BOOK,
        "backend reliability outages failures retry prompts persistence storage database",
        "Storio uses NestJS to manage prompts and retry failed AI requests. Firebase saves each story so readers can return to it.",
    ),
    (
        "Sensepass",
        PROFILE,
        "finance fintech payments payments sdk enterprise migration database engine infrastructure",
        "From 2019 to 2021 at Sensepass, Doron built Android payment SDKs for enterprise partners. He maintained NestJS APIs and migrated the backend from MongoDB to PostgreSQL on AWS.",
    ),
    (
        "Bank Hapoalim",
        PROFILE,
        "leadership mentoring management team agile finance banking standups training juniors",
        "Doron was a Senior Android Developer at Bank Hapoalim from 2016 to 2019. He coordinated banking releases across teams and mentored junior Android developers.",
    ),
    (
        "Goldtusks",
        PROFILE,
        "security authentication auth secret protection cloud fireStore editors",
        "Only authorized editors can publish stories. Doron built the React tools with Firebase authentication and enforced permissions in NestJS. Google Cloud Secret Manager protects the AI credentials.",
    ),
    (
        "Goldtusks",
        PROFILE,
        "mobile unity games pipelines deployment publishing ios releases leadership",
        "Doron led Unity developers and managed CI/CD for releases on Google Play and the App Store.",
    ),
    (
        "Profile",
        PROFILE,
        "skills python python stack stack expertise tools technologies coding programming frontend backend mobile",
        "Doron uses Python, FastAPI, TypeScript, Node.js and NestJS for APIs, React for web apps, and Kotlin and React Native for mobile development.",
    ),
    (
        "Profile",
        PROFILE,
        "who background qualifications fit experience years career introduction hire summary about",
        CV["summary"],
    ),
    (
        "Profile",
        PROFILE,
        "where based location lives country city timezone",
        "Doron is based in Recife, Brazil.",
    ),
    (
        "Profile",
        PROFILE,
        "languages speak fluent",
        "Doron speaks fluent English and Hebrew and basic Spanish.",
    ),
    (
        "GitHub",
        CODE,
        "assistant chatbot default model model project architecture browser privacy local fastapi fastapi source github",
        "Ask Doron uses one React Native screen through Expo. Python builds a search index before deployment. MiniLM matches questions to public notes in supported browsers. FastAPI is a separate local API.",
    ),
    (
        "GitHub",
        CODE + "/blob/main/Frontend/app/components/Orb.tsx",
        "orb rings header animation visual effect graphics svg rotating ellipses",
        "Doron drew 24 overlapping ellipses with React Native SVG. Each oval sits at a different angle. The gradient rings spin together. Tap the orb to explore the drawing guide.",
    ),
    (
        "GitHub",
        CODE + "/blob/main/Frontend/app/services/semantic.ts",
        "ai quote grounding hallucinations accuracy prevent citations verify evidence safeguards",
        "Ask Doron displays the original source text with a link. MiniLM chooses a passage and never writes a new quote. A related passage can still miss the point.",
    ),
    (
        "GitHub",
        CODE + "/blob/main/Frontend/app/services/search.ts",
        "offline run lightweight slow devices network laptop internet data saver iphone",
        "Once the app loads, search works offline from a bundled index. Native apps use search alone. Web AI needs an initial download. Questions stay on the device.",
    ),
]

# Engineering interview evidence. Keep one decision per passage so follow-ups
# can surface a different detail without forcing a long answer on mobile.
# Append rather than reorder: the exported index uses stable positional IDs.
NOTES.extend(
    [
        (
            "Nirvana",
            GAME,
            "idempotency idempotent cache caching duplicate duplicate repeated costs spending tokens",
            "In Nirvana, repeating a completed generation request with the same idempotency key returns the cached result. A test checks that Gemini is never called on that path.",
        ),
        (
            "Nirvana",
            GAME,
            "structured schema constraints markers corruption guardrails validation malformed output",
            "Nirvana checks generated text for protected game markers. If Gemini changes one, the service restores the original field so the edit cannot break that reference.",
        ),
        (
            "Storio",
            BOOK,
            "429 backoff throttling limits timeout transient outages errors",
            "Storio retries timeouts, rate limits and transient provider errors with increasing delays. When retries run out, the service preserves the provider status so callers can decide what to do next.",
        ),
        (
            "Storio",
            BOOK,
            "adapter providers portability switching interoperability abstraction compatibility temperature",
            "Storio translates requests and responses between OpenAI and Gemini formats. When a model rejects the temperature setting, the adapter retries once without it.",
        ),
        (
            "Storio",
            BOOK,
            "moderation refusal safety blocked policy content filtering",
            "Storio treats an image moderation refusal as a distinct result. That keeps a policy decision separate from an outage that might justify a retry.",
        ),
        (
            "GitHub",
            CODE + "/blob/main/Frontend/tests/questions.json",
            "evaluation evaluation testing tests quality regression parity benchmarks measure accuracy",
            "Doron runs the same questions through Python and TypeScript and checks the ranked source IDs. Cases include follow-ups and questions that should return no answer. These tests measure retrieval behavior, not general model accuracy.",
        ),
        (
            "GitHub",
            CODE + "/blob/main/Backend/app/retrieval.py",
            "bm25 ranking retrieval embeddings vector vectors tradeoffs algorithm",
            "For this small portfolio, Doron chose BM25 over a vector database. Python precomputes term weights so Expo can rank passages immediately. MiniLM adds semantic matching without a hosted vector database.",
        ),
        (
            "GitHub",
            CODE + "/blob/main/Frontend/app/hooks/useChat.ts",
            "concurrency parallel simultaneous overlapping flight race conditions stale queue cancellation chat memory history",
            "Ask Doron shows evidence while MiniLM loads. Each question gets a sequence number so a slow model response cannot overwrite a newer turn.",
        ),
        (
            "GitHub",
            CODE + "/blob/main/Frontend/workers/model.js",
            "ai run execution runtime quantized quantization wasm onnx inference transformers latency performance",
            "A WebAssembly worker runs quantized MiniLM L3 locally in the browser. Search still works if the model cannot load.",
        ),
    ]
)

NOTES.append(
    (
        "GitHub",
        CODE,
        "engineering applied specialization specialist",
        "Doron specializes in production AI integration. His work spans an editor that checks generated game content, a storybook across two providers and a local question-answering system with source citations.",
    )
)

# CV highlights and public technical references. Keep private contact details out
# of the searchable corpus and link implementation answers to the relevant file.
NOTES.extend(
    [
        (
            "Goldtusks",
            PROFILE,
            "current role position present freelance employer job now",
            "Since 2022, Doron has worked as a Senior Full-Stack Developer at Goldtusks and as a freelancer. He built a prompt editor, integrated OpenAI and Gemini and led Unity developers.",
        ),
        (
            "SportArena",
            PROFILE,
            "sportarena first earlier prior prebanking responsiveness",
            "Before Bank Hapoalim, Doron worked at SportArena from 2014 to 2016. He connected the Android app to remote services and improved interface responsiveness.",
        ),
        (
            "GitHub",
            CODE + "/blob/main/Frontend/app/screens/ChatScreen.tsx",
            "frontend ui react expo interface client",
            "The frontend uses React and Expo. It searches a small index on your device and displays linked passages immediately, even while the model loads.",
        ),
        (
            "GitHub",
            CODE + "/blob/main/Backend/app/main.py",
            "backend backend server fastapi endpoint hosting host static",
            "GitHub Pages serves static files. Python builds the search index before deployment. The optional FastAPI backend exposes /retrieve locally with Uvicorn. The live site never calls it.",
        ),
        (
            "Sentence Transformers",
            "https://huggingface.co/sentence-transformers/paraphrase-MiniLM-L3-v2",
            "minilm minilm origin microsoft hugging face creator trained",
            "MiniLM is a compact transformer from Microsoft Research. The Sentence Transformers paraphrase model maps sentences to vectors so similar questions can find the same passage.",
        ),
        (
            "Xenova · Hugging Face",
            "https://huggingface.co/Xenova/paraphrase-MiniLM-L3-v2",
            "xenova weights download conversion host hosted",
            "Ask Doron downloads Xenova’s 8-bit ONNX conversion of paraphrase-MiniLM-L3-v2 from Hugging Face. Transformers.js runs it on the device. Questions stay local.",
        ),
        (
            "Profile",
            PROFILE,
            "jetpack compose native android kotlin java",
            "Doron builds native Android interfaces with Kotlin and Jetpack Compose. His mobile toolkit also includes Java, React Native, Expo and Unity with C#.",
        ),
        (
            "Profile",
            PROFILE,
            "sqlalchemy firestore google cloud pytest github actions automation tooling",
            "Doron’s CV lists SQLAlchemy, PostgreSQL, MongoDB, Firebase and Firestore. He uses pytest for Python tests and GitHub Actions for CI/CD.",
        ),
    ]
)
