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
const { search, focusEvidence, compare } = await import(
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

const queryBundle = await build({
  entryPoints: ["app/services/query.ts"],
  write: false,
  bundle: true,
  format: "esm",
});
const { asksAvailability, normalize, resolveQuery, supported } = await import(
  "data:text/javascript;base64," +
    Buffer.from(queryBundle.outputFiles[0].contents).toString("base64")
);
for (const [typo, fixed] of [
  ["Nirvnaa", "nirvana"],
  ["Pyton", "python"],
  ["Firebasse", "firebase"],
  ["Hapxalim", "hapoalim"],
  ["iPhone", "iphone"],
  ["Go", "go"],
  ["Rust", "rust"],
]) {
  assert.equal(normalize(typo), fixed);
}
assert.deepEqual(supported("weekly impressions", search("Nirvana")), []);
assert.equal(
  resolveQuery("what about nirvana there", search("Storio")[0]).previous,
  "",
);
const comparison = compare(["Kotlin", "PostgreSQL"]);
assert.match(comparison[0].text, /Kotlin/);
assert.match(comparison[1].text, /PostgreSQL/);
assert.deepEqual(compare(["Android", "Elixir"]), []);

assert.deepEqual(supported("annual earnings", search("Nirvana")), []);
const topics = JSON.parse(
  (await import("node:fs")).readFileSync(
    new URL("../app/config/topics.json", import.meta.url),
    "utf8",
  ),
);
const index = JSON.parse(
  (await import("node:fs")).readFileSync(
    new URL("../app/config/index.json", import.meta.url),
    "utf8",
  ),
);
assert.equal(
  topics.length,
  index.documents.length,
  "Supply one topic per passage",
);
for (const term of ["embedding", "embeddings"]) {
  assert.deepEqual(
    supported(normalize(term + " model"), search("Nirvana")),
    [],
  );
}

for (const q of [
  "When can he start working?",
  "What's his notice period?",
  "Can Doron join our team?",
  "Is he available?",
])
  assert.ok(asksAvailability(normalize(q)), q);
for (const q of [
  "When did he start at Sensepass?",
  "How did he start working in games?",
])
  assert.ok(!asksAvailability(normalize(q)), q);
