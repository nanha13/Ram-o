import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

/*
  Configuration de Vite : l'outil qui construit l'application.

  VitePWA rend RAMÉO « installable » comme une vraie appli :
  - le MANIFESTE dit au téléphone le nom, l'icône, les couleurs et l'ouverture en plein écran ;
  - le SERVICE WORKER garde l'appli dans le téléphone : elle s'ouvre même sans réseau.
    Il garde aussi les polices et les morceaux de carte déjà affichés.
*/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate', // une nouvelle version en ligne est installée automatiquement
      includeAssets: ['logo.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'RAMÉO — Voyager informé, ensemble',
        short_name: 'RAMÉO',
        description: 'Perturbations, trajets sans escalier, ascenseurs et signalements dans les transports parisiens.',
        lang: 'fr',
        start_url: '/',
        scope: '/',
        display: 'standalone', // plein écran, sans la barre du navigateur
        orientation: 'portrait',
        background_color: '#FCF6F1',
        theme_color: '#FCF6F1',
        icons: [
          { src: '/icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icone-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,ico,webp}'],
        navigateFallback: '/index.html', // hors ligne, toutes les adresses ouvrent l'appli
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          {
            // Polices Google (Montserrat, Plus Jakarta Sans)
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'polices',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Morceaux de carte OpenStreetMap déjà vus : la carte s'affiche même sans réseau
            urlPattern: /^https:\/\/tile\.openstreetmap\.org\/.*/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'carte',
              expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
});
