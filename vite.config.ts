import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// The React app lives in /frontend, static files (logo, images, favicon) in
// /assets, and the production build goes to /dist for Vercel.
//
// Local development: run `vercel dev` to serve the site and the /api functions
// together. If you run `npm run dev` instead, /api requests are proxied to a
// `vercel dev` instance on port 3000.
export default defineConfig({
  root: 'frontend',
  publicDir: '../assets',
  plugins: [react()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  test: {
    root: '.',
    include: ['{frontend,backend,shared}/**/*.test.{ts,tsx}'],
    environment: 'node',
  },
});
