// Personagens, órgãos e efeitos visuais do EP. 06 (o que acontece quando você leva um susto).
import { clamp, lerp, prog, easeOut, pop, rnd, INK, TEAL, CORAL, SUN, txt } from './engine.js';
import { mixC } from './micro.js';

export const f1 = (v) => v.toFixed(1);
export const GOLD = '#ffcf3f', GOLD_L = '#fff2a8', NIGHT = '#1e2a52', NIGHT_L = '#3a4f8f', CALM = '#5eead4';
const SKIN = '#f2c09a', SKIN_D = '#d79b6f', PALE = '#eef0e6', HAIR = '#3b2417';

// ---------- efeitos ----------
// tremida de câmera: lista de [início, duração, força]
export function shake(t, hits) {
  let dx = 0, dy = 0, r = 0;
  for (const [a, d, k] of hits) {
    if (t < a || t > a + d) continue;
    const e = (1 - (t - a) / d) ** 2 * k;
    dx += Math.sin(t * 91) * 28 * e; dy += Math.cos(t * 77) * 22 * e; r += Math.sin(t * 63) * 1.4 * e;
  }
  return [dx, dy, r];
}
export const flash = (t, at, d = 0.35, color = '#fff', max = 0.95) => {
  const k = prog(t, at, at + d);
  if (t < at || k >= 1) return '';
  return `<rect width="1080" height="1920" fill="${color}" opacity="${((1 - k) ** 2 * max).toFixed(3)}"/>`;
};
// linhas radiais de impacto que explodem a partir de (x, y)
export function burst(x, y, t, at, o = {}) {
  const d = o.d ?? 0.6, k = prog(t, at, at + d);
  if (t < at || k >= 1) return '';
  const n = o.n ?? 18, r0 = (o.r0 ?? 60) + k * (o.grow ?? 260), L = (o.len ?? 140) * (1 - k * 0.6);
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd(i + (o.seed ?? 0)) * 0.3, l = L * (0.6 + rnd(i + 3) * 0.6);
    s += `<path d="M${f1(x + Math.cos(a) * r0)} ${f1(y + Math.sin(a) * r0)} L${f1(x + Math.cos(a) * (r0 + l))} ${f1(y + Math.sin(a) * (r0 + l))}" stroke="${o.color ?? SUN}" stroke-width="${f1((o.w ?? 12) * (1 - k))}" stroke-linecap="round"/>`;
  }
  return `<g opacity="${f1(1 - k * k)}">${s}</g>`;
}
// onda de choque (anel que cresce)
export function ring(x, y, t, at, o = {}) {
  const d = o.d ?? 0.7, k = easeOut(prog(t, at, at + d));
  if (t < at || t > at + d) return '';
  return `<circle cx="${x}" cy="${y}" r="${f1((o.r0 ?? 40) + k * (o.r ?? 380))}" fill="none" stroke="${o.color ?? '#fff'}" stroke-width="${f1((o.w ?? 16) * (1 - k) + 1)}" opacity="${f1(1 - k)}"/>`;
}
// linhas de velocidade (estilo mangá) nas bordas do quadro
export function speedLines(t, k, o = {}) {
  if (k <= 0) return '';
  const cx = o.cx ?? 540, cy = o.cy ?? 830;
  let s = '';
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2 + rnd(i + Math.floor(t * 12)) * 0.12;
    const r0 = 520 + rnd(i + Math.floor(t * 12) * 7) * 260;
    s += `<path d="M${f1(cx + Math.cos(a) * r0)} ${f1(cy + Math.sin(a) * r0)} L${f1(cx + Math.cos(a) * 1500)} ${f1(cy + Math.sin(a) * 1500)}" stroke="${o.color ?? INK}" stroke-width="${f1(4 + rnd(i) * 10)}" opacity="${f1(k * 0.55)}"/>`;
  }
  return s;
}
// brilhos (estrelinhas de 4 pontas)
export function sparkle(x, y, r, rot = 0, color = '#fff', op = 1) {
  return `<path d="M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z" fill="${color}" opacity="${f1(op)}" transform="rotate(${f1(rot)} ${x} ${y})"/>`;
}
// raio elétrico entre dois pontos
export function bolt(x1, y1, x2, y2, t, o = {}) {
  const n = o.n ?? 9, amp = o.amp ?? 26;
  let d = `M${x1} ${y1}`;
  for (let i = 1; i < n; i++) {
    const k = i / n, nx = -(y2 - y1), ny = x2 - x1, nn = Math.hypot(nx, ny) || 1;
    const j = (rnd(i + Math.floor(t * 20) * 13) - 0.5) * 2 * amp;
    d += ` L${f1(lerp(x1, x2, k) + (nx / nn) * j)} ${f1(lerp(y1, y2, k) + (ny / nn) * j)}`;
  }
  d += ` L${x2} ${y2}`;
  return `<path d="${d}" stroke="${o.glow ?? '#fff7b0'}" stroke-width="${(o.w ?? 10) * 2.4}" fill="none" stroke-linejoin="round" opacity="0.45"/>
    <path d="${d}" stroke="${o.color ?? SUN}" stroke-width="${o.w ?? 10}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
}
// pulso que viaja por um caminho poligonal (pts) — k de 0 a 1
export function travel(pts, k) {
  const seg = [];
  let L = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
  let d = clamp(k) * L;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) { const u = d / seg[i]; return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; }
    d -= seg[i];
  }
  return pts[pts.length - 1];
}
export const poly = (pts) => 'M' + pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(' L');

// ---------- coração com batimento em BPM ----------
export const beat = (t, bpm) => {
  const ph = (t * bpm / 60) % 1;
  return Math.exp(-((ph - 0.05) ** 2) / 0.0025) + 0.55 * Math.exp(-((ph - 0.22) ** 2) / 0.0025);
};
export function heart(x, y, s, t, o = {}) {
  const bpm = o.bpm ?? 70, b = 1 + (o.amp ?? 0.1) * beat(t, bpm);
  const face = o.face === false ? '' : `
    <ellipse cx="-30" cy="-22" rx="${o.scared ? 15 : 12}" ry="${o.scared ? 19 : 15}" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="30" cy="-22" rx="${o.scared ? 15 : 12}" ry="${o.scared ? 19 : 15}" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <circle cx="-30" cy="-20" r="${o.scared ? 5 : 7}" fill="${INK}"/><circle cx="30" cy="-20" r="${o.scared ? 5 : 7}" fill="${INK}"/>
    ${o.scared ? `<ellipse cx="0" cy="18" rx="13" ry="16" fill="#5b1f24" stroke="${INK}" stroke-width="5"/>` : `<path d="M-16 12 Q0 26 16 12" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>`}`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s * b).toFixed(3)})">
    <path d="M0 60 C-90 0 -110 -60 -60 -85 C-25 -102 0 -70 0 -50 C0 -70 25 -102 60 -85 C110 -60 90 0 0 60 Z" fill="${INK}" transform="translate(6 8)"/>
    <path d="M0 60 C-90 0 -110 -60 -60 -85 C-25 -102 0 -70 0 -50 C0 -70 25 -102 60 -85 C110 -60 90 0 0 60 Z" fill="${o.color ?? CORAL}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
    <ellipse cx="-50" cy="-58" rx="16" ry="9" fill="#fff" opacity="0.55" transform="rotate(-30 -50 -58)"/>${face}</g>`;
}
// linha de eletrocardiograma rolando
export function ecg(x, y, w, t, bpm, o = {}) {
  const v = 380, per = (v * 60) / bpm, amp = o.amp ?? 70;
  let d = '';
  for (let i = 0; i <= w; i += 6) {
    const ph = (((x + w - i) + t * v) % per) / per;
    let yy = 0;
    if (ph > 0.1 && ph < 0.13) yy = -((ph - 0.1) / 0.03) * amp * 0.25;
    else if (ph >= 0.16 && ph < 0.18) yy = ((ph - 0.16) / 0.02) * amp * 0.3;
    else if (ph >= 0.18 && ph < 0.2) yy = amp * 0.3 - ((ph - 0.18) / 0.02) * amp * 1.3;
    else if (ph >= 0.2 && ph < 0.225) yy = -amp + ((ph - 0.2) / 0.025) * amp * 1.25;
    else if (ph >= 0.225 && ph < 0.24) yy = amp * 0.25 * (1 - (ph - 0.225) / 0.015);
    else if (ph > 0.33 && ph < 0.42) yy = -Math.sin(((ph - 0.33) / 0.09) * Math.PI) * amp * 0.22;
    d += `${i ? 'L' : 'M'}${f1(x + i)} ${f1(y + yy)}`;
  }
  const c = o.color ?? '#4ade80';
  return `<path d="${d}" stroke="${c}" stroke-width="${(o.w ?? 7) * 2.6}" fill="none" opacity="0.25" stroke-linejoin="round"/>
    <path d="${d}" stroke="${c}" stroke-width="${o.w ?? 7}" fill="none" stroke-linejoin="round"/>`;
}
// monitor cardíaco com número de BPM
export function monitor(x, y, t, bpm, o = {}) {
  const w = o.w ?? 420, h = o.h ?? 190, c = o.color ?? '#4ade80';
  const num = Math.round(o.show ?? bpm);
  return `<g transform="translate(${x} ${y})">
    <rect x="${-w / 2 + 8}" y="${-h / 2 + 10}" width="${w}" height="${h}" rx="26" fill="${INK}"/>
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26" fill="#0b1324" stroke="${INK}" stroke-width="7"/>
    <g clip-path="url(#monClip)"><g transform="translate(${-w / 2 + 14} 0)">${ecg(0, 18, w - 170, t, bpm, { color: c, amp: h * 0.32, w: 6 })}</g></g>
    ${txt(w / 2 - 82, 10, String(num), 64, { fill: c, stroke: 'none', sw: 0 })}
    ${txt(w / 2 - 82, 50, 'BPM', 26, { fill: c, stroke: 'none', sw: 0, opacity: 0.8 })}
    <g transform="translate(${w / 2 - 82} -52) scale(${(0.32 + 0.08 * beat(t, bpm)).toFixed(3)})"><path d="M0 60 C-90 0 -110 -60 -60 -85 C-25 -102 0 -70 0 -50 C0 -70 25 -102 60 -85 C110 -60 90 0 0 60 Z" fill="${CORAL}"/></g>
  </g>`;
}

// ---------- você (o personagem que leva o susto) ----------
// o: scared 0..1, pale 0..1, sweat 0..1, look, mouth, hair (arrepiado) 0..1
export function kid(x, y, s, t, o = {}) {
  const sc = o.scared ?? 0, skin = mixC(SKIN, PALE, o.pale ?? 0), skinD = mixC(SKIN_D, '#c9cbbd', o.pale ?? 0);
  const lx = (o.look?.x ?? 0) * 6, ly = (o.look?.y ?? 0) * 5;
  const eyeR = lerp(15, 24, sc), pup = lerp(8, 5, sc);
  const hairUp = o.hair ?? sc;
  let hair = '';
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI * 0.95 + (i / 10) * Math.PI * 0.9, L = lerp(26, 70, hairUp) * (0.8 + rnd(i) * 0.4);
    const bx = Math.cos(a) * 92, by = -30 + Math.sin(a) * 92;
    hair += `<path d="M${f1(bx * 0.8)} ${f1(by * 0.8 + 6)} L${f1(bx + Math.cos(a + 0.25) * L)} ${f1(by + Math.sin(a + 0.25) * L)} L${f1(bx * 0.8 + Math.cos(a + 0.6) * 22)} ${f1(by * 0.8 + Math.sin(a + 0.6) * 22)}Z" fill="${HAIR}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
  }
  const mouth = sc > 0.5
    ? `<ellipse cx="0" cy="58" rx="${f1(lerp(14, 26, sc))}" ry="${f1(lerp(10, 32, sc))}" fill="#5b1f24" stroke="${INK}" stroke-width="6"/><ellipse cx="0" cy="${f1(72 + sc * 6)}" rx="12" ry="7" fill="#e86a6a"/>`
    : `<path d="M-26 50 Q0 ${f1(70 - (o.frown ?? 0) * 30)} 26 50" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  let sweat = '';
  if ((o.sweat ?? 0) > 0) for (let i = 0; i < 3; i++) {
    const dy = ((t * 60 + i * 37) % 90) * (o.sweat ?? 0);
    sweat += `<path d="M${-98 + i * 196 / 2.4} ${-36 + dy} q-11 20 0 26 q11 -6 0 -26Z" fill="#7dd3fc" stroke="${INK}" stroke-width="4" opacity="${f1(o.sweat)}"/>`;
  }
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">
    <path d="M-120 250 Q-120 120 0 118 Q120 120 120 250 Z" fill="${o.shirt ?? TEAL}" stroke="${INK}" stroke-width="8"/>
    <rect x="-24" y="92" width="48" height="40" fill="${skinD}" stroke="${INK}" stroke-width="6"/>
    ${hair}
    <circle cx="-96" cy="10" r="20" fill="${skin}" stroke="${INK}" stroke-width="6"/><circle cx="96" cy="10" r="20" fill="${skin}" stroke="${INK}" stroke-width="6"/>
    <ellipse cx="0" cy="0" rx="96" ry="106" fill="${skin}" stroke="${INK}" stroke-width="8"/>
    <path d="M-88 -38 Q-60 -110 0 -104 Q70 -110 90 -36 Q40 -70 -20 -58 Q-60 -52 -88 -38Z" fill="${HAIR}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M-50 ${f1(-34 - sc * 14)} l26 ${f1(-4 - sc * 6)} M24 ${f1(-38 - sc * 20)} l26 ${f1(4 + sc * 6)}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="-36" cy="4" rx="${f1(eyeR)}" ry="${f1(eyeR * 1.15)}" fill="#fff" stroke="${INK}" stroke-width="6"/>
    <ellipse cx="36" cy="4" rx="${f1(eyeR)}" ry="${f1(eyeR * 1.15)}" fill="#fff" stroke="${INK}" stroke-width="6"/>
    <circle cx="${f1(-36 + lx)}" cy="${f1(6 + ly)}" r="${f1(pup)}" fill="${INK}"/><circle cx="${f1(36 + lx)}" cy="${f1(6 + ly)}" r="${f1(pup)}" fill="${INK}"/>
    ${o.closed ? `<rect x="-60" y="-16" width="120" height="30" fill="${skin}"/><path d="M-52 6 Q-36 16 -20 6 M20 6 Q36 16 52 6" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>` : ''}
    <ellipse cx="-62" cy="38" rx="16" ry="9" fill="#f08a8a" opacity="${f1(0.45 * (1 - (o.pale ?? 0)))}"/><ellipse cx="62" cy="38" rx="16" ry="9" fill="#f08a8a" opacity="${f1(0.45 * (1 - (o.pale ?? 0)))}"/>
    ${mouth}${sweat}${o.extra ?? ''}
  </g>`;
}

// ---------- cabeça de perfil com cérebro ----------
export const HEAD = 'M175 600 L178 478 Q92 436 92 300 Q96 112 280 84 Q456 64 508 220 Q517 258 512 292 L556 352 Q562 366 544 372 L516 376 Q523 398 511 408 Q522 421 508 432 Q514 474 470 484 L402 490 L398 600 Z';
export const BRAIN = { cx: 292, cy: 226, rx: 178, ry: 120 };
export const AMY = [338, 318], THAL = [300, 262], EYE = [458, 298], EAR = [244, 330];
export function head(t, o = {}) {
  const g = o.glow ?? 0;
  let folds = '';
  for (let i = 0; i < 7; i++) {
    const yy = BRAIN.cy - 80 + i * 26, w = Math.sqrt(1 - ((yy - BRAIN.cy) / BRAIN.ry) ** 2) * BRAIN.rx * 0.82;
    let d = `M${f1(BRAIN.cx - w)} ${yy}`;
    for (let k = 1; k <= 8; k++) d += ` Q${f1(BRAIN.cx - w + (k - 0.5) * (2 * w / 8))} ${f1(yy + (k % 2 ? -16 : 16))} ${f1(BRAIN.cx - w + k * (2 * w / 8))} ${yy}`;
    folds += `<path d="${d}" stroke="#d9607f" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  }
  return `<path d="${HEAD}" fill="${INK}" transform="translate(10 12)"/>
    <path d="${HEAD}" fill="${o.skin ?? '#ffd9c2'}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M92 300 Q96 112 280 84 Q456 64 508 220 Q440 140 300 140 Q150 150 120 300 Z" fill="${HAIR}" opacity="${o.hairOp ?? 1}"/>
    <g opacity="${o.brainOp ?? 1}">
      <ellipse cx="${BRAIN.cx}" cy="${BRAIN.cy}" rx="${BRAIN.rx + 10}" ry="${BRAIN.ry + 10}" fill="${INK}" opacity="0.15"/>
      <ellipse cx="${BRAIN.cx}" cy="${BRAIN.cy}" rx="${BRAIN.rx}" ry="${BRAIN.ry}" fill="${mixC('#ffb3c6', '#ff6b81', g)}" stroke="${INK}" stroke-width="7"/>
      ${folds}
      <path d="M200 330 Q260 392 330 360 L360 400" stroke="${INK}" stroke-width="22" fill="none" stroke-linecap="round" opacity="0.3"/>
    </g>
    <ellipse cx="${EYE[0]}" cy="${EYE[1]}" rx="22" ry="17" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="${EYE[0] + 8}" cy="${EYE[1] + 1}" r="${o.pupil ?? 8}" fill="${INK}"/>
    <path d="${`M${EAR[0] - 10} ${EAR[1] - 40} Q${EAR[0] - 52} ${EAR[1] - 30} ${EAR[0] - 44} ${EAR[1] + 10} Q${EAR[0] - 34} ${EAR[1] + 44} ${EAR[0] + 2} ${EAR[1] + 34}`}" fill="${o.skin ?? '#ffd9c2'}" stroke="${INK}" stroke-width="7"/>`;
}
// amígdala (amêndoa) com carinha
export function amygdala(x, y, s, t, o = {}) {
  const al = o.alarm ?? 0, c = mixC('#ff8fab', '#ff2d55', al);
  const glow = al > 0 ? `<circle r="${f1(70 + Math.sin(t * 20) * 8)}" fill="url(#redGlow)" opacity="${f1(al)}"/>` : '';
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s}) rotate(${o.rot ?? -20})">${glow}
    <path d="M0 -46 Q34 -40 34 0 Q30 42 0 50 Q-30 42 -34 0 Q-34 -40 0 -46Z" fill="${c}" stroke="${INK}" stroke-width="6"/>
    <path d="M-10 -30 Q-4 0 -12 30" stroke="#fff" stroke-width="5" fill="none" opacity="0.5" stroke-linecap="round"/>
    ${o.face === false ? '' : `<g transform="rotate(${-(o.rot ?? -20)})"><circle cx="-11" cy="-6" r="${al > 0.5 ? 8 : 6}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="11" cy="-6" r="${al > 0.5 ? 8 : 6}" fill="#fff" stroke="${INK}" stroke-width="3"/>
      <circle cx="-11" cy="-5" r="3" fill="${INK}"/><circle cx="11" cy="-5" r="3" fill="${INK}"/>
      ${al > 0.5 ? `<path d="M-19 -18 L-4 -13 M19 -18 L4 -13" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><ellipse cx="0" cy="14" rx="8" ry="9" fill="#5b1f24"/>` : `<path d="M-8 10 Q0 16 8 10" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`}</g>`}
  </g>`;
}
// botão vermelho de alarme
export function alarmButton(x, y, s, press, t, o = {}) {
  const d = press * 22;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-150" y="40" width="300" height="70" rx="20" fill="#4b5563" stroke="${INK}" stroke-width="8"/>
    ${txt(0, 90, o.text ?? 'ALARME', 34, { fill: '#fff', stroke: 'none', sw: 0, ls: 3 })}
    <ellipse cx="0" cy="40" rx="118" ry="34" fill="#7f1d1d" stroke="${INK}" stroke-width="8"/>
    <path d="M-104 ${40 - 34 + d} L-104 40 A104 30 0 0 0 104 40 L104 ${40 - 34 + d}Z" fill="#b91c1c" stroke="${INK}" stroke-width="8"/>
    <ellipse cx="0" cy="${6 + d}" rx="104" ry="30" fill="${press > 0.5 ? '#ff4d4d' : '#ef4444'}" stroke="${INK}" stroke-width="8"/>
    <ellipse cx="-36" cy="${-2 + d}" rx="34" ry="10" fill="#fff" opacity="0.5"/>
  </g>`;
}
// sirene giratória
export function siren(x, y, s, t, on) {
  const a = t * 9;
  const beam = on ? `<path d="M0 0 L${f1(Math.cos(a) * 700)} ${f1(Math.sin(a) * 220 - 160)} L${f1(Math.cos(a + 0.35) * 700)} ${f1(Math.sin(a + 0.35) * 220 - 160)}Z" fill="#ff3b3b" opacity="0.25"/>` : '';
  return `<g transform="translate(${x} ${y}) scale(${s})">${beam}
    <rect x="-70" y="10" width="140" height="34" rx="8" fill="#374151" stroke="${INK}" stroke-width="7"/>
    <path d="M-56 12 L-50 -60 Q0 -96 50 -60 L56 12Z" fill="${on && Math.sin(t * 18) > 0 ? '#ff4040' : '#b91c1c'}" stroke="${INK}" stroke-width="7"/>
    <path d="M-30 -50 Q-20 -70 0 -74" stroke="#fff" stroke-width="7" fill="none" opacity="0.6" stroke-linecap="round"/></g>`;
}

// ---------- corpo em raio-x (coordenadas locais, centro no peito) ----------
export const B = {
  spine: [[0, -320], [0, -200], [0, 0], [0, 150]],
  adrenL: [-66, 70], adrenR: [66, 70], kidL: [-66, 112], kidR: [66, 112],
  heart: [28, -110], lungL: [-78, -150], lungR: [78, -150], liver: [-58, -14], stomach: [62, 4],
  brain: [0, -432],
};
// vasos: caminhos que saem do coração
export const VESSELS = [
  [[28, -110], [0, -250], [0, -330], [0, -420]],
  [[28, -110], [-120, -230], [-200, -170], [-250, 40], [-270, 150]],
  [[28, -110], [120, -230], [200, -170], [250, 40], [270, 150]],
  [[28, -110], [0, 40], [-60, 200], [-75, 420], [-80, 560]],
  [[28, -110], [0, 40], [60, 200], [75, 420], [80, 560]],
  [[28, -110], [-60, -10], [-60, 60]],
  [[28, -110], [60, 0], [66, 60]],
];
export function body(t, o = {}) {
  const hi = o.hi ?? {}, sk = o.skin ?? '#ffe3cf';
  const organ = (k, d, fill) => `<path d="${d}" fill="${fill}" stroke="${hi[k] ? SUN : INK}" stroke-width="${hi[k] ? 11 : 6}" stroke-linejoin="round" opacity="${f1(o.organOp?.[k] ?? 1)}"/>`;
  const vessels = VESSELS.map((v) => `<path d="${poly(v)}" stroke="#d9364f" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${o.vessels ?? 0.55}"/>`).join('');
  const nerve = o.nerve ?? 0;
  return `<g>
    <g stroke="${INK}" stroke-width="88" stroke-linecap="round" fill="none"><path d="M-172 -250 L-245 40 L-272 160"/><path d="M172 -250 L245 40 L272 160"/><path d="M-72 220 L-80 560"/><path d="M72 220 L80 560"/></g>
    <g stroke="${sk}" stroke-width="72" stroke-linecap="round" fill="none"><path d="M-172 -250 L-245 40 L-272 160"/><path d="M172 -250 L245 40 L272 160"/><path d="M-72 220 L-80 560"/><path d="M72 220 L80 560"/></g>
    <rect x="-40" y="-350" width="80" height="70" fill="${sk}" stroke="${INK}" stroke-width="8"/>
    <path d="M-150 -292 Q0 -322 150 -292 Q204 -272 208 -200 L192 118 Q150 206 100 232 L-100 232 Q-150 206 -192 118 L-208 -200 Q-204 -272 -150 -292Z" fill="${sk}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
    <circle cx="0" cy="-432" r="98" fill="${sk}" stroke="${INK}" stroke-width="9"/>
    <path d="M-92 -460 Q-70 -540 0 -534 Q76 -540 94 -456 Q50 -500 -10 -490 Q-60 -486 -92 -460Z" fill="${HAIR}"/>
    <ellipse cx="0" cy="-446" rx="62" ry="46" fill="#ffb3c6" stroke="${hi.brain ? SUN : INK}" stroke-width="${hi.brain ? 9 : 5}" opacity="${o.organOp?.brain ?? 0.9}"/>
    ${vessels}
    ${organ('lungL', 'M-30 -250 Q-120 -250 -140 -140 Q-150 -60 -110 -40 Q-60 -40 -36 -80 Z', '#f9a8c0')}
    ${organ('lungR', 'M30 -250 Q120 -250 140 -140 Q150 -60 110 -40 Q60 -40 36 -80 Z', '#f9a8c0')}
    ${organ('liver', 'M-150 -30 Q-80 -60 30 -34 Q40 10 -20 30 Q-110 50 -150 20 Z', '#a8432f')}
    ${organ('stomach', 'M40 -24 Q120 -40 130 20 Q128 70 70 70 Q40 66 50 40 Q86 36 80 10 Q60 0 40 10Z', '#f4a6a0')}
    ${organ('kidL', 'M-96 112 Q-96 74 -66 76 Q-40 80 -44 98 Q-54 110 -44 126 Q-40 146 -68 148 Q-96 146 -96 112Z', '#b5485a')}
    ${organ('kidR', 'M96 112 Q96 74 66 76 Q40 80 44 98 Q54 110 44 126 Q40 146 68 148 Q96 146 96 112Z', '#b5485a')}
    ${organ('adrenL', 'M-92 78 L-68 46 L-46 78 Q-68 70 -92 78Z', '#fcd34d')}
    ${organ('adrenR', 'M92 78 L68 46 L46 78 Q68 70 92 78Z', '#fcd34d')}
    <path d="${poly(B.spine)}" stroke="${nerve > 0 ? SUN : '#fde68a'}" stroke-width="${nerve > 0 ? 14 : 10}" fill="none" stroke-linecap="round" opacity="0.85"/>
    <path d="M0 -40 L-60 64 M0 -40 L60 64" stroke="#fde68a" stroke-width="7" fill="none" opacity="0.7"/>
    ${heart(B.heart[0], B.heart[1], 0.42, t, { bpm: o.bpm ?? 70, face: false, amp: 0.16 })}
  </g>`;
}
// partículas de adrenalina (douradas) espalhando pelos vasos
export function adrenFlow(t, k, o = {}) {
  if (k <= 0) return '';
  let s = '';
  const n = o.n ?? 8;
  VESSELS.forEach((v, j) => {
    for (let i = 0; i < n; i++) {
      const ph = ((t * (0.35 + rnd(i + j * 9) * 0.2) + i / n) % 1);
      if (ph > k) continue;
      const [x, y] = travel(v, ph);
      s += molecule(x, y, 0.16 + rnd(i * 3 + j) * 0.06, t * 2 + i, { glow: false });
    }
  });
  return s;
}

// molécula de adrenalina estilizada (anel + cauda) com brilho
export function molecule(x, y, s, rot, o = {}) {
  let ring6 = '';
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; ring6 += `${i ? 'L' : 'M'}${f1(Math.cos(a) * 40)} ${f1(Math.sin(a) * 40)}`; }
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s}) rotate(${f1(rot * 20)})">
    ${o.glow === false ? '' : '<circle r="110" fill="url(#goldGlow)"/>'}
    <path d="${ring6}Z" fill="${GOLD}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M40 0 L80 -24 L118 0 L156 -22" stroke="${INK}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="-62" cy="-36" r="17" fill="${CORAL}" stroke="${INK}" stroke-width="7"/><circle cx="-62" cy="36" r="17" fill="${CORAL}" stroke="${INK}" stroke-width="7"/>
    <circle cx="80" cy="-50" r="15" fill="${CORAL}" stroke="${INK}" stroke-width="7"/><circle cx="162" cy="-22" r="17" fill="#60a5fa" stroke="${INK}" stroke-width="7"/>
    <path d="M-40 -23 L-48 -28 M-40 23 L-48 28 M80 -24 L80 -36" stroke="${INK}" stroke-width="8"/>
  </g>`;
}
// mascote da adrenalina: gota dourada com raio e capa
export function adrenHero(x, y, s, t, o = {}) {
  const b = Math.sin(t * 8) * 6;
  return `<g transform="translate(${f1(x)} ${f1(y + b)}) scale(${s})">
    <circle r="220" fill="url(#goldGlow)"/>
    <path d="M-60 -10 Q-170 60 -150 170 Q-80 120 -40 60Z" fill="${CORAL}" stroke="${INK}" stroke-width="8"/>
    <path d="M60 -10 Q170 60 150 170 Q80 120 40 60Z" fill="${CORAL}" stroke="${INK}" stroke-width="8"/>
    <path d="M0 -150 Q90 -30 90 40 Q90 120 0 124 Q-90 120 -90 40 Q-90 -30 0 -150Z" fill="${INK}" transform="translate(8 10)"/>
    <path d="M0 -150 Q90 -30 90 40 Q90 120 0 124 Q-90 120 -90 40 Q-90 -30 0 -150Z" fill="${GOLD}" stroke="${INK}" stroke-width="9"/>
    <path d="M-40 -40 Q-60 0 -54 40" stroke="#fff" stroke-width="12" fill="none" opacity="0.6" stroke-linecap="round"/>
    <path d="M14 -6 L-18 52 L8 52 L-8 100 L34 36 L8 36 L26 -6Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round" opacity="0.95"/>
    <ellipse cx="-34" cy="0" rx="16" ry="20" fill="#fff" stroke="${INK}" stroke-width="6"/><ellipse cx="34" cy="0" rx="16" ry="20" fill="#fff" stroke="${INK}" stroke-width="6"/>
    <circle cx="-30" cy="2" r="8" fill="${INK}"/><circle cx="38" cy="2" r="8" fill="${INK}"/>
    <path d="M-54 -26 L-16 -20 M54 -26 L16 -20" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <path d="M-26 46 Q0 64 26 46" stroke="${INK}" stroke-width="7" fill="${'#5b1f24'}" stroke-linecap="round"/>
  </g>`;
}

// ---------- olho grande ----------
export function bigEye(x, y, s, t, pupil, o = {}) {
  let veins = '';
  for (let i = 0; i < 6; i++) {
    const a = rnd(i + 4) * Math.PI * 2, r0 = 250, r1 = 175 + rnd(i) * 30;
    veins += `<path d="M${f1(Math.cos(a) * r0)} ${f1(Math.sin(a) * r0 * 0.62)} Q${f1(Math.cos(a + 0.15) * (r0 + r1) / 2)} ${f1(Math.sin(a + 0.15) * (r0 + r1) / 2 * 0.62)} ${f1(Math.cos(a) * r1)} ${f1(Math.sin(a) * r1 * 0.62)}" stroke="#f87171" stroke-width="4" fill="none" opacity="0.6"/>`;
  }
  let iris = '';
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    iris += `<path d="M${f1(Math.cos(a) * (pupil + 6))} ${f1(Math.sin(a) * (pupil + 6))} L${f1(Math.cos(a) * 128)} ${f1(Math.sin(a) * 128)}" stroke="#0b4f4a" stroke-width="4" opacity="0.5"/>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <clipPath id="eyeClip"><path d="M-300 0 Q0 -250 300 0 Q0 250 -300 0Z"/></clipPath>
    <path d="M-300 0 Q0 -250 300 0 Q0 250 -300 0Z" fill="#fff" stroke="${INK}" stroke-width="12"/>
    <g clip-path="url(#eyeClip)">${veins}
      <circle r="140" fill="url(#iris)" stroke="${INK}" stroke-width="8"/>${iris}
      <circle r="${f1(pupil)}" fill="#0a0a14"/>
      <ellipse cx="-50" cy="-56" rx="34" ry="22" fill="#fff" opacity="0.85" transform="rotate(-30 -50 -56)"/>
      <circle cx="48" cy="40" r="12" fill="#fff" opacity="0.6"/>
    </g>
    <path d="M-300 0 Q0 -250 300 0" stroke="${INK}" stroke-width="16" fill="none"/>
    ${[...Array(9)].map((_, i) => { const u = (i + 1) / 10, px = lerp(-300, 300, u), py = -250 * 2 * u * (1 - u) * 1.0; return `<path d="M${f1(px)} ${f1(py)} l${f1((u - 0.5) * 30)} -38" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`; }).join('')}
  </g>`;
}

// ---------- fígado e açúcar ----------
export function liver(x, y, s, t, o = {}) {
  const sq = 1 + 0.04 * Math.sin(t * 10) * (o.squeeze ?? 0);
  return `<g transform="translate(${x} ${y}) scale(${f1(s * sq)} ${f1(s / sq)})">
    <path d="M-250 -30 Q-170 -140 40 -110 Q210 -90 250 -20 Q240 40 120 70 Q-60 120 -200 80 Q-270 40 -250 -30Z" fill="${INK}" transform="translate(10 12)"/>
    <path d="M-250 -30 Q-170 -140 40 -110 Q210 -90 250 -20 Q240 40 120 70 Q-60 120 -200 80 Q-270 40 -250 -30Z" fill="#a8432f" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M-180 -60 Q-100 -110 20 -96" stroke="#e07a5f" stroke-width="16" fill="none" stroke-linecap="round" opacity="0.6"/>
    <ellipse cx="-50" cy="-14" rx="20" ry="24" fill="#fff" stroke="${INK}" stroke-width="6"/><ellipse cx="30" cy="-14" rx="20" ry="24" fill="#fff" stroke="${INK}" stroke-width="6"/>
    <circle cx="-46" cy="-10" r="9" fill="${INK}"/><circle cx="34" cy="-10" r="9" fill="${INK}"/>
    <path d="M-30 36 Q-10 52 10 36" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>
  </g>`;
}
export function sugar(x, y, s, rot) {
  let d = '';
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; d += `${i ? 'L' : 'M'}${f1(Math.cos(a) * 30)} ${f1(Math.sin(a) * 30)}`; }
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s)}) rotate(${f1(rot)})"><path d="${d}Z" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M-12 -8 L6 -18" stroke="#93c5fd" stroke-width="6" stroke-linecap="round"/></g>`;
}
export function gauge(x, y, s, k, label) {
  const a = lerp(-Math.PI * 0.85, -Math.PI * 0.15, clamp(k));
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-120 0 A120 120 0 0 1 120 0Z" fill="#fff" stroke="${INK}" stroke-width="9"/>
    <path d="M-96 -10 A100 100 0 0 1 -40 -86" stroke="#ef4444" stroke-width="20" fill="none"/>
    <path d="M40 -86 A100 100 0 0 1 96 -10" stroke="#22c55e" stroke-width="20" fill="none"/>
    <path d="M0 0 L${f1(Math.cos(a) * 92)} ${f1(Math.sin(a) * 92)}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <circle r="16" fill="${INK}"/>
    ${txt(-88, 40, 'V', 34, { fill: INK, stroke: 'none', sw: 0 })}${txt(88, 40, 'C', 34, { fill: INK, stroke: 'none', sw: 0 })}
    ${label ? txt(0, 44, label, 30, { fill: INK, stroke: 'none', sw: 0 }) : ''}</g>`;
}

// ---------- braço com músculo ----------
export function arm(x, y, s, t, flex, o = {}) {
  const bulge = lerp(1, 1.5, flex), a = lerp(0, -80, flex);
  const glow = o.glow ?? 0;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${glow > 0 ? `<ellipse cx="-20" cy="-10" rx="${f1(190 * bulge)}" ry="${f1(130 * bulge)}" fill="url(#redGlow)" opacity="${f1(glow)}"/>` : ''}
    <path d="M-260 30 L-10 20" stroke="${INK}" stroke-width="150" stroke-linecap="round"/>
    <path d="M-260 30 L-10 20" stroke="#f2c09a" stroke-width="130" stroke-linecap="round"/>
    <g transform="translate(-10 20) rotate(${f1(a)})"><path d="M0 0 L240 0" stroke="${INK}" stroke-width="130" stroke-linecap="round"/><path d="M0 0 L240 0" stroke="#f2c09a" stroke-width="110" stroke-linecap="round"/>
      <circle cx="270" cy="0" r="72" fill="#f2c09a" stroke="${INK}" stroke-width="10"/>
      <path d="M232 -36 Q260 -60 296 -40 M240 0 H300 M236 34 Q266 50 296 34" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/></g>
    <path d="M-220 ${f1(-30)} Q-120 ${f1(-30 - 90 * bulge)} -30 ${f1(-30)}" fill="${mixC('#ef8d8d', '#ff4d4d', glow)}" stroke="${INK}" stroke-width="9"/>
    <path d="M-180 ${f1(-48)} Q-130 ${f1(-48 - 50 * bulge)} -80 ${f1(-48)}" stroke="#fff" stroke-width="8" fill="none" opacity="0.6" stroke-linecap="round"/>
  </g>`;
}

// ---------- estômago ----------
export function stomach(x, y, s, t, o = {}) {
  const fr = o.frost ?? 0;
  let ice = '';
  for (let i = 0; i < 6; i++) {
    const k = clamp(fr * 2 - i * 0.2);
    if (k <= 0) continue;
    ice += `<g transform="translate(${f1(-110 + rnd(i) * 200)} ${f1(-60 + rnd(i + 5) * 140)}) scale(${f1(k)}) rotate(${f1(rnd(i) * 40)})"><rect x="-26" y="-26" width="52" height="52" rx="10" fill="#bae6fd" stroke="${INK}" stroke-width="5" opacity="0.9"/><path d="M-14 -14 L6 -14" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`;
  }
  const wob = o.churn ? Math.sin(t * 14) * 0.04 * o.churn : 0;
  return `<g transform="translate(${x} ${y}) scale(${f1(s * (1 + wob))} ${f1(s * (1 - wob))})">
    <path d="M-40 -200 Q-60 -150 -110 -110 Q-200 -20 -150 110 Q-90 220 60 170 Q190 120 190 0 Q180 -80 120 -80 Q60 -80 40 -130 Q30 -170 40 -200Z" fill="${INK}" transform="translate(10 12)"/>
    <path d="M-40 -200 Q-60 -150 -110 -110 Q-200 -20 -150 110 Q-90 220 60 170 Q190 120 190 0 Q180 -80 120 -80 Q60 -80 40 -130 Q30 -170 40 -200Z" fill="${mixC('#f4a6a0', '#bfdbfe', fr * 0.6)}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
    ${ice}
    <ellipse cx="-50" cy="10" rx="20" ry="24" fill="#fff" stroke="${INK}" stroke-width="6"/><ellipse cx="30" cy="10" rx="20" ry="24" fill="#fff" stroke="${INK}" stroke-width="6"/>
    <circle cx="-48" cy="16" r="9" fill="${INK}"/><circle cx="32" cy="16" r="9" fill="${INK}"/>
    ${o.zz ? `<path d="M-40 70 Q-10 60 20 70" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>` : `<path d="M-34 66 Q-10 86 14 66" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>`}
  </g>`;
}

// ---------- pele com pelos (arrepio) ----------
export function skinHairs(t, k) {
  let s = `<rect x="70" y="380" width="940" height="900" fill="#f2c09a"/>`;
  for (let i = 0; i < 6; i++) s += `<path d="M70 ${430 + i * 160} Q540 ${400 + i * 160 + Math.sin(i) * 40} 1010 ${440 + i * 160}" stroke="#e7ad82" stroke-width="6" fill="none"/>`;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
    const x = 150 + c * 160 + (r % 2) * 80 + rnd(r * 9 + c) * 30, y = 470 + r * 150 + rnd(r + c * 3) * 30;
    const bump = 18 + 26 * k, ang = lerp(68, 4 + (rnd(r + c) - 0.5) * 16, k);
    const L = 110 + rnd(c * 5 + r) * 40;
    s += `<ellipse cx="${f1(x)}" cy="${f1(y + 6)}" rx="${f1(bump * 1.25)}" ry="${f1(bump * 0.8)}" fill="#d79b6f" opacity="${f1(0.3 + k * 0.5)}"/>
      <ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(bump * 1.15)}" ry="${f1(bump * 0.7)}" fill="#f5cba8" stroke="${INK}" stroke-width="${f1(2 + k * 3)}" opacity="${f1(0.4 + k * 0.6)}"/>
      <path d="M${f1(x)} ${f1(y)} L${f1(x + Math.sin(ang * Math.PI / 180) * L)} ${f1(y - Math.cos(ang * Math.PI / 180) * L)}" stroke="${HAIR}" stroke-width="7" stroke-linecap="round"/>`;
  }
  return s;
}

// ---------- contorno peludo (para gato e ancestral) ----------
export function fuzz(cx, cy, rx, ry, n, amp, t, seed = 0) {
  let d = '';
  for (let i = 0; i <= n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 1 : 1 + amp * (0.7 + rnd(i + seed) * 0.6);
    d += `${i ? 'L' : 'M'}${f1(cx + Math.cos(a) * rx * r + Math.sin(t * 6 + i) * 1.5)} ${f1(cy + Math.sin(a) * ry * r)}`;
  }
  return d + 'Z';
}
export function cat(x, y, s, t, puff) {
  const bodyY = lerp(0, -40, puff), rx = lerp(150, 175, puff), ry = lerp(80, 120, puff), fa = lerp(0.05, 0.42, puff), fn = 26;
  const tail = puff > 0.5
    ? `<path d="${fuzz(205, -120, 34, 110, 14, 0.7, t, 7)}" fill="#3f3f46" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`
    : `<path d="M140 ${bodyY - 10} Q230 -40 200 -150" stroke="${INK}" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M140 ${bodyY - 10} Q230 -40 200 -150" stroke="#3f3f46" stroke-width="22" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${tail}
    ${[-100, -50, 60, 110].map((lx) => `<path d="M${lx} ${bodyY + 30} L${lx + (lx < 0 ? -10 : 10) * puff} 140" stroke="${INK}" stroke-width="40" stroke-linecap="round"/><path d="M${lx} ${bodyY + 30} L${lx + (lx < 0 ? -10 : 10) * puff} 140" stroke="#3f3f46" stroke-width="26" stroke-linecap="round"/>`).join('')}
    <path d="${fuzz(0, bodyY - 10 * puff, rx, ry, fn, fa, t, 1)}" fill="#3f3f46" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    <g transform="translate(-170 ${f1(bodyY - 70 - puff * 20)})">
      <path d="M-60 -40 L-50 -110 L-10 -62Z M60 -40 L50 -110 L10 -62Z" fill="#3f3f46" stroke="${INK}" stroke-width="7" stroke-linejoin="round" transform="rotate(${f1(puff * -20)})"/>
      <path d="${fuzz(0, 0, 78, 70, 16, fa * 0.6, t, 3)}" fill="#3f3f46" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
      <ellipse cx="-28" cy="-6" rx="${f1(lerp(14, 20, puff))}" ry="${f1(lerp(16, 22, puff))}" fill="#facc15" stroke="${INK}" stroke-width="5"/><ellipse cx="28" cy="-6" rx="${f1(lerp(14, 20, puff))}" ry="${f1(lerp(16, 22, puff))}" fill="#facc15" stroke="${INK}" stroke-width="5"/>
      <ellipse cx="-28" cy="-6" rx="${f1(lerp(4, 9, puff))}" ry="14" fill="${INK}"/><ellipse cx="28" cy="-6" rx="${f1(lerp(4, 9, puff))}" ry="14" fill="${INK}"/>
      <path d="M-8 18 L8 18 L0 28Z" fill="#f9a8d4"/>
      ${puff > 0.5 ? `<path d="M-26 40 Q0 24 26 40 L18 54 L0 46 L-18 54Z" fill="#7f1d1d" stroke="${INK}" stroke-width="5"/><path d="M-16 40 l4 12 M16 40 l-4 12" stroke="#fff" stroke-width="5"/>` : `<path d="M-16 36 Q-8 44 0 36 Q8 44 16 36" stroke="${INK}" stroke-width="5" fill="none"/>`}
      <path d="M-40 20 L-100 10 M-40 30 L-100 40 M40 20 L100 10 M40 30 L100 40" stroke="#e5e7eb" stroke-width="4"/>
    </g>
  </g>`;
}
// ancestral peludo (primata) visto de frente
export function ancestor(x, y, s, t, puff) {
  const r = lerp(1, 1.3, puff), fa = lerp(0.12, 0.45, puff);
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-120 40 L-200 230 M120 40 L200 230" stroke="${INK}" stroke-width="64" stroke-linecap="round"/><path d="M-120 40 L-200 230 M120 40 L200 230" stroke="#8a5a3b" stroke-width="48" stroke-linecap="round"/>
    <path d="${fuzz(0, 80, 150 * r, 170 * r, 30, fa, t, 2)}" fill="#8a5a3b" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    <ellipse cx="0" cy="120" rx="80" ry="100" fill="#c9a27c" stroke="${INK}" stroke-width="6"/>
    <path d="${fuzz(0, -150, 110 * r, 100 * r, 22, fa, t, 4)}" fill="#8a5a3b" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    <ellipse cx="0" cy="-130" rx="72" ry="66" fill="#c9a27c" stroke="${INK}" stroke-width="6"/>
    <circle cx="-26" cy="-150" r="13" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="26" cy="-150" r="13" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <circle cx="-24" cy="-148" r="6" fill="${INK}"/><circle cx="28" cy="-148" r="6" fill="${INK}"/>
    <path d="M-50 -172 L-8 -166 M50 -172 L8 -166" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="0" cy="-110" rx="22" ry="12" fill="#6b4226"/>
    <path d="M-30 -84 Q0 ${f1(-64 - puff * 14)} 30 -84" stroke="${INK}" stroke-width="6" fill="${puff > 0.5 ? '#5b1f24' : 'none'}"/>
  </g>`;
}

// ---------- pulmões ----------
export function lungs(x, y, s, t, o = {}) {
  const open = o.open ?? 0, br = o.breath ?? 0, sc = 1 + br * 0.06;
  const w = lerp(9, 20, open);
  const tree = (side) => {
    const m = side;
    return `<path d="M0 -150 L0 -40 M0 -40 Q${m * 40} 0 ${m * 90} 20 M${m * 50} 4 L${m * 70} 90 M${m * 90} 20 L${m * 150} -30 M${m * 90} 20 L${m * 150} 90 M${m * 70} 90 L${m * 60} 170 M${m * 70} 90 L${m * 130} 160 M${m * 150} -30 L${m * 170} -100 M${m * 150} 90 L${m * 200} 120"`;
  };
  return `<g transform="translate(${x} ${y}) scale(${f1(s * sc)})">
    <path d="M-30 -110 Q-190 -150 -230 30 Q-250 200 -90 210 Q-40 200 -30 120Z" fill="${INK}" transform="translate(10 12)"/>
    <path d="M30 -110 Q190 -150 230 30 Q250 200 90 210 Q40 200 30 120Z" fill="${INK}" transform="translate(10 12)"/>
    <path d="M-30 -110 Q-190 -150 -230 30 Q-250 200 -90 210 Q-40 200 -30 120Z" fill="#f9a8c0" stroke="${INK}" stroke-width="9"/>
    <path d="M30 -110 Q190 -150 230 30 Q250 200 90 210 Q40 200 30 120Z" fill="#f9a8c0" stroke="${INK}" stroke-width="9"/>
    <rect x="-20" y="-240" width="40" height="110" rx="14" fill="#fbcfe8" stroke="${INK}" stroke-width="8"/>
    <g fill="none" stroke-linecap="round">
      ${tree(-1)} stroke="${INK}" stroke-width="${f1(w + 8)}"/>${tree(1)} stroke="${INK}" stroke-width="${f1(w + 8)}"/>
      ${tree(-1)} stroke="#fde2ea" stroke-width="${f1(w)}"/>${tree(1)} stroke="#fde2ea" stroke-width="${f1(w)}"/>
    </g>
  </g>`;
}
export function o2(x, y, s) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s)})"><circle r="34" fill="#7dd3fc" stroke="${INK}" stroke-width="6"/><circle cx="-10" cy="-12" r="8" fill="#fff" opacity="0.7"/>${txt(0, 12, 'O₂', 30, { fill: INK, stroke: 'none', sw: 0 })}</g>`;
}

// ---------- sala (cena calma) ----------
export function room(t, o = {}) {
  const dark = o.dark ?? 1;
  const clockA = (t * 6) % 360;
  return `<rect x="70" y="380" width="940" height="900" fill="${mixC('#ffe8cc', NIGHT, dark)}"/>
    <rect x="70" y="1060" width="940" height="220" fill="${mixC('#e0b98f', '#151d3b', dark)}"/>
    <rect x="130" y="450" width="250" height="300" rx="10" fill="${mixC('#bae6fd', '#0b1026', dark)}" stroke="${INK}" stroke-width="10"/>
    <path d="M255 450 V750 M130 600 H380" stroke="${INK}" stroke-width="8"/>
    <circle cx="320" cy="520" r="34" fill="#fef3c7" opacity="${f1(0.4 + dark * 0.6)}"/><circle cx="334" cy="510" r="30" fill="${mixC('#bae6fd', '#0b1026', dark)}" opacity="${f1(dark)}"/>
    ${[0, 1, 2, 3].map((i) => sparkle(160 + rnd(i) * 200, 470 + rnd(i + 3) * 120, 8, t * 30, '#fff', dark * (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))))).join('')}
    <g transform="translate(820 540)"><circle r="78" fill="#fff8e7" stroke="${INK}" stroke-width="9"/>
      ${[...Array(12)].map((_, i) => `<path d="M${f1(Math.cos(i * Math.PI / 6) * 60)} ${f1(Math.sin(i * Math.PI / 6) * 60)} L${f1(Math.cos(i * Math.PI / 6) * 68)} ${f1(Math.sin(i * Math.PI / 6) * 68)}" stroke="${INK}" stroke-width="5"/>`).join('')}
      <path d="M0 0 L0 -44" stroke="${INK}" stroke-width="9" stroke-linecap="round" transform="rotate(${f1(-60 + t * 0.5)})"/>
      <path d="M0 0 L0 -58" stroke="${CORAL}" stroke-width="5" stroke-linecap="round" transform="rotate(${f1(Math.floor(clockA / 6) * 6)})"/><circle r="8" fill="${INK}"/></g>
    <g transform="translate(860 840)"><path d="M-10 220 L10 220 L6 0 L-6 0Z" fill="#374151"/><path d="M-80 0 L80 0 L50 -110 L-50 -110Z" fill="${mixC('#fcd34d', '#fbbf24', dark)}" stroke="${INK}" stroke-width="8"/>
      <ellipse cx="0" cy="40" rx="${f1(220 * dark)}" ry="${f1(140 * dark)}" fill="url(#lampGlow)" opacity="${f1(dark)}"/></g>
    <path d="M150 1100 Q150 960 260 960 L720 960 Q790 960 790 1100 L790 1180 L150 1180Z" fill="${mixC('#ef5a4c', '#5b2a4a', dark * 0.8)}" stroke="${INK}" stroke-width="10"/>
    <rect x="200" y="1010" width="540" height="110" rx="30" fill="${mixC('#f87171', '#6b3358', dark * 0.8)}" stroke="${INK}" stroke-width="8"/>`;
}
// fantasma de lençol (o amigo que dá o susto)
export function ghost(x, y, s, t, o = {}) {
  const w = Math.sin(t * 7) * 10;
  return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${f1(o.rot ?? 0)})">
    <path d="M-150 220 Q-170 -10 -120 -120 Q-60 -230 40 -210 Q150 -190 160 -40 Q170 90 150 220 L110 ${f1(190 + w)} L70 225 L30 ${f1(190 - w)} L-10 225 L-50 ${f1(190 + w)} L-90 225 L-120 ${f1(195 - w)}Z" fill="${INK}" transform="translate(12 14)"/>
    <path d="M-150 220 Q-170 -10 -120 -120 Q-60 -230 40 -210 Q150 -190 160 -40 Q170 90 150 220 L110 ${f1(190 + w)} L70 225 L30 ${f1(190 - w)} L-10 225 L-50 ${f1(190 + w)} L-90 225 L-120 ${f1(195 - w)}Z" fill="#fff" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
    <ellipse cx="-50" cy="-70" rx="28" ry="40" fill="${INK}"/><ellipse cx="50" cy="-70" rx="28" ry="40" fill="${INK}"/>
    <ellipse cx="0" cy="40" rx="${f1(o.mouth ? 60 : 30)}" ry="${f1(o.mouth ? 70 : 30)}" fill="${INK}"/>
    <path d="M-170 0 Q-240 -40 -250 -110 M170 0 Q240 -40 250 -110" stroke="${INK}" stroke-width="20" fill="none" stroke-linecap="round" opacity="${o.arms ?? 1}"/>
    <path d="M-170 0 Q-240 -40 -250 -110 M170 0 Q240 -40 250 -110" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity="${o.arms ?? 1}"/>
  </g>`;
}

// ---------- chave liga/desliga de modo ----------
export function modeSwitch(x, y, s, k, t, o = {}) {
  const on = clamp(k), c = mixC(o.c0 ?? '#22c55e', o.c1 ?? '#ef4444', on);
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-210" y="-70" width="420" height="140" rx="70" fill="${INK}" transform="translate(8 10)"/>
    <rect x="-210" y="-70" width="420" height="140" rx="70" fill="${c}" stroke="${INK}" stroke-width="9"/>
    ${txt(lerp(60, -60, on), 16, on > 0.5 ? (o.t1 ?? 'ALERTA') : (o.t0 ?? 'NORMAL'), 44, { fill: '#fff', stroke: 'none', sw: 0 })}
    <circle cx="${f1(lerp(-140, 140, on))}" cy="0" r="56" fill="#fff" stroke="${INK}" stroke-width="8"/>
  </g>`;
}
// relógio/cronômetro
export function stopwatch(x, y, s, a, o = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-24" y="-150" width="48" height="40" rx="10" fill="#9ca3af" stroke="${INK}" stroke-width="7"/>
    <circle r="120" fill="${INK}" transform="translate(8 10)"/><circle r="120" fill="#fff" stroke="${INK}" stroke-width="10"/>
    ${[...Array(12)].map((_, i) => `<path d="M${f1(Math.cos(i * Math.PI / 6) * 92)} ${f1(Math.sin(i * Math.PI / 6) * 92)} L${f1(Math.cos(i * Math.PI / 6) * 106)} ${f1(Math.sin(i * Math.PI / 6) * 106)}" stroke="${INK}" stroke-width="7"/>`).join('')}
    <path d="M0 0 L0 -86" stroke="${o.color ?? CORAL}" stroke-width="10" stroke-linecap="round" transform="rotate(${f1(a)})"/><circle r="12" fill="${INK}"/></g>`;
}

export const SUSTO_DEFS = `
  <radialGradient id="goldGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff3a0" stop-opacity="0.9"/><stop offset="1" stop-color="#ffcf3f" stop-opacity="0"/></radialGradient>
  <radialGradient id="redGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff3b3b" stop-opacity="0.75"/><stop offset="1" stop-color="#ff3b3b" stop-opacity="0"/></radialGradient>
  <radialGradient id="blueGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#5eead4" stop-opacity="0.75"/><stop offset="1" stop-color="#5eead4" stop-opacity="0"/></radialGradient>
  <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fde68a" stop-opacity="0.55"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>
  <radialGradient id="redVig" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stop-color="#ff1f3d" stop-opacity="0"/><stop offset="1" stop-color="#ff1f3d" stop-opacity="0.85"/></radialGradient>
  <radialGradient id="blueVig" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stop-color="#2dd4bf" stop-opacity="0"/><stop offset="1" stop-color="#0ea5e9" stop-opacity="0.6"/></radialGradient>
  <radialGradient id="darkVig" cx="0.5" cy="0.45" r="0.7"><stop offset="0.35" stop-color="#05081a" stop-opacity="0"/><stop offset="1" stop-color="#05081a" stop-opacity="0.8"/></radialGradient>
  <radialGradient id="iris" cx="0.5" cy="0.5" r="0.5"><stop offset="0.3" stop-color="#2dd4bf"/><stop offset="1" stop-color="#0f766e"/></radialGradient>
  <radialGradient id="redBg" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="#ff6b6b"/><stop offset="1" stop-color="#7f1d1d"/></radialGradient>
  <radialGradient id="goldBg" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="#fff1a8"/><stop offset="1" stop-color="#f59e0b"/></radialGradient>
  <radialGradient id="tealBg" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="#ccfbf1"/><stop offset="1" stop-color="#0d9488"/></radialGradient>
  <radialGradient id="nightBg" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="#3a4f8f"/><stop offset="1" stop-color="#0b1026"/></radialGradient>
  <clipPath id="monClip"><rect x="-196" y="-90" width="250" height="180"/></clipPath>`;
