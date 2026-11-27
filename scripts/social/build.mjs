#!/usr/bin/env node
/**
 * Renders the social card and favicon PNGs into public/.
 *   npm run social
 * Uses Playwright with your installed Google Chrome.
 */
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const pub = path.resolve(here, '../../public');

const browser = await chromium.launch({ channel: 'chrome' });

const card = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await card.goto(pathToFileURL(path.join(here, 'card.html')).href);
await card.waitForLoadState('networkidle');
await card.screenshot({ path: path.join(pub, 'social-card.png') });

for (const [name, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  // The SVG has no fixed size, so opened directly it fills the viewport.
  await page.goto(pathToFileURL(path.join(pub, 'favicon.svg')).href);
  // iOS rounds the corners itself and shows transparent corners as black.
  if (name === 'apple-touch-icon.png') {
    await page.evaluate(() => {
      const svg = document.documentElement;
      svg.style.background = '#1e0a4c';
      // Breathing room around the artwork (it is drawn on a 128 x 128 grid).
      svg.setAttribute('viewBox', '-16 -16 160 160');
    });
  }
  await page.screenshot({ path: path.join(pub, name), omitBackground: true });
}

await browser.close();
console.log('Wrote public/social-card.png, public/favicon-32.png, public/apple-touch-icon.png');
