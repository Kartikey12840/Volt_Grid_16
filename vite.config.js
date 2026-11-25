import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: false,
    watch: {
      ignored: [/\.(pdf|pptx|docx|xlsx|png|jpg|jpeg|mp4)$/i, /Canva_/i]
    },
    proxy: {
      '/tb-proxy': {
        target: 'https://thingsboard.cloud',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/tb-proxy/, '')
      }
    }
  }
});
