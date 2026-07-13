// Sahne 7 arka plani icin stilize, KOYU alacakaranlik seascape uretir (AVIF).
// PLACEHOLDER: gercek deniz/kumsal fotografi sonra bu dosyalarin yerine gecebilir
// (ayni yol/isim + srcset). Stilize gradient → cok kucuk, markaya oturan koyu ton.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const svg = (w, h) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 1600 1000">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b0d14"/>
      <stop offset="0.42" stop-color="#161520"/>
      <stop offset="0.62" stop-color="#33262a"/>
      <stop offset="0.66" stop-color="#4a3330"/>
    </linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a2226"/>
      <stop offset="0.5" stop-color="#181820"/>
      <stop offset="1" stop-color="#0e0f16"/>
    </linearGradient>
    <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#15131590"/>
      <stop offset="1" stop-color="#0a0a0b"/>
    </linearGradient>
    <radialGradient id="sun" cx="0.5" cy="0.66" r="0.4">
      <stop offset="0" stop-color="#8a5a44" stop-opacity="0.55"/>
      <stop offset="0.5" stop-color="#5a3a34" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#5a3a34" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <!-- gok -->
  <rect x="0" y="0" width="1600" height="660" fill="url(#sky)"/>
  <!-- ufuk isigi (dusuk, abartisiz) -->
  <ellipse cx="800" cy="660" rx="900" ry="240" fill="url(#sun)"/>
  <!-- deniz -->
  <rect x="0" y="660" width="1600" height="200" fill="url(#sea)"/>
  <!-- ufuk yansimasi ince cizgi -->
  <rect x="0" y="659" width="1600" height="2" fill="#6a4a40" opacity="0.5"/>
  <!-- kumsal on plan -->
  <rect x="0" y="840" width="1600" height="160" fill="url(#sand)"/>
</svg>`;

const OUT = 'public/media';
mkdirSync(OUT, { recursive: true });

for (const w of [960, 1600]) {
  const h = Math.round((w * 1000) / 1600);
  await sharp(Buffer.from(svg(w, h)))
    // hafif desaturasyon + koyu ton (marka disi parlaklik olmasin)
    .modulate({ saturation: 0.72, brightness: 0.96 })
    .blur(0.4)
    .avif({ quality: 42, effort: 6 })
    .toFile(`${OUT}/holiday-${w}.avif`);
  console.log(`wrote ${OUT}/holiday-${w}.avif`);
}
