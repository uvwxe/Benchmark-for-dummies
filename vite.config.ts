import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  base: './',
  resolve: {
    alias: {
      '@core': path.resolve(__dirname, 'src/core'),
      '@ui': path.resolve(__dirname, 'src/ui'),
    },
  },
  server: {
    port: 3000,
  },
  preview: {
    port: 4173,
  },
  envPrefix: 'VITE_',
});
