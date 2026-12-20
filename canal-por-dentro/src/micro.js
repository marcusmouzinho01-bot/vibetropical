// Personagens e cenários microscópicos do EP. 05 (bactéria, neutrófilo, macrófago, hemácias).
import { rnd, INK, txt } from './engine.js';

export const LIME = '#a3e635', LIME_D = '#4d7c0f', LIME_L = '#d9f99d';
export const PEARL = '#f3eeff', LILAC = '#8b5cf6', LILAC_L = '#c4b5fd';
export const CYAN = '#22d3ee', ENZ = '#fb923c', ENZ_D = '#c2410c';
export const RBC = '#e23b4a', RBC_D = '#b8263a';

// painel "microscópio" onde acontece a ação
export const X0 = 70, Y0 = 380, PW = 940, PH = 900, CX = 540, CY = 830;

const f1 = (v) => v.toFixed(1);
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mixC = (a, b, k) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
// "lóbulo" (pseudópode) numa direção a, com intensidade k
export const lobe = (a, k, w = 0.38) => (th) => 1 + k * Math.exp(-(angDiff(th, a) ** 2) / (2 * w * w));

export function blobPath(cx, cy, r, t, o = {}) {
  const n = o.n ?? 28, amp = o.amp ?? 0.05, sp = o.sp ?? 1.5, seed = o.seed ?? 0, sx = o.sx ?? 1, sy = o.sy ?? 1;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const th = (i / n) * Math.PI * 2;
    let rr = r * (1 + amp * Math.sin(3 * th + t * sp + seed) + amp * 0.6 * Math.sin(5 * th - t * sp * 1.3 + seed * 2));
    if (o.f) rr *= o.f(th);
    pts.push([cx + Math.cos(th) * rr * sx, cy + Math.sin(th) * rr * sy]);
  }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[0], pts[1]);
  let d = `M${f1(m0[0])} ${f1(m0[1])}`;
  for (let i = 1; i <= n; i++) {
    const p = pts[i % n], m = mid(p, pts[(i + 1) % n]);
    d += ` Q${f1(p[0])} ${f1(p[1])} ${f1(m[0])} ${f1(m[1])}`;
  }
  return d + 'Z';
}

// ---------- bactéria (bacilo com flagelos e pili) ----------
export function bacterium(x, y, s, t, o = {}) {
  const rot = o.rot ?? 0, fear = o.fear ?? 0, op = o.op ?? 1, decay = o.decay ?? 0, flag = o.flag ?? 1, sp = o.speed ?? 1;
  const body = mixC(LIME, '#8b8f5e', decay), dark = mixC(LIME_D, '#5b5d3d', decay);
  let fl = '';
  if (flag > 0) for (const j of [-1, 0, 1]) {
    let d = `M-86 ${j * 16}`;
    for (let k = 1; k <= 26; k++) d += ` L${-86 - k * 7} ${f1(j * 16 + j * k * 1.6 + Math.sin(k * 0.5 - t * 13 * sp + j * 2) * 11 * Math.min(1, k / 6))}`;
    fl += `<path d="${d}" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round" opacity="${flag}"/>`;
  }
  let pili = '';
  for (let i = 0; i < 18; i++) {
    const th = (i / 18) * Math.PI * 2 + 0.17;
    const px = Math.cos(th) * 90, py = Math.sin(th) * 38, L = 12 + fear * 12 + Math.sin(t * 9 + i) * 2;
    const nx = Math.cos(th), ny = Math.sin(th) * 2.2, nn = Math.hypot(nx, ny);
    pili += `<path d="M${f1(px)} ${f1(py)} l${f1((nx / nn) * L)} ${f1((ny / nn) * L)}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  }
  let cracks = '';
  if (decay > 0.15) cracks = `<path d="M-40 -38 l10 22 l-12 14 l14 20 M30 38 l-8 -20 l14 -12 l-6 -22 M70 -30 l-14 18" stroke="${INK}" stroke-width="4" fill="none" opacity="${Math.min(1, (decay - 0.15) * 2)}"/>`;
  let face = '';
  if (o.face !== false) {
    const er = 12 + fear * 3, pr = 6 - fear * 2.5;
    const look = o.look ?? 0;
    face = `<ellipse cx="40" cy="-9" rx="${er}" ry="${er + 1}" fill="#fff" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="66" cy="-9" rx="${er}" ry="${er + 1}" fill="#fff" stroke="${INK}" stroke-width="4"/>
      <circle cx="${42 + look * 4}" cy="-8" r="${pr}" fill="${INK}"/><circle cx="${68 + look * 4}" cy="-8" r="${pr}" fill="${INK}"/>
      ${fear > 0.5
        ? `<ellipse cx="54" cy="17" rx="8" ry="10" fill="#3f1d1d" stroke="${INK}" stroke-width="3"/>`
        : `<path d="M28 -22 L52 -16 M80 -22 L58 -16" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
           <path d="M34 10 Q54 26 76 8" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`}`;
  }
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${s})" opacity="${op}">
    ${fl}${pili}
    <rect x="-92" y="-40" width="184" height="80" rx="40" fill="${body}" stroke="${INK}" stroke-width="7"/>
    <rect x="-72" y="-28" width="110" height="13" rx="6.5" fill="${LIME_L}" opacity="${0.8 - decay * 0.6}"/>
    <path d="M-60 10 q12 -18 24 0 t24 0 t24 -4" stroke="${dark}" stroke-width="4" fill="none" opacity="0.7"/>
    ${cracks}${face}
  </g>`;
}

// ---------- neutrófilo (núcleo multilobado, grânulos, membrana ondulada) ----------
export function neutrophil(x, y, r, t, o = {}) {
  const seed = o.seed ?? 1, sx = o.sx ?? 1, sy = o.sy ?? 1;
  const body = blobPath(x, y, r, t, { amp: 0.045, f: o.f, seed, sx, sy, n: 32 });
  let gran = '';
  for (let i = 0; i < 24; i++) {
    const a = rnd(i + seed * 31) * Math.PI * 2, d = Math.sqrt(rnd(i * 3 + seed)) * r * 0.78;
    gran += `<circle cx="${f1(x + Math.cos(a) * d * sx)}" cy="${f1(y + Math.sin(a) * d * sy)}" r="${f1(r * 0.028)}" fill="${LILAC_L}"/>`;
  }
  const L = [[-0.44, 0.16], [-0.22, 0.38], [0.08, 0.44], [0.34, 0.3]].map(([a, b]) => [x + a * r * sx, y + b * r * sy]);
  const nuc = `<path d="M${L.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(' L')}" stroke="${LILAC}" stroke-width="${f1(r * 0.05)}" fill="none" opacity="0.55"/>
    ${L.map((p, i) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * (0.15 + (i % 2) * 0.02))}" fill="${LILAC}" opacity="0.5"/>`).join('')}`;
  let face = '';
  if (o.face !== false) {
    const ex = r * 0.2 * sx, ey = y - r * 0.26 * sy, rx = r * 0.12, ry = r * 0.15;
    const lx = (o.look?.x ?? 0.3) * r * 0.05, ly = (o.look?.y ?? 0) * r * 0.05;
    const closed = o.closed ?? false;
    face = closed
      ? `<path d="M${f1(x - ex - rx)} ${f1(ey)} q${f1(rx)} ${f1(ry * 0.8)} ${f1(rx * 2)} 0 M${f1(x + ex - rx)} ${f1(ey)} q${f1(rx)} ${f1(ry * 0.8)} ${f1(rx * 2)} 0" stroke="${INK}" stroke-width="${f1(r * 0.03)}" fill="none" stroke-linecap="round"/>`
      : `<ellipse cx="${f1(x - ex)}" cy="${f1(ey)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#fff" stroke="${INK}" stroke-width="${f1(r * 0.03)}"/>
         <ellipse cx="${f1(x + ex)}" cy="${f1(ey)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#fff" stroke="${INK}" stroke-width="${f1(r * 0.03)}"/>
         <circle cx="${f1(x - ex + lx)}" cy="${f1(ey + ly)}" r="${f1(r * 0.06)}" fill="${INK}"/><circle cx="${f1(x + ex + lx)}" cy="${f1(ey + ly)}" r="${f1(r * 0.06)}" fill="${INK}"/>
         <circle cx="${f1(x - ex + lx - r * 0.02)}" cy="${f1(ey + ly - r * 0.025)}" r="${f1(r * 0.02)}" fill="#fff"/><circle cx="${f1(x + ex + lx - r * 0.02)}" cy="${f1(ey + ly - r * 0.025)}" r="${f1(r * 0.02)}" fill="#fff"/>`;
    face += `<path d="M${f1(x - ex - rx)} ${f1(ey - ry * 1.35)} L${f1(x - ex + rx)} ${f1(ey - ry * 1.05)} M${f1(x + ex + rx)} ${f1(ey - ry * 1.35)} L${f1(x + ex - rx)} ${f1(ey - ry * 1.05)}" stroke="${INK}" stroke-width="${f1(r * 0.035)}" stroke-linecap="round"/>
      <path d="M${f1(x - r * 0.1)} ${f1(y - r * 0.02)} q${f1(r * 0.1)} ${f1(r * 0.07)} ${f1(r * 0.2)} 0" stroke="${INK}" stroke-width="${f1(r * 0.03)}" fill="none" stroke-linecap="round"/>`;
  }
  return `<g opacity="${o.op ?? 1}">
    <path d="${body}" fill="url(#pearl)" stroke="${INK}" stroke-width="${f1(Math.max(5, r * 0.03))}"/>
    <path d="${blobPath(x, y, r * 0.9, t + 0.8, { amp: 0.06, f: o.f, seed: seed + 2, sx, sy, n: 32 })}" fill="none" stroke="${LILAC_L}" stroke-width="${f1(r * 0.02)}" opacity="0.8"/>
    ${gran}${nuc}${o.inner ?? ''}${face}
  </g>`;
}

// braços de membrana (pseudópodes) que contornam um ponto (bx,by) até se fecharem (k=1)
export function engulfArms(nx, ny, nr, bx, by, R, k, w) {
  const arc = (sgn) => {
    let d = `M${f1(nx + nr * 0.8)} ${f1(by + sgn * nr * 0.3)} Q${f1(bx - R * 1.1)} ${f1(by + sgn * R * 0.9)} ${f1(bx - R)} ${f1(by)}`;
    const steps = 24, sweep = Math.PI * k;
    let p = '';
    for (let i = 0; i <= steps; i++) {
      const th = Math.PI - sweep * (i / steps);
      p += ` L${f1(bx + Math.cos(th) * R)} ${f1(by - sgn * Math.sin(th) * R)}`;
    }
    return d + p;
  };
  const top = arc(1), bot = arc(-1);
  return [top, bot].map((d) => `<path d="${d}" stroke="${INK}" stroke-width="${w + 14}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('')
    + [top, bot].map((d) => `<path d="${d}" stroke="${PEARL}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
}

// ---------- hemácia ----------
export function rbc(x, y, r, rot = 0, sx = 1) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${f1(sx)} 1)">
    <circle r="${r}" fill="${RBC}" stroke="${INK}" stroke-width="5"/>
    <circle r="${f1(r * 0.52)}" fill="${RBC_D}"/>
    <ellipse cx="${f1(-r * 0.35)}" cy="${f1(-r * 0.45)}" rx="${f1(r * 0.28)}" ry="${f1(r * 0.12)}" fill="#fff" opacity="0.35"/>
  </g>`;
}

// ---------- macrófago (sentinela) ----------
export function macrophage(x, y, r, t, o = {}) {
  const awake = o.awake ?? 1, reach = o.reach ?? null;
  const base = (th) => 1 + 0.26 * Math.pow(Math.max(0, Math.sin(5 * th + 1.3)), 3) + 0.16 * Math.pow(Math.max(0, Math.sin(7 * th + 4)), 4);
  const f = reach ? (th) => base(th) * lobe(reach.a, reach.k, 0.3)(th) : base;
  const er = r * 0.12, ery = er * (0.12 + 0.88 * awake), ey = y - r * 0.18;
  const vac = [[0.3, 0.3, 0.1], [-0.35, 0.35, 0.08], [0.45, -0.25, 0.07]].map(([a, b, c]) => `<circle cx="${f1(x + a * r)}" cy="${f1(y + b * r)}" r="${f1(c * r)}" fill="#f6b989" opacity="0.8"/>`).join('');
  return `<g>
    <path d="${blobPath(x, y, r, t, { amp: 0.035, f, n: 56, sp: 1 })}" fill="#ffd7b0" stroke="${INK}" stroke-width="8"/>
    <ellipse cx="${f1(x + r * 0.05)}" cy="${f1(y + r * 0.32)}" rx="${f1(r * 0.3)}" ry="${f1(r * 0.17)}" fill="#e08a4f" opacity="0.5"/>
    ${vac}
    <ellipse cx="${f1(x - r * 0.2)}" cy="${f1(ey)}" rx="${f1(er)}" ry="${f1(ery)}" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="${f1(x + r * 0.2)}" cy="${f1(ey)}" rx="${f1(er)}" ry="${f1(ery)}" fill="#fff" stroke="${INK}" stroke-width="5"/>
    ${awake > 0.35 ? `<circle cx="${f1(x - r * 0.2 + (o.lookX ?? 0) * er * 0.4)}" cy="${f1(ey)}" r="${f1(er * 0.45)}" fill="${INK}"/><circle cx="${f1(x + r * 0.2 + (o.lookX ?? 0) * er * 0.4)}" cy="${f1(ey)}" r="${f1(er * 0.45)}" fill="${INK}"/>` : ''}
    <path d="M${f1(x - r * 0.08)} ${f1(y + r * 0.02)} q${f1(r * 0.08)} ${f1(awake > 0.9 && o.shock ? r * 0.12 : r * 0.04)} ${f1(r * 0.16)} 0" stroke="${INK}" stroke-width="5" fill="${o.shock ? '#5b1f24' : 'none'}" stroke-linecap="round"/>
  </g>`;
}

// ---------- vírus (só para comparação: "não é isto") ----------
export function virusIcon(x, y, r, cross = 0) {
  let sp = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    sp += `<path d="M${f1(x + Math.cos(a) * r)} ${f1(y + Math.sin(a) * r)} L${f1(x + Math.cos(a) * r * 1.4)} ${f1(y + Math.sin(a) * r * 1.4)}" stroke="${INK}" stroke-width="5"/>
      <circle cx="${f1(x + Math.cos(a) * r * 1.45)}" cy="${f1(y + Math.sin(a) * r * 1.45)}" r="${f1(r * 0.13)}" fill="#f472b6" stroke="${INK}" stroke-width="4"/>`;
  }
  const X = cross > 0 ? `<g opacity="${cross}"><path d="M${x - r * 1.5} ${y - r * 1.5} L${x + r * 1.5} ${y + r * 1.5} M${x + r * 1.5} ${y - r * 1.5} L${x - r * 1.5} ${y + r * 1.5}" stroke="#fff" stroke-width="30" stroke-linecap="round"/>
    <path d="M${x - r * 1.5} ${y - r * 1.5} L${x + r * 1.5} ${y + r * 1.5} M${x + r * 1.5} ${y - r * 1.5} L${x - r * 1.5} ${y + r * 1.5}" stroke="#ef4444" stroke-width="18" stroke-linecap="round"/></g>` : '';
  return `<g>${sp}<circle cx="${x}" cy="${y}" r="${r}" fill="#c084fc" stroke="${INK}" stroke-width="6"/>
    <circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.15}" fill="#a855f7"/><circle cx="${x + r * 0.25}" cy="${y + r * 0.3}" r="${r * 0.12}" fill="#a855f7"/>${X}</g>`;
}

// ---------- painel do microscópio ----------
export function scope(inner, t, o = {}) {
  let parts = '';
  const n = o.particles ?? 24;
  for (let i = 0; i < n; i++) {
    const px = X0 + rnd(i) * PW + Math.sin(t * 0.4 + i) * 24;
    const py = Y0 + ((rnd(i + 50) * PH + t * 14 * (0.4 + rnd(i + 9))) % PH);
    parts += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(3 + rnd(i + 3) * 6)}" fill="#fff" opacity="${(0.12 + rnd(i + 7) * 0.2).toFixed(2)}"/>`;
  }
  return `<rect x="${X0 + 12}" y="${Y0 + 16}" width="${PW}" height="${PH}" rx="54" fill="${INK}"/>
    <g clip-path="url(#scopeClip)">
      <rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" fill="${o.bg ?? 'url(#tissue)'}"/>
      ${inner}${parts}
      <rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" fill="url(#vig)" opacity="${o.vig ?? 1}"/>
    </g>
    <rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" rx="54" fill="none" stroke="${o.stroke ?? INK}" stroke-width="10"/>
    ${o.scale ? `<g transform="translate(${X0 + PW - 60} ${Y0 + PH - 50})"><path d="M-120 0 H0" stroke="#fff" stroke-width="8"/><path d="M-120 -12 V12 M0 -12 V12" stroke="#fff" stroke-width="6"/>${txt(-60, -22, o.scale, 30, { fill: '#fff', sw: 8 })}</g>` : ''}`;
}

export const MICRO_DEFS = `
  <clipPath id="scopeClip"><rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" rx="54"/></clipPath>
  <radialGradient id="tissue" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="#ffc2cd"/><stop offset="1" stop-color="#d95577"/></radialGradient>
  <radialGradient id="deep" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="#b4365c"/><stop offset="1" stop-color="#3d0c24"/></radialGradient>
  <linearGradient id="plasma" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd2ae"/><stop offset="1" stop-color="#ff9e8a"/></linearGradient>
  <radialGradient id="cyto" cx="0.5" cy="0.5" r="0.75"><stop offset="0" stop-color="#fbf8ff"/><stop offset="1" stop-color="#cdbcff"/></radialGradient>
  <radialGradient id="pearl" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="#ffffff"/><stop offset="0.7" stop-color="#efe8ff"/><stop offset="1" stop-color="#d8ccff"/></radialGradient>
  <radialGradient id="vig" cx="0.5" cy="0.5" r="0.72"><stop offset="0.6" stop-color="#2a0616" stop-opacity="0"/><stop offset="1" stop-color="#2a0616" stop-opacity="0.55"/></radialGradient>
  <radialGradient id="glowC" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${CYAN}" stop-opacity="0.75"/><stop offset="1" stop-color="${CYAN}" stop-opacity="0"/></radialGradient>
  <radialGradient id="glowG" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fde68a" stop-opacity="0.9"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>
  <radialGradient id="glowL" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${LIME}" stop-opacity="0.6"/><stop offset="1" stop-color="${LIME}" stop-opacity="0"/></radialGradient>`;
