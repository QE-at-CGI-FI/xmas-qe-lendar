import { marked } from 'marked';
import { ALL_LANGS, DEFAULT_LANG, FALLBACK, type Lang } from './messages';

export interface DoorContent {
  door: number;
  lang: Lang;
  title: string;
  draft: boolean;
  html: string;
}

/** A door's content per language. The English original is `NN.md`, translations `NN.fi.md` etc. */
export type DoorVersions = Partial<Record<Lang, DoorContent>>;
export type ContentMap = Record<number, DoorVersions>;

/** Splits an optional `---` frontmatter block of `key: value` lines from the body. */
export function parseFrontmatter(raw: string): { meta: Record<string, string>; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
  return { meta, body: m[2] };
}

/**
 * Turns one door's markdown into renderable content. Relative links to the
 * door's own files (`./photo.png`) are pointed at `assetBase`.
 */
export function parseDoor(door: number, lang: Lang, raw: string, assetBase: string): DoorContent {
  const { meta, body } = parseFrontmatter(raw);
  const withAssets = body.replace(/(\]\(|src=["'])\.\//g, `$1${assetBase}`);
  return {
    door,
    lang,
    title: meta.title || `Door ${door}`,
    draft: meta.draft === 'true',
    html: marked.parse(withAssets, { async: false }),
  };
}

/**
 * Reads `12.md` / `12.fi.md`-style names (or `index.md` / `index.fi.md` inside a door folder).
 * A language we don't have (`12.de.md`) is not a door file, so it can't replace the English original.
 */
export function fileLang(path: string): Lang | null {
  const m = path.match(/\/[^/.]+(?:\.([^/.]+))?\.md$/);
  if (!m) return null;
  if (m[1] === undefined) return DEFAULT_LANG;
  return (ALL_LANGS as readonly string[]).includes(m[1]) ? (m[1] as Lang) : null;
}

/** The viewer's language if the door has it, then its fallback (Savo → Finnish), then the English original. */
export function pickVersion(versions: DoorVersions | undefined, lang: Lang): DoorContent | undefined {
  if (!versions) return undefined;
  const fallback = FALLBACK[lang];
  return versions[lang] ?? (fallback && versions[fallback]) ?? versions[DEFAULT_LANG] ?? Object.values(versions)[0];
}

/**
 * Collects doors from markdown files keyed by path. `doorFolder` picks the
 * door number, as written in the path, from each path (group 1); files it
 * doesn't match are skipped. `assetBase` gives the URL of that door's files.
 */
export function collectDoors(
  files: Record<string, string>,
  doorFolder: RegExp,
  assetBase: (folder: string) => string,
): ContentMap {
  const doors: ContentMap = {};
  for (const [path, raw] of Object.entries(files)) {
    const folder = path.match(doorFolder)?.[1];
    const door = Number(folder);
    const lang = fileLang(path);
    if (!folder || !door || !lang) continue;
    (doors[door] ??= {})[lang] = parseDoor(door, lang, raw, assetBase(folder));
  }
  return doors;
}

/** Released doors: src/content/days/NN[.lang].md, with their files in public/days/NN/. */
export const releasedDoors = collectDoors(
  import.meta.glob('../content/days/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
  /\/(\d+)(?:\.[a-z]+)?\.md$/,
  (folder) => `${import.meta.env.BASE_URL}days/${folder.padStart(2, '0')}/`,
);
