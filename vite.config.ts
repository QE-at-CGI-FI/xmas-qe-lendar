/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative base so the build works on GitHub Pages under /xmas-qe-lendar/
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
  },
});
