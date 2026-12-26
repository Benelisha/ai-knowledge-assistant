// Same browser, independent conversations. Check cited body text, never starter labels.
import { chromium } from "playwright";
const cases = [
  ["Does he coach other engineers?", /mentored/],
  ["How does he keep credentials safe?", /Secret Manager/],
  ["Where does the AI run?", /browser|device|WebAssembly/],
  ["Has Doron guided less experienced colleagues?", /mentored/],
  ["Where does he call home?", /Recife/],
  ["Does he know how to handle confidential keys?", /Secret Manager/],
  [
    "What stops an older response from replacing the new one?",
    /sequence number/,
  ],
  ["Did he lead mobile game releases?", /CI\/CD/],
  ["Can he join our team tomorrow?", /couldn’t|don’t have/],
  ["Where did he study for his degree?", /couldn’t|don’t have/],
  ["How much did his games earn?", /couldn’t|don’t have/],
  ["Does he support weekend shifts?", /couldn’t|don’t have/],
];
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.goto(process.argv[2] || "http://127.0.0.1:8188/");
  const input = page.getByRole("textbox");
  for (const mode of ["MiniLM", "Search"]) {
    if (mode === "Search")
      await page.getByRole("button", { name: "On-device AI" }).click();
    let passed = 0;
    for (const [question, pattern] of cases) {
      await input.fill(question);
      const start = Date.now();
      await input.press("Enter");
      const turn = page.locator("article[data-mode=done]");
      await turn.waitFor({ timeout: 70000 });
      const elapsed = Date.now() - start;
      const body = (
        await turn.locator(".evidence, :scope > p").first().innerText()
      ).replace(/\s+/g, " ");
      const ok = pattern.test(body);
      passed += Number(ok);
      console.log(JSON.stringify({ mode, question, ok, elapsed, body }));
      await page.getByRole("button", { name: "Reset chat" }).click();
    }
    console.log(mode, passed + "/" + cases.length);
  }
} finally {
  await browser.close();
}
