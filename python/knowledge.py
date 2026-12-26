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
        "skills stack stack expertise tools technologies coding programming frontend backend mobile",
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
