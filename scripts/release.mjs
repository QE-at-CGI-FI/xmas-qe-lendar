#!/usr/bin/env node
/**
 * Release one door's content from the local, gitignored upcoming/ folder.
 *
 *   npm run release -- 12
 *
 *   upcoming/12/index.md      ->  src/content/days/12.md     (English original)
 *   upcoming/12/index.fi.md   ->  src/content/days/12.fi.md  (optional translations: fi, sv, fr, savo)
 *   upcoming/12/<files>       ->  public/days/12/<files>
 *
 * Then commit and push. The page itself keeps the door locked until
 * 00:00 Finnish time on its day, so releasing the day before is fine.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const force = args.includes('--force');
const door = Number(args.find((a) => !a.startsWith('--')));

if (!Number.isInteger(door) || door < 1 || door > 25) {
  console.error('Usage: npm run release -- <door 1-25> [--force]');
  process.exit(1);
}

const pad = String(door).padStart(2, '0');
const sourceDir = path.join(root, 'upcoming', pad);
const sourceMd = path.join(sourceDir, 'index.md');

if (!fs.existsSync(sourceMd)) {
  console.error(`Nothing to release: ${path.relative(root, sourceMd)} does not exist.`);
  process.exit(1);
}

const TEXT_FILE = /^index(?:\.(fi|en|sv|fr|savo))?\.md$/;
const textFiles = fs.readdirSync(sourceDir).filter((f) => TEXT_FILE.test(f));

const stillDraft = textFiles.filter((f) => /^draft:\s*true\s*$/m.test(fs.readFileSync(path.join(sourceDir, f), 'utf8')));
if (stillDraft.length && !force) {
  console.error(`Door ${door} is still marked "draft: true" in ${stillDraft.join(', ')}. Finish it and remove that line, or use --force.`);
  process.exit(1);
}

const released = [];
for (const file of textFiles) {
  const lang = file.match(TEXT_FILE)[1];
  const targetMd = path.join(root, 'src', 'content', 'days', lang && lang !== 'en' ? `${pad}.${lang}.md` : `${pad}.md`);
  fs.mkdirSync(path.dirname(targetMd), { recursive: true });
  fs.copyFileSync(path.join(sourceDir, file), targetMd);
  released.push(path.relative(root, targetMd));
}

const assets = fs.readdirSync(sourceDir).filter((f) => !TEXT_FILE.test(f) && !f.startsWith('.'));
if (assets.length) {
  const assetDir = path.join(root, 'public', 'days', pad);
  fs.mkdirSync(assetDir, { recursive: true });
  for (const file of assets) {
    fs.cpSync(path.join(sourceDir, file), path.join(assetDir, file), { recursive: true });
  }
  released.push(path.relative(root, assetDir) + '/');
}

console.log(`Door ${door} released:\n  ${released.join('\n  ')}\n`);
console.log(`Next: git add ${released.join(' ')} && git commit -m "Release door ${door}" && git push`);
