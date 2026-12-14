import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The site is served from a sub-path on GitHub Pages (https://<user>.github.io/<repo>/).
// The deploy workflow sets BASE_PATH automatically from the repository name.
// Locally it defaults to "/".
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) return 'motion';
          return undefined;
        },
      },
    },
  },
});
