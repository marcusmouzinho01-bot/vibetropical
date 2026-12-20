// Renderizador do vídeo "Como funciona um celular por dentro" — 1080x1920, quadro a quadro.
import { professor, PALETTE as P } from './professor.js';

export const W = 1080, H = 1920, FPS = 30;

// ---------- utilidades ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (k) => 1 - Math.pow(1 - k, 3);
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const back = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const pop = (t, at, d = 0.35) => back(prog(t, at, at + d));
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const INK = P.line;
const TEAL = '#0f766e', CORAL = '#ef5a4c', SUN = '#f5b82e', SKY = '#3b82f6', CREAM = '#fff4de';

function txt(x, y, s, size, o = {}) {
  const { fill = '#fff', stroke = INK, sw = size * 0.16, anchor = 'middle', weight = 900, ls = 0, opacity = 1, rot = 0 } = o;
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Inter, 'Inter Display', sans-serif" font-weight="${weight}"
    font-size="${size}" letter-spacing="${ls}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"
    paint-order="stroke" opacity="${opacity}" transform="rotate(${rot} ${x} ${y})">${s}</text>`;
}
function label(x, y, s, t, at, o = {}) {
  // etiqueta em pílula que "pula" na tela
  const k = pop(t, at);
  if (k <= 0) return '';
  const size = o.size ?? 46;
  const w = s.length * size * 0.62 + 56;
  const bg = o.bg ?? SUN, fg = o.fg ?? INK;
  return `<g transform="translate(${x} ${y}) scale(${k}) rotate(${o.rot ?? -2})">
    <rect x="${-w / 2}" y="${-size * 0.95}" width="${w}" height="${size * 1.55}" rx="${size * 0.5}" fill="${INK}" transform="translate(7 8)"/>
    <rect x="${-w / 2}" y="${-size * 0.95}" width="${w}" height="${size * 1.55}" rx="${size * 0.5}" fill="${bg}" stroke="${INK}" stroke-width="6"/>
    ${txt(0, size * 0.2, s, size, { fill: fg, stroke: 'none', sw: 0 })}
  </g>`;
}
const scene = (inner, t, a, b) => {
  // entrada com zoom/fade e saída rápida
  if (t < a - 0.01 || t > b + 0.3) return '';
  const kin = easeOut(prog(t, a, a + 0.35));
  const kout = prog(t, b, b + 0.25);
  const s = lerp(0.9, 1, kin) * lerp(1, 1.08, kout);
  const op = kin * (1 - kout);
  return `<g opacity="${op}" transform="translate(540 820) scale(${s}) translate(-540 -820)">${inner}</g>`;
};

// ---------- peças do celular ----------
function phoneFront(cx, cy, w, h, o = {}) {
  const r = w * 0.16;
  const screen = o.screen ?? `<rect x="${cx - w / 2 + 22}" y="${cy - h / 2 + 22}" width="${w - 44}" height="${h - 44}" rx="${r - 14}" fill="url(#lock)"/>`;
  return `<g>
    <rect x="${cx - w / 2 + 12}" y="${cy - h / 2 + 16}" width="${w}" height="${h}" rx="${r}" fill="${INK}" opacity="0.25"/>
    <rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${r}" fill="#24213a" stroke="${INK}" stroke-width="8"/>
    ${screen}
    <rect x="${cx - 48}" y="${cy - h / 2 + 38}" width="96" height="26" rx="13" fill="${INK}"/>
  </g>`;
}
function lockScreen(cx, cy, w, h) {
  return `<g>
    ${txt(cx, cy - h * 0.26, '12:00', w * 0.24, { fill: '#fff', stroke: 'none', sw: 0, weight: 700 })}
    ${txt(cx, cy - h * 0.19, 'domingo, 20 de dezembro', w * 0.055, { fill: '#ffffffcc', stroke: 'none', sw: 0, weight: 600 })}
    <circle cx="${cx + w * 0.2}" cy="${cy + h * 0.12}" r="${w * 0.17}" fill="${SUN}" opacity="0.95"/>
    <path d="M${cx - w * 0.42} ${cy + h * 0.3} Q${cx} ${cy + h * 0.16} ${cx + w * 0.42} ${cy + h * 0.28} L${cx + w * 0.42} ${cy + h * 0.44} L${cx - w * 0.42} ${cy + h * 0.44} Z" fill="${TEAL}"/>
  </g>`;
}
function internals(cx, cy, w, h, t, hi = null) {
  // vista raio-x: placa em cima, bateria embaixo, câmera
  const x0 = cx - w / 2 + 34, y0 = cy - h / 2 + 34, iw = w - 68, ih = h - 68;
  const bH = ih * 0.52, bY = y0 + ih - bH;
  const glow = (k) => (hi === k ? `stroke="${SUN}" stroke-width="12"` : `stroke="${INK}" stroke-width="6"`);
  const pulse = 0.5 + 0.5 * Math.sin(t * 6);
  return `<g>
    <rect x="${x0}" y="${y0}" width="${iw}" height="${ih}" rx="34" fill="#1a3b3a"/>
    <!-- placa -->
    <rect x="${x0 + 16}" y="${y0 + 16}" width="${iw - 32}" height="${ih - bH - 40}" rx="18" fill="${TEAL}" ${glow('placa')}/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${x0 + 40 + i * (iw - 80) / 4} ${y0 + 30} V${y0 + ih - bH - 40}" stroke="#5eead4" stroke-width="3" opacity="0.5"/>`).join('')}
    <rect x="${cx - 52}" y="${y0 + (ih - bH) * 0.42 - 52}" width="104" height="104" rx="12" fill="#14121f" ${glow('chip')}/>
    ${txt(cx, y0 + (ih - bH) * 0.42 + 12, 'CPU', 32, { fill: '#5eead4', stroke: 'none', sw: 0 })}
    <!-- câmera -->
    <circle cx="${x0 + 70}" cy="${y0 + 70}" r="38" fill="#14121f" ${glow('camera')}/>
    <circle cx="${x0 + 70}" cy="${y0 + 70}" r="18" fill="#3b4cc0"/>
    <circle cx="${x0 + 64}" cy="${y0 + 63}" r="6" fill="#fff" opacity="0.8"/>
    <!-- bateria -->
    <rect x="${x0 + 16}" y="${bY}" width="${iw - 32}" height="${bH - 16}" rx="22" fill="${SUN}" ${glow('bateria')}/>
    <rect x="${x0 + 40}" y="${bY + 30}" width="${iw - 80}" height="22" rx="11" fill="#fff" opacity="${0.35 + pulse * 0.2}"/>
    ${txt(cx, bY + bH * 0.55, 'Li-ion', 54, { fill: INK, stroke: 'none', sw: 0 })}
    <!-- antenas -->
    <rect x="${cx - w / 2 - 4}" y="${cy - h * 0.32}" width="12" height="${h * 0.16}" rx="6" fill="${hi === 'antena' ? CORAL : '#6b7280'}"/>
    <rect x="${cx + w / 2 - 8}" y="${cy + h * 0.18}" width="12" height="${h * 0.16}" rx="6" fill="${hi === 'antena' ? CORAL : '#6b7280'}"/>
  </g>`;
}

// camada isométrica
function isoLayer(cx, cy, color, k, inner = '', strokeC = INK) {
  return `<g transform="translate(${cx} ${cy}) scale(1 0.55) rotate(-38)">
    <rect x="-170" y="-310" width="340" height="620" rx="54" fill="${INK}" transform="translate(0 26)" opacity="0.35"/>
    <rect x="-170" y="-310" width="340" height="620" rx="54" fill="${color}" stroke="${strokeC}" stroke-width="9" opacity="${k}"/>
    ${inner}
  </g>`;
}

// ---------- cenas ----------
function sHook(t) {
  const u = t;
  const rot = Math.sin(u * 1.6) * 4;
  const scan = prog(t, 1.5, 3.6);
  const sy = 820 - 430 + scan * 860;
  return `
    <g transform="rotate(${rot} 540 820)">
      ${phoneFront(540, 820, 440, 880, { screen: `<rect x="342" y="402" width="396" height="836" rx="56" fill="url(#lock)"/>${lockScreen(540, 820, 396, 836)}` })}
      <clipPath id="scanClip"><rect x="300" y="380" width="480" height="${Math.max(0, sy - 380)}"/></clipPath>
      <g clip-path="url(#scanClip)">${internals(540, 820, 440, 880, t)}</g>
      ${scan > 0 && scan < 1 ? `<rect x="290" y="${sy - 6}" width="500" height="12" rx="6" fill="#5eead4"/><rect x="290" y="${sy - 30}" width="500" height="60" fill="#5eead4" opacity="0.25"/>` : ''}
    </g>
    <g transform="translate(540 300) scale(${pop(t, 0.15, 0.4)})">${txt(0, 0, 'O QUE TEM', 108, { fill: '#fff' })}${txt(0, 120, 'AQUI DENTRO?', 108, { fill: SUN })}</g>`;
}

function sIntro(t) {
  const a = 3.9, split = 7.3;
  if (t < split) {
    const k = pop(t, a + 0.1, 0.5);
    return `
      <g transform="translate(540 420) scale(${k}) rotate(-3)">
        <rect x="-430" y="-150" width="860" height="300" rx="40" fill="${INK}" transform="translate(10 12)"/>
        <rect x="-430" y="-150" width="860" height="300" rx="40" fill="${TEAL}" stroke="${INK}" stroke-width="8"/>
        ${txt(0, -62, 'COMO FUNCIONA', 62, { fill: '#fff', stroke: 'none', sw: 0, ls: 2 })}
        ${txt(0, 30, 'UM CELULAR', 96, { fill: SUN, stroke: INK, sw: 14 })}
        ${txt(0, 108, 'POR DENTRO', 62, { fill: '#fff', stroke: 'none', sw: 0, ls: 6 })}
      </g>`;
  }
  // explosão das camadas
  const k = easeInOut(prog(t, split, split + 1.4));
  const gap = 105 * k;
  const names = ['CARCAÇA', 'PLACA', 'BATERIA', 'TELA', 'VIDRO'];
  const cols = ['#2d2a3e', TEAL, SUN, '#1e2a78', '#bfe9ff'];
  const base = 1040;
  let g = '';
  for (let i = 0; i < 5; i++) {
    const y = base - i * gap - i * 8;
    let inner = '';
    if (i === 1) inner = `<rect x="-50" y="-120" width="100" height="100" rx="12" fill="#14121f"/><path d="M-120 60 H120 M-120 120 H60 M-120 180 H120" stroke="#5eead4" stroke-width="8" opacity="0.6"/>`;
    if (i === 2) inner = `<rect x="-130" y="0" width="260" height="280" rx="24" fill="#ffd56a" stroke="${INK}" stroke-width="6"/>`;
    if (i === 3) inner = `<rect x="-140" y="-280" width="280" height="560" rx="38" fill="url(#lock)" opacity="0.9"/>`;
    g += isoLayer(540, y, cols[i], i === 4 ? 0.55 : 1, inner);
    if (k > 0.6) g += `<g opacity="${prog(t, split + 0.9 + i * 0.12, split + 1.2 + i * 0.12)}">
        <path d="M${700} ${y} H${800}" stroke="${INK}" stroke-width="5" stroke-dasharray="10 8"/>
        ${txt(812, y + 14, names[i], 42, { anchor: 'start', fill: '#fff' })}</g>`;
  }
  return g;
}

function sTela(t) {
  const a = 9.2;
  const cx = 540, cy = 800, S = 740;
  const x0 = cx - S / 2, y0 = cy - S / 2, n = 7, step = S / (n + 1);
  const touch = 17.3;
  const fingerK = easeInOut(prog(t, 14.2, touch));
  const tx = x0 + step * 5, ty = y0 + step * 3; // ponto do toque
  const hit = t >= touch;
  const rip = hit ? (t - touch) : 0;
  let lines = '';
  for (let i = 1; i <= n; i++) {
    const p = x0 + step * i;
    const litH = hit && i === 3, litV = hit && i === 5;
    lines += `<path d="M${x0 + 20} ${y0 + step * i} H${x0 + S - 20}" stroke="${litH ? SUN : '#5eead4'}" stroke-width="${litH ? 9 : 4}" opacity="${litH ? 1 : 0.65}"/>`;
    lines += `<path d="M${p} ${y0 + 20} V${y0 + S - 20}" stroke="${litV ? SUN : '#fb9a8f'}" stroke-width="${litV ? 9 : 4}" opacity="${litV ? 1 : 0.65}"/>`;
  }
  // cargas elétricas correndo pelos fios iluminados
  let sparks = '';
  if (hit) for (let j = 0; j < 6; j++) {
    const ph = ((t - touch) * 0.9 + j / 6) % 1;
    sparks += `<circle cx="${lerp(tx, x0 + 20, ph)}" cy="${ty}" r="9" fill="#fff"/><circle cx="${tx}" cy="${lerp(ty, y0 + S - 20, ph)}" r="9" fill="#fff"/>`;
  }
  const fx = lerp(cx + 560, tx, fingerK), fy = lerp(cy + 700, ty, fingerK);
  const finger = `<g transform="translate(${fx} ${fy}) rotate(-28)">
      <rect x="-44" y="-10" width="88" height="420" rx="44" fill="${INK}"/>
      <rect x="-36" y="-2" width="72" height="410" rx="36" fill="${P.skin}"/>
      <rect x="-24" y="10" width="48" height="58" rx="22" fill="#f1c7a8" stroke="${P.skinShade}" stroke-width="4"/>
      <path d="M-30 150 Q0 160 30 150 M-30 175 Q0 185 30 175" stroke="${P.skinShade}" stroke-width="5" fill="none" stroke-linecap="round"/>
    </g>`;
  const ripples = hit ? [0, 0.35, 0.7].map((d) => { const r = ((rip + d) % 1.05) * 220; return `<circle cx="${tx}" cy="${ty}" r="${r}" fill="none" stroke="${SUN}" stroke-width="7" opacity="${1 - r / 230}"/>`; }).join('') : '';
  return `
    <rect x="${x0 + 14}" y="${y0 + 18}" width="${S}" height="${S}" rx="60" fill="${INK}" opacity="0.3"/>
    <rect x="${x0}" y="${y0}" width="${S}" height="${S}" rx="60" fill="#163a4a" stroke="${INK}" stroke-width="8"/>
    ${lines}${sparks}
    <rect x="${x0}" y="${y0}" width="${S}" height="${S}" rx="60" fill="url(#glass)"/>
    ${ripples}
    ${hit ? `<circle cx="${tx}" cy="${ty}" r="${22 + Math.sin(t * 10) * 4}" fill="${SUN}" stroke="${INK}" stroke-width="5"/>` : ''}
    ${finger}
    ${label(540, 330, 'TELA TOUCH', t, a + 0.2, { size: 64, bg: '#fff' })}
    ${label(540, 1260, 'GRADE INVISÍVEL DE FIOS', t, 12.6, { size: 44, bg: '#5eead4' })}
    ${label(320, 520, '⚡ SEU DEDO CONDUZ', t, 15.1, { size: 38, bg: SUN, rot: -6 })}
    ${label(760, 1100, 'X 5 · Y 3', t, 18.7, { size: 40, bg: CORAL, fg: '#fff', rot: 4 })}
    ${label(540, 1260 + 0, '✓ TOQUE DETECTADO!', t, 20.3, { size: 48, bg: '#86efac' })}`;
}

function pixelColor(i, j, n) {
  // pequena "foto" tropical: céu, sol, mar
  const x = i / n, y = j / n;
  const d = Math.hypot(x - 0.68, y - 0.32);
  if (d < 0.18) return [255, 200, 40];
  if (y > 0.62) return [20, 150 - (y - 0.62) * 160, 160];
  return [255, 120 + y * 160, 90 + y * 120];
}
function sPixels(t) {
  const a = 22.5, mix = 28.7;
  if (t < mix) {
    const z = easeInOut(prog(t, a + 0.6, 25.6)); // zoom
    const n = 10;
    const cell = lerp(40, 82, z);
    const cx = 540, cy = 790;
    let g = '';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const [r, gg, b] = pixelColor(i, j, n);
      const x = cx + (i - n / 2) * cell, y = cy + (j - n / 2) * cell;
      if (z < 0.7) {
        g += `<rect x="${x}" y="${y}" width="${cell + 0.5}" height="${cell + 0.5}" fill="rgb(${r},${gg},${b | 0})"/>`;
      } else {
        const bw = cell / 3 - 3;
        const sel = t >= 27.8 ? (t >= 28.28 ? 2 : 1) : t >= 26.6 ? 0 : -1;
        const ch = [r, gg, b];
        const cols = ['255,40,60', '40,230,90', '50,110,255'];
        g += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="#0b0a14"/>`;
        for (let c = 0; c < 3; c++) {
          const v = clamp(ch[c] / 255) * (sel === -1 || sel === c ? 1 : 0.18);
          g += `<rect x="${x + 2 + c * (bw + 3)}" y="${y + 3}" width="${bw}" height="${cell - 6}" rx="${bw / 2.5}" fill="rgb(${cols[c]})" opacity="${0.15 + v * 0.85}"/>`;
        }
      }
    }
    const S = n * cell;
    return `
      <rect x="${540 - S / 2 - 20}" y="${790 - S / 2 - 20}" width="${S + 40}" height="${S + 40}" rx="36" fill="${INK}"/>
      ${g}
      ${label(540, 280, 'MILHÕES DE PIXELS', t, a + 0.3, { size: 60, bg: '#fff' })}
      ${label(250, 1290, 'VERMELHO', t, 26.6, { size: 44, bg: '#ff4b5c', fg: '#fff', rot: -5 })}
      ${label(560, 1300, 'VERDE', t, 27.8, { size: 44, bg: '#34d17a', rot: 3 })}
      ${label(830, 1290, 'AZUL', t, 28.28, { size: 44, bg: '#3b6cff', fg: '#fff', rot: -3 })}`;
  }
  // mistura aditiva de cores
  const k = easeOut(prog(t, mix, mix + 1.2));
  const R = 230, off = lerp(260, 120, k);
  const ang = [-90, 30, 150].map((d) => (d * Math.PI) / 180);
  const cols = ['#ff2a3c', '#24e05a', '#2f62ff'];
  return `
    <rect x="130" y="380" width="820" height="820" rx="70" fill="#0b0a14" stroke="${INK}" stroke-width="8"/>
    <g style="isolation:isolate">
    ${ang.map((an, i) => `<circle cx="${540 + Math.cos(an) * off}" cy="${800 + Math.sin(an) * off}" r="${R}" fill="${cols[i]}" style="mix-blend-mode:screen"/>`).join('')}
    </g>
    ${label(540, 300, 'R + G + B = TODAS AS CORES', t, mix + 0.2, { size: 48, bg: '#fff' })}
    ${label(540, 1290, 'TUDO JUNTO = BRANCO', t, 30.3, { size: 46, bg: SUN })}`;
}

function sBateria(t) {
  const a = 31.9, zoom = 37.2;
  if (t < zoom) {
    return `
      ${phoneFront(540, 800, 470, 900, { screen: `<rect x="327" y="372" width="426" height="856" rx="58" fill="#1a3b3a"/>` })}
      ${internals(540, 800, 470, 900, t, t > 33.9 ? 'bateria' : null)}
      ${t > 35.6 ? `<g opacity="${prog(t, 35.6, 35.9)}">
        <path d="M800 ${800 - 20} V${1210}" stroke="${INK}" stroke-width="8"/><path d="M780 ${780} H820 M780 1210 H820" stroke="${INK}" stroke-width="8"/>
        ${txt(830, 1010, '≈ METADE', 54, { anchor: 'start', fill: SUN, rot: -90 })}</g>` : ''}
      ${label(540, 280, 'BATERIA DE LÍTIO', t, 33.9, { size: 62, bg: SUN })}
      ${label(290, 1310, 'A MAIOR PEÇA!', t, 33.2, { size: 44, bg: '#fff', rot: -5 })}`;
  }
  // bateria grande: íons atravessando
  const charge = easeInOut(prog(t, 38.0, 43.4));
  const water = prog(t, 43.0, 43.5);
  const bx = 150, by = 560, bw = 780, bh = 480;
  let ions = '';
  for (let i = 0; i < 18; i++) {
    const startDelay = rnd(i) * 0.75;
    const ph = clamp((charge - startDelay * 0.8) / 0.25);
    const x = lerp(bx + bw - 120 - rnd(i + 9) * 150, bx + 70 + rnd(i + 3) * 170, easeInOut(ph));
    const y = by + 80 + rnd(i + 5) * (bh - 160) + Math.sin(t * 3 + i) * 8;
    ions += `<g transform="translate(${x} ${y})"><circle r="27" fill="#fff" stroke="${INK}" stroke-width="5"/>${txt(0, 9, 'Li⁺', 24, { fill: INK, stroke: 'none', sw: 0 })}</g>`;
  }
  const level = charge;
  const wy = by + bh - 20 - level * (bh - 40);
  const wave = Array.from({ length: 41 }, (_, i) => `${bx + 20 + i * (bw - 40) / 40},${wy + Math.sin(i * 0.6 + t * 5) * 10}`).join(' L');
  return `
    <rect x="${bx + 12}" y="${by + 16}" width="${bw}" height="${bh}" rx="50" fill="${INK}" opacity="0.3"/>
    <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="50" fill="#fff8e6" stroke="${INK}" stroke-width="9"/>
    <rect x="${bx + bw}" y="${by + bh / 2 - 60}" width="40" height="120" rx="14" fill="${INK}"/>
    <clipPath id="batClip"><rect x="${bx + 14}" y="${by + 14}" width="${bw - 28}" height="${bh - 28}" rx="40"/></clipPath>
    <g clip-path="url(#batClip)">
      <path d="M${wave} L${bx + bw - 20},${by + bh} L${bx + 20},${by + bh} Z" fill="${water > 0 ? '#38bdf8' : SUN}" opacity="0.75"/>
    </g>
    <path d="M${bx + bw / 2} ${by + 30} V${by + bh - 30}" stroke="${INK}" stroke-width="5" stroke-dasharray="14 12" opacity="0.5"/>
    ${txt(bx + 70, by - 30, '−', 90, { fill: SKY })}${txt(bx + bw - 70, by - 30, '+', 90, { fill: CORAL })}
    ${ions}
    ${txt(540, by + bh + 130, `${Math.round(level * 100)}%`, 120, { fill: water > 0 ? '#38bdf8' : SUN })}
    ${label(540, 300, 'ÍONS DE LÍTIO ATRAVESSANDO', t, 38.9, { size: 46, bg: '#fff' })}
    ${label(540, 430, '= ÁGUA NUMA REPRESA', t, 43.1, { size: 46, bg: '#38bdf8', rot: 2 })}`;
}

function sChip(t) {
  const a = 44.4, flick = 51.5;
  const traces = [];
  for (let i = 0; i < 12; i++) {
    const side = i % 4, k = Math.floor(i / 4) - 1;
    const cx = 540, cy = 800;
    const p = [
      [[cx + k * 50, cy - 110], [cx + k * 50, cy - 260], [cx + k * 140, cy - 330], [cx + k * 140, cy - 460]],
      [[cx + 110, cy + k * 50], [cx + 260, cy + k * 50], [cx + 330, cy + k * 140], [cx + 430, cy + k * 140]],
      [[cx + k * 50, cy + 110], [cx + k * 50, cy + 260], [cx + k * 140, cy + 330], [cx + k * 140, cy + 460]],
      [[cx - 110, cy + k * 50], [cx - 260, cy + k * 50], [cx - 330, cy + k * 140], [cx - 430, cy + k * 140]],
    ][side];
    traces.push(p);
  }
  const path = (p) => 'M' + p.map((q) => q.join(' ')).join(' L');
  const along = (p, f) => { const seg = Math.min(2, Math.floor(f * 3)); const lf = f * 3 - seg; return [lerp(p[seg][0], p[seg + 1][0], lf), lerp(p[seg][1], p[seg + 1][1], lf)]; };
  let g = traces.map((p) => `<path d="${path(p)}" fill="none" stroke="#5eead4" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>`).join('');
  g += traces.map((p, i) => { const f = (t * 0.8 + rnd(i)) % 1; const [x, y] = along(p, f); return `<circle cx="${x}" cy="${y}" r="12" fill="#fff"/><circle cx="${x}" cy="${y}" r="24" fill="#5eead4" opacity="0.35"/>`; }).join('');
  if (t < flick) {
    const zoomChip = 1;
    const cnt = Math.floor(easeOut(prog(t, 49.6, 51.0)) * 10e9);
    const cntS = cnt.toLocaleString('pt-BR');
    return `
      <rect x="90" y="350" width="900" height="900" rx="60" fill="#0d5c55" stroke="${INK}" stroke-width="8"/>
      ${g}
      <g transform="translate(540 800) scale(${zoomChip})">
        ${Array.from({ length: 7 }, (_, i) => `<rect x="${-96 + i * 30}" y="-132" width="14" height="26" fill="#cbd5e1"/><rect x="${-96 + i * 30}" y="106" width="14" height="26" fill="#cbd5e1"/><rect x="-132" y="${-96 + i * 30}" width="26" height="14" fill="#cbd5e1"/><rect x="106" y="${-96 + i * 30}" width="26" height="14" fill="#cbd5e1"/>`).join('')}
        <rect x="-112" y="-112" width="224" height="224" rx="20" fill="#14121f" stroke="${INK}" stroke-width="8"/>
        <rect x="-80" y="-80" width="160" height="160" rx="10" fill="none" stroke="#5eead4" stroke-width="3" opacity="0.6"/>
        ${txt(0, 18, 'CPU', 56, { fill: '#5eead4', stroke: 'none', sw: 0 })}
      </g>
      ${label(540, 280, 'O CÉREBRO: PROCESSADOR', t, a + 0.9, { size: 50, bg: '#fff' })}
      ${label(800, 1010, '≈ TAMANHO DE UMA UNHA', t, 47.5, { size: 34, bg: SUN, rot: 5 })}
      ${t > 49.3 ? `<g transform="translate(540 1330) scale(${pop(t, 49.3)})">${txt(0, 0, cntS, 88, { fill: SUN })}</g>` : ''}
      ${label(540, 1200, 'TRANSISTORES', t, 49.5, { size: 46, bg: '#fff' })}`;
  }
  // grade liga/desliga
  const n = 14, cell = 56, x0 = 540 - (n * cell) / 2, y0 = 800 - (n * cell) / 2;
  const frame = Math.floor(t * 12);
  let grid = '';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const on = rnd(i * 31 + j * 7 + frame * 13) > 0.5;
    grid += `<rect x="${x0 + i * cell + 4}" y="${y0 + j * cell + 4}" width="${cell - 8}" height="${cell - 8}" rx="8" fill="${on ? '#5eead4' : '#123c39'}"/>`;
  }
  return `
    <rect x="${x0 - 30}" y="${y0 - 30}" width="${n * cell + 60}" height="${n * cell + 60}" rx="40" fill="#071f1d" stroke="${INK}" stroke-width="8"/>
    ${grid}
    ${label(540, 290, 'LIGA · DESLIGA · LIGA', t, flick + 0.1, { size: 52, bg: '#5eead4' })}
    ${label(540, 1310, 'BILHÕES DE VEZES POR SEGUNDO', t, 52.8, { size: 42, bg: SUN })}`;
}

function sCamera(t) {
  const a = 54.6;
  const lx = 330, ly = 800, sx = 760;
  const k = prog(t, a + 0.4, a + 2.2);
  let rays = '';
  for (let i = 0; i < 5; i++) {
    const y1 = 560 + i * 120, y2 = 700 + i * 50;
    const head = clamp(k * 1.4 - i * 0.08);
    const xA = lerp(60, lx, clamp(head * 2)), yA = lerp(y1, ly, clamp(head * 2));
    rays += `<path d="M60 ${y1} L${xA} ${yA}" stroke="${SUN}" stroke-width="10" stroke-linecap="round" opacity="0.9"/>`;
    if (head > 0.5) rays += `<path d="M${lx} ${ly} L${lerp(lx, sx, (head - 0.5) * 2)} ${lerp(ly, y2, (head - 0.5) * 2)}" stroke="${SUN}" stroke-width="10" stroke-linecap="round" opacity="0.9"/>`;
  }
  const sensor = [];
  const lit = prog(t, a + 1.8, 58.0);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) {
    const on = rnd(i * 12 + j) < lit;
    sensor.push(`<rect x="${sx + i * 34}" y="${560 + j * 40}" width="28" height="34" rx="5" fill="${on ? SUN : '#26304a'}"/>`);
  }
  return `
    <rect x="${sx - 20}" y="540" width="${6 * 34 + 32}" height="${12 * 40 + 30}" rx="18" fill="#101525" stroke="${INK}" stroke-width="7"/>
    ${sensor.join('')}
    ${rays}
    <ellipse cx="${lx}" cy="${ly}" rx="70" ry="210" fill="#9ad8ff" stroke="${INK}" stroke-width="8" opacity="0.9"/>
    <ellipse cx="${lx - 18}" cy="${ly - 60}" rx="14" ry="60" fill="#fff" opacity="0.7"/>
    ${t > 58.0 ? `<g opacity="${prog(t, 58, 58.3)}">${txt(870, 1150, '⚡⚡⚡', 60, { fill: SUN })}</g>` : ''}
    ${label(540, 300, 'CÂMERA', t, a + 0.1, { size: 64, bg: '#fff' })}
    ${label(330, 1120, 'LENTE', t, a + 0.6, { size: 42, bg: '#9ad8ff', rot: -4 })}
    ${label(780, 450, 'SENSOR', t, 55.4, { size: 42, bg: SUN, rot: 3 })}
    ${label(540, 1290, 'LUZ → ELETRICIDADE', t, 57.8, { size: 50, bg: '#86efac' })}`;
}

function sAntena(t) {
  const a = 59.1;
  const blink = 0.5 + 0.5 * Math.sin(t * 9);
  let waves = '';
  for (let i = 0; i < 4; i++) {
    const r = ((t * 0.8 + i * 0.25) % 1) * 520;
    waves += `<path d="M${640 + r * 0.6} ${560 - r * 0.25} A${r} ${r} 0 0 1 ${640 + r * 0.95} ${700 + r * 0.25}" fill="none" stroke="${CORAL}" stroke-width="10" stroke-linecap="round" opacity="${1 - r / 540}"/>`;
  }
  const tower = `<g transform="translate(900 640)">
    <path d="M0 -200 L-70 220 M0 -200 L70 220 M-46 80 L46 80 M-28 -20 L28 -20 M-56 150 L56 150 M-46 80 L28 -20 M46 80 L-28 -20" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path d="M0 -200 L-70 220 M0 -200 L70 220 M-46 80 L46 80 M-28 -20 L28 -20 M-56 150 L56 150" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
    <circle cx="0" cy="-210" r="18" fill="${CORAL}" stroke="${INK}" stroke-width="6"/>
  </g>`;
  return `
    <g transform="translate(-150 60)">
      ${phoneFront(540, 800, 400, 800, { screen: `<rect x="362" y="422" width="356" height="756" rx="50" fill="#1a3b3a"/>` })}
      ${internals(540, 800, 400, 800, t, 'antena')}
      <rect x="333" y="${800 - 256}" width="20" height="128" rx="10" fill="${CORAL}" opacity="${blink}"/>
      <rect x="727" y="${800 + 144}" width="20" height="128" rx="10" fill="${CORAL}" opacity="${blink}"/>
      <rect x="470" y="397" width="140" height="20" rx="10" fill="${CORAL}" opacity="${blink}"/>
    </g>
    ${waves}
    ${tower}
    ${label(540, 300, 'ANTENAS ESCONDIDAS', t, a + 0.6, { size: 56, bg: CORAL, fg: '#fff' })}
    ${label(860, 950, 'A QUILÔMETROS!', t, 63.2, { size: 38, bg: '#fff', rot: 4 })}`;
}

function sLua(t) {
  const a = 64.6, cmp = 66.9;
  let stars = '';
  for (let i = 0; i < 60; i++) stars += `<circle cx="${rnd(i) * 1080}" cy="${200 + rnd(i + 99) * 1300}" r="${1.5 + rnd(i + 7) * 3}" fill="#fff" opacity="${0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))}"/>`;
  const rocketY = lerp(1300, 520, easeInOut(prog(t, a, cmp + 1)));
  const bg = `<rect x="40" y="200" width="1000" height="1270" rx="70" fill="#151436" stroke="${INK}" stroke-width="8"/>${stars}
    <circle cx="790" cy="470" r="170" fill="#e8e6dc" stroke="${INK}" stroke-width="8"/>
    <circle cx="730" cy="420" r="34" fill="#cfcabb"/><circle cx="840" cy="530" r="24" fill="#cfcabb"/><circle cx="850" cy="400" r="16" fill="#cfcabb"/>`;
  const rocket = `<g transform="translate(260 ${rocketY}) rotate(18)">
      <path d="M0 -120 C 40 -80 44 20 34 70 L-34 70 C -44 20 -40 -80 0 -120 Z" fill="#fff" stroke="${INK}" stroke-width="7"/>
      <circle cx="0" cy="-30" r="18" fill="${SKY}" stroke="${INK}" stroke-width="6"/>
      <path d="M-34 30 L-64 90 L-30 70 Z M34 30 L64 90 L30 70 Z" fill="${CORAL}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M-20 74 Q0 ${150 + Math.sin(t * 30) * 20} 20 74 Z" fill="${SUN}"/>
    </g>`;
  if (t < cmp) {
    return `${bg}${rocket}
      <g transform="translate(540 1040) scale(${pop(t, a + 0.1, 0.4)})">${txt(0, 0, 'CURIOSIDADE', 110, { fill: SUN })}${txt(0, 110, '🤯', 100, { fill: '#fff', stroke: 'none', sw: 0 })}</g>`;
  }
  // comparação: barras
  const k = easeOut(prog(t, cmp + 0.3, 69.0));
  return `${bg}
    <rect x="120" y="300" width="840" height="1040" rx="50" fill="#fff8e6" stroke="${INK}" stroke-width="8" opacity="${prog(t, cmp, cmp + 0.3)}"/>
    <g opacity="${prog(t, cmp, cmp + 0.3)}">
      ${txt(540, 400, 'PODER DE PROCESSAMENTO', 46, { fill: INK, stroke: 'none', sw: 0 })}
      <!-- computador da Apollo -->
      <rect x="200" y="560" width="200" height="150" rx="14" fill="#9ca3af" stroke="${INK}" stroke-width="7"/>
      <rect x="225" y="585" width="80" height="40" rx="6" fill="#14532d"/>${txt(265, 616, '00', 32, { fill: '#4ade80', stroke: 'none', sw: 0 })}
      ${Array.from({ length: 6 }, (_, i) => `<rect x="${320 + (i % 2) * 34}" y="${585 + Math.floor(i / 2) * 36}" width="26" height="26" rx="4" fill="#e5e7eb" stroke="${INK}" stroke-width="3"/>`).join('')}
      ${txt(300, 760, 'APOLLO 11', 34, { fill: INK, stroke: 'none', sw: 0 })}${txt(300, 800, '(1969)', 28, { fill: '#6b7280', stroke: 'none', sw: 0, weight: 700 })}
      <rect x="270" y="${1260 - 18}" width="60" height="18" fill="#9ca3af" stroke="${INK}" stroke-width="5"/>
      <!-- celular -->
      ${phoneFront(760, 640, 120, 230, { screen: `<rect x="712" y="547" width="96" height="186" rx="12" fill="url(#lock)"/>` })}
      ${txt(760, 800, 'SEU CELULAR', 34, { fill: INK, stroke: 'none', sw: 0 })}
      <rect x="700" y="${1260 - 380 * k}" width="120" height="${380 * k}" fill="${SUN}" stroke="${INK}" stroke-width="6"/>
      <path d="M180 1262 H900" stroke="${INK}" stroke-width="7"/>
      ${k > 0.95 ? `<g transform="translate(760 ${860}) scale(${pop(t, 69.0)})">${txt(0, 0, 'MILHARES', 56, { fill: CORAL })}${txt(0, 52, 'DE VEZES MAIS!', 40, { fill: INK, stroke: '#fff', sw: 8 })}</g>` : ''}
      ${k < 1 ? '' : `<text x="760" y="1236" text-anchor="middle" font-size="26" font-family="Inter" font-weight="800" fill="${INK}">(fora da escala)</text>`}
    </g>`;
}

function sCTA(t) {
  const a = 71.7;
  const items = [
    ['GELADEIRA', (x, y) => `<rect x="${x - 50}" y="${y - 80}" width="100" height="160" rx="14" fill="#e0f2fe" stroke="${INK}" stroke-width="7"/><path d="M${x - 50} ${y - 20} H${x + 50}" stroke="${INK}" stroke-width="6"/><rect x="${x + 26}" y="${y - 64}" width="8" height="30" rx="4" fill="${INK}"/><rect x="${x + 26}" y="${y - 4}" width="8" height="40" rx="4" fill="${INK}"/>`],
    ['AVIÃO', (x, y) => `<g transform="rotate(-25 ${x} ${y})"><path d="M${x - 90} ${y} Q${x} ${y - 26} ${x + 90} ${y} Q${x} ${y + 26} ${x - 90} ${y} Z" fill="#fff" stroke="${INK}" stroke-width="7"/><path d="M${x - 10} ${y - 10} L${x - 40} ${y - 70} L${x + 10} ${y - 10} Z M${x - 10} ${y + 10} L${x - 40} ${y + 70} L${x + 10} ${y + 10} Z M${x - 80} ${y - 4} L${x - 98} ${y - 40} L${x - 66} ${y - 6} Z" fill="${SKY}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/></g>`],
    ['MICRO-ONDAS', (x, y) => `<rect x="${x - 85}" y="${y - 55}" width="170" height="110" rx="14" fill="#f1f5f9" stroke="${INK}" stroke-width="7"/><rect x="${x - 70}" y="${y - 40}" width="100" height="80" rx="8" fill="#1e293b"/><circle cx="${x + 55}" cy="${y - 20}" r="10" fill="${INK}"/><circle cx="${x + 55}" cy="${y + 14}" r="10" fill="${INK}"/>`],
    ['VASO SANITÁRIO', (x, y) => `<rect x="${x - 50}" y="${y - 90}" width="100" height="60" rx="10" fill="#fff" stroke="${INK}" stroke-width="7"/><path d="M${x - 70} ${y - 30} H${x + 70} Q${x + 70} ${y + 40} ${x} ${y + 50} Q${x - 70} ${y + 40} ${x - 70} ${y - 30} Z" fill="#fff" stroke="${INK}" stroke-width="7"/><rect x="${x - 30}" y="${y + 44}" width="60" height="40" fill="#fff" stroke="${INK}" stroke-width="7"/>`],
  ];
  const pos = [[230, 520], [850, 500], [230, 860], [850, 840]];
  let g = '';
  items.forEach(([name, draw], i) => {
    const k = pop(t, a + 0.3 + i * 0.22);
    if (k <= 0) return;
    const [x, y] = pos[i];
    const bob = Math.sin(t * 2.5 + i) * 10;
    g += `<g transform="translate(${x} ${y + bob}) scale(${k}) translate(${-x} ${-y})">
      <circle cx="${x}" cy="${y}" r="125" fill="#fff" stroke="${INK}" stroke-width="7" opacity="0.95"/>
      ${draw(x, y - 10)}
      ${txt(x, y + 115, name, 30, { fill: '#fff' })}
      ${txt(x + 100, y - 90, '?', 80, { fill: SUN, rot: 12 })}
    </g>`;
  });
  const follow = pop(t, 75.4);
  return `
    ${g}
    <g transform="translate(540 230) scale(${pop(t, a + 0.05)})">${txt(0, 0, 'QUAL EU ABRO', 96, { fill: '#fff' })}${txt(0, 105, 'NO PRÓXIMO?', 96, { fill: SUN })}</g>
    ${t > 74.4 ? `<g transform="translate(540 1110) scale(${pop(t, 74.4)}) rotate(-3)">
      <rect x="-300" y="-70" width="600" height="130" rx="65" fill="${INK}" transform="translate(8 10)"/>
      <rect x="-300" y="-70" width="600" height="130" rx="65" fill="${CORAL}" stroke="${INK}" stroke-width="7"/>
      ${txt(0, 20, 'COMENTA AÍ ↓', 64, { fill: '#fff', stroke: 'none', sw: 0 })}</g>` : ''}
    ${follow > 0 ? `<g transform="translate(540 1250) scale(${follow}) rotate(2)">
      <rect x="-250" y="-55" width="500" height="100" rx="50" fill="${TEAL}" stroke="${INK}" stroke-width="7"/>
      ${txt(0, 14, '+ SEGUE O PINO', 48, { fill: '#fff', stroke: 'none', sw: 0 })}</g>` : ''}`;
}

// ---------- linha do tempo ----------
export const SCENES = [
  { a: 0, b: 3.9, f: sHook, tag: null },
  { a: 3.9, b: 9.2, f: sIntro, tag: 'EP. 01 · CELULAR' },
  { a: 9.2, b: 22.5, f: sTela, tag: 'CAMADA 1 · TELA' },
  { a: 22.5, b: 31.9, f: sPixels, tag: 'CAMADA 2 · PIXELS' },
  { a: 31.9, b: 44.4, f: sBateria, tag: 'CAMADA 3 · BATERIA' },
  { a: 44.4, b: 54.6, f: sChip, tag: 'CAMADA 4 · PROCESSADOR' },
  { a: 54.6, b: 59.1, f: sCamera, tag: 'CAMADA 5 · CÂMERA' },
  { a: 59.1, b: 64.6, f: sAntena, tag: 'CAMADA 6 · ANTENAS' },
  { a: 64.6, b: 71.7, f: sLua, tag: 'CURIOSIDADE' },
  { a: 71.7, b: 99, f: sCTA, tag: 'PRÓXIMO EPISÓDIO' },
];

function background(t) {
  const off = (t * 18) % 80;
  let grid = '';
  for (let x = -80; x < W + 80; x += 80) grid += `<path d="M${x + off} 0 V${H}" stroke="${TEAL}" stroke-width="2" opacity="0.10"/>`;
  for (let y = -80; y < H + 80; y += 80) grid += `<path d="M0 ${y + off} H${W}" stroke="${TEAL}" stroke-width="2" opacity="0.10"/>`;
  return `<rect width="${W}" height="${H}" fill="url(#bg)"/>${grid}
    <circle cx="${120 + Math.sin(t * 0.5) * 30}" cy="1500" r="260" fill="${SUN}" opacity="0.12"/>
    <circle cx="${980 + Math.cos(t * 0.4) * 30}" cy="260" r="200" fill="${CORAL}" opacity="0.10"/>`;
}

function captions(t, caps, y) {
  const c = caps.find((c) => t >= c.s - 0.05 && t < c.e + 0.05);
  if (!c) return '';
  const size = 80;
  const est = c.words.reduce((a, w) => a + w.w.length * size * 0.66 + size * 0.3, 0);
  const fit = est > 940 ? ` textLength="940" lengthAdjust="spacingAndGlyphs"` : '';
  const k = pop(t, c.s, 0.18);
  const spans = c.words.map((w) => {
    const now = t >= w.s - 0.03 && t < w.e + 0.05;
    const done = t >= w.s - 0.03;
    return `<tspan fill="${now ? SUN : done ? '#fff' : '#ffffffb0'}">${w.w.toUpperCase()}</tspan>`;
  }).join(' ');
  return `<g transform="translate(540 ${y}) scale(${k})">
    <text x="0" y="0" text-anchor="middle" font-family="Inter, sans-serif" font-weight="900" font-size="${size}"
      stroke="${INK}" stroke-width="17" stroke-linejoin="round" paint-order="stroke"${fit}>${spans}</text></g>`;
}

function profLayer(t, env) {
  const fi = Math.min(env.length - 1, Math.floor(t * FPS));
  const m = Math.max(env[fi] || 0, (env[fi - 1] || 0) * 0.7);
  const mouth = clamp((m - 0.08) * 1.5);
  const blinkPh = (t + 0.7) % 3.7;
  const blink = blinkPh < 0.12 ? 1 : 0;
  // posição: grande no meio na intro e no final, pequeno no canto nas outras
  const bigIntro = t >= 3.9 && t < 7.4;
  const bigEnd = t >= 71.7;
  const kBig = bigEnd ? easeOut(prog(t, 71.7, 72.2)) : bigIntro ? easeOut(prog(t, 3.9, 4.3)) * (1 - easeOut(prog(t, 7.1, 7.5))) : 0;
  const enter = easeOut(prog(t, 0.4, 1.1));
  const endK = bigEnd ? 1 : 0;
  const x = lerp(-40, endK ? 260 : 190, kBig), y = lerp(1920 - 470 * enter + 40, endK ? 1440 : 1010, kBig) + Math.sin(t * 2.2) * 6;
  const s = lerp(1.05, endK ? 1.4 : 1.75, kBig);
  let arm = 'point';
  if (t >= 3.9 && t < 6.5) arm = 'wave';
  if (t < 1.9 || (t >= 64.6 && t < 71.7)) arm = 'rest';
  const look = kBig > 0.5 ? { x: 0, y: 0 } : t >= 64.6 && t < 66.9 ? { x: 0.3, y: -0.2 } : { x: 0.75, y: -0.55 };
  const brow = clamp(m * 1.2) * 0.6 + (t >= 64.6 && t < 66.9 ? 0.6 : 0);
  return `<g transform="translate(${x} ${y}) scale(${s})">${professor({ mouth, blink, look, brow, arm, armT: (t * 1.6) % 1 })}</g>`;
}

function topTag(t) {
  const sc = SCENES.find((s) => t >= s.a && t < s.b);
  if (!sc || !sc.tag) return '';
  const k = pop(t, sc.a + 0.1, 0.3);
  const w = sc.tag.length * 24 + 70;
  return `<g transform="translate(540 128) scale(${k})">
    <rect x="${-w / 2}" y="-40" width="${w}" height="74" rx="37" fill="${INK}"/>
    ${txt(0, 12, sc.tag, 36, { fill: '#fff', stroke: 'none', sw: 0, ls: 1 })}</g>`;
}

export function render(t, data) {
  let s = '';
  for (const sc of SCENES) s += scene(sc.f(t), t, sc.a, sc.b);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4de"/><stop offset="1" stop-color="#ffd9b0"/></linearGradient>
      <linearGradient id="lock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a59"/><stop offset="0.55" stop-color="#c2387a"/><stop offset="1" stop-color="#3b2a8f"/></linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.28"/><stop offset="0.4" stop-color="#fff" stop-opacity="0.04"/><stop offset="1" stop-color="#fff" stop-opacity="0.12"/></linearGradient>
    </defs>
    ${background(t)}
    ${s}
    ${topTag(t)}
    ${profLayer(t, data.env)}
    ${captions(t, data.caps, t >= 3.9 && t < 7.3 ? 830 : t >= 71.7 ? 1395 : 1460)}
  </svg>`;
}
