import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/christmas-list-2026/',
  plugins: [react(), tailwindcss()],
})
