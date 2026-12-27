import { defineConfig } from 'vite';

// User site (https://enisgjinii.github.io/), so assets are served from the root.
// For a project site, set base to '/<repository>/'.
export default defineConfig({
  base: '/',
  build: { target: 'es2022', cssMinify: true, chunkSizeWarningLimit: 800 },
});
