import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Dev: Vite on :5173 proxies API + WebSocket to FastAPI on :8000.
// Prod: `npm run build` -> dist/, served by FastAPI.
export default defineConfig({
  plugins: [
    react(),
    // Installable app (PWA). The service worker only caches the app shell (built JS / CSS / icons); API,
    // WebSocket and audio always go to the network. New builds wait for the learner to tap "Tải lại".
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'English Tutor',
        short_name: 'English Tutor',
        description: 'Gia sư tiếng Anh AI: hội thoại với Emma, từ vựng, ngữ pháp, viết, ôn thẻ.',
        lang: 'vi',
        // opens the app shell (also offline); plain "/" goes to the server, which picks landing or app
        start_url: '/?source=pwa',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0e0a1a',
        theme_color: '#0e0a1a',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // public.html is only the template of the prerendered landing page (removed after prerendering)
        globIgnores: ['public.html', 'site/**', 'og-image.png', 'google*.html'],
        navigateFallback: '/index.html',
        // Served by the backend, not the app shell: "/" (landing page for visitors, the app for signed-in
        // users), robots.txt and sitemap.xml
        navigateFallbackDenylist: [
          /^\/$/,
          /^\/api\//,
          /^\/ws\//,
          /^\/(robots\.txt|sitemap\.xml)$/,
        ],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    rollupOptions: {
      // index.html = the app; public.html = template for the prerendered landing page (scripts/prerender.mjs)
      input: { main: 'index.html', public: 'public.html' },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:8000',
      '/ws': { target: 'ws://127.0.0.1:8000', ws: true },
      // The landing page is prerendered by `npm run build` and served by the backend (from dist/site).
      // "/" goes there only for visitors; with a session cookie Vite serves the app as usual.
      '^/$': {
        target: 'http://127.0.0.1:8000',
        bypass: (req) => (req.headers.cookie?.includes('et_session=') ? req.url : undefined),
      },
      '^/assets/': 'http://127.0.0.1:8000',
      '^/(robots\\.txt|sitemap\\.xml)$': 'http://127.0.0.1:8000',
    },
  },
})
