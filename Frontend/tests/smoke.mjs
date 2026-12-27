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
  const popup = page.waitForEvent("popup");
  await page.getByRole("link", { name: /Fibonacci/ }).click();
  const article = await popup;
  assert.equal(
    article.url(),
    "https://adambaskerville.github.io/posts/SphereSampling/",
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
  await click("Reset chat");
  await ask("Does he coach other engineers?");
  await page.getByText(/mentored junior/).waitFor({ timeout: 70000 });
  await click("Reset chat");
  await click("1M downloads");
  await page.getByText(/1 million downloads/).waitFor();
  await shot("answer");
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
  await page.getByText(/Fibonacci sphere/).waitFor();
  console.log(
    "PASS header, contact, clipboard, MiniLM, citation, follow-up and fallback",
  );
} finally {
  await browser.close();
}
