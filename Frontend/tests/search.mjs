import { build } from "esbuild";
import { strict as assert } from "node:assert";
import questions from "./questions.json" with { type: "json" };
// Exercise the actual Expo search implementation without Metro or a simulator.
const result = await build({
  entryPoints: ["app/services/search.ts"],
  write: false,
  bundle: true,
  format: "esm",
});
const { search, focusEvidence } = await import(
  "data:text/javascript;base64," +
    Buffer.from(result.outputFiles[0].contents).toString("base64")
);
for (const [question, previous, expected] of questions) {
  assert.deepEqual(
    search(question, previous).map((n) => n.id),
    expected,
    question,
  );
}
console.log(questions.length + " retrieval cases passed");

for (const [topic, question, keep, omit] of [
  ["Sensepass", "Which database did he migrate from there?", "MongoDB", "SDKs"],
  ["Bank Hapoalim", "Did he mentor anyone there?", "junior", "2016"],
]) {
  const previous = search(topic)[0];
  const evidence = search(question, previous.title);
  const [reply] = focusEvidence(evidence, question, previous);
  assert.ok(reply.text.includes(keep) && !reply.text.includes(omit));
  assert.ok(
    evidence[0].text.includes(omit),
    "Original source must remain intact",
  );
}
