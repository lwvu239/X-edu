import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Cấu hình Vite: dùng plugin React, mở cổng 5173
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, open: true },
  build: { chunkSizeWarningLimit: 1000 },
});
