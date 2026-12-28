import { defineConfig } from 'vite'

// Builds the server into one file with everything it needs, so the Sprite has nothing to install.
export default defineConfig({
  publicDir: false,
  ssr: { noExternal: true, target: 'node' },
  build: { ssr: 'server/index.ts', outDir: 'dist/server', emptyOutDir: true, target: 'node22', rollupOptions: { output: { entryFileNames: 'index.js' } } },
})
