import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // PWA: permite instalar na tela inicial e abrir sem internet.
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'FichaFit',
        short_name: 'FichaFit',
        description: 'Meus treinos de academia',
        lang: 'pt-BR',
        display: 'standalone',
        theme_color: '#0a0a0b',
        background_color: '#0a0a0b',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,webp}'],
        // as fotos dos exercícios não são baixadas de uma vez: ficam guardadas quando você vê
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/raw\.githubusercontent\.com\/yuhonas\/free-exercise-db\//,
            handler: 'CacheFirst',
            options: { cacheName: 'fotos', cacheableResponse: { statuses: [200] } },
          },
        ],
      },
    }),
  ],
})
