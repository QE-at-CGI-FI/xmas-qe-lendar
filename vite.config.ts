/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative base so the build works on GitHub Pages under /xmas-qe-lendar/
  base: './',
  plugins: [react()],
  test: {
    // Pure logic runs in node; files that need a browser say `// @vitest-environment jsdom`.
    environment: 'node',
    setupFiles: ['src/test/setup.ts'],
    // Bombadil specs run in the Bombadil runner (npm run bombadil), not in vitest.
    exclude: ['**/node_modules/**', 'bombadil/**', 'upcoming/**'],
  },
});
