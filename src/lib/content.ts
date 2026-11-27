import { marked } from 'marked';

export type Tag = 'ai' | 'fi' | 'learned' | 'fun';

export const TAGS: Record<Tag, { icon: string; label: string }> = {
  ai: { icon: '🤖', label: 'AI Application Testing' },
  fi: { icon: '🇫🇮', label: 'CGI QE Finland' },
  learned: { icon: '🎓', label: 'Done & learned' },
  fun: { icon: '🎉', label: 'Festive' },
};

export interface DoorContent {
  door: number;
  title: string;
  tag?: Tag;
  draft: boolean;
  html: string;
}

export type ContentMap = Record<number, DoorContent>;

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
export function parseDoor(door: number, raw: string, assetBase: string): DoorContent {
  const { meta, body } = parseFrontmatter(raw);
  const withAssets = body.replace(/(\]\(|src=["'])\.\//g, `$1${assetBase}`);
  const tag = meta.tag in TAGS ? (meta.tag as Tag) : undefined;
  return {
    door,
    title: meta.title || `Door ${door}`,
    tag,
    draft: meta.draft === 'true',
    html: marked.parse(withAssets, { async: false }),
  };
}

/** Released doors: src/content/days/NN.md, with their files in public/days/NN/. */
function loadReleased(): ContentMap {
  const files = import.meta.glob('../content/days/*.md', {
    query: '?raw',
    import: 'default',
    eager: true,
  }) as Record<string, string>;
  const doors: ContentMap = {};
  for (const [path, raw] of Object.entries(files)) {
    const door = Number(path.match(/(\d+)\.md$/)?.[1]);
    if (!door) continue;
    const pad = String(door).padStart(2, '0');
    doors[door] = parseDoor(door, raw, `${import.meta.env.BASE_URL}days/${pad}/`);
  }
  return doors;
}

export const releasedDoors = loadReleased();
