/**
 * CrewTab mock demo verification and screenshots.
 * Run the production server first (npm run build && npm run start),
 * then: node scripts/verify.mjs
 * Drives the real UI: budget proof, studio issue, mock spend, freeze,
 * worker privacy, public page privacy, Telegram preview.
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const BASE = process.env.CREWTAB_URL ?? "http://localhost:3000";
const OUT = new URL("../docs/screenshots/", import.meta.url).pathname;
await mkdir(OUT, { recursive: true });

const checks = [];
function check(name, ok, detail = "") {
  checks.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`);
}


// Scroll through so reveal-on-scroll sections are visible in screenshots.
async function revealAll(page) {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 160));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(900);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(BASE, { waitUntil: "networkidle" });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "networkidle" });

check("landing headline", await page.getByText("A virtual card").first().isVisible());
check("mock label on landing", await page.getByText("MOCK DEMO NUMBERS").isVisible());
await revealAll(page);
await page.screenshot({ path: `${OUT}01-story.png`, fullPage: true });

// Over-budget split must be blocked in the proof.
const slider = page.locator("#cap-engineering");
await slider.fill("14100");
check(
  "over-budget proof blocks split",
  await page.getByText("CrewTab blocks this split").isVisible(),
);
await slider.fill("6100");

// Studio: issue mock cards, spend, freeze.
await page.getByRole("button", { name: "Studio", exact: true }).click();
check("studio validation ok", await page.getByText("Job sheet checks out").isVisible());
await page.getByRole("button", { name: "Issue mock virtual cards" }).click();
check("cards issued notice", await page.getByText("Mock virtual cards issued").isVisible());
await page.getByRole("button", { name: "Mock spend" }).first().click();
check("spend recorded", await page.getByText("spent $120").first().isVisible());
await page.screenshot({ path: `${OUT}02-studio.png`, fullPage: true });

// Freeze first worker, spend must decline.
await page.getByRole("button", { name: "Freeze", exact: true }).first().click();
await page.getByRole("button", { name: "Mock spend" }).first().click();
check(
  "frozen spend declined in telegram preview",
  await page.getByText("spend declined $120.00").first().isVisible(),
);
await page.getByRole("button", { name: "Unfreeze", exact: true }).first().click();

// Worker view: only own card, no other crew names in the sheet.
await page.getByRole("button", { name: "Worker", exact: true }).click();
// Exclude the demo switcher select: in live mode each worker signs in
// as themselves, there is no crew list to pick from.
const workerText = await page.locator("section.sheet").evaluate((el) => {
  const clone = el.cloneNode(true);
  clone.querySelectorAll("select").forEach((node) => node.remove());
  return clone.innerText;
});
check("worker sees own name and cap", workerText.includes("Ada") && workerText.includes("$4,200"));
check(
  "worker sheet hides other crew",
  !workerText.includes("Tunde") && !workerText.includes("Mara"),
);
check("worker transactions listed", workerText.includes("Render farm"));
await page.screenshot({ path: `${OUT}03-worker.png`, fullPage: true });

// Public page: totals only, no crew names or caps.
await page.getByRole("button", { name: "Public job page" }).click();
const publicText = await page.locator("section.public").innerText();
check("public shows budget and spent", publicText.includes("$14,100") && publicText.includes("$120"));
check(
  "public hides crew and caps",
  !publicText.includes("Ada") && !publicText.includes("4,200") && !publicText.includes("6,100"),
);
await page.screenshot({ path: `${OUT}04-public.png`, fullPage: true });

// Telegram preview carries alerts, labelled nothing sent.
check("telegram preview labelled", await page.getByText("PREVIEW · NOTHING SENT").isVisible());
check("telegram card issued alert", await page.getByText("your virtual card for Launch film is issued").first().isVisible());
await page.locator(".telegram").scrollIntoViewIfNeeded();
await page.screenshot({ path: `${OUT}05-telegram.png` });

// Mobile story shot.
await page.setViewportSize({ width: 390, height: 844 });
await page.getByRole("button", { name: "The story" }).click();
await revealAll(page);
await page.screenshot({ path: `${OUT}06-story-mobile.png`, fullPage: true });

await browser.close();
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
