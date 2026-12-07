// Yksi kävijä: avaa kalenterin ensimmäistä kertaa ja sitten päivän luukun.
//
// Selain hakee sivun, sen jälkeen skriptin, tyylit, kuvat ja faviconin
// rinnakkain. Luukkujen tekstit ovat skriptissä, joten luukun avaaminen
// hakee palvelimelta vain luukun kuvat.

import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from './target.js';

/** Päivän luukku ja sen kuvat: luukku 7 oli uusin, kun testit ajettiin. */
const DOOR_IMAGES = ['days/07/automation-roles.svg', 'days/07/hook-wait-times.svg'];

/** Selaimen haku sivun lataamiseen: assets/-tiedostojen nimet luetaan sivusta, kuten selain tekee. */
function assetsOf(html) {
  const found = [];
  for (const m of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)) found.push(m[1]);
  return found;
}

/** CSS:n viittaamat kuvat (logo ja taustaliukuma). */
function cssImages(css) {
  return [...css.matchAll(/url\(\s*["']?\.?\/?([^"')]+)["']?\s*\)/g)]
    .map((m) => m[1])
    .filter((p) => !p.startsWith('data:'))
    .map((p) => 'assets/' + p.replace(/^assets\//, ''));
}

export function visit() {
  const page = http.get(BASE_URL, { tags: { name: 'page' } });
  check(page, { 'sivu 200': (r) => r.status === 200 });
  if (page.status !== 200) return;

  const assets = assetsOf(page.body).filter((p) => !p.startsWith('apple-touch'));
  const responses = http.batch(
    assets.map((p) => ['GET', BASE_URL + p, null, { tags: { name: kind(p) } }]),
  );
  check(responses, { 'resurssit 200': (rs) => rs.every((r) => r.status === 200) });

  const css = responses.find((r) => r.url.endsWith('.css'));
  const script = responses.find((r) => r.url.endsWith('.js'));
  const images = [
    ...(css ? cssImages(css.body) : []),
    // Skriptin näyttämä CGI-logo.
    ...(script ? [...script.body.matchAll(/CGI_logo-[\w-]+\.png/g)].slice(0, 1).map((m) => 'assets/' + m[0]) : []),
  ];
  const more = http.batch(
    [...images, ...DOOR_IMAGES].map((p) => ['GET', BASE_URL + p, null, { tags: { name: kind(p) } }]),
  );
  check(more, { 'kuvat 200': (rs) => rs.every((r) => r.status === 200) });
}

function kind(path) {
  if (path.endsWith('.js')) return 'script';
  if (path.endsWith('.css')) return 'styles';
  if (path.startsWith('days/')) return 'door-image';
  return 'image';
}
