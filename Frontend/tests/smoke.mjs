import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
const target = process.argv[2] || "http://127.0.0.1:8188/";
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  page.on("pageerror", (e) => console.error(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(-650));
  });
  page.setDefaultTimeout(12000);
  await page.goto(target);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const shot = async (name) => {
    if (process.env.CAPTURE)
      await page.screenshot({
        path: process.env.CAPTURE + "/" + name + ".png",
      });
  };
  await page.getByText("AI projects").waitFor();
  await shot("home");
  await click("Contact");
  await shot("contact");
  await click("Copy email");
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "doron.elisha@gmail.com",
  );
  await page.keyboard.press("Escape");
  await click("How I built it");
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Loads on demand").waitFor();
  await shot("build");
  await click("Close");
  const box = page.getByRole("textbox");
  await box.fill("Does he coach other engineers?");
  await box.press("Enter");
  await page.locator('[data-mode="semantic"]').waitFor({ timeout: 90000 });
  await page.getByText(/mentored junior/).waitFor();
  await click("How I built it");
  await dialog.getByText("Ready").waitFor();
  await dialog.getByRole("button", { name: /FLAN-T5 Small/ }).click();
  await click("Close");
  await click("Reset chat");
  await click("1M downloads");
  await page.locator("article a").waitFor();
  assert.match(
    await page.locator("article a").getAttribute("href"),
    /play.google.com/,
  );
  console.log("Contact, clipboard and instant evidence passed");
  await page
    .locator('article .evidence:not([data-mode="loading"])')
    .waitFor({ timeout: 130000 });
  assert.equal(
    await page.locator(".evidence").getAttribute("data-mode"),
    "generated",
  );
  assert.equal(await page.locator("strong").innerText(), "Nirvana");
  await shot("answer");
  await page.setViewportSize({ width: 1080, height: 800 });
  const input = page.getByRole("textbox");
  async function ask(text) {
    await input.fill(text);
    await input.press("Enter");
  }
  await ask("What is his tech stack?");
  const last = page.locator("article").last();
  await last.locator(".evidence:not([data-mode=loading])").waitFor();
  assert.match(await last.innerText(), /Python.*React/);
  assert.equal(await last.locator("strong").count(), 0);
  await ask("What is the weather?");
  await page.getByText(/couldn’t find/).waitFor();
  await ask("How can I contact Doron?");
  await click("Close");
  await ask("How can I hire you?");
  await click("Close");
  await click("Reset chat");
  await shot("desktop");
  await page.route("**/inference/model.js", (route) => route.abort());
  await page.reload();
  await click("AI projects");
  await page.locator('[data-mode="source"]').waitFor();
  assert.match(await last.innerText(), /Nirvana.*Storio/s);
  await click("How do you reduce AI costs?");
  await last.getByText(/cached result/).waitFor();
  await click("How do you deal with rate limits?");
  await last.getByText(/increasing delays/).waitFor();
  await ask("How was the header made?");
  await last.getByText(/16,500 particles/).waitFor();
  console.log(
    "PASS: local generation, stack, abstention, reset and no-worker fallback",
  );
} finally {
  await browser.close();
}
