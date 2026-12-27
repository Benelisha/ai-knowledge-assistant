import { readFile } from "node:fs/promises";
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
  assert.equal(
    await page
      .getByText(/Senior Full-Stack Engineer|16 years of experience/i)
      .count(),
    0,
  );
  await shot("home");
  for (const trigger of ["Hire me", "How I built this portfolio"]) {
    await click(trigger);
    const panel = page.getByTestId("panel");
    await panel.click({ position: { x: 24, y: 24 } });
    assert.equal(await panel.isVisible(), true);
    assert.equal(
      await panel.getByRole("button", { name: "Close" }).innerText(),
      "×",
    );
    assert.equal(await panel.getByText("Close", { exact: true }).count(), 0);
    await page.mouse.click(6, 100);
    await panel.waitFor({ state: "hidden" });
  }
  const popup = page.waitForEvent("popup");
  await page.getByRole("link", { name: /SVG drawing/ }).click();
  const article = await popup;
  assert.equal(
    article.url(),
    "https://steamcoded.org/lessons/RotatingEllipsesInstructions.pdf",
  );
  await article.close();
  await click("Hire me");
  await shot("contact");
  await click("Copy email");
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    "doron.elisha@gmail.com",
  );
  await click("Close");
  await click("How I built this portfolio");
  await page.getByText(/Loads on demand/).waitFor();
  await shot("build");
  await click("Close");
  async function ask(q) {
    const input = page.getByRole("textbox");
    await input.fill(q);
    await input.press("Enter");
  }
  await ask("when can he start working?");
  await page.getByText(/confirm his start date/).waitFor();
  await shot("availability");
  await click("Contact Doron");
  await click("Close");
  await click("Reset chat");
  await click("My CV");
  await page.getByText(/senior full-stack engineer with 16 years/i).waitFor();
  await page.getByRole("button", { name: "Download CV (PDF)" }).waitFor();
  for (const question of [
    "Can you give me the cv for download?",
    "Send me your résumé",
  ]) {
    await ask(question);
    const reply = page.getByTestId("turn").last();
    const button = reply.getByRole("button", { name: "Download CV (PDF)" });
    const download = page.waitForEvent("download");
    await button.click();
    const file = await download;
    const name = "Doron_Ben-Elisha_AI_Senior_FullStack.pdf";
    assert.equal(file.suggestedFilename(), name);
    assert.deepEqual(
      await readFile(await file.path()),
      await readFile("public/" + name),
    );
    assert.doesNotMatch(await reply.innerText(), /Nirvana/);
  }
  await click("Reset chat");
  await ask("Does he coach other engineers?");
  await page.getByText(/mentored junior/).waitFor({ timeout: 70000 });
  await click("Reset chat");
  // The earlier CV request must not reappear after reset and model loading.
  assert.equal(await page.getByTestId("turn").count(), 0);
  await click("1M downloads");
  await page.getByText(/1 million downloads/).waitFor();
  await shot("answer");
  await ask("Tell me more");
  await page
    .getByTestId("turn")
    .last()
    .getByText(/protected game markers/i)
    .first()
    .waitFor();
  await ask("How can I hire you?");
  await click("Close");
  await page.setViewportSize({ width: 1080, height: 800 });
  await click("Reset chat");
  await shot("desktop");
  await page.route("**/inference/model.js", (route) => route.abort());
  await page.reload();
  await click("AI projects");
  await page.getByTestId("evidence").waitFor();
  await click("How do you reduce AI costs?");
  await page.getByText(/cached result/).waitFor();
  await ask("How was the header made?");
  await page.getByText(/24 overlapping ellipses/).waitFor();
  console.log(
    "PASS header, contact, clipboard, MiniLM, citation, follow-up and fallback",
  );
} finally {
  await browser.close();
}
