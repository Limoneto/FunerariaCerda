import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    /** Distinto del sitio de presentación (`funeraria-web`, puerto 5173 por defecto). */
    port: 5174,
    strictPort: false,
  },
})
