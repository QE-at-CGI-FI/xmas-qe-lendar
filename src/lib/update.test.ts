import { describe, expect, it } from 'vitest';
import { moduleScriptSrc } from './update';

describe('moduleScriptSrc', () => {
  it('finds the bundled script in a built index.html', () => {
    const html = `<head>
      <script>window.x = 1</script>
      <script type="module" crossorigin src="./assets/index-BQQUdwAr.js"></script>
      <link rel="stylesheet" crossorigin href="./assets/index-C9x9m1zS.css">
    </head>`;
    expect(moduleScriptSrc(html)).toBe('./assets/index-BQQUdwAr.js');
  });

  it('accepts attributes in any order', () => {
    expect(moduleScriptSrc(`<script src='/a.js' type='module'></script>`)).toBe('/a.js');
  });

  it('skips module scripts without a file of their own', () => {
    expect(moduleScriptSrc('<script type="module">inline()</script><script type="module" src="/b.js"></script>')).toBe('/b.js');
  });

  it('returns null when there is no module script', () => {
    expect(moduleScriptSrc('<p>Not found</p><script src="/legacy.js"></script>')).toBeNull();
  });
});
