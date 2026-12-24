import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ command, mode }) => {
  const { DJANGO_PROXY_TARGET } = loadEnv(mode, process.cwd(), 'DJANGO_')
  const target = DJANGO_PROXY_TARGET || 'http://127.0.0.1:8000'
  const django = { target, changeOrigin: false }
  const proxy = { '/api/gestion': django, '/admin/': django, '/static/': django }
  return {
    base: command === 'build' ? './' : '/',
    plugins: [react(), tailwindcss()],
    server: { proxy },
    preview: { proxy },
  }
})
