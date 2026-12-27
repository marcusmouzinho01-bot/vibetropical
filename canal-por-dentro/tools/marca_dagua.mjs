// Marca-d'água do canal no YouTube (150x150, fundo transparente). Uso: node tools/marca_dagua.mjs
import { createRequire } from 'module';
import { professor } from '../src/professor.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const svg = (n) => `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="130 80 820 820" style="display:block"><clipPath id="c"><circle cx="540" cy="490" r="385"/></clipPath>
  <circle cx="540" cy="490" r="385" fill="#f5b82e"/><g clip-path="url(#c)"><g transform="translate(110 70) scale(2.15)">${professor({ mouth: 0.55, look: { x: 0, y: 0 }, brow: 0.5 })}</g></g>
  <circle cx="540" cy="490" r="388" fill="none" stroke="#fff" stroke-width="44"/></svg>`;
const b = await chromium.launch(), p = await b.newPage();
for (const [n, f] of [[150, 'marca-dagua-youtube.png'], [1000, 'marca-dagua-grande.png']]) { await p.setViewportSize({ width: n, height: n }); await p.setContent(`<body style="margin:0;background:transparent">${svg(n)}`); await p.screenshot({ path: 'saida/' + f, omitBackground: true }); }
await b.close();
