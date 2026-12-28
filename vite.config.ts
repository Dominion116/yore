import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The server (Phase 2) serves dist/web and is built to dist/server.js.
export default defineConfig({
  plugins: [react()],
  build: { outDir: 'dist/web', emptyOutDir: true },
})
