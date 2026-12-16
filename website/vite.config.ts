import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Rutas relativas: el mismo resultado funciona en usuario.github.io/repositorio, en Hostinger y en un dominio propio.
export default defineConfig(({ isSsrBuild }) => ({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { target: 'es2022', copyPublicDir: !isSsrBuild, assetsInlineLimit: 2048 },
}))
