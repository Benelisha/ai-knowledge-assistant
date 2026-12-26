"""Public portfolio facts only. Search hints are never passed to the generator."""

PROFILE = "https://www.linkedin.com/in/doronbenelisha/"
GAME = "https://play.google.com/store/apps/details?id=goldtusks.doron.nirvana"
BOOK = "https://storio.web.app/"
CODE = "https://github.com/Benelisha/ai-knowledge-assistant"

# (citation, destination, search terms, passage). Only the passage goes to the model.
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
        "ai shipped llm llm project built generation content validation pipeline drafts",
        "Doron built a NestJS pipeline for Nirvana that validates Gemini story drafts. Editors review the structured output before publishing versioned game content.",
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
        "finance fintech payments payments sdk enterprise migration infrastructure",
        "At Sensepass, Doron built Android payment SDKs for enterprise partners. He maintained NestJS APIs and migrated the backend from MongoDB to PostgreSQL on AWS.",
    ),
    (
        "Bank Hapoalim",
        PROFILE,
        "leadership mentoring management team agile finance banking standups training juniors",
        "At Bank Hapoalim, Doron shipped Android banking features, led daily standups and mentored junior developers.",
    ),
    (
        "Goldtusks",
        PROFILE,
        "security authentication auth secret protection cloud fireStore editors",
        "Doron protected AI authoring tools with Firebase authentication, server-side admin checks and Google Cloud Secret Manager.",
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
        "Doron uses Python, FastAPI, Node.js and NestJS for APIs, React for web apps, and Kotlin and React Native for mobile development.",
    ),
    (
        "Profile",
        PROFILE,
        "who background qualifications fit experience years career introduction hire summary about",
        "Doron Ben-Elisha is a senior full-stack engineer with 16 years of experience. His work spans AI products, games, enterprise payments and mobile banking.",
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
        "assistant chatbot rag model architecture browser privacy local fastapi source github",
        "Ask Doron combines FastAPI retrieval with local FLAN-T5 inference on supported browsers. The Expo interface links answers to source notes.",
    ),
    (
        "GitHub",
        CODE + "/blob/main/Frontend/app/components/Orb.web.tsx",
        "orb particles header animation visual effect graphics canvas fibonacci sphere",
        "Doron drew a rotating sphere on HTML Canvas with 16,500 particles on desktop and 8,500 on small screens. Waves deform the surface as the pointer moves.",
    ),
    (
        "GitHub",
        CODE + "/blob/main/Frontend/app/services/inference.web.ts",
        "grounding hallucinations accuracy prevent citations verify evidence safeguards",
        "Ask Doron checks each generated answer against the retrieved passages. If the exact quote is missing, it shows the source text instead.",
    ),
    (
        "GitHub",
        CODE + "/blob/main/Frontend/app/services/search.ts",
        "offline lightweight slow devices network laptop internet data saver",
        "Once the app loads, search works offline from a bundled index. Web AI needs an initial download. Questions stay on the device.",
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
            "Storio retries rate limits and transient provider errors with increasing delays. When retries run out, the service preserves the provider status so callers can decide what to do next.",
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
            "For this small portfolio, Doron chose BM25 over a vector database. Python precomputes term weights so Expo can rank passages immediately. The trade-off is that unfamiliar paraphrases can miss.",
        ),
        (
            "GitHub",
            CODE + "/blob/main/Frontend/app/hooks/useChat.ts",
            "concurrency race conditions stale queue cancellation chat memory history",
            "Ask Doron shows evidence before generation finishes. Each question gets a sequence number so a slow model response cannot overwrite a newer turn or reappear after a reset.",
        ),
        (
            "GitHub",
            CODE + "/blob/main/Frontend/workers/model.js",
            "quantized quantization wasm onnx flan t5 inference transformers latency performance",
            "The web app runs quantized FLAN-T5 Small in a separate worker using WebAssembly. The interface stays responsive during inference, and search still works if the model cannot load.",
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
