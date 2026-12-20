/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// MemReplit talks to the team's Express server (docs/ARCHITECTURE.md). In development set
// VITE_API_PROXY=http://localhost:3000 and the browser calls /api and /health on this origin,
// so the server needs no CORS setup.
const proxyTarget = process.env.VITE_API_PROXY

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // With the proxy on, the app calls the server on its own origin.
  define: proxyTarget ? { 'import.meta.env.VITE_SAME_ORIGIN_API': JSON.stringify('1') } : {},
  server: {
    port: 5174,
    proxy: proxyTarget
      ? {
          '/api': { target: proxyTarget, changeOrigin: true },
          '/health': { target: proxyTarget, changeOrigin: true },
        }
      : undefined,
  },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three') || id.includes('@react-three')) return 'three'
          if (id.includes('node_modules/motion') || id.includes('framer-motion')) return 'motion'
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
})
