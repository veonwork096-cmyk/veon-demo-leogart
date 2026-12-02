// E2E for the LeoGart demo home page, no project dependencies: puppeteer-core and Chrome from ~/.veon/tools
// (`veon_project.py doctor --install-tools`). Usage: npm run preview, then `node tests/e2e/home.mjs http://localhost:4321/`.
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const require = createRequire(path.join(os.homedir(), ".veon", "tools", "package.json"));
const puppeteer = require("puppeteer-core");
const url = process.argv[2] || "http://localhost:4321/";
let env = {};
try { env = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".veon", "env.json"), "utf8")); } catch { /* defaults */ }
const executablePath = process.env.CHROME_PATH || env.chrome_path;

const H1 = "Автошкола ЛеоГарт у Львові — права категорій від A до D";
const SECTIONS = ["hero", "categories", "trust", "how-it-works", "offers", "branches", "contact"];
const results = [];
const check = (name, ok, detail = "") => results.push({ name, ok: Boolean(ok), detail });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath, headless: "new" });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  // Structure and content rules (demo.md § 6)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(url, { waitUntil: "networkidle0" });
  const h1 = await page.$$eval("h1", (els) => els.map((e) => e.textContent.trim()));
  check("one H1 with the exact concept text", h1.length === 1 && h1[0] === H1, h1.join(" | "));
  const ids = await page.$$eval("main > section", (els) => els.map((e) => e.id));
  check("sections in concept order", JSON.stringify(ids) === JSON.stringify(SECTIONS), ids.join(","));
  check("html lang=uk", (await page.$eval("html", (e) => e.lang)) === "uk");
  const hrefs = await page.$$eval("a[href]", (els) => els.map((e) => e.getAttribute("href")));
  check("no link to the client's current site", !hrefs.some((h) => /leogart\.lviv\.ua/i.test(h) && !/instagram|facebook/i.test(h)), hrefs.filter((h) => /leogart\.lviv\.ua/.test(h)).join(","));
  check("no empty or # links", !hrefs.some((h) => h === "" || h === "#"));
  const external = hrefs.filter((h) => /^https?:/i.test(h));
  check("external links only socials and maps", external.every((h) => /instagram\.com|facebook\.com|youtube\.com|google\.com\/maps/.test(h)), external.join(" "));
  check("main call is tel:+380972000557", hrefs.includes("tel:+380972000557"));
  check("no «демо» label in the interface", !/демо|demo/i.test(await page.$eval("body", (b) => b.innerText)));
  check("FutureLinks are aria-disabled without href", await page.$$eval(".future-link", (els) => els.length > 0 && els.every((e) => e.getAttribute("aria-disabled") === "true" && !e.hasAttribute("href"))));
  check("noindex meta present", (await page.$eval('meta[name="robots"]', (m) => m.content)) === "noindex");

  // Hero code opens the matching row
  await page.click('[data-cat-link="cat-ce"]');
  await wait(900);
  check("hero code selects its price row (1440)", (await page.$$eval(".cat.is-active", (r) => r.map((x) => x.id))).join() === "cat-ce");

  // No horizontal scroll, key elements inside the screen
  for (const w of [320, 375, 768, 1024, 1440]) {
    await page.setViewport({ width: w, height: 800 });
    await page.goto(url, { waitUntil: "networkidle0" });
    const m = await page.evaluate(() => {
      const W = document.documentElement.clientWidth;
      const out = [...document.querySelectorAll("h1, h2, .btn, .codes__link, .contact__number, .site-header a, .site-header button")]
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > W + 1); })
        .map((e) => e.className || e.tagName);
      return { sw: document.documentElement.scrollWidth, W, out };
    });
    check(`no horizontal scroll at ${w}`, m.sw <= m.W && m.out.length === 0, JSON.stringify(m));
  }

  // Phone: call in the first screen, switcher, call bar, menu
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto(url, { waitUntil: "networkidle0" });
  const callBottom = await page.$eval("#hero .btn", (e) => e.getBoundingClientRect().bottom);
  check("390: hero call visible without scrolling", callBottom <= 844, String(callBottom));
  await page.click('[data-cat-tab="cat-d"]');
  await wait(300);
  const shown = await page.$$eval(".cat", (rs) => rs.filter((x) => getComputedStyle(x).display !== "none").map((x) => x.id));
  check("390: switcher shows one category", shown.join() === "cat-d", shown.join());
  await page.focus('[data-cat-tab="cat-d"]');
  await page.keyboard.press("ArrowLeft");
  await wait(200);
  check("390: arrow keys move the switcher", (await page.evaluate(() => document.activeElement?.dataset.catTab)) === "cat-ce");
  check("390: call bar hidden on the first screen", !(await page.$eval("[data-callbar]", (e) => e.classList.contains("is-shown"))));
  await page.evaluate(() => document.getElementById("trust").scrollIntoView());
  await wait(500);
  check("390: call bar shown after the first screen", await page.$eval("[data-callbar]", (e) => e.classList.contains("is-shown")));
  await page.evaluate(() => document.getElementById("contact").scrollIntoView());
  await wait(500);
  check("390: call bar hidden at #contact", !(await page.$eval("[data-callbar]", (e) => e.classList.contains("is-shown"))));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click("[data-menu-toggle]");
  await wait(200);
  check("390: menu opens", await page.$eval("[data-menu]", (e) => !e.hidden));
  await page.keyboard.press("Escape");
  check("390: Escape closes the menu", await page.$eval("[data-menu]", (e) => e.hidden));

  // Reduced motion: everything at rest, codes visible
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.goto(url, { waitUntil: "networkidle0" });
  check("reduced motion: codes visible at once", (await page.$eval(".codes__item", (e) => getComputedStyle(e).opacity)) === "1");

  // Scripting off: content visible, every category row open
  const ctx = await browser.createBrowserContext();
  const p2 = await ctx.newPage();
  await p2.setJavaScriptEnabled(false);
  await p2.setViewport({ width: 390, height: 844 });
  await p2.goto(url, { waitUntil: "networkidle0" });
  const rowsNoJs = await p2.$$eval(".cat", (rs) => rs.filter((x) => getComputedStyle(x).display !== "none").length);
  check("no JS: all six category rows open", rowsNoJs === 6, String(rowsNoJs));
  await ctx.close();

  check("no page errors", errors.length === 0, errors.join(" | "));
} finally {
  await browser.close();
}

let failed = 0;
for (const r of results) {
  if (!r.ok) failed += 1;
  console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.ok || !r.detail ? "" : `  (${r.detail})`}`);
}
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
