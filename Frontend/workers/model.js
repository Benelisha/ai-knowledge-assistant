import { pipeline, env } from "@huggingface/transformers";
import topics from "../app/config/topics.json";
env.allowLocalModels = false;
env.backends.onnx.wasm.wasmPaths = new URL("./", self.location.href).href;
env.backends.onnx.wasm.numThreads = 1;

// Embed the topic list only once per worker.
let model, vectors;
async function encode(texts) {
  const tensor = await model(texts, { pooling: "mean", normalize: true });
  const rows = tensor.tolist();
  tensor.dispose();
  return rows;
}

// The encoder normalizes both vectors. Multiply matching positions and add them.
function similarity(topic, question) {
  let score = 0;
  for (let i = 0; i < topic.length; i++) {
    score += topic[i] * question[i];
  }
  return score;
}

onmessage = async (event) => {
  try {
    if (!model) {
      model = await pipeline(
        "feature-extraction",
        "Xenova/paraphrase-MiniLM-L3-v2",
        { dtype: "q8", device: "wasm" },
      );
    }
    if (!vectors) vectors = await encode(topics);

    // Only the question changes. Keep scores in the same order as topics.json.
    const [question] = await encode([event.data.question]);
    const scores = [];
    for (const topic of vectors) scores.push(similarity(topic, question));
    postMessage(scores);
  } catch (error) {
    console.error(error);
    postMessage(null);
  }
};
