import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    // Don't use proxy for now - we'll connect directly to see errors
    // Once backend is confirmed working, we can add proxy back
  }
})
