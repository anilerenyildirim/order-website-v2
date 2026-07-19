// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// KURULUM 01: static output, hedef Cloudflare Pages.
// Tek runtime bağımlılığı Lenis; Tailwind 4 CSS-first (@tailwindcss/vite).
export default defineConfig({
  // Mutlak canonical/OG URL'leri buradan turetilir (layouts/Doc.astro).
  site: 'https://cabukrandevu.com',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
