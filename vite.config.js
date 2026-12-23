import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import pkg from './package.json' with { type: 'json' }

export default defineConfig({
  // Ruta en GitHub Pages: mpsanluis.github.io/app-presents/
  base: '/app-presents/',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    vue(),
    // Funciona sin conexión y se puede instalar como icono (RNF-08, DT-09)
    VitePWA({
      registerType: 'prompt', // avisa de la versión nueva y deja elegir cuándo actualizar (RF-113)
      workbox: { globPatterns: ['**/*.{js,css,html,wasm,woff2,png,svg}'] },
      manifest: {
        name: 'Regalos · App Presents',
        short_name: 'Regalos',
        description: 'Gift planner: note what your loved ones like and track every present from idea to purchase.',
        lang: 'es',
        start_url: '/app-presents/',
        scope: '/app-presents/',
        display: 'standalone',
        background_color: '#0F1A17',
        theme_color: '#0F1A17',
        icons: [
          { src: 'icono-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
