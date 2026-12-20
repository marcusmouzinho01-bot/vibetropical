// EP. 02 — Como funciona o micro-ondas por dentro.
import { clamp, lerp, prog, easeOut, easeInOut, pop, rnd, INK, TEAL, CORAL, SUN, SKY, txt, label, makeRender, P } from './engine.js';

const STEEL = '#cbd5e1', STEEL_D = '#94a3b8', BODY = '#f1ede4', HOT = '#ff5a3c', COLD = '#4aa8ff';

// ---------- desenho do micro-ondas (vista frontal) ----------
export function microwave(cx, cy, w, h, o = {}) {
  const x0 = cx - w / 2, y0 = cy - h / 2;
  const doorW = w * 0.7;
  const on = o.on ?? 0;
  const timer = o.timer ?? '0:30';
  let mesh = '';
  for (let i = 0; i < 18; i++) for (let j = 0; j < 9; j++)
    mesh += `<circle cx="${x0 + 60 + i * (doorW - 90) / 17}" cy="${y0 + 60 + j * (h - 120) / 8}" r="3.2" fill="${INK}" opacity="0.35"/>`;
  return `<g>
    <rect x="${x0 + 14}" y="${y0 + 20}" width="${w}" height="${h}" rx="34" fill="${INK}" opacity="0.28"/>
    <rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="34" fill="${BODY}" stroke="${INK}" stroke-width="9"/>
    <rect x="${x0 + 34}" y="${y0 + 34}" width="${doorW - 30}" height="${h - 68}" rx="20" fill="${on > 0 ? `rgb(${lerp(40, 255, on) | 0},${lerp(40, 200, on) | 0},${lerp(60, 90, on) | 0})` : '#2b2838'}" stroke="${INK}" stroke-width="7"/>
    ${o.inside ?? ''}
    ${mesh}
    <rect x="${x0 + 34}" y="${y0 + 34}" width="${doorW - 30}" height="${h - 68}" rx="20" fill="#fff" opacity="0.08"/>
    <rect x="${x0 + doorW + 20}" y="${y0 + 40}" width="${w - doorW - 54}" height="60" rx="10" fill="#14532d" stroke="${INK}" stroke-width="5"/>
    ${txt(x0 + doorW + 20 + (w - doorW - 54) / 2, y0 + 84, timer, 38, { fill: '#4ade80', stroke: 'none', sw: 0, weight: 800 })}
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${x0 + doorW + 30 + (i % 2) * ((w - doorW - 74) / 2 + 4)}" y="${y0 + 130 + Math.floor(i / 2) * 52}" width="${(w - doorW - 74) / 2 - 4}" height="38" rx="8" fill="#fff" stroke="${INK}" stroke-width="4"/>`).join('')}
    <circle cx="${x0 + doorW + 20 + (w - doorW - 54) / 2}" cy="${y0 + h - 70}" r="34" fill="#fff" stroke="${INK}" stroke-width="6"/>
    <rect x="${x0 + doorW - 14}" y="${y0 + 60}" width="16" height="${h - 120}" rx="8" fill="${STEEL_D}" stroke="${INK}" stroke-width="4"/>
  </g>`;
}
export const bowl = (cx, cy, s = 1, steam = 0, t = 0) => `<g transform="translate(${cx} ${cy}) scale(${s})">
  ${steam > 0 ? [-30, 0, 30].map((dx, i) => `<path d="M${dx} -70 q 14 -24 0 -48 q -14 -24 0 -48" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="${steam * (0.5 + 0.5 * Math.sin(t * 4 + i))}" transform="translate(0 ${-((t * 30 + i * 20) % 30)})"/>`).join('') : ''}
  <ellipse cx="0" cy="-40" rx="88" ry="22" fill="#e0742c" stroke="${INK}" stroke-width="6"/>
  <path d="M-92 -40 Q-86 40 0 44 Q86 40 92 -40 Z" fill="#fff" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
  <path d="M-70 -10 Q0 6 70 -10" fill="none" stroke="${CORAL}" stroke-width="7"/>
</g>`;
const wavePath = (x1, y1, x2, y2, amp, waves, ph = 0) => {
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const d = (i / 60) * L, a = Math.sin((i / 60) * waves * Math.PI * 2 - ph) * amp;
    pts.push(`${(x1 + ux * d - uy * a).toFixed(1)},${(y1 + uy * d + ux * a).toFixed(1)}`);
  }
  return 'M' + pts.join(' L');
};

// ---------- cenas ----------
function sHook(t) {
  const on = 0.5 + 0.5 * Math.sin(t * 3);
  const sec = Math.max(0, 30 - Math.floor(t * 4));
  const stamp = pop(t, 1.9, 0.3);
  return `
    ${microwave(540, 860, 860, 540, { on: on * 0.8, timer: `0:${String(sec).padStart(2, '0')}`, inside: bowl(330, 960, 1.1, 1, t) })}
    <g transform="translate(540 300) scale(${pop(t, 0.1, 0.4)})">${txt(0, 0, 'NÃO É DO JEITO', 96, { fill: '#fff' })}${txt(0, 110, 'QUE VOCÊ PENSA', 96, { fill: SUN })}</g>
    ${stamp > 0 ? `<g transform="translate(560 1260) scale(${stamp}) rotate(-8)"><rect x="-280" y="-70" width="560" height="120" rx="20" fill="none" stroke="${CORAL}" stroke-width="12"/>${txt(0, 18, 'MITO DESFEITO', 64, { fill: CORAL, stroke: 'none', sw: 0 })}</g>` : ''}`;
}

function sIntro(t) {
  const split = 7.2;
  if (t < split) {
    const k = pop(t, 3.3, 0.5);
    return `<g transform="translate(540 420) scale(${k}) rotate(-3)">
        <rect x="-430" y="-150" width="860" height="300" rx="40" fill="${INK}" transform="translate(10 12)"/>
        <rect x="-430" y="-150" width="860" height="300" rx="40" fill="${TEAL}" stroke="${INK}" stroke-width="8"/>
        ${txt(0, -62, 'COMO FUNCIONA', 62, { fill: '#fff', stroke: 'none', sw: 0, ls: 2 })}
        ${txt(0, 30, 'O MICRO-ONDAS', 92, { fill: SUN, stroke: INK, sw: 14 })}
        ${txt(0, 108, 'POR DENTRO', 62, { fill: '#fff', stroke: 'none', sw: 0, ls: 6 })}
      </g>`;
  }
  // a carcaça sobe e revela o interior
  const k = easeInOut(prog(t, split, split + 1.2));
  const inner = cutaway(540, 820, t, null);
  return `${inner}
    <g transform="translate(0 ${-k * 900})" opacity="${1 - k * 0.7}">${microwave(540, 820, 860, 540, { timer: '0:00' })}</g>
    ${label(540, 1250, 'CAMADA POR CAMADA', t, split + 0.9, { size: 48, bg: SUN })}`;
}

// vista em corte: cavidade metálica à esquerda, magnetron e guia de onda à direita
function cutaway(cx, cy, t, hi, o = {}) {
  const x0 = cx - 430, y0 = cy - 270;
  const glow = (k) => (hi === k ? `stroke="${SUN}" stroke-width="12"` : `stroke="${INK}" stroke-width="7"`);
  const fins = Array.from({ length: 7 }, (_, i) => `<rect x="${x0 + 640}" y="${y0 + 250 + i * 18}" width="150" height="9" rx="3" fill="${STEEL}" stroke="${INK}" stroke-width="3"/>`).join('');
  return `<g>
    <rect x="${x0 + 14}" y="${y0 + 20}" width="860" height="540" rx="34" fill="${INK}" opacity="0.28"/>
    <rect x="${x0}" y="${y0}" width="860" height="540" rx="34" fill="#3a3650" stroke="${INK}" stroke-width="9"/>
    <!-- cavidade -->
    <rect x="${x0 + 34}" y="${y0 + 34}" width="560" height="472" rx="16" fill="${STEEL}" ${glow('cavidade')}/>
    <rect x="${x0 + 54}" y="${y0 + 54}" width="520" height="432" rx="10" fill="#e2e8f0"/>
    ${o.cavity ?? ''}
    <!-- prato -->
    <ellipse cx="${x0 + 314}" cy="${y0 + 470}" rx="200" ry="22" fill="#d6f0ff" stroke="${INK}" stroke-width="6" opacity="0.9"/>
    ${o.food ?? bowl(x0 + 314, y0 + 440, 0.9)}
    <!-- guia de onda -->
    <rect x="${x0 + 594}" y="${y0 + 90}" width="120" height="70" fill="#64748b" ${glow('guia')}/>
    <!-- magnetron -->
    <g>
      ${fins}
      <rect x="${x0 + 660}" y="${y0 + 150}" width="110" height="110" rx="14" fill="#c2773a" ${glow('magnetron')}/>
      <circle cx="${x0 + 715}" cy="${y0 + 205}" r="30" fill="#8a4b1f" stroke="${INK}" stroke-width="5"/>
      <rect x="${x0 + 700}" y="${y0 + 120}" width="30" height="34" fill="${STEEL_D}" stroke="${INK}" stroke-width="4"/>
    </g>
    <!-- transformador -->
    <rect x="${x0 + 650}" y="${y0 + 400}" width="150" height="100" rx="10" fill="#475569" stroke="${INK}" stroke-width="6"/>
    <path d="M${x0 + 670} ${y0 + 420} h110 M${x0 + 670} ${y0 + 450} h110 M${x0 + 670} ${y0 + 480} h110" stroke="#f59e0b" stroke-width="7"/>
  </g>`;
}

function sMagnetron(t) {
  const a = 9.0;
  const cx = 540, cy = 820, x0 = cx - 430, y0 = cy - 270;
  // eletricidade correndo do transformador ao magnetron
  let sparks = '';
  if (t > 12.6) for (let i = 0; i < 4; i++) {
    const f = (t * 1.4 + i / 4) % 1;
    sparks += `<circle cx="${x0 + 725}" cy="${lerp(y0 + 400, y0 + 262, f)}" r="10" fill="${SUN}" stroke="${INK}" stroke-width="3"/>`;
  }
  const waves = t > 14.0 ? `<path d="${wavePath(x0 + 700, y0 + 125, x0 + 330, y0 + 125, 22, 4, t * 10)}" fill="none" stroke="${CORAL}" stroke-width="10" stroke-linecap="round" opacity="${prog(t, 14, 14.4)}"/>` : '';
  const zoom = 1 + 0.06 * easeInOut(prog(t, a, a + 2.2));
  return `<g transform="translate(${cx} ${cy}) scale(${zoom}) translate(${-cx} ${-cy})">
      ${cutaway(cx, cy, t, t > 11.3 ? 'magnetron' : null)}
      <path d="M${x0 + 725} ${y0 + 400} V${y0 + 262}" stroke="${INK}" stroke-width="12"/><path d="M${x0 + 725} ${y0 + 400} V${y0 + 262}" stroke="#f59e0b" stroke-width="6"/>
      ${sparks}${waves}
    </g>
    ${label(540, 300, 'MAGNETRON', t, 11.3, { size: 70, bg: '#c2773a', fg: '#fff' })}
    ${label(780, 470, 'O CORAÇÃO', t, 10.2, { size: 40, bg: '#fff', rot: 5 })}
    ${label(330, 1200, '⚡ ELETRICIDADE', t, 12.8, { size: 44, bg: SUN, rot: -4 })}
    ${label(720, 1310, '→ ONDAS INVISÍVEIS', t, 14.2, { size: 44, bg: CORAL, fg: '#fff', rot: 3 })}`;
}

function sBounce(t) {
  const a = 16.9;
  // pacote de onda quicando na caixa metálica
  const bx = 150, by = 420, bw = 780, bh = 780;
  const path = [];
  let x = bx + 60, y = by + 120, vx = 640, vy = 470;
  const dt = 1 / 60, T = clamp(t - a - 0.3, 0, 7) ;
  for (let s = 0; s <= T * 60; s++) {
    x += vx * dt; y += vy * dt;
    if (x < bx + 30 || x > bx + bw - 30) { vx = -vx; x = clamp(x, bx + 30, bx + bw - 30); }
    if (y < by + 30 || y > by + bh - 30) { vy = -vy; y = clamp(y, by + 30, by + bh - 30); }
    path.push([x, y]);
  }
  const trail = path.slice(-80);
  let tr = '';
  for (let i = 1; i < trail.length; i++) tr += `<path d="M${trail[i - 1][0]} ${trail[i - 1][1]} L${trail[i][0]} ${trail[i][1]}" stroke="${CORAL}" stroke-width="${4 + (i / trail.length) * 14}" stroke-linecap="round" opacity="${i / trail.length}"/>`;
  const hd = trail[trail.length - 1] ?? [x, y];
  // flashes nas paredes quando bate
  let hits = '';
  for (let i = 2; i < path.length; i++) {
    const [px, py] = path[i - 1], [qx, qy] = path[i - 2], [nx, ny] = path[i];
    const bounceX = (px - qx) * (nx - px) < 0, bounceY = (py - qy) * (ny - py) < 0;
    const age = (path.length - i) / 60;
    if ((bounceX || bounceY) && age < 0.5) hits += `<circle cx="${px}" cy="${py}" r="${30 + age * 140}" fill="none" stroke="${SUN}" stroke-width="8" opacity="${1 - age * 2}"/>`;
  }
  return `
    <rect x="${bx + 14}" y="${by + 18}" width="${bw}" height="${bh}" rx="30" fill="${INK}" opacity="0.3"/>
    <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="30" fill="${STEEL}" stroke="${INK}" stroke-width="9"/>
    <rect x="${bx + 24}" y="${by + 24}" width="${bw - 48}" height="${bh - 48}" rx="18" fill="#eef2f7"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${bx + 24 + i * 90} ${by + 24} l60 ${bh - 48}" stroke="#fff" stroke-width="10" opacity="0.5"/>`).join('')}
    ${tr}
    ${hits}
    ${trail.length ? `<circle cx="${hd[0]}" cy="${hd[1]}" r="30" fill="${CORAL}" stroke="${INK}" stroke-width="6"/><circle cx="${hd[0] - 9}" cy="${hd[1] - 9}" r="8" fill="#fff" opacity="0.8"/>` : ''}
    ${label(540, 300, 'PAREDES DE METAL', t, 20.1, { size: 62, bg: '#fff' })}
    ${label(540, 1300, 'IGUAL PINGUE-PONGUE!', t, 22.9, { size: 50, bg: SUN })}`;
}

// molécula de água: O vermelho grande, dois H brancos
function water(x, y, ang, s = 1, o = {}) {
  const hot = o.hot ?? 0;
  const oc = `rgb(${lerp(230, 255, hot) | 0},${lerp(70, 90, hot) | 0},${lerp(80, 40, hot) | 0})`;
  const sign = o.signs ? `${txt(0, 14, '−', 46, { fill: '#fff', stroke: 'none', sw: 0 })}` : '';
  const hs = o.signs ? (dx, dy) => txt(dx, dy + 10, '+', 30, { fill: INK, stroke: 'none', sw: 0 }) : () => '';
  return `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})">
    <circle cx="-44" cy="40" r="30" fill="#fff" stroke="${INK}" stroke-width="6"/>${hs(-44, 40)}
    <circle cx="44" cy="40" r="30" fill="#fff" stroke="${INK}" stroke-width="6"/>${hs(44, 40)}
    <circle cx="0" cy="0" r="50" fill="${oc}" stroke="${INK}" stroke-width="7"/>
    <circle cx="-16" cy="-18" r="12" fill="#fff" opacity="0.6"/>
    ${sign}
  </g>`;
}

function sMolecula(t) {
  const a = 23.5;
  const zoom = easeOut(prog(t, a + 0.2, 25.5));
  if (t < 25.6) {
    // lupa entrando na comida
    return `
      ${bowl(540, 900, 2.6)}
      <g transform="translate(${lerp(900, 600, zoom)} ${lerp(1200, 780, zoom)})">
        <circle r="${lerp(80, 230, zoom)}" fill="#fff8e6" stroke="${INK}" stroke-width="14"/>
        <rect x="${lerp(50, 150, zoom)}" y="${lerp(50, 150, zoom)}" width="60" height="${lerp(120, 240, zoom)}" rx="24" fill="${INK}" transform="rotate(-45)"/>
        ${zoom > 0.6 ? water(0, -10, -10, zoom) : ''}
      </g>
      ${label(540, 300, 'OLHA DE PERTO...', t, a + 0.9, { size: 60, bg: '#fff' })}`;
  }
  let g = '';
  const many = t < 27.9;
  if (many) {
    for (let i = 0; i < 14; i++) {
      const x = 200 + rnd(i) * 680, y = 470 + rnd(i + 20) * 720;
      g += water(x + Math.sin(t * 1.5 + i) * 10, y + Math.cos(t * 1.3 + i) * 10, rnd(i + 40) * 360 + t * 20, 0.75);
    }
  } else {
    // uma molécula grande com polos
    const k = pop(t, 27.9, 0.4);
    g += `<g transform="translate(540 790) scale(${k * 2.3})">${water(0, 0, 0, 1, { signs: true })}</g>`;
    if (t > 31.3) {
      const mk = pop(t, 31.3);
      g += `<g transform="translate(860 470) scale(${mk}) rotate(15)">
        <path d="M-60 -60 V20 A60 60 0 0 0 60 20 V-60 H25 V20 A25 25 0 0 1 -25 20 V-60 Z" fill="${CORAL}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
        <rect x="-60" y="-80" width="35" height="30" fill="#e2e8f0" stroke="${INK}" stroke-width="6"/><rect x="25" y="-80" width="35" height="30" fill="#e2e8f0" stroke="${INK}" stroke-width="6"/>
      </g>`;
    }
  }
  return `
    <rect x="140" y="400" width="800" height="830" rx="60" fill="#fff8e6" stroke="${INK}" stroke-width="8"/>
    ${g}
    ${label(540, 300, 'MOLÉCULAS DE ÁGUA', t, 26.4, { size: 58, bg: '#7dd3fc' })}
    ${label(330, 1290, '− NEGATIVO', t, 30.6, { size: 44, bg: SKY, fg: '#fff', rot: -4 })}
    ${label(760, 1290, '+ POSITIVO', t, 29.6, { size: 44, bg: CORAL, fg: '#fff', rot: 3 })}
    ${label(810, 600, 'IGUAL UM ÍMÃ', t, 31.4, { size: 36, bg: SUN, rot: 8 })}`;
}

function sCalor(t) {
  const a = 32.4;
  const heat = easeInOut(prog(t, 39.0, 43.0));
  const flip = Math.sin(t * Math.PI * 2 * 3.2); // campo alternando (devagar, só para os olhos)
  const amp = t > 33.6 ? 40 : 0;
  let g = '';
  for (let i = 0; i < 12; i++) {
    const x = 230 + (i % 4) * 207, y = 560 + Math.floor(i / 4) * 230;
    const jitter = t > 39.4 ? (rnd(i + Math.floor(t * 20)) - 0.5) * 26 * heat : 0;
    g += water(x + jitter, y - jitter * 0.6, flip * amp + rnd(i) * 20 - 10, 0.85, { hot: heat });
  }
  const cnt = Math.floor(easeOut(prog(t, 36.2, 38.0)) * 2.5e9).toLocaleString('pt-BR');
  // seta do campo que inverte
  const ar = flip > 0 ? 1 : -1;
  const arrow = t > 33.6 ? `<g transform="translate(540 450) scale(${ar} 1)"><path d="M-300 0 H260" stroke="${CORAL}" stroke-width="14" stroke-linecap="round"/><path d="M230 -34 L290 0 L230 34 Z" fill="${CORAL}" stroke="${INK}" stroke-width="5"/></g>` : '';
  // termômetro
  const th = `<g transform="translate(930 820)">
    <rect x="-26" y="-300" width="52" height="560" rx="26" fill="#fff" stroke="${INK}" stroke-width="7"/>
    <rect x="-13" y="${240 - 500 * (0.12 + heat * 0.88)}" width="26" height="${500 * (0.12 + heat * 0.88)}" rx="13" fill="${HOT}"/>
    <circle cx="0" cy="270" r="48" fill="${HOT}" stroke="${INK}" stroke-width="7"/>
  </g>`;
  return `
    <rect x="110" y="380" width="760" height="900" rx="60" fill="${`rgb(${lerp(224, 255, heat) | 0},${lerp(242, 214, heat) | 0},${lerp(255, 190, heat) | 0})`}" stroke="${INK}" stroke-width="8"/>
    ${arrow}
    ${g}
    ${th}
    ${t > 36.2 && t < 39.5 ? `<g transform="translate(490 1180) scale(${pop(t, 36.2)})"><rect x="-370" y="-70" width="740" height="120" rx="30" fill="${INK}"/>${txt(0, 18, `${cnt} /s`, 64, { fill: SUN, stroke: 'none', sw: 0 })}</g>` : ''}
    ${t >= 39.5 ? `<g transform="translate(490 1180) scale(${pop(t, 39.5)})">${txt(0, 0, 'SE ESBARRAM...', 64, { fill: '#fff' })}</g>` : ''}
    ${label(540, 300, 'BALANÇANDO!', t, 33.7, { size: 66, bg: SUN })}
    ${label(500, 1330, '🔥 AGITAÇÃO = CALOR', t, 42.5, { size: 52, bg: HOT, fg: '#fff' })}`;
}

function sPrato(t) {
  const a = 43.3;
  const cx = 540, cy = 830, R = 360;
  const spin = t > 48.5 ? (t - 48.5) * 70 : t > 44 ? (t - 44) * 20 : 0;
  // mapa de pontos quentes/frios (vista de cima)
  let spots = '';
  if (t > 46.5) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const hotSpot = (i + j) % 2 === 0;
    const x = 200 + i * 225, y = 490 + j * 225;
    spots += `<circle cx="${x}" cy="${y}" r="110" fill="${hotSpot ? HOT : COLD}" opacity="${0.42 * prog(t, hotSpot ? 46.6 : 47.6, hotSpot ? 47.0 : 48.0)}"/>`;
  }
  // comida passando: pedacinhos coloridos na borda do prato que mudam de cor
  const pieces = Array.from({ length: 8 }, (_, i) => {
    const an = (i / 8) * Math.PI * 2 + (spin * Math.PI) / 180;
    const x = cx + Math.cos(an) * 220, y = cy + Math.sin(an) * 220;
    const warm = clamp((t - 48.7) / 2.5);
    return `<circle cx="${x}" cy="${y}" r="42" fill="${warm > 0 ? `rgb(255,${lerp(220, 120, warm) | 0},${lerp(120, 60, warm) | 0})` : '#ffe0a3'}" stroke="${INK}" stroke-width="6"/>`;
  }).join('');
  return `
    <rect x="90" y="380" width="900" height="900" rx="50" fill="${STEEL}" stroke="${INK}" stroke-width="9"/>
    <rect x="114" y="404" width="852" height="852" rx="36" fill="#eef2f7"/>
    ${spots}
    <g transform="rotate(${spin} ${cx} ${cy})">
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="#d6f0ff" stroke="${INK}" stroke-width="9" opacity="0.92"/>
      <circle cx="${cx}" cy="${cy}" r="${R - 40}" fill="none" stroke="#fff" stroke-width="10" opacity="0.7"/>
      <path d="M${cx} ${cy - R + 20} v40" stroke="${INK}" stroke-width="8"/>
    </g>
    ${pieces}
    <circle cx="${cx}" cy="${cy}" r="70" fill="#fff" stroke="${INK}" stroke-width="7"/>
    <path d="M${cx - 30} ${cy - 20} A40 40 0 1 1 ${cx - 36} ${cy + 16}" fill="none" stroke="${TEAL}" stroke-width="9" stroke-linecap="round"/>
    ${label(540, 300, 'POR QUE O PRATO GIRA?', t, a + 0.6, { size: 54, bg: '#fff' })}
    ${label(300, 1320, 'PONTOS QUENTES', t, 46.7, { size: 40, bg: HOT, fg: '#fff', rot: -4 })}
    ${label(780, 1320, 'PONTOS FRIOS', t, 47.7, { size: 40, bg: COLD, fg: '#fff', rot: 3 })}`;
}

function sPorta(t) {
  const a = 51.4;
  const cx = 615, cy = 820, S = 650;
  const x0 = cx - S / 2, y0 = cy - S / 2;
  const zoom = easeInOut(prog(t, 52.3, 53.8));
  const holeR = lerp(4, 16, zoom), gap = lerp(16, 56, zoom);
  let holes = '';
  for (let x = x0 + gap / 2; x < x0 + S; x += gap) for (let y = y0 + gap / 2; y < y0 + S; y += gap)
    holes += `<circle cx="${x}" cy="${y}" r="${holeR}" fill="#fff6c9"/>`;
  // luz passa (raios finos amarelos atravessando, da esquerda pra direita)
  let light = '';
  if (t > 55.4) for (let i = 0; i < 5; i++) {
    const f = ((t - 55.4) * 0.9 + i * 0.2) % 1;
    const y = y0 + 120 + i * 130;
    light += `<path d="M${lerp(x0 - 60, x0 + S + 60, f) - 120} ${y} h120" stroke="${SUN}" stroke-width="12" stroke-linecap="round"/>`;
  }
  // micro-ondas (onda grossa) bate e volta
  let mw = '';
  if (t > 54.0) {
    const f = ((t - 54.0) * 0.45) % 1;
    const dir = f < 0.5 ? f * 2 : 2 - f * 2;
    const xHead = lerp(150, x0 + 40, dir);
    mw = `<path d="${wavePath(40, cy + 170, xHead, cy + 170, 60, 1.3, t * 6)}" fill="none" stroke="${CORAL}" stroke-width="22" stroke-linecap="round"/>
      ${f > 0.45 && f < 0.6 ? `<circle cx="${x0 + 40}" cy="${cy + 170}" r="${60 + (f - 0.45) * 600}" fill="none" stroke="${CORAL}" stroke-width="8" opacity="${1 - (f - 0.45) * 6}"/>` : ''}`;
  }
  return `
    <rect x="${x0 + 14}" y="${y0 + 18}" width="${S}" height="${S}" rx="40" fill="${INK}" opacity="0.3"/>
    <rect x="${x0}" y="${y0}" width="${S}" height="${S}" rx="40" fill="#2b2838" stroke="${INK}" stroke-width="9"/>
    <clipPath id="porta"><rect x="${x0 + 10}" y="${y0 + 10}" width="${S - 20}" height="${S - 20}" rx="32"/></clipPath>
    <g clip-path="url(#porta)">${holes}</g>
    ${light}${mw}
    ${t > 53.6 ? `<g opacity="${prog(t, 53.6, 54)}">
      ${txt(cx, y0 + S + 66, 'FURINHO ≈ 1 mm', 44, { fill: '#fff' })}
      ${txt(150, cy + 300, 'ONDA', 44, { fill: CORAL })}${txt(150, cy + 350, '≈ 12 cm', 40, { fill: CORAL })}
    </g>` : ''}
    ${label(540, 300, 'A TELINHA DA PORTA', t, 52.3, { size: 58, bg: '#fff' })}
    ${label(760, 1290, 'LUZ PASSA ✓', t, 55.5, { size: 44, bg: SUN, rot: 3 })}
    ${label(330, 1290, 'ONDAS PRESAS ✕', t, 59.6, { size: 44, bg: CORAL, fg: '#fff', rot: -3 })}`;
}

function sChocolate(t) {
  const a = 61.5;
  if (t < 64.3) {
    return `<g transform="translate(540 820) scale(${pop(t, a + 0.1, 0.45)})">
        ${txt(0, -60, 'CURIOSIDADE', 110, { fill: SUN })}
        ${txt(0, 70, 'FOI INVENTADO', 76, { fill: '#fff' })}${txt(0, 160, 'SEM QUERER!', 92, { fill: CORAL })}
      </g>`;
  }
  // radar + bolso com chocolate derretendo
  const melt = easeInOut(prog(t, 67.9, 70.0));
  const dish = `<g transform="translate(270 620)">
    <path d="M-10 160 L-60 330 M10 160 L60 330 M-70 330 H70" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <g transform="rotate(${-20 + Math.sin(t * 1.2) * 15})">
      <path d="M-150 0 A160 110 0 0 0 150 0 Z" fill="${STEEL}" stroke="${INK}" stroke-width="8"/>
      <path d="M0 40 V-90" stroke="${INK}" stroke-width="8"/><circle cx="0" cy="-95" r="14" fill="${CORAL}" stroke="${INK}" stroke-width="5"/>
    </g>
    ${[0, 1, 2].map((i) => { const r = ((t * 0.9 + i / 3) % 1) * 300; return `<path d="M${40 + r * 0.6} ${-120 - r * 0.4} a${r} ${r} 0 0 1 ${r * 0.5} ${r * 0.6}" fill="none" stroke="${CORAL}" stroke-width="8" opacity="${1 - r / 300}"/>`; }).join('')}
  </g>`;
  const drip = Array.from({ length: 4 }, (_, i) => `<path d="M${-60 + i * 40} 40 v${melt * (60 + rnd(i) * 90)}" stroke="#5b3416" stroke-width="22" stroke-linecap="round"/>`).join('');
  const pocket = `<g transform="translate(720 860) scale(${pop(t, 66.6)})">
    <rect x="-170" y="-260" width="340" height="420" rx="30" fill="${P.coat}" stroke="${INK}" stroke-width="8"/>
    <g transform="translate(0 ${-90}) rotate(${-6 + melt * 4})">
      <rect x="-90" y="-110" width="180" height="${150 + melt * 20}" rx="${12 + melt * 30}" fill="#6b3b17" stroke="${INK}" stroke-width="7"/>
      ${melt < 0.5 ? Array.from({ length: 6 }, (_, i) => `<rect x="${-75 + (i % 2) * 80}" y="${-95 + Math.floor(i / 2) * 45}" width="70" height="38" rx="6" fill="#8a4b22"/>`).join('') : ''}
      ${drip}
    </g>
    <path d="M-170 -60 H170 V140 Q170 160 150 160 H-150 Q-170 160 -170 140 Z" fill="${P.coat}" stroke="${INK}" stroke-width="8"/>
    <path d="M-150 -40 H150" stroke="${P.coatShade}" stroke-width="8"/>
  </g>`;
  return `
    <rect x="60" y="380" width="960" height="900" rx="60" fill="#fff8e6" stroke="${INK}" stroke-width="8"/>
    ${dish}${t > 66.6 ? pocket : ''}
    ${label(290, 1180, 'RADAR', t, 66.4, { size: 46, bg: '#fff', rot: -4 })}
    ${label(720, 1310, 'O CHOCOLATE DERRETEU!', t, 69.3, { size: 44, bg: '#8a4b22', fg: '#fff', rot: 3 })}
    ${label(540, 300, 'UM ENGENHEIRO E UM RADAR', t, 64.4, { size: 48, bg: '#fff' })}`;
}

function sCTA(t) {
  const a = 70.2;
  const items = [
    ['GELADEIRA', (x, y) => `<rect x="${x - 50}" y="${y - 80}" width="100" height="160" rx="14" fill="#e0f2fe" stroke="${INK}" stroke-width="7"/><path d="M${x - 50} ${y - 20} H${x + 50}" stroke="${INK}" stroke-width="6"/><rect x="${x + 26}" y="${y - 64}" width="8" height="30" rx="4" fill="${INK}"/><rect x="${x + 26}" y="${y - 4}" width="8" height="40" rx="4" fill="${INK}"/>`],
    ['AVIÃO', (x, y) => `<g transform="rotate(-25 ${x} ${y})"><path d="M${x - 90} ${y} Q${x} ${y - 26} ${x + 90} ${y} Q${x} ${y + 26} ${x - 90} ${y} Z" fill="#fff" stroke="${INK}" stroke-width="7"/><path d="M${x - 10} ${y - 10} L${x - 40} ${y - 70} L${x + 10} ${y - 10} Z M${x - 10} ${y + 10} L${x - 40} ${y + 70} L${x + 10} ${y + 10} Z" fill="${SKY}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/></g>`],
    ['CHUVEIRO', (x, y) => `<path d="M${x - 70} ${y - 80} H${x + 10} V${y - 50}" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${x - 40} ${y - 50} H${x + 60} L${x + 40} ${y - 20} H${x - 20} Z" fill="${STEEL}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${[0, 1, 2, 3].map((i) => `<path d="M${x - 12 + i * 16} ${y - 6} l${-6 + i * 4} 60" stroke="${SKY}" stroke-width="7" stroke-linecap="round"/>`).join('')}`],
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
  const follow = pop(t, 73.7);
  return `
    ${g}
    <g transform="translate(540 230) scale(${pop(t, a + 0.05)})">${txt(0, 0, 'QUAL EU ABRO', 96, { fill: '#fff' })}${txt(0, 105, 'NO PRÓXIMO?', 96, { fill: SUN })}</g>
    ${t > 72.8 ? `<g transform="translate(540 1110) scale(${pop(t, 72.8)}) rotate(-3)">
      <rect x="-300" y="-70" width="600" height="130" rx="65" fill="${INK}" transform="translate(8 10)"/>
      <rect x="-300" y="-70" width="600" height="130" rx="65" fill="${CORAL}" stroke="${INK}" stroke-width="7"/>
      ${txt(0, 20, 'COMENTA AÍ ↓', 64, { fill: '#fff', stroke: 'none', sw: 0 })}</g>` : ''}
    ${follow > 0 ? `<g transform="translate(540 1250) scale(${follow}) rotate(2)">
      <rect x="-250" y="-55" width="500" height="100" rx="50" fill="${TEAL}" stroke="${INK}" stroke-width="7"/>
      ${txt(0, 14, '+ SEGUE O PINO', 48, { fill: '#fff', stroke: 'none', sw: 0 })}</g>` : ''}`;
}

export const SCENES = [
  { a: 0, b: 3.2, f: sHook, tag: null },
  { a: 3.2, b: 9.0, f: sIntro, tag: 'EP. 02 · MICRO-ONDAS' },
  { a: 9.0, b: 16.9, f: sMagnetron, tag: 'CAMADA 1 · MAGNETRON' },
  { a: 16.9, b: 23.5, f: sBounce, tag: 'CAMADA 2 · A CAIXA' },
  { a: 23.5, b: 32.4, f: sMolecula, tag: 'CAMADA 3 · A COMIDA' },
  { a: 32.4, b: 43.3, f: sCalor, tag: 'CAMADA 3 · A COMIDA' },
  { a: 43.3, b: 51.4, f: sPrato, tag: 'CAMADA 4 · O PRATO' },
  { a: 51.4, b: 61.5, f: sPorta, tag: 'CAMADA 5 · A PORTA' },
  { a: 61.5, b: 70.2, f: sChocolate, tag: 'CURIOSIDADE' },
  { a: 70.2, b: 99, f: sCTA, tag: 'PRÓXIMO EPISÓDIO' },
];

export const render = makeRender(SCENES, { intro: [3.2, 7.2], cta: 70.2, rest: [[61.5, 70.2]], surprise: [[61.5, 64.4]] });
