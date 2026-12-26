import { chromium } from "playwright";
import regression from "./interview.json" with { type: "json" };
import challenge from "./challenge.json" with { type: "json" };
const cases = process.env.CHALLENGE ? challenge : regression;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.goto(
    process.argv[2] || "https://benelisha.github.io/ai-knowledge-assistant/",
  );
  const input = page.getByRole("textbox");
  if (process.env.SEARCH_ONLY)
    await page.getByRole("button", { name: "On-device AI" }).click();
  let passed = 0;
  for (const [i, [question, expected]] of cases.entries()) {
    await input.fill(question);
    const start = Date.now();
    await input.press("Enter");
    await page
      .getByText(question, { exact: true })
      .or(page.getByRole("dialog"))
      .first()
      .waitFor({ timeout: 8000 });
    const elapsed = Date.now() - start;
    const contact = await page.getByRole("dialog").isVisible();
    let answer = "CONTACT";
    if (contact) await page.keyboard.press("Escape");
    else {
      const turn = page.locator("article").last();
      await turn
        .and(page.locator("[data-mode=loading]"))
        .waitFor({ state: "hidden", timeout: 135000 });
      answer = (await turn.locator(".evidence, :scope > p").first().innerText())
        .replace(/\s+/g, " ")
        .trim();
    }
    const ok = new RegExp(expected, "i").test(answer);
    passed += Number(ok);
    console.log(JSON.stringify({ n: i + 1, ok, elapsed, answer }));
  }
  console.log(passed + "/" + cases.length);
  if (passed !== cases.length) process.exitCode = 1;
} finally {
  await browser.close();
}
