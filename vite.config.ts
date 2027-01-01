import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    sourcemap: true,
    emptyOutDir: true
  },
  server: {
    port: 3000,
    strictPort: true,
    host: '0.0.0.0'
  },
  clearScreen: false,
  clearScreen: false
});
