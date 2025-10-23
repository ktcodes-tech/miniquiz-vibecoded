import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5170,
    proxy: {
      '/api': {
        target: 'http://localhost:3010',
        changeOrigin: false,
      },
    },
  },
  preview: {
    port: 5170,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
