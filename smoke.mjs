import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(95000);
  await page.goto(process.argv[2] || "http://127.0.0.1:8187/");
  console.log(await page.locator("script[type=module]").getAttribute("src"));
  await page.getByText("1M downloads").click();
  await page.locator("article [data-mode=generated] strong").waitFor();
  assert.equal(await page.locator("strong").innerText(), "Nirvana");
  assert.match(
    await page.locator("article a").getAttribute("href"),
    /play.google.com/,
  );
  await page.setViewportSize({ width: 1080, height: 800 });
  const input = page.getByRole("textbox");
  await input.fill("What is his tech stack?");
  await input.press("Enter");
  const last = page.locator("article").last();
  await last.locator(".evidence:not([data-mode=loading])").waitFor();
  assert.match(await last.innerText(), /Python.*React/);
  assert.equal(await last.locator("strong").count(), 0);
  await input.fill("What is the weather?");
  await input.press("Enter");
  await page.getByText(/couldn’t find/).waitFor();
  await page.getByLabel("Reset chat").click();
  await page.getByText("AI projects").waitFor();
  console.log("PASS: generation, citation, stack, abstention, reset");
} finally {
  await browser.close();
}
