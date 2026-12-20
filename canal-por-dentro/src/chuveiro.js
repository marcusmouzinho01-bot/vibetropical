// Chuveiro elétrico em corte (vista lateral) — usado no EP. 04.
import { clamp, lerp, rnd, INK, SUN, CORAL, txt } from './engine.js';

export const WATER = '#5bb8f5', WATER_D = '#2f8fd8', HOUSING = '#fbfaf6', CUT = '#e6e0d2', STEEL = '#cbd5e1';
export const COIL = { x0: 350, x1: 730, y: 800, n: 15, tap: 7 };

const heatColor = (h) => {
  // cinza → vermelho → laranja → amarelo-claro
  if (h <= 0) return '#8b95a5';
  if (h < 0.5) { const k = h / 0.5; return `rgb(${lerp(139, 230, k) | 0},${lerp(149, 60, k) | 0},${lerp(165, 40, k) | 0})`; }
  const k = (h - 0.5) / 0.5; return `rgb(255,${lerp(60, 220, k) | 0},${lerp(40, 120, k) | 0})`;
};

// s: water(0..1) diaphragm(0..1) power(0..1) heat(0..1) mode('verao'|'inverno') broken(0..1) hi(part) outTemp(0..1)
export function shower(t, s = {}) {
  const water = s.water ?? 0, dia = s.diaphragm ?? water, power = s.power ?? (dia > 0.7 ? 1 : 0);
  const heat = s.heat ?? 0, mode = s.mode ?? 'verao', broken = s.broken ?? 0, hi = s.hi ?? null;
  const outT = s.outTemp ?? heat;
  const { x0, x1, y, n, tap } = COIL;
  const step = (x1 - x0) / (n - 1);
  const hl = (k) => (hi === k ? SUN : INK);
  const hw = (k) => (hi === k ? 12 : 7);

  // ---- água fluindo (pontinhos azuis descendo pela câmara)
  let flow = '';
  if (water > 0) for (let i = 0; i < 26; i++) {
    const ph = (t * 0.7 * (0.6 + water * 0.6) + rnd(i)) % 1;
    const x = 330 + rnd(i + 11) * 420 + Math.sin(t * 3 + i) * 8;
    const yy = lerp(640, 990, ph);
    const warm = clamp((yy - 760) / 140) * outT;
    flow += `<circle cx="${x}" cy="${yy}" r="${7 + rnd(i + 3) * 5}" fill="rgb(${lerp(91, 255, warm) | 0},${lerp(184, 150, warm) | 0},${lerp(245, 90, warm) | 0})" opacity="${0.85 * water}"/>`;
  }
  // ---- resistência
  let coil = '';
  for (let i = 0; i < n; i++) {
    const cx = x0 + i * step;
    const active = power && (mode === 'verao' || i >= tap);
    const h = active ? (mode === 'inverno' ? heat : heat * 0.62) : 0;
    if (broken > 0 && (i === 10 || i === 11)) continue;
    const glow = h > 0.3 ? `<ellipse cx="${cx}" cy="${y}" rx="22" ry="54" fill="none" stroke="${heatColor(h)}" stroke-width="18" opacity="${0.25 * h}"/>` : '';
    coil += `${glow}<ellipse cx="${cx}" cy="${y}" rx="13" ry="44" fill="none" stroke="${INK}" stroke-width="11"/>
      <ellipse cx="${cx}" cy="${y}" rx="13" ry="44" fill="none" stroke="${heatColor(h)}" stroke-width="6"/>`;
  }
  const brokenFx = broken > 0 ? (() => {
    const bx = x0 + 10.5 * step;
    let sm = '';
    for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i / 4) % 1; sm += `<circle cx="${bx + Math.sin(t * 2 + i) * 20}" cy="${y - 60 - ph * 160}" r="${18 + ph * 30}" fill="#6b7280" opacity="${0.5 * (1 - ph) * broken}"/>`; }
    return `${sm}<path d="M${bx - 18} ${y - 10} l12 -20 l-6 22 l14 -6" stroke="${SUN}" stroke-width="6" fill="none" opacity="${Math.random() > 0.4 ? broken : 0}"/>`;
  })() : '';
  // ---- jatos de água saindo
  let jets = '';
  if (water > 0) for (let i = 0; i < 9; i++) {
    const x = 330 + i * 52;
    const len = 210 * water;
    const warm = outT;
    jets += `<path d="M${x} 1010 L${x + (i - 4) * 12 * water} ${1010 + len}" stroke="rgb(${lerp(91, 255, warm) | 0},${lerp(184, 160, warm) | 0},${lerp(245, 100, warm) | 0})" stroke-width="${4 + water * 5}" stroke-linecap="round" stroke-dasharray="26 18" stroke-dashoffset="${-t * 260}" opacity="0.9"/>`;
  }
  const contactGap = (1 - power) * 26;
  const spark = power && heat < 0.15 ? `<path d="M546 486 l10 -18 l-4 20 l12 -6" stroke="${SUN}" stroke-width="6" fill="none"/>` : '';
  return `<g>
    <!-- cano de entrada -->
    <rect x="510" y="360" width="60" height="120" fill="${STEEL}" stroke="${INK}" stroke-width="7"/>
    ${water > 0 ? `<rect x="524" y="360" width="32" height="120" fill="${WATER}"/>` : ''}
    <!-- fios -->
    <path d="M760 380 Q760 450 640 480" stroke="${INK}" stroke-width="14" fill="none"/><path d="M760 380 Q760 450 640 480" stroke="${CORAL}" stroke-width="7" fill="none"/>
    <path d="M800 380 Q800 520 742 560" stroke="${INK}" stroke-width="14" fill="none"/><path d="M800 380 Q800 520 742 560" stroke="#334155" stroke-width="7" fill="none"/>
    <path d="M840 380 Q850 600 760 700" stroke="${INK}" stroke-width="14" fill="none"/><path d="M840 380 Q850 600 760 700" stroke="#22c55e" stroke-width="7" fill="none"/>
    <!-- carcaça -->
    <path d="M370 470 H710 V610 L800 640 Q820 900 780 1000 H300 Q260 900 280 640 L370 610 Z" fill="${CUT}" stroke="${hl('carcaca')}" stroke-width="${hw('carcaca')}" stroke-linejoin="round"/>
    <!-- câmara do diafragma -->
    <rect x="400" y="490" width="280" height="110" rx="14" fill="#eef6fb" stroke="${INK}" stroke-width="5"/>
    ${water > 0 ? `<rect x="404" y="${lerp(596, 560, dia)}" width="272" height="${lerp(0, 36, dia) + 2}" fill="${WATER}"/>` : ''}
    <!-- contatos -->
    <rect x="470" y="500" width="70" height="12" rx="4" fill="#d4a017" stroke="${INK}" stroke-width="4"/>
    <rect x="${560}" y="${500 + contactGap * 0}" width="70" height="12" rx="4" fill="#d4a017" stroke="${INK}" stroke-width="4"/>
    <rect x="${505}" y="${516 + contactGap}" width="90" height="12" rx="4" fill="#d4a017" stroke="${INK}" stroke-width="4"/>
    <rect x="${545}" y="${528 + contactGap}" width="12" height="${lerp(40, 22, dia)}" fill="${STEEL}" stroke="${INK}" stroke-width="3"/>
    ${spark}
    <!-- diafragma -->
    <path d="M404 ${560 + (1 - dia) * 30} Q540 ${lerp(600, 545, dia)} 676 ${560 + (1 - dia) * 30}" fill="none" stroke="${hl('diafragma')}" stroke-width="${hi === 'diafragma' ? 16 : 12}" stroke-linecap="round"/>
    <path d="M404 ${560 + (1 - dia) * 30} Q540 ${lerp(600, 545, dia)} 676 ${560 + (1 - dia) * 30}" fill="none" stroke="#1f2937" stroke-width="6" stroke-linecap="round"/>
    <!-- câmara de aquecimento -->
    <path d="M310 650 H770 Q790 880 760 980 H320 Q290 880 310 650 Z" fill="#eaf5fc" stroke="${INK}" stroke-width="6"/>
    ${water > 0 ? `<path d="M314 ${lerp(980, 655, Math.min(1, water * 1.3))} H766 Q786 880 758 976 H322 Q294 880 314 ${lerp(980, 655, Math.min(1, water * 1.3))} Z" fill="${WATER}" opacity="0.35"/>` : ''}
    ${flow}
    <!-- terminais -->
    <path d="M${x0} ${y + 44} V${y + 120} H300" stroke="${INK}" stroke-width="7" fill="none"/>
    <path d="M${x1} ${y + 44} V${y + 120} H780" stroke="${INK}" stroke-width="7" fill="none"/>
    <path d="M${x0 + tap * step} ${y - 44} V${y - 110}" stroke="${hi === 'tap' ? SUN : INK}" stroke-width="${hi === 'tap' ? 11 : 7}" fill="none"/>
    <circle cx="${x0 + tap * step}" cy="${y - 112}" r="10" fill="${hi === 'tap' ? SUN : '#d4a017'}" stroke="${INK}" stroke-width="4"/>
    <g ${hi === 'resistencia' ? `filter="url(#none)"` : ''}>${coil}</g>
    ${brokenFx}
    <!-- crivo -->
    <rect x="300" y="985" width="480" height="30" rx="12" fill="${STEEL}" stroke="${INK}" stroke-width="7"/>
    ${Array.from({ length: 9 }, (_, i) => `<circle cx="${330 + i * 52}" cy="1000" r="6" fill="${INK}"/>`).join('')}
    ${jets}
  </g>`;
}

export function knob(cx, cy, pos, t, s = 1) {
  // pos: 0 desligado, 1 verão, 2 inverno
  const ang = [-60, 0, 60][pos] ?? 0;
  const lab = (a, s2, c) => { const r = (a - 90) * Math.PI / 180; return txt(cx + Math.cos(r) * 165 * s, cy + Math.sin(r) * 165 * s + 12, s2, 36 * s, { fill: c, stroke: INK, sw: 7 }); };
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${90 * s}" fill="#fff" stroke="${INK}" stroke-width="9"/>
    <g transform="rotate(${ang} ${cx} ${cy})"><rect x="${cx - 16 * s}" y="${cy - 78 * s}" width="${32 * s}" height="${120 * s}" rx="${14 * s}" fill="${INK}"/><circle cx="${cx}" cy="${cy - 60 * s}" r="${9 * s}" fill="${SUN}"/></g>
    ${lab(-62, 'DESL', '#fff')}${lab(0, 'VERÃO', SUN)}${lab(62, 'INVERNO', CORAL)}
  </g>`;
}
