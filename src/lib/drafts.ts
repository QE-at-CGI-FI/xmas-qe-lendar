/**
 * Local preview of unreleased drafts from the gitignored upcoming/ folder.
 *
 * Only ever imported behind `import.meta.env.DEV`, so production builds
 * never contain draft content.
 */
import { collectDoors, type ContentMap } from './content';

export const draftDoors: ContentMap = collectDoors(
  import.meta.glob('../../upcoming/*/index*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
  /upcoming\/(\d+)\/index(?:\.[a-z]+)?\.md$/,
  (folder) => `/upcoming/${folder}/`,
);
