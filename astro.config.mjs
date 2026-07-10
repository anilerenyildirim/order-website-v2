// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// KURULUM 01: static output, hedef Cloudflare Pages.
// Tek runtime bağımlılığı Lenis; Tailwind 4 CSS-first (@tailwindcss/vite).
export default defineConfig({
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
