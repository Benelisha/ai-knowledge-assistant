import { build } from "esbuild";
import { copyFile, mkdir } from "node:fs/promises";
await mkdir("public/python", { recursive: true });
for (const file of ["main", "knowledge", "retrieval"])
  await copyFile(
    "../Backend/app/" + file + ".py",
    "public/python/" + file + ".py",
  );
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
