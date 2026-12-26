// A real ASGI request in a dedicated worker. No question leaves the browser.
importScripts("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js");
async function start() {
  const py = await loadPyodide();
  const wheel = (name) =>
    new URL("./wheels/" + name + "-py3-none-any.whl", location.href).href;
  await py.loadPackage([
    "pydantic",
    "anyio",
    wheel("fastapi-0.115.12"),
    wheel("starlette-0.46.2"),
  ]);
  py.runPython(await (await fetch("./api.py")).text());
  return py.runPython(`
import json
async def request(payload):
    out = []
    async def send(message):
        if "body" in message:
            out.append(message["body"])
    async def receive():
        return {"type": "http.request", "body": payload.encode()}
    await app({"type":"http","method":"POST","path":"/retrieve","query_string":b"",
               "headers":[(b"content-type", b"application/json")]}, receive, send)
    return b"".join(out).decode()
request`);
}
const ready = start().catch((e) => {
  console.error(e);
  return null;
});
onmessage = async ({ data }) => {
  try {
    const run = await ready;
    postMessage(JSON.parse(await run(JSON.stringify(data))));
  } catch (e) {
    console.error(e);
    postMessage(null);
  }
};
