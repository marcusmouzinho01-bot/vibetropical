// Motor compartilhado dos episódios: utilidades, fundo, legendas, professor e montagem do quadro.
import { professor, PALETTE as P } from './professor.js';
export { P };

export const W = 1080, H = 1920, FPS = 30;

// ---------- utilidades ----------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const easeOut = (k) => 1 - Math.pow(1 - k, 3);
export const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const back = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const pop = (t, at, d = 0.35) => back(prog(t, at, at + d));
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const INK = P.line;
export const TEAL = '#0f766e', CORAL = '#ef5a4c', SUN = '#f5b82e', SKY = '#3b82f6', CREAM = '#fff4de';

export function txt(x, y, s, size, o = {}) {
  const { fill = '#fff', stroke = INK, sw = size * 0.16, anchor = 'middle', weight = 900, ls = 0, opacity = 1, rot = 0 } = o;
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Inter, 'Inter Display', sans-serif" font-weight="${weight}"
    font-size="${size}" letter-spacing="${ls}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"
    paint-order="stroke" opacity="${opacity}" transform="rotate(${rot} ${x} ${y})">${s}</text>`;
}
export function label(x, y, s, t, at, o = {}) {
  // etiqueta em pílula que "pula" na tela
  const k = pop(t, at);
  if (k <= 0) return '';
  const size = o.size ?? 46;
  const w = s.length * size * 0.68 + 60;
  const bg = o.bg ?? SUN, fg = o.fg ?? INK;
  return `<g transform="translate(${x} ${y}) scale(${k}) rotate(${o.rot ?? -2})">
    <rect x="${-w / 2}" y="${-size * 0.95}" width="${w}" height="${size * 1.55}" rx="${size * 0.5}" fill="${INK}" transform="translate(7 8)"/>
    <rect x="${-w / 2}" y="${-size * 0.95}" width="${w}" height="${size * 1.55}" rx="${size * 0.5}" fill="${bg}" stroke="${INK}" stroke-width="6"/>
    ${txt(0, size * 0.2, s, size, { fill: fg, stroke: 'none', sw: 0 })}
  </g>`;
}
export const scene = (inner, t, a, b) => {
  // entrada com zoom/fade e saída rápida
  if (t < a - 0.01 || t > b + 0.3) return '';
  const kin = easeOut(prog(t, a, a + 0.35));
  const kout = prog(t, b, b + 0.25);
  const s = lerp(0.9, 1, kin) * lerp(1, 1.08, kout);
  const op = kin * (1 - kout);
  return `<g opacity="${op}" transform="translate(540 820) scale(${s}) translate(-540 -820)">${inner}</g>`;
};

// ---------- peças do celular ----------
export function phoneFront(cx, cy, w, h, o = {}) {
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

function profLayer(t, env, cfg) {
  const fi = Math.min(env.length - 1, Math.floor(t * FPS));
  const m = Math.max(env[fi] || 0, (env[fi - 1] || 0) * 0.7);
  const mouth = clamp((m - 0.08) * 1.5);
  const blinkPh = (t + 0.7) % 3.7;
  const blink = blinkPh < 0.12 ? 1 : 0;
  // posição: grande no meio na intro e no final, pequeno no canto nas outras
  const [i0, i1] = cfg.intro, c0 = cfg.cta;
  const bigIntro = t >= i0 && t < i1 + 0.1;
  const bigEnd = t >= c0;
  const kBig = bigEnd ? easeOut(prog(t, c0, c0 + 0.5)) : bigIntro ? easeOut(prog(t, i0, i0 + 0.4)) * (1 - easeOut(prog(t, i1 - 0.2, i1 + 0.2))) : 0;
  const enter = easeOut(prog(t, 0.4, 1.1));
  const endK = bigEnd ? 1 : 0;
  const x = lerp(-40, endK ? 260 : 190, kBig), y = lerp(1920 - 470 * enter + 40, endK ? 1440 : 1010, kBig) + Math.sin(t * 2.2) * 6;
  const s = lerp(1.05, endK ? 1.4 : 1.75, kBig);
  let arm = 'point';
  if (t >= i0 && t < i0 + 2.6) arm = 'wave';
  const inR = (rs) => rs.some(([a, b]) => t >= a && t < b);
  if (t < 1.9 || inR(cfg.rest)) arm = 'rest';
  const surprised = inR(cfg.surprise);
  const look = kBig > 0.5 ? { x: 0, y: 0 } : surprised ? { x: 0.3, y: -0.2 } : { x: 0.75, y: -0.55 };
  const brow = clamp(m * 1.2) * 0.6 + (surprised ? 0.6 : 0);
  return `<g transform="translate(${x} ${y}) scale(${s})">${professor({ mouth, blink, look, brow, arm, armT: (t * 1.6) % 1 })}</g>`;
}

function topTag(t, SCENES) {
  const sc = SCENES.find((s) => t >= s.a && t < s.b);
  if (!sc || !sc.tag) return '';
  const k = pop(t, sc.a + 0.1, 0.3);
  const w = sc.tag.length * 24 + 70;
  return `<g transform="translate(540 128) scale(${k})">
    <rect x="${-w / 2}" y="-40" width="${w}" height="74" rx="37" fill="${INK}"/>
    ${txt(0, 12, sc.tag, 36, { fill: '#fff', stroke: 'none', sw: 0, ls: 1 })}</g>`;
}

export const makeRender = (SCENES, cfg) => (t, data) => {
  let s = '';
  for (const sc of SCENES) s += scene(sc.f(t), t, sc.a, sc.b);
  // efeitos globais opcionais: cfg.fx(t) → { shake: [dx, dy, rot], over: svg por cima das cenas }
  const fx = cfg.fx ? cfg.fx(t) : null;
  if (fx?.shake) { const [dx, dy, r] = fx.shake; s = `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)}) rotate(${r.toFixed(2)} 540 830)">${s}</g>`; }
  if (fx?.over) s += fx.over;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4de"/><stop offset="1" stop-color="#ffd9b0"/></linearGradient>
      <linearGradient id="lock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a59"/><stop offset="0.55" stop-color="#c2387a"/><stop offset="1" stop-color="#3b2a8f"/></linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.28"/><stop offset="0.4" stop-color="#fff" stop-opacity="0.04"/><stop offset="1" stop-color="#fff" stop-opacity="0.12"/></linearGradient>
      ${cfg.defs ?? ''}
    </defs>
    ${background(t)}
    ${s}
    ${topTag(t, SCENES)}
    ${profLayer(t, data.env, cfg)}
    ${captions(t, data.caps, t >= cfg.intro[0] && t < cfg.intro[1] ? 830 : t >= cfg.cta ? 1395 : 1460)}
  </svg>`;
};
