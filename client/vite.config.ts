import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // GitHub Pages版は、/fit-balance/ の下に置かれても動くようにする
  ...(mode === 'pages' && { base: './', build: { outDir: 'dist-pages' } }),
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
}))
