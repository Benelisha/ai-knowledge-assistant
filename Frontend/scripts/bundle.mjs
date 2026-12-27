import { build } from "esbuild";
import { copyFile } from "node:fs/promises";
// Keep ONNX and its WASM binary outside Metro's critical path.
await build({
  entryPoints: ["workers/model.js"],
  platform: "browser",
  format: "esm",
  bundle: true,
  minify: true,
  outdir: "public/inference",
});
const wasm = "ort-wasm-simd-threaded.jsep.wasm";
await copyFile(
  "node_modules/onnxruntime-web/dist/" + wasm,
  "public/inference/" + wasm,
);
const loader = "ort-wasm-simd-threaded.jsep.mjs";
await copyFile(
  "node_modules/onnxruntime-web/dist/" + loader,
  "public/inference/" + loader,
);
