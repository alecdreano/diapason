// Génère public/og-image.jpg (1200×630) depuis design/og-image.html avec Chrome sans interface.
// Usage : npm i --no-save puppeteer-core && CHROME_PATH=/chemin/vers/chrome node scripts/make-og-image.mjs
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'node:url';

const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const source = fileURLToPath(new URL('../design/og-image.html', import.meta.url));
const target = fileURLToPath(new URL('../public/og-image.png', import.meta.url));

const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new' });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await page.goto('file://' + source, { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: target, type: 'jpeg', quality: 90 });
await browser.close();
console.log('écrit :', target);
