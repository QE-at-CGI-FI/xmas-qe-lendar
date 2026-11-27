/**
 * Local preview of unreleased drafts from the gitignored upcoming/ folder.
 *
 * Only ever imported behind `import.meta.env.DEV`, so production builds
 * never contain draft content.
 */
import { parseDoor, type ContentMap } from './content';

const files = import.meta.glob('../../upcoming/*/index.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export const draftDoors: ContentMap = {};
for (const [path, raw] of Object.entries(files)) {
  const folder = path.match(/upcoming\/(\d+)\/index\.md$/)?.[1];
  const door = Number(folder);
  if (!door) continue;
  draftDoors[door] = parseDoor(door, raw, `/upcoming/${folder}/`);
}
