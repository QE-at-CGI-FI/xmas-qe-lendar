#!/usr/bin/env node
/**
 * Release door content from the upcoming/ folder (the private
 * xmas-qe-lendar-upcoming repo, checked out or cloned into upcoming/).
 *
 *   npm run release -- 12           release door 12 now, by hand
 *   npm run release -- --due        release every finished door that opens
 *                                   within the next 35 minutes (or has opened)
 *
 *   upcoming/12/index.md      ->  src/content/days/12.md     (English original)
 *   upcoming/12/index.fi.md   ->  src/content/days/12.fi.md  (optional translations: fi, sv, fr, savo)
 *   upcoming/12/<files>       ->  public/days/12/<files>
 *
 * The pipeline runs `--due` every evening at 23:30 Finnish time, then commits,
 * pushes and publishes. By hand: commit and push afterwards. The page itself keeps
 * each door locked until 00:00 Finnish time on its day, so releasing early is fine.
 *
 * Options: --force (release a door still marked draft, by hand only),
 *          --window-minutes=N (for --due, default 35, so a door goes out at 23:30 at the
 *          earliest, also when someone pushes late in the evening),
 *          --now=2026-12-01T23:30 (for --due, Finnish time).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEW_YEAR_DOOR, parseFinnishDateTime, unlockTime } from '../src/lib/calendar.ts';

// RELEASE_ROOT lets the tests run the release in a scratch folder.
const root = process.env.RELEASE_ROOT ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const TEXT_FILE = /^index(?:\.(fi|en|sv|fr|savo))?\.md$/;

const pad = (door) => String(door).padStart(2, '0');
const sourceDir = (door) => path.join(root, 'upcoming', pad(door));
const exists = (door) => fs.existsSync(path.join(sourceDir(door), 'index.md'));
const textFiles = (door) => fs.readdirSync(sourceDir(door)).filter((f) => TEXT_FILE.test(f));
const draftFiles = (door) =>
  textFiles(door).filter((f) => /^draft:\s*true\s*$/m.test(fs.readFileSync(path.join(sourceDir(door), f), 'utf8')));

/** Copies one door's texts and files into the site. Returns the paths written. */
function release(door) {
  const dir = sourceDir(door);
  const written = [];
  for (const file of textFiles(door)) {
    const lang = file.match(TEXT_FILE)[1];
    const target = path.join(root, 'src', 'content', 'days', lang && lang !== 'en' ? `${pad(door)}.${lang}.md` : `${pad(door)}.md`);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(dir, file), target);
    written.push(path.relative(root, target));
  }
  const assets = fs.readdirSync(dir).filter((f) => !TEXT_FILE.test(f) && !f.startsWith('.'));
  if (assets.length) {
    const assetDir = path.join(root, 'public', 'days', pad(door));
    fs.mkdirSync(assetDir, { recursive: true });
    for (const file of assets) fs.cpSync(path.join(dir, file), path.join(assetDir, file), { recursive: true });
    written.push(path.relative(root, assetDir) + '/');
  }
  return written;
}

if (args.includes('--due')) {
  const now = option('now') ? parseFinnishDateTime(option('now')) : Date.now();
  if (now === null) {
    console.error('Could not read --now. Use Finnish time like 2026-12-01T23:10.');
    process.exit(1);
  }
  const windowMinutes = Number(option('window-minutes') ?? 35);
  const until = now + windowMinutes * 60_000;
  let count = 0;
  for (let door = 1; door <= NEW_YEAR_DOOR; door++) {
    if (!exists(door) || unlockTime(door) > until) continue;
    const drafts = draftFiles(door);
    if (drafts.length) {
      console.log(`Door ${door}: not released, still "draft: true" in ${drafts.join(', ')}.`);
      continue;
    }
    console.log(`Door ${door}: ${release(door).join(', ')}`);
    count++;
  }
  console.log(count ? `${count} door(s) copied in.` : 'No doors due.');
  process.exit(0);
}

const door = Number(args.find((a) => !a.startsWith('--')));
if (!Number.isInteger(door) || door < 1 || door > NEW_YEAR_DOOR) {
  console.error('Usage: npm run release -- <door 1-25> [--force]   or   npm run release -- --due');
  process.exit(1);
}
if (!exists(door)) {
  console.error(`Nothing to release: upcoming/${pad(door)}/index.md does not exist.`);
  process.exit(1);
}
const drafts = draftFiles(door);
if (drafts.length && !args.includes('--force')) {
  console.error(`Door ${door} is still marked "draft: true" in ${drafts.join(', ')}. Finish it and remove that line, or use --force.`);
  process.exit(1);
}
const written = release(door);
console.log(`Door ${door} released:\n  ${written.join('\n  ')}\n`);
console.log(`Next: git add ${written.join(' ')} && git commit -m "Release door ${door}" && git push`);
