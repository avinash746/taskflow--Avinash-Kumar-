import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    // Serve mockServiceWorker.js from root so SW scope is correct
    headers: {
      'Service-Worker-Allowed': '/',
    },
  },
})
