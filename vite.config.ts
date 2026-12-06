import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/preco-certo/',
  plugins: [
    tailwindcss(),
    react(),
    VitePWA({
      includeAssets: ['icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'],
      manifest: {
        background_color: '#FAF6F0',
        description:
          'Preço certo por porção para quem vende comida de casa — custo exato, margem e preço sugerido, offline, em pt-BR.',
        display: 'standalone',
        icons: [
          {
            purpose: 'any',
            sizes: '192x192',
            src: 'icons/icon-192.png',
            type: 'image/png',
          },
          {
            purpose: 'any',
            sizes: '512x512',
            src: 'icons/icon-512.png',
            type: 'image/png',
          },
          {
            purpose: 'maskable',
            sizes: '512x512',
            src: 'icons/maskable-512.png',
            type: 'image/png',
          },
        ],
        lang: 'pt-BR',
        name: 'Preço Certo',
        short_name: 'Preço Certo',
        start_url: '/preco-certo/',
        theme_color: '#C2410C',
      },
      registerType: 'autoUpdate',
      workbox: {
        // Só os subconjuntos latinos são pré-cacheados: o app é pt-BR e os
        // demais subconjuntos (cirílico, grego, vietnamita) só inchariam o
        // cache offline. O navegador só baixa o subconjunto que precisa.
        globIgnores: [
          '**/*-cyrillic-*.woff2',
          '**/*-greek-*.woff2',
          '**/*-vietnamese-*.woff2',
        ],
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      },
    }),
  ],
});
