import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Build con rutas relativas para que JS/CSS carguen al abrir `dist/index.html` o servir bajo subcarpeta. En dev se usa `/`. */
export default defineConfig(({ command }) => ({
  base: command === 'build' ? './' : '/',
  plugins: [react(), tailwindcss()],
}))
