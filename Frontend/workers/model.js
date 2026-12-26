import { pipeline, env } from "@huggingface/transformers";
import topics from "../app/config/topics.json";
env.allowLocalModels = false;
env.backends.onnx.wasm.wasmPaths = new URL("./", self.location.href).href;
env.backends.onnx.wasm.numThreads = 1;

// Each worker owns one model. Changing modes releases the previous worker.
let model, vectors;
async function encode(texts) {
  const tensor = await model(texts, { pooling: "mean", normalize: true });
  const rows = tensor.tolist();
  tensor.dispose();
  return rows;
}

onmessage = async ({ data: { mode, question, notes } }) => {
  try {
    const options = { dtype: "q8", device: "wasm" };
    if (mode === "mini") {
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
      return;
    }
    model ??= await pipeline(
      "text2text-generation",
      "Xenova/flan-t5-small",
      options,
    );
    const prompt =
      "Read the context and answer the question briefly. Context: " +
      notes.map((n) => n.text).join(" ") +
      " Question: " +
      question +
      " Answer:";
    const [result] = await model(prompt, {
      max_new_tokens: 44,
      do_sample: false,
    });
    postMessage(result.generated_text);
  } catch (error) {
    console.error(error);
    postMessage(null);
  }
};
