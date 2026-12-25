// Redraws public/templates/*.webp from the live demos. Needs Playwright (`npx playwright install chromium`)
// and a running production build: npm run build && npm start, then npm run templates:thumbnails [url] [ids...]
import fs from "node:fs/promises";
import { createRequire } from "node:module";
import sharp from "sharp";

const { chromium } = createRequire(import.meta.url)("playwright");
const [base = "http://localhost:3000", ...only] = process.argv.slice(2);
const source = await fs.readFile("src/lib/templates.ts", "utf8");
const list = source.slice(source.indexOf("TEMPLATES = ["), source.indexOf("] as const"));
const ids = only.length ? only : [...list.matchAll(/\{ id: "([a-z]+)"/g)].map((match) => match[1]);

await fs.mkdir("public/templates", { recursive: true });
const browser = await chromium.launch();

async function shoot(id) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 960 } });
  await page.goto(`${base}/templates/${id}`);
  // The sample notice and achievement badge are not part of the design.
  await page.addStyleTag({ content: "[data-notice], [data-hud] { display: none !important }" });
  await page.waitForTimeout(3500);
  const png = await page.screenshot();
  await sharp(png).resize(640, 480).webp({ quality: 74, effort: 6 }).toFile(`public/templates/${id}.webp`);
  await page.close();
}

for (let i = 0; i < ids.length; i += 4) await Promise.all(ids.slice(i, i + 4).map(shoot));
await browser.close();
console.log(`${ids.length} thumbnails written to public/templates`);
