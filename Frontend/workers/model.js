import { pipeline, env } from "@huggingface/transformers";
env.allowLocalModels = false;
env.backends.onnx.wasm.wasmPaths = new URL("./", self.location.href).href;
env.backends.onnx.wasm.numThreads = 1;
let generator;
onmessage = async ({ data: { question, notes } }) => {
  try {
    generator ??= await pipeline(
      "text2text-generation",
      "Xenova/flan-t5-small",
      { dtype: "q8", device: "wasm" },
    );
    const prompt =
      "Read the context and answer the question briefly. Context: " +
      notes.map((n) => n.text).join(" ") +
      " Question: " +
      question +
      " Answer:";
    const [result] = await generator(prompt, {
      max_new_tokens: 44,
      do_sample: false,
    });
    postMessage(result.generated_text);
  } catch (e) {
    console.error(e);
    postMessage("");
  }
};
