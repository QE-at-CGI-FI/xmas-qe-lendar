// Mitä vastaan kuormitetaan, ja kuinka paljon saa.
//
// Oletus on paikallinen `vite preview` (http://127.0.0.1:4173/). Julkaistu
// kalenteri on GitHub Pagesissa, GitHubin jaetussa palvelussa: sitä vastaan
// ajetaan vain kohteliaita testejä, ja raja on tässä eikä muistin varassa.

export const BASE_URL = (__ENV.BASE_URL || 'http://127.0.0.1:4173/').replace(/\/?$/, '/');

export const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(BASE_URL);

/** Enintään näin monta uutta kävijää sekunnissa jonkun toisen palvelinta vastaan. */
export const HOSTED_MAX_RATE = 20;

/** Pysäyttää testin ennen kuin se alkaa, jos kuorma on liian iso kohteelle. */
export function guard(peakRate, { localOnly = false } = {}) {
  if (isLocal) return;
  if (localOnly) {
    throw new Error(`Tämä testi ajetaan vain paikallisesti, ei kohdetta ${BASE_URL} vastaan.`);
  }
  if (peakRate > HOSTED_MAX_RATE) {
    throw new Error(`${peakRate} kävijää/s on liikaa kohteelle ${BASE_URL} (raja ${HOSTED_MAX_RATE}).`);
  }
}
