import { defineConfig } from 'vite';

export default defineConfig({
  root: 'src',
  // relative asset paths, so the build works under /clock-hand-angles/ on GitHub Pages
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    sourcemap: true
  }
});
