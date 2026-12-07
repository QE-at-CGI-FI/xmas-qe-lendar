#!/usr/bin/env node
// Removes draw.io's PNG text fallbacks from SVG files (see textFallbacks.mjs).
//
//   node scripts/svg/strip-text-fallbacks.mjs upcoming/07/*.svg          # strip in place
//   node scripts/svg/strip-text-fallbacks.mjs --check upcoming/07/*.svg  # exit 1 if any are left
//
// Run it after every draw.io export: `drawio -x -f svg` has no option to leave them out.
import { readFileSync, writeFileSync } from 'node:fs';
import { stripTextFallbacks, countTextFallbacks } from './textFallbacks.mjs';

const args = process.argv.slice(2);
const check = args.includes('--check');
const files = args.filter((a) => a !== '--check');

let left = 0;
for (const file of files) {
  const svg = readFileSync(file, 'utf8');
  const n = countTextFallbacks(svg);
  if (!n) continue;
  if (check) {
    console.log(`${file}: ${n} PNG text fallbacks`);
    left += n;
    continue;
  }
  const stripped = stripTextFallbacks(svg);
  writeFileSync(file, stripped);
  console.log(`${file}: removed ${n}, ${Math.round(svg.length / 1024)} kB -> ${Math.round(stripped.length / 1024)} kB`);
}
if (check && left) {
  console.log('Strip them with: node scripts/svg/strip-text-fallbacks.mjs <files>');
  process.exit(1);
}
