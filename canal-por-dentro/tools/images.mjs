import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { professor } from '../src/professor.js';
import { microwave, bowl } from '../src/ep02.js';
import { toilet } from '../src/ep03.js';
import { shower, knob } from '../src/chuveiro.js';
import { bacterium, neutrophil, engulfArms, MICRO_DEFS } from '../src/micro.js';
import { kid, ghost, heart, adrenHero, SUSTO_DEFS } from '../src/susto.js';
const INK = '#1d1a2b', TEAL = '#0f766e', SUN = '#f5b82e', CORAL = '#ef5a4c';
const T = (x, y, s, size, fill = '#fff', o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor ?? 'middle'}" font-family="Inter, sans-serif" font-weight="900" font-size="${size}" fill="${fill}" stroke="${o.stroke ?? INK}" stroke-width="${o.sw ?? size * 0.16}" stroke-linejoin="round" paint-order="stroke" letter-spacing="${o.ls ?? 0}" transform="rotate(${o.rot ?? 0} ${x} ${y})">${s}</text>`;
const rays = (cx, cy, n, c, op) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, b = a + Math.PI / n; return `<path d="M${cx} ${cy} L${cx + Math.cos(a) * 2000} ${cy + Math.sin(a) * 2000} L${cx + Math.cos(b) * 2000} ${cy + Math.sin(b) * 2000} Z" fill="${c}" opacity="${op}"/>`; }).join('');
const grid = (w, h) => { let g = ''; for (let x = 0; x < w; x += 80) g += `<path d="M${x} 0 V${h}" stroke="${TEAL}" stroke-width="2" opacity="0.1"/>`; for (let y = 0; y < h; y += 80) g += `<path d="M0 ${y} H${w}" stroke="${TEAL}" stroke-width="2" opacity="0.1"/>`; return g; };

const perfil = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
  <rect width="1080" height="1080" fill="${TEAL}"/>${rays(540, 560, 18, '#14b8a6', 0.45)}
  <circle cx="540" cy="560" r="380" fill="${SUN}" opacity="0.95"/>
  <g transform="translate(110 70) scale(2.15)">${professor({ mouth: 0.55, look: { x: 0, y: 0 }, brow: 0.5 })}</g>
</svg>`;

const apresentacao = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4de"/><stop offset="1" stop-color="#ffd9b0"/></linearGradient></defs>
  <rect width="1080" height="1920" fill="url(#bg)"/>${grid(1080, 1920)}
  <g opacity="0.5">${rays(540, 1250, 20, SUN, 0.35)}</g>
  <g transform="translate(540 330) rotate(-3)">
    <rect x="-440" y="-150" width="880" height="300" rx="44" fill="${INK}" transform="translate(12 14)"/>
    <rect x="-440" y="-150" width="880" height="300" rx="44" fill="${TEAL}" stroke="${INK}" stroke-width="9"/>
    ${T(0, -40, 'POR', 90, '#fff', { stroke: 'none', sw: 0, ls: 18 })}${T(0, 95, 'DENTRO', 150, SUN, { sw: 18 })}
  </g>
  ${T(540, 620, 'o mundo explicado', 64, INK, { stroke: 'none', sw: 0 })}${T(540, 700, 'camada por camada', 64, CORAL, { stroke: 'none', sw: 0 })}
  <circle cx="540" cy="1300" r="430" fill="${SUN}" stroke="${INK}" stroke-width="10"/>
  <clipPath id="c"><circle cx="540" cy="1300" r="430"/></clipPath>
  <g clip-path="url(#c)"><g transform="translate(130 870) scale(2.05)">${professor({ mouth: 0.6, arm: 'wave', armT: 0.2, brow: 0.6 })}</g></g>
  <g transform="translate(540 1790) rotate(-2)"><rect x="-330" y="-62" width="660" height="110" rx="55" fill="${INK}"/>${T(0, 16, 'COM O PROFESSOR PINO', 46, '#fff', { stroke: 'none', sw: 0 })}</g>
</svg>`;

// capa do episódio 1 (capa do Reels/TikTok)
const ph = (cx, cy, w, h) => `<rect x="${cx - w / 2 + 14}" y="${cy - h / 2 + 18}" width="${w}" height="${h}" rx="${w * 0.16}" fill="${INK}" opacity="0.3"/>
  <rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${w * 0.16}" fill="#24213a" stroke="${INK}" stroke-width="9"/>
  <clipPath id="half"><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w / 2}" height="${h}"/></clipPath>
  <rect x="${cx - w / 2 + 24}" y="${cy - h / 2 + 24}" width="${w - 48}" height="${h - 48}" rx="${w * 0.12}" fill="url(#lock)"/>
  <g clip-path="url(#half)">
    <rect x="${cx - w / 2 + 24}" y="${cy - h / 2 + 24}" width="${w - 48}" height="${h - 48}" rx="${w * 0.12}" fill="#1a3b3a"/>
    <rect x="${cx - w / 2 + 44}" y="${cy - h / 2 + 44}" width="${w - 88}" height="${h * 0.38}" rx="18" fill="${TEAL}" stroke="${INK}" stroke-width="6"/>
    <rect x="${cx - 60}" y="${cy - h / 2 + 120}" width="120" height="120" rx="14" fill="#14121f" stroke="${INK}" stroke-width="6"/>
    <circle cx="${cx - w / 2 + 100}" cy="${cy - h / 2 + 100}" r="40" fill="#14121f" stroke="${INK}" stroke-width="6"/><circle cx="${cx - w / 2 + 100}" cy="${cy - h / 2 + 100}" r="18" fill="#3b4cc0"/>
    <rect x="${cx - w / 2 + 44}" y="${cy + h * 0.0}" width="${w - 88}" height="${h * 0.42}" rx="22" fill="${SUN}" stroke="${INK}" stroke-width="6"/>
  </g>
  <path d="M${cx} ${cy - h / 2 - 30} V${cy + h / 2 + 30}" stroke="#5eead4" stroke-width="10"/>
  <circle cx="${cx + w * 0.2}" cy="${cy + h * 0.1}" r="${w * 0.15}" fill="${SUN}"/>`;
const capa = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4de"/><stop offset="1" stop-color="#ffd9b0"/></linearGradient>
  <linearGradient id="lock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a59"/><stop offset="0.55" stop-color="#c2387a"/><stop offset="1" stop-color="#3b2a8f"/></linearGradient></defs>
  <rect width="1080" height="1920" fill="url(#bg)"/>${grid(1080, 1920)}
  ${T(540, 300, 'O QUE TEM', 130, '#fff')}${T(540, 440, 'DENTRO DO SEU', 104, '#fff')}${T(540, 590, 'CELULAR?', 150, SUN, { sw: 22 })}
  <g transform="rotate(8 650 1170)">${ph(650, 1170, 420, 820)}</g>
  <g transform="translate(-70 1150) scale(1.75)">${professor({ mouth: 0.9, brow: 1, look: { x: 0.8, y: -0.5 }, arm: 'point' })}</g>
  <g transform="translate(200 700) rotate(-8)"><rect x="-120" y="-44" width="240" height="80" rx="40" fill="${CORAL}" stroke="${INK}" stroke-width="7"/>${T(0, 14, 'EP. 01', 44, '#fff', { stroke: 'none', sw: 0 })}</g>
</svg>`;

const capa2 = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4de"/><stop offset="1" stop-color="#ffd9b0"/></linearGradient></defs>
  <rect width="1080" height="1920" fill="url(#bg)"/>${grid(1080, 1920)}
  ${T(540, 290, 'SEU MICRO-ONDAS', 104, '#fff')}${T(540, 420, 'NÃO ESQUENTA', 116, SUN, { sw: 18 })}${T(540, 540, 'COMO VOCÊ PENSA', 92, '#fff')}
  <g transform="rotate(-5 560 920)">${microwave(560, 920, 840, 520, { on: 0.85, timer: '0:30', inside: bowl(350, 1020, 1.15, 1, 0.3) })}</g>
  <g transform="translate(-70 1150) scale(1.75)">${professor({ mouth: 1, brow: 1, look: { x: 0.8, y: -0.5 }, arm: 'point' })}</g>
  <g transform="translate(830 1330) rotate(8)"><rect x="-120" y="-44" width="240" height="80" rx="40" fill="${CORAL}" stroke="${INK}" stroke-width="7"/>${T(0, 14, 'EP. 02', 44, '#fff', { stroke: 'none', sw: 0 })}</g>
</svg>`;
const capa3 = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4de"/><stop offset="1" stop-color="#ffd9b0"/></linearGradient></defs>
  <rect width="1080" height="1920" fill="url(#bg)"/>${grid(1080, 1920)}
  ${T(540, 290, 'A DESCARGA', 120, '#fff')}${T(540, 420, 'NÃO EMPURRA.', 110, '#fff')}${T(540, 570, 'ELA PUXA!', 150, SUN, { sw: 22 })}
  <g transform="translate(560 1020) scale(1.05) translate(-560 -820)">${toilet(0.4, { hi: 'sifao', trap: 1, flow: 1, bowlY: 900 })}</g>
  <g transform="translate(-70 1150) scale(1.75)">${professor({ mouth: 0.9, brow: 1, look: { x: 0.8, y: -0.5 }, arm: 'point' })}</g>
  <g transform="translate(860 690) rotate(8)"><rect x="-120" y="-44" width="240" height="80" rx="40" fill="${CORAL}" stroke="${INK}" stroke-width="7"/>${T(0, 14, 'EP. 03', 44, '#fff', { stroke: 'none', sw: 0 })}</g>
</svg>`;
const capa4 = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4de"/><stop offset="1" stop-color="#ffd9b0"/></linearGradient></defs>
  <rect width="1080" height="1920" fill="url(#bg)"/>${grid(1080, 1920)}
  ${T(540, 280, 'NO INVERNO, O', 96, '#fff')}${T(540, 400, 'CHUVEIRO USA', 104, '#fff')}${T(540, 545, 'MENOS FIO?!', 140, SUN, { sw: 22 })}
  <g transform="translate(600 1060) scale(1.0) translate(-540 -790)">${shower(0.5, { water: 1, heat: 1, mode: 'inverno', outTemp: 1, hi: 'tap' })}</g>
  <g transform="translate(-70 1150) scale(1.75)">${professor({ mouth: 0.9, brow: 1, look: { x: 0.8, y: -0.5 }, arm: 'point' })}</g>
  <g transform="translate(880 1330) rotate(8)"><rect x="-120" y="-44" width="240" height="80" rx="40" fill="${CORAL}" stroke="${INK}" stroke-width="7"/>${T(0, 14, 'EP. 04', 44, '#fff', { stroke: 'none', sw: 0 })}</g>
</svg>`;
const capa5 = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4de"/><stop offset="1" stop-color="#ffd9b0"/></linearGradient>${MICRO_DEFS}
    <clipPath id="lens5"><circle cx="560" cy="1010" r="400"/></clipPath></defs>
  <rect width="1080" height="1920" fill="url(#bg)"/>${grid(1080, 1920)}
  ${T(540, 270, 'A GUERRA', 120, '#fff')}${T(540, 420, 'INVISÍVEL', 150, SUN, { sw: 24 })}${T(540, 535, 'DENTRO DE VOCÊ!', 84, '#fff')}
  <circle cx="572" cy="1024" r="400" fill="${INK}"/>
  <g clip-path="url(#lens5)"><rect x="100" y="550" width="900" height="900" fill="url(#tissue)"/>
    <g transform="translate(560 1010) scale(1.15) translate(-560 -900)">${engulfArms(330, 900, 230, 720, 900, 140, 0.45, 70)}${neutrophil(330, 900, 230, 0.3, { seed: 2, look: { x: 1, y: 0 } })}${bacterium(745, 900, 0.9, 0.2, { fear: 1, look: 1, rot: -8 })}</g>
    <rect x="100" y="550" width="900" height="900" fill="url(#vig)"/></g>
  <circle cx="560" cy="1010" r="400" fill="none" stroke="${INK}" stroke-width="14"/>
  <g transform="translate(-70 1150) scale(1.75)">${professor({ mouth: 0.9, brow: 1, look: { x: 0.8, y: -0.5 }, arm: 'point' })}</g>
  <g transform="translate(880 1500) rotate(8)"><rect x="-120" y="-44" width="240" height="80" rx="40" fill="${CORAL}" stroke="${INK}" stroke-width="7"/>${T(0, 14, `EP. ${process.env.EPNUM ?? '05'}`, 44, '#fff', { stroke: 'none', sw: 0 })}</g>
</svg>`;
const capa6 = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
  <defs><radialGradient id="bg6" cx="0.5" cy="0.55" r="0.75"><stop offset="0" stop-color="#ff6b6b"/><stop offset="1" stop-color="#6b0f1a"/></radialGradient>${SUSTO_DEFS}</defs>
  <rect width="1080" height="1920" fill="url(#bg6)"/>${rays(540, 1050, 28, '#fff', 0.07)}
  ${T(540, 250, 'O QUE ACONTECE QUANDO', 70, '#fff')}${T(540, 345, 'VOCÊ LEVA UM', 70, '#fff')}
  ${T(540, 545, 'SUSTO?!', 230, SUN, { sw: 30, rot: -4 })}
  <g transform="translate(700 980)">${ghost(0, 0, 1.25, 0.3, { mouth: true, rot: -8, arms: 0 })}</g>
  ${T(820, 760, 'BU!', 170, '#fff', { sw: 26, rot: -10 })}
  ${kid(420, 1040, 1.55, 0, { scared: 1, look: { x: 0.9, y: -0.2 }, sweat: 1 })}
  ${heart(170, 760, 0.95, 0, { scared: true, face: true })}
  ${adrenHero(900, 1380, 0.55, 0)}
  <g transform="translate(-70 1250) scale(1.5)">${professor({ mouth: 1, brow: 1, look: { x: 0.6, y: -0.3 }, arm: 'point' })}</g>
  <g transform="translate(860 1640) rotate(8)"><rect x="-120" y="-44" width="240" height="80" rx="40" fill="${SUN}" stroke="${INK}" stroke-width="7"/>${T(0, 14, `EP. ${process.env.EPNUM ?? '06'}`, 44, INK, { stroke: 'none', sw: 0 })}</g>
</svg>`;
const b = await chromium.launch(); const p = await b.newPage();
for (const [name, svg, w, h] of [['foto-perfil', perfil, 1080, 1080], ['apresentacao-professor-pino', apresentacao, 1080, 1920], ['capa-ep01', capa, 1080, 1920], ['capa-ep02', capa2, 1080, 1920], ['capa-ep03', capa3, 1080, 1920], ['capa-ep04', capa4, 1080, 1920], ['capa-ep05', capa5, 1080, 1920], ['capa-ep06', capa6, 1080, 1920]]) {
  if (process.argv[2] && !process.argv.slice(2).includes(name)) continue; // ex.: node tools/images.mjs capa-ep05
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(`<body style="margin:0">${svg}</body>`);
  await p.screenshot({ path: `saida/${name}.png` });
}
await b.close();
