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

onmessage = async ({ data: { question } }) => {
  try {
    const options = { dtype: "q8", device: "wasm" };

    model ??= await pipeline(
      "feature-extraction",
      "Xenova/paraphrase-MiniLM-L3-v2",
      options,
    );
    vectors ??= await encode(topics);
    const [query] = await encode([question]);
    // Normalized vectors make cosine similarity a dot product.
    postMessage(
      vectors.map((row) => row.reduce((sum, x, i) => sum + x * query[i], 0)),
    );
  } catch (error) {
    console.error(error);
    postMessage(null);
  }
};
