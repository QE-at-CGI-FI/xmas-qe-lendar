/**
 * draw.io exports every text label twice: as HTML in a <foreignObject>, and as
 * a PNG picture of the same text, a fallback for programs that can't show
 * HTML inside SVG. Browsers show the HTML, so the PNGs are dead weight: in
 * door 7's pictures they were 96% of the bytes. This removes them.
 */

/** A PNG fallback: an <image> with an inline PNG, right after a </foreignObject> inside a <switch>. */
const FALLBACK = /(<\/foreignObject>)\s*<image\b[^>]*\bxlink:href="data:image\/png;base64,[^"]*"[^>]*\/>(\s*<\/switch>)/g;

export function stripTextFallbacks(svg) {
  return svg.replace(FALLBACK, '$1$2');
}

export function countTextFallbacks(svg) {
  return svg.match(FALLBACK)?.length ?? 0;
}
