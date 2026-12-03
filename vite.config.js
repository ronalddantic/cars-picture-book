import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // relative paths, so the site works from a GitHub Pages sub-folder
  build: { rollupOptions: { input: { book: 'index.html', drive: 'drive.html' } } },
});
