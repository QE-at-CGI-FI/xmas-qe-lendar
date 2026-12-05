// Accessibility audit of the calendar with axe-core (WCAG 2.2 A/AA), following
// the agentic-qe a11y-ally skill. Covers the states a visitor actually sees:
// languages, locked/unlocked doors, an open door, the contributors dialog,
// the easter egg, mobile width and dark/reduced-motion preferences.
//
//   npm run dev                         # in another terminal
//   npm run a11y                        # or: node scripts/a11y/audit.mjs [baseUrl]
//
// Options:
//   --doors 6,7   scan only these doors, opened as drafts, in every language
//                 (the pre-commit hook uses this for new door content)
//   --out <dir>   where to write violations.json (the hook writes to a temp dir)
//
// Writes docs/accessibility-scans/xmas-qe-lendar/violations.json and fails
// (exit 1) on critical or serious violations.
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args.splice(i, 2)[1];
};
const DOORS = option('--doors')?.split(',').filter(Boolean).map(Number);
const OUT = option('--out') ?? 'docs/accessibility-scans/xmas-qe-lendar';
const BASE = args[0] ?? 'http://localhost:5173/';
const LANGS = ['en', 'fi', 'sv', 'fr', 'savo'];
const PARALLEL = 4;
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

const url = (q) => `${BASE}?${q}`;

/** Each scenario: a name, a URL, optional context options and steps before the scan. */
const ALL_SCENARIOS = [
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
  ...LANGS.map((lang) => ({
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

/** A door opened on its own day as a draft, so content that is not released yet is scanned too. */
const doorScenarios = (doors) =>
  doors.flatMap((door) =>
    LANGS.map((lang) => ({
      name: `door-${door}-open-${lang}`,
      url: url(`lang=${lang}&now=2026-12-${String(door).padStart(2, '0')}T12:00:00&drafts`),
      steps: async (page) => {
        await page.locator('.door--today').click();
        await page.locator('dialog[open]').waitFor();
      },
    })),
  );

const SCENARIOS = DOORS ? doorScenarios(DOORS) : ALL_SCENARIOS;

const browser = await chromium.launch();
const results = [];

async function scan(s) {
  const context = await browser.newContext(s.context ?? {});
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
  await page.goto(s.url, { waitUntil: 'networkidle' });
  if (s.steps) await s.steps(page);
  // Let entry animations finish so contrast is measured on the final colours.
  await page.waitForTimeout(1200);
  const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const result = {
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
  };
  await context.close();
  return result;
}

// A few scenarios at a time, each in its own browser context; results keep scenario order.
const queue = SCENARIOS.map((s, i) => [s, i]);
await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) results[next[1]] = await scan(next[0]);
  }),
);

for (const r of results) {
  const n = r.violations.reduce((sum, v) => sum + v.nodes.length, 0);
  console.log(`${r.scenario.padEnd(28)} ${r.violations.length} rules / ${n} nodes violated, ${r.passes} rules passed, ${r.incomplete.length} need review`);
  for (const v of r.violations) {
    console.log(`   - [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length})${v.thirdParty ? ' [third-party iframe]' : ''}`);
  }
}

await browser.close();
await mkdir(OUT, { recursive: true });
await writeFile(`${OUT}/violations.json`, JSON.stringify({ tool: 'axe-core via @axe-core/playwright', tags: TAGS, base: BASE, results }, null, 2));

const blocking = results.flatMap((r) => r.violations).filter((v) => !v.thirdParty && (v.impact === 'critical' || v.impact === 'serious'));
console.log(`\n${blocking.length ? '❌' : '✅'} ${blocking.length} critical/serious violations. Details: ${OUT}/violations.json`);
process.exit(blocking.length ? 1 : 0);
