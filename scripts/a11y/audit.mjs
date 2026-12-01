// Accessibility audit of the calendar with axe-core (WCAG 2.2 A/AA), following
// the agentic-qe a11y-ally skill. Covers the states a visitor actually sees:
// languages, locked/unlocked doors, an open door, the contributors dialog,
// the easter egg, mobile width and dark/reduced-motion preferences.
//
//   npm run dev                         # in another terminal
//   npm run a11y                        # or: node scripts/a11y/audit.mjs [baseUrl]
//
// Writes docs/accessibility-scans/xmas-qe-lendar/violations.json and fails
// (exit 1) on critical or serious violations.
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.argv[2] ?? 'http://localhost:5173/';
const OUT = 'docs/accessibility-scans/xmas-qe-lendar';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

const url = (q) => `${BASE}?${q}`;

/** Each scenario: a name, a URL, optional context options and steps before the scan. */
const SCENARIOS = [
  { name: 'before-december-en', url: url('lang=en&now=2026-11-30T12:00:00') },
  { name: 'dec-12-en', url: url('lang=en&now=2026-12-12T12:00:00') },
  { name: 'dec-12-fi', url: url('lang=fi&now=2026-12-12T12:00:00') },
  { name: 'dec-12-sv', url: url('lang=sv&now=2026-12-12T12:00:00') },
  { name: 'dec-12-fr', url: url('lang=fr&now=2026-12-12T12:00:00') },
  { name: 'dec-12-savo', url: url('lang=savo&now=2026-12-12T12:00:00') },
  { name: 'new-year-all-open-en', url: url('lang=en&now=2027-01-01T12:00:00') },
  {
    name: 'door-1-open-en',
    url: url('lang=en&now=2026-12-12T12:00:00'),
    steps: async (page) => {
      await page.getByRole('button', { name: /^Door 1,/ }).click();
      await page.locator('dialog[open]').waitFor();
    },
  },
  {
    name: 'door-unreleased-open-en',
    url: url('lang=en&now=2026-12-12T12:00:00'),
    steps: async (page) => {
      await page.getByRole('button', { name: /^Door 12,/ }).click();
      await page.locator('dialog[open]').waitFor();
    },
  },
  {
    name: 'contributors-open-fi',
    url: url('lang=fi&now=2026-12-12T12:00:00'),
    steps: async (page) => {
      await page.locator('.who-link').click();
      await page.locator('dialog[open]').waitFor();
    },
  },
  {
    name: 'easter-egg-en',
    url: url('lang=en&now=2026-12-12T12:00:00'),
    steps: async (page) => {
      await page.locator('body').click({ position: { x: 5, y: 5 } });
      for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']) {
        await page.keyboard.press(k);
      }
      await page.locator('.jingle-toast').waitFor();
    },
  },
  // Door 3 tells the story of this audit with replicas, tables and before/after images.
  // `drafts` shows it before release too (dev server only).
  ...['en', 'fi', 'sv', 'fr', 'savo'].map((lang) => ({
    name: `door-3-open-${lang}`,
    url: url(`lang=${lang}&now=2026-12-03T12:00:00&drafts`),
    context: lang === 'fi' ? { viewport: { width: 375, height: 812 }, isMobile: true } : undefined,
    steps: async (page) => {
      await page.locator('.door--today').click();
      await page.locator('dialog[open] .audit-stats').waitFor();
    },
  })),
  { name: 'mobile-dec-12-en', url: url('lang=en&now=2026-12-12T12:00:00'), context: { viewport: { width: 375, height: 812 }, isMobile: true } },
  { name: 'dark-reduced-motion-en', url: url('lang=en&now=2026-12-12T12:00:00'), context: { colorScheme: 'dark', reducedMotion: 'reduce' } },
];

const browser = await chromium.launch();
const results = [];

for (const s of SCENARIOS) {
  const context = await browser.newContext(s.context ?? {});
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
  await page.goto(s.url, { waitUntil: 'networkidle' });
  if (s.steps) await s.steps(page);
  // Let entry animations finish so contrast is measured on the final colours.
  await page.waitForTimeout(1200);
  const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  results.push({
    scenario: s.name,
    url: s.url,
    violations: axe.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      helpUrl: v.helpUrl,
      wcag: v.tags.filter((t) => /^wcag\d/.test(t)),
      // A target path longer than one means the node is inside an iframe: third-party
      // embeds (YouTube) are reported but can't be fixed here, so they don't fail the run.
      thirdParty: v.nodes.every((n) => n.target.length > 1),
      nodes: v.nodes.map((n) => ({ target: n.target.join(' '), summary: n.failureSummary, html: n.html.slice(0, 200) })),
    })),
    incomplete: axe.incomplete.map((v) => ({ id: v.id, help: v.help, nodes: v.nodes.length })),
    passes: axe.passes.length,
    consoleErrors,
  });
  const n = axe.violations.reduce((sum, v) => sum + v.nodes.length, 0);
  console.log(`${s.name.padEnd(28)} ${axe.violations.length} rules / ${n} nodes violated, ${axe.passes.length} rules passed, ${axe.incomplete.length} need review`);
  for (const v of axe.violations) {
    const where = v.nodes.every((n) => n.target.length > 1) ? ' [third-party iframe]' : '';
    console.log(`   - [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length})${where}`);
  }
  await context.close();
}

await browser.close();
await mkdir(OUT, { recursive: true });
await writeFile(`${OUT}/violations.json`, JSON.stringify({ tool: 'axe-core via @axe-core/playwright', tags: TAGS, base: BASE, results }, null, 2));

const blocking = results.flatMap((r) => r.violations).filter((v) => !v.thirdParty && (v.impact === 'critical' || v.impact === 'serious'));
console.log(`\n${blocking.length ? '❌' : '✅'} ${blocking.length} critical/serious violations. Details: ${OUT}/violations.json`);
process.exit(blocking.length ? 1 : 0);
