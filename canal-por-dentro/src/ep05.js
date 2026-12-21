// EP. 05 — A guerra invisível dentro do corpo humano (versão 2D).
import { clamp, lerp, prog, easeOut, easeInOut, pop, rnd, INK, TEAL, CORAL, SUN, txt, label, makeRender } from './engine.js';
import {
  bacterium, neutrophil, engulfArms, rbc, macrophage, virusIcon, scope, blobPath, lobe, mixC,
  X0, Y0, PW, PH, CX, CY, LIME, PEARL, LILAC, LILAC_L, CYAN, ENZ, ENZ_D, MICRO_DEFS,
} from './micro.js';

const f1 = (v) => v.toFixed(1);
const easeIn = (k) => k * k * k;
// rótulo que troca de texto ao longo do tempo: [[t, texto, cor de fundo, cor do texto]]
function seqLabel(x, y, t, items, o = {}) {
  let cur = null;
  for (const it of items) if (t >= it[0]) cur = it;
  if (!cur) return '';
  return label(x, y, cur[1], t, cur[0], { size: o.size ?? 46, bg: cur[2] ?? SUN, fg: cur[3] ?? INK, rot: o.rot });
}
// seta + etiqueta pequena apontando algo dentro do painel
function callout(px, py, lx, ly, s, t, at, o = {}) {
  const k = easeOut(prog(t, at, at + 0.3));
  if (k <= 0) return '';
  return `<path d="M${lx} ${ly} L${f1(lerp(lx, px, k))} ${f1(lerp(ly, py, k))}" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 14"/>
    <circle cx="${px}" cy="${py}" r="${10 * k}" fill="#fff" stroke="${INK}" stroke-width="4"/>
    ${label(lx, ly, s, t, at, { size: o.size ?? 32, bg: o.bg ?? '#fff', rot: o.rot ?? 0 })}`;
}
function heart(x, y, s, t) {
  const b = 1 + 0.12 * Math.max(0, Math.sin(t * 7.5)) ** 8;
  return `<g transform="translate(${x} ${y}) scale(${s * b})">
    <path d="M0 60 C-90 0 -110 -60 -60 -85 C-25 -102 0 -70 0 -50 C0 -70 25 -102 60 -85 C110 -60 90 0 0 60 Z" fill="${CORAL}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
    <ellipse cx="-45" cy="-55" rx="18" ry="10" fill="#fff" opacity="0.5" transform="rotate(-30 -45 -55)"/></g>`;
}

// ---------- camadas de fundo ----------
function skinLayer(t, cut = 0) {
  let cells = '';
  for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) {
    const x = X0 - 40 + c * 140 + (r % 2) * 70, y = Y0 - 30 + r * 115;
    cells += `<path d="M${x} ${y - 52} L${x + 62} ${y - 20} L${x + 58} ${y + 42} L${x} ${y + 58} L${x - 60} ${y + 30} L${x - 56} ${y - 30} Z" fill="#d79b6f" stroke="#a96d45" stroke-width="6" stroke-linejoin="round"/>`;
  }
  let pores = '';
  for (let i = 0; i < 7; i++) pores += `<circle cx="${X0 + 80 + rnd(i + 3) * 780}" cy="${Y0 + 80 + rnd(i + 8) * 740}" r="${8 + rnd(i) * 6}" fill="#7c4a2c"/>`;
  let gash = '';
  if (cut > 0) {
    gash = `<g opacity="${cut}">
      <path d="M180 1010 Q330 900 520 860 Q700 820 900 690 Q760 860 560 930 Q360 990 180 1010 Z" fill="#ef8d8d" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
      <path d="M240 990 Q380 920 540 885 Q690 850 840 730 Q720 850 560 905 Q400 960 240 990 Z" fill="#8f1d2c"/>
      <path d="M300 965 Q420 925 540 900" stroke="#ffb3b3" stroke-width="6" fill="none" opacity="0.7"/></g>`;
  }
  return `<rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" fill="#c98a5c"/>${cells}${pores}${gash}`;
}
function tissueLayer(t) {
  let cells = '';
  for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) {
    const x = X0 + 30 + c * 170 + (r % 2) * 85, y = Y0 + 20 + r * 145;
    cells += `<path d="${blobPath(x, y, 70, t, { amp: 0.06, seed: r * 7 + c, n: 16 })}" fill="#ffc9d3" stroke="#cf5f7b" stroke-width="5"/><circle cx="${x + 10}" cy="${y + 6}" r="20" fill="#b44a68" opacity="0.6"/>`;
  }
  const fiber = (y0, ph) => `<path d="M${X0 - 40} ${y0} Q${X0 + 235} ${y0 - 70 + Math.sin(t + ph) * 10} ${X0 + 470} ${y0} T${X0 + 980} ${y0}" stroke="#ffe7cf" stroke-width="26" fill="none" opacity="0.9"/>`;
  return `<rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" fill="#f59fb2"/>${cells}${fiber(560, 0)}${fiber(1080, 2)}
    <path d="M${X0 - 20} 870 Q540 760 ${X0 + PW + 20} 820" stroke="${INK}" stroke-width="104" fill="none"/>
    <path d="M${X0 - 20} 870 Q540 760 ${X0 + PW + 20} 820" stroke="#c0263a" stroke-width="88" fill="none"/>
    <path d="M${X0 - 20} 870 Q540 760 ${X0 + PW + 20} 820" stroke="#ff6b7a" stroke-width="20" fill="none" opacity="0.5" stroke-dasharray="40 60" stroke-dashoffset="${-t * 120}"/>`;
}
function rbcFlow(t, y0, y1, n = 14, speed = 230, x0 = X0 - 120, span = PW + 240) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + ((rnd(i) * span + t * speed * (0.8 + 0.4 * rnd(i + 4))) % span);
    const y = y0 + rnd(i + 11) * (y1 - y0) + Math.sin(t * 2 + i) * 8;
    s += rbc(x, y, 46, (t * 40 + i * 50) % 360, 0.45 + 0.55 * Math.abs(Math.sin(t * 0.8 + i)));
  }
  return s;
}
function vesselLayer(t) {
  return `<rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" fill="#c84567"/>
    <rect x="${X0 - 10}" y="560" width="${PW + 20}" height="540" fill="url(#plasma)" stroke="${INK}" stroke-width="10"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${X0 - 30 + i * 175}" y="545" width="165" height="30" rx="15" fill="#f7a1b5" stroke="${INK}" stroke-width="5"/><rect x="${X0 - 30 + i * 175}" y="1085" width="165" height="30" rx="15" fill="#f7a1b5" stroke="${INK}" stroke-width="5"/>`).join('')}
    ${rbcFlow(t, 640, 1020, 16, 260)}
    ${neutrophil(X0 + ((t * 90) % (PW + 300)) - 150, 990, 64, t, { seed: 4, look: { x: 0.6, y: 0 } })}`;
}
function zoomLayer(fn, t, a, b, first = false) {
  if (t < a - 0.01 || t > b + 0.25) return '';
  const sIn = first ? 1 : lerp(0.45, 1, easeOut(prog(t, a, a + 0.7)));
  const sOut = lerp(1, 4.5, easeIn(prog(t, b - 0.9, b + 0.25)));
  const op = (first ? 1 : prog(t, a, a + 0.35)) * (1 - prog(t, b - 0.1, b + 0.25));
  return `<g opacity="${op.toFixed(3)}" transform="translate(${CX} ${CY}) scale(${(sIn * sOut).toFixed(3)}) translate(${-CX} ${-CY})">${fn(t)}</g>`;
}

// ---------- CENA 1: abertura ----------
function sTitulo(t) {
  const k = pop(t, 0.2, 0.5);
  return `<g transform="translate(540 420) scale(${k}) rotate(-3)">
      <rect x="-440" y="-170" width="880" height="330" rx="44" fill="${INK}" transform="translate(10 12)"/>
      <rect x="-440" y="-170" width="880" height="330" rx="44" fill="#9f1239" stroke="${INK}" stroke-width="8"/>
      ${txt(0, -78, 'A GUERRA', 92, { fill: '#fff', stroke: 'none', sw: 0, ls: 4 })}
      ${txt(0, 30, 'INVISÍVEL', 118, { fill: SUN, stroke: INK, sw: 14 })}
      ${txt(0, 112, 'DENTRO DO SEU CORPO', 50, { fill: '#fff', stroke: 'none', sw: 0, ls: 3 })}
    </g>
    ${heart(930, 655, pop(t, 2.3) * 0.75, t)}
    ${label(700, 680, 'AGORA MESMO', t, 4.3, { size: 40, bg: SUN, rot: -3 })}`;
}

// ---------- CENA 1b: mergulho pele → tecido → vaso ----------
function sMergulho(t) {
  const inner = zoomLayer(skinLayer, t, 6.0, 9.4, true) + zoomLayer(tissueLayer, t, 9.2, 12.6) + zoomLayer(vesselLayer, t, 12.4, 15.5);
  return `${scope(inner, t, { scale: t < 9.3 ? '1 mm' : t < 12.5 ? '100 µm' : '20 µm' })}
    ${seqLabel(540, 300, t, [[6.2, 'A PELE', '#fff'], [9.3, 'O TECIDO', '#fff'], [12.5, 'O VASO SANGUÍNEO', '#fff']], { size: 54 })}
    ${seqLabel(540, 1320, t, [[7.8, 'INVASORES INVISÍVEIS 🦠', CORAL, '#fff'], [9.9, 'VAMOS VER DE PERTO 🔬', SUN]])}
    ${t > 12.6 ? callout(470, 735, 300, 470, 'HEMÁCIAS', t, 13.2) : ''}`;
}

// ---------- CENA 2: a invasão ----------
function sInvasao(t) {
  let inner = '', top = '', extra = '';
  if (t < 19.9) {
    const cut = easeOut(prog(t, 16.4, 17.6));
    let bugs = '';
    for (let i = 0; i < 3; i++) {
      const k = easeInOut(prog(t, 18.9 + i * 0.25, 19.9 + i * 0.25));
      if (k <= 0) continue;
      bugs += bacterium(lerp(980 - i * 40, 600 - i * 70, k), lerp(450 + i * 60, 880 + i * 18, k), 0.42, t, { rot: 150 - i * 8, face: false });
    }
    inner = `<g transform="translate(${CX} ${CY}) scale(${lerp(1.0, 1.15, prog(t, 15, 19.9))}) translate(${-CX} ${-CY})">${skinLayer(t, cut)}${bugs}</g>`;
    top = label(540, 300, 'UM CORTE NA PELE', t, 17.2, { size: 54, bg: '#fff' });
    extra = label(540, 1320, 'ENTRA UMA BACTÉRIA', t, 19.2, { size: 48, bg: LIME });
  } else if (t < 24.5) {
    const bx = 470 + Math.sin(t * 1.6) * 20, by = 860 + Math.sin(t * 2.3) * 14;
    inner = `<rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" fill="url(#deep)"/>
      <circle cx="${bx}" cy="${by}" r="300" fill="url(#glowL)"/>
      ${bacterium(bx, by, 1.9, t, { rot: -6 })}
      <g transform="translate(850 520) scale(${pop(t, 20.4)})">${virusIcon(0, 0, 52, easeOut(prog(t, 20.9, 21.2)))}${txt(0, 120, 'VÍRUS', 34, { fill: '#fff' })}</g>
      ${callout(bx - 250, by + 30, 230, 1150, 'FLAGELOS', t, 22.3)}
      ${callout(bx + 120, by - 70, 790, 1150, 'PAREDE CELULAR', t, 22.8)}`;
    top = seqLabel(540, 300, t, [[19.9, 'A BACTÉRIA', LIME]], { size: 58 });
    extra = seqLabel(540, 1320, t, [[20.6, 'NÃO É UM VÍRUS!', CORAL, '#fff'], [21.4, 'É UM SER VIVO COMPLETO', '#fff'], [23.6, 'DE UMA CÉLULA SÓ', LIME]]);
  } else if (t < 27.3) {
    const g = `<path d="M560 520 L840 470 L1010 620 L1030 960 L870 1230 L560 1210 L450 920 Z" fill="#e9c98a" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M600 560 L820 520 L950 650" stroke="#fff3d1" stroke-width="16" fill="none" stroke-linecap="round" opacity="0.8"/>
      ${[...Array(14)].map((_, i) => `<circle cx="${560 + rnd(i) * 400}" cy="${600 + rnd(i + 5) * 560}" r="${4 + rnd(i + 2) * 7}" fill="#c9a25e"/>`).join('')}`;
    const z = easeOut(prog(t, 24.5, 25.4));
    inner = `<rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" fill="url(#deep)"/>
      <g transform="translate(760 860) scale(${lerp(0.3, 1, z)}) translate(-760 -860)">${g}</g>
      <circle cx="240" cy="880" r="${36 + Math.sin(t * 6) * 4}" fill="none" stroke="${SUN}" stroke-width="6" stroke-dasharray="10 8"/>
      ${bacterium(240, 880, 0.14, t, { face: false })}`;
    top = label(760, 300, 'UM GRÃO DE AREIA', t, 26.3, { size: 46, bg: '#e9c98a' });
    extra = `${label(240, 1000, 'BACTÉRIA', t, 25.0, { size: 30, bg: LIME })}${label(540, 1320, 'CENTENAS DE VEZES MENOR', t, 25.6, { size: 46, bg: SUN })}`;
  } else {
    const gens = [27.9, 28.9, 29.9, 30.9];
    const off = [[170, 0], [0, 150], [0, 75]];
    let pos = [[540, 830, 1.2]];
    for (let g = 0; g < 3; g++) {
      const k = easeOut(prog(t, gens[g + 1] - 0.6, gens[g + 1]));
      if (k <= 0) break;
      const nx = [];
      for (const [x, y, s] of pos) {
        const [dx, dy] = off[g];
        nx.push([x - dx * k, y - dy * k, lerp(s, s * 0.78, k)], [x + dx * k, y + dy * k, lerp(s, s * 0.78, k)]);
      }
      pos = nx;
    }
    const pinch = Math.sin(Math.PI * prog(t, gens[1] - 0.6, gens[1]));
    const count = pos.length;
    inner = `<rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" fill="url(#deep)"/>
      <circle cx="540" cy="830" r="${380 + count * 20}" fill="url(#glowL)"/>
      ${pos.map(([x, y, s], i) => bacterium(x + Math.sin(t * 3 + i) * 6, y + Math.cos(t * 2.6 + i) * 6, s * (count === 1 ? 1 + pinch * 0.2 : 1), t + i, { rot: i % 2 ? 180 : 0 })).join('')}
      ${count > 1 ? `<g transform="translate(880 470) scale(${pop(t, [0, 28.9, 29.9, 30.9][Math.log2(count)])})">${txt(0, 20, '×' + count, 96, { fill: LIME, sw: 16 })}</g>` : ''}`;
    top = label(540, 300, 'DIVISÃO EM DUAS', t, 28.0, { size: 50, bg: '#fff' });
    extra = label(540, 1320, 'E ELA SE MULTIPLICA…', t, 28.2, { size: 48, bg: LIME });
  }
  return `${scope(inner, t, { vig: 1, scale: t >= 24.5 && t < 27.3 ? '200 µm' : t >= 19.9 ? '1 µm' : '' })}${top}${extra}`;
}

// ---------- CENA 3: o alerta ----------
function sAlerta(t) {
  const mx = 340, my = 760, mr = 200;
  const bxs = [[790, 960, -20], [870, 1060, 160], [720, 1080, 30], [900, 900, 200]];
  const reachK = 0.62 * easeInOut(prog(t, 35.9, 37.1)) * (1 - easeInOut(prog(t, 40.0, 40.8)));
  const awake = easeOut(prog(t, 32.9, 33.5));
  let bugs = bxs.map(([x, y, r], i) => bacterium(x + Math.sin(t * 2 + i) * 8, y + Math.cos(t * 1.7 + i) * 8, 0.55, t + i, { rot: r + Math.sin(t + i) * 8, face: i === 0, look: -1 })).join('');
  let marks = '';
  if (t > 37.1) bxs.forEach(([x, y], i) => {
    [[-30, -26], [20, 24], [45, -20]].forEach(([dx, dy], j) => {
      const k = pop(t, 37.2 + i * 0.15 + j * 0.1, 0.3) * (0.75 + 0.25 * Math.sin(t * 10 + i + j));
      marks += `<g transform="translate(${x + dx} ${y + dy}) scale(${k})"><path d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4 Z" fill="#fde047" stroke="${INK}" stroke-width="3"/></g>`;
    });
  });
  let rings = '', dots = '';
  if (t > 40.6) {
    for (let i = 0; i < 5; i++) {
      const ph = (t - 40.6) * 0.55 - i * 0.22;
      if (ph <= 0 || ph >= 1) continue;
      rings += `<circle cx="${mx}" cy="${my}" r="${f1(mr + ph * 720)}" fill="none" stroke="${CYAN}" stroke-width="${f1(18 * (1 - ph) + 2)}" opacity="${(1 - ph).toFixed(2)}"/>`;
    }
    for (let i = 0; i < 40; i++) {
      const a = rnd(i + 2) * Math.PI * 2, d = mr * 0.9 + (t - 40.8) * 170 * (0.4 + rnd(i + 6));
      if (d < mr * 0.9) continue;
      dots += `<circle cx="${f1(mx + Math.cos(a) * d)}" cy="${f1(my + Math.sin(a) * d)}" r="${f1(6 + rnd(i) * 6)}" fill="${CYAN}" stroke="${INK}" stroke-width="2.5"/>`;
    }
  }
  const alarm = t > 41.0 && t < 44.2 && Math.sin(t * 14) > 0;
  const inner = `<rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" fill="url(#tissue)"/>
    ${rings}${dots}
    ${macrophage(mx, my, mr, t, { awake, shock: t > 40.4, lookX: 1, reach: { a: Math.atan2(960 - my, 790 - mx), k: reachK } })}
    ${bugs}${marks}
    ${t > 41.0 ? `<g transform="translate(${mx + 40} ${my - mr - 40}) scale(${pop(t, 41.0)})">${txt(0, 0, '!', 130, { fill: CORAL, sw: 20 })}</g>` : ''}`;
  return `${scope(inner, t, { stroke: alarm ? CORAL : INK, scale: '10 µm' })}
    ${seqLabel(540, 300, t, [[34.6, 'A SENTINELA: O MACRÓFAGO', '#ffd7b0']], { size: 48 })}
    ${seqLabel(540, 1320, t, [[33.0, 'O CORPO PERCEBE 👀', '#fff'], [36.3, 'RECONHECE MOLÉCULAS', SUN], [38.6, 'QUE SÓ AS BACTÉRIAS TÊM', LIME], [41.1, 'ALARME! 🚨', CORAL, '#fff'], [41.8, 'SINAIS QUÍMICOS', CYAN]])}`;
}

// ---------- CENA 4: recrutamento (rolamento, adesão, diapedese, quimiotaxia) ----------
const WALL = 700, GX = 520;
function sRecrut(t) {
  let wall = '';
  for (let x = X0 - 60; x < X0 + PW + 60; x += 190) {
    const a = x, b = x + 180;
    if (b < GX - 22 || a > GX + 22) wall += `<rect x="${a}" y="${WALL - 24}" width="180" height="48" rx="24" fill="#f7a1b5" stroke="${INK}" stroke-width="6"/>`;
    else {
      wall += `<rect x="${a}" y="${WALL - 24}" width="${GX - 22 - a}" height="48" rx="24" fill="#f7a1b5" stroke="${INK}" stroke-width="6"/>`;
      wall += `<rect x="${GX + 22}" y="${WALL - 24}" width="${b - GX - 22}" height="48" rx="24" fill="#f7a1b5" stroke="${INK}" stroke-width="6"/>`;
    }
  }
  const BX = 850, BY = 1150;
  let trail = '';
  for (let i = 0; i < 22; i++) {
    const k = i / 21, x = lerp(GX, BX, k) + Math.sin(k * 9 + t * 2) * 30, y = lerp(WALL + 40, BY, k);
    trail += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(5 + k * 9)}" fill="${CYAN}" opacity="${f1(0.25 + k * 0.6)}"/>`;
  }
  let up = '';
  if (t < 49.5) for (let i = 0; i < 8; i++) {
    const ph = ((t - 45) * 0.5 + rnd(i)) % 1;
    up += `<circle cx="${f1(GX + Math.sin(i + t * 3) * 16)}" cy="${f1(WALL + 40 - ph * 260)}" r="7" fill="${CYAN}" stroke="${INK}" stroke-width="2" opacity="${f1(1 - ph)}"/>`;
  }
  // trajetória do neutrófilo principal
  let nx, ny, sx = 1, sy = 1, f = null;
  if (t < 47.6) { nx = lerp(X0 - 120, 330, easeOut(prog(t, 45, 47.6))); ny = 610; }
  else if (t < 49.1) { nx = lerp(330, GX, easeOut(prog(t, 47.6, 49.1))); ny = lerp(610, 622, prog(t, 47.6, 49.1)); }
  else if (t < 50.6) { nx = GX; ny = 622; sx = 1.12; sy = 0.88; }
  else if (t < 52.6) {
    const k = easeInOut(prog(t, 50.6, 52.4));
    nx = GX; ny = lerp(622, 800, k); sx = 1 - 0.45 * Math.sin(Math.PI * k); sy = 1 + 0.3 * Math.sin(Math.PI * k);
  } else {
    const k = easeInOut(prog(t, 52.8, 58.6));
    nx = lerp(GX, BX - 150, k) + Math.sin(k * 9) * 20; ny = lerp(800, BY - 60, k);
    f = lobe(Math.atan2(BY - ny, BX - nx), 0.25 + 0.12 * Math.sin(t * 5));
  }
  const n2x = lerp(X0 - 500, X0 + PW + 200, prog(t, 45, 59));
  const alert = t > 47.6 && t < 49.5 ? `<g transform="translate(${nx + 40} ${ny - 90}) scale(${pop(t, 47.6)})">${txt(0, 0, '!', 90, { fill: SUN, sw: 16 })}</g>` : '';
  const inner = `<rect x="${X0}" y="${Y0}" width="${PW}" height="${WALL - Y0}" fill="url(#plasma)"/>
    <rect x="${X0}" y="${WALL}" width="${PW}" height="${Y0 + PH - WALL}" fill="url(#tissue)"/>
    <circle cx="${BX}" cy="${BY}" r="260" fill="url(#glowC)"/>
    ${trail}${up}
    ${rbcFlow(t, 430, 560, 9, 300)}
    ${neutrophil(n2x, 612, 60, t, { seed: 7, look: { x: 0.8, y: 0 } })}
    ${bacterium(BX, BY, 0.42, t, { rot: -20, face: false })}${bacterium(BX + 70, BY - 70, 0.38, t + 1, { rot: 140, face: false })}
    ${neutrophil(nx, ny, 64, t, { seed: 3, sx, sy, f, look: { x: 0.6, y: t > 50.6 ? 0.8 : 0 } })}
    ${wall}${alert}
    ${txt(X0 + 70, Y0 + 70, 'VASO', 34, { fill: '#fff', anchor: 'start', sw: 9 })}
    ${txt(X0 + 70, WALL + 80, 'TECIDO', 34, { fill: '#fff', anchor: 'start', sw: 9 })}`;
  return `${scope(inner, t, { scale: '10 µm' })}
    ${seqLabel(540, 300, t, [[46.8, 'OS NEUTRÓFILOS', PEARL], [50.6, 'DIAPEDESE', '#fff'], [56.6, 'QUIMIOTAXIA ✓', CYAN]], { size: t > 56.6 ? 62 : 52 })}
    ${seqLabel(540, 1320, t, [[47.5, 'SENTEM O CHAMADO', CYAN], [49.1, 'GRUDAM NA PAREDE', '#fff'], [50.6, 'SE ESPREMEM PARA SAIR', SUN], [53.2, 'SEGUEM O RASTRO QUÍMICO', CYAN]])}`;
}

// ---------- CENA 5: o confronto (fagocitose) ----------
function sConfronto(t) {
  const BY = 860;
  let bx;
  if (t < 60.6) bx = 720;
  else if (t < 62.0) bx = lerp(720, 860, easeOut(prog(t, 60.6, 61.6))) + Math.sin(t * 22) * 8;
  else bx = 860 + Math.sin(t * 35) * 3;
  const by = BY + (t > 60.6 && t < 62 ? Math.sin(t * 18) * 30 : 0);
  const nr = 240, nx = lerp(X0 - 320, 360, easeOut(prog(t, 59.0, 60.4))) + lerp(0, 40, prog(t, 63.9, 68.8));
  const k = easeInOut(prog(t, 63.9, 68.8));
  const fear = t > 60.4 ? 1 : 0;
  const swallow = easeInOut(prog(t, 68.9, 69.7));
  const slow = t > 63.9 && t < 69.0;
  let inner = `<rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" fill="url(#tissue)"/>
    <path d="M${X0} 1180 Q500 1120 ${X0 + PW} 1200" stroke="#ffe7cf" stroke-width="34" fill="none"/>`;
  if (swallow < 1) {
    inner += `<g opacity="${(1 - swallow).toFixed(3)}">
      ${bacterium(bx, by, 0.95, slow ? t * 0.4 : t, { fear, look: -1, rot: t > 62 ? 180 : 0 })}
      ${k > 0 ? engulfArms(nx, BY, nr, bx, by, 150, k, 74) : ''}
      ${neutrophil(nx, BY, nr, slow ? t * 0.4 : t, { seed: 2, look: { x: 1, y: 0 }, f: lobe(0, 0.12 * k) })}
    </g>`;
  }
  if (swallow > 0) {
    const ex = lerp(bx - 140, 600, swallow);
    inner += `<g opacity="${swallow.toFixed(3)}">
      ${neutrophil(ex, BY, 300, t, { seed: 2, closed: t > 70.3 && t < 73.2, look: { x: 0.6, y: 0.5 },
        inner: `<circle cx="${ex + 120}" cy="${BY + 40}" r="118" fill="#fff" fill-opacity="0.55" stroke="${LILAC}" stroke-width="7"/>` })}
      ${bacterium(ex + 120 + Math.sin(t * 5) * 10, BY + 40 + Math.cos(t * 4) * 6, 0.55, t, { fear: 1, rot: Math.sin(t * 3) * 14 })}
    </g>`;
  }
  inner += slow ? `<g transform="translate(${X0 + 200} ${Y0 + 64})"><rect x="-150" y="-34" width="300" height="62" rx="31" fill="${INK}" opacity="0.85"/>${txt(0, 10, '⏸ CÂMERA LENTA', 30, { fill: '#fff', stroke: 'none', sw: 0 })}</g>` : '';
  if (t > 61.9 && t < 63.9) {
    const kk = easeOut(prog(t, 61.9, 62.4));
    inner += `<g opacity="${kk}"><path d="M${nx - nr - 30} ${BY - nr} V${BY + nr}" stroke="#fff" stroke-width="8"/><path d="M${bx + 120} ${BY - 40} V${BY + 40}" stroke="#fff" stroke-width="8"/>
      ${txt(nx, BY + nr + 60, '12–15 µm', 40, { fill: '#fff' })}${txt(bx, BY + 110, '1–2 µm', 36, { fill: '#fff' })}</g>`;
  }
  const gulp = t > 69.3 && t < 71.3 ? `<g transform="translate(540 560) scale(${pop(t, 69.3)}) rotate(-6)">${txt(0, 0, 'GLUP!', 140, { fill: SUN, sw: 22 })}</g>` : '';
  return `${scope(inner + gulp, t, { scale: '5 µm' })}
    ${seqLabel(540, 300, t, [[59.5, 'FRENTE A FRENTE', '#fff'], [62.4, '≈ 7× MAIOR', SUN], [64.4, 'PSEUDÓPODES', PEARL], [69.0, 'FAGOCITOSE', LIME]], { size: 52 })}
    ${seqLabel(540, 1320, t, [[60.4, 'A BACTÉRIA TENTA FUGIR', LIME], [61.9, 'MAS O NEUTRÓFILO…', PEARL], [63.9, 'ESTENDE A MEMBRANA', '#fff'], [66.0, 'CERCA POR TODOS OS LADOS', SUN], [68.9, 'E ENGOLE INTEIRA!', CORAL, '#fff']])}`;
}

// ---------- CENA 6: a destruição (fagossomo → fagolisossomo) ----------
function sDestruicao(t) {
  const PX = 600, PY = 880, PR = 200;
  const lobes = [[200, 520, 90], [330, 470, 80], [470, 500, 86], [600, 470, 72]];
  let nuc = `<path d="M${lobes.map((l) => `${l[0]} ${l[1]}`).join(' L')}" stroke="${LILAC}" stroke-width="22" fill="none" opacity="0.5"/>`
    + lobes.map(([x, y, r], i) => `<path d="${blobPath(x, y, r, t, { amp: 0.04, seed: i, n: 18 })}" fill="${LILAC}" opacity="0.45" stroke="${INK}" stroke-width="5"/>`).join('');
  let gbg = '';
  for (let i = 0; i < 40; i++) gbg += `<circle cx="${f1(X0 + rnd(i + 20) * PW)}" cy="${f1(Y0 + rnd(i + 70) * PH + Math.sin(t + i) * 6)}" r="${f1(5 + rnd(i) * 5)}" fill="${LILAC_L}" opacity="0.7"/>`;
  const arr = [79.4, 79.9, 80.5, 81.0, 81.6, 82.2];
  const ang = [-2.4, -0.6, 2.6, 0.5, -1.4, 1.6];
  let gran = '', ripples = '';
  arr.forEach((T, i) => {
    const sx0 = PX + Math.cos(ang[i]) * 560, sy0 = PY + Math.sin(ang[i]) * 520;
    const ex = PX + Math.cos(ang[i]) * PR, ey = PY + Math.sin(ang[i]) * PR;
    const k = easeInOut(prog(t, T - 1.8, T));
    if (t < T) gran += `<g transform="translate(${f1(lerp(sx0, ex, k))} ${f1(lerp(sy0, ey, k))})"><circle r="30" fill="#fdba74" stroke="${INK}" stroke-width="5"/><circle cx="-8" cy="-6" r="6" fill="${ENZ_D}"/><circle cx="9" cy="7" r="5" fill="${ENZ_D}"/><circle cx="8" cy="-9" r="4" fill="${ENZ_D}"/></g>`;
    else if (t < T + 0.7) { const p = prog(t, T, T + 0.7); ripples += `<circle cx="${f1(ex)}" cy="${f1(ey)}" r="${f1(30 + p * 60)}" fill="none" stroke="${ENZ}" stroke-width="${f1(10 * (1 - p))}" opacity="${f1(1 - p)}"/>`; }
  });
  const enz = clamp(arr.filter((T) => t > T).length / 6) * 0.45 + 0.25 * prog(t, 82.6, 85);
  const decay = easeInOut(prog(t, 83.6, 86.3));
  const split = easeOut(prog(t, 86.3, 89.0));
  let bac = '';
  if (split < 0.05) bac = bacterium(PX + Math.sin(t * 4) * 12, PY + Math.cos(t * 3) * 8, 1.25, t, { rot: Math.sin(t * 1.5) * 18, fear: 1, decay, flag: 1 - prog(t, 84.0, 85.6) });
  let frags = '';
  if (split > 0) for (let i = 0; i < 14; i++) {
    const a = rnd(i + 40) * Math.PI * 2, d = split * (60 + rnd(i + 3) * 120);
    const s = (1 - split * 0.55) * (18 + rnd(i) * 22);
    frags += `<rect x="${f1(PX + Math.cos(a) * d - s)}" y="${f1(PY + Math.sin(a) * d - s * 0.6)}" width="${f1(s * 2)}" height="${f1(s * 1.2)}" rx="${f1(s * 0.6)}" fill="${mixC(LIME, '#8b8f5e', 0.8)}" stroke="${INK}" stroke-width="3" opacity="${f1(1 - prog(t, 88.2, 89.6))}" transform="rotate(${f1(rnd(i) * 180 + t * 30)} ${f1(PX + Math.cos(a) * d)} ${f1(PY + Math.sin(a) * d)})"/>`;
  }
  const glow = prog(t, 88.4, 90.0);
  const inner = `<rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" fill="url(#cyto)"/>
    ${gbg}${nuc}
    <circle cx="${PX}" cy="${PY}" r="${PR}" fill="#fff" fill-opacity="0.6" stroke="${INK}" stroke-width="8"/>
    <circle cx="${PX}" cy="${PY}" r="${PR - 4}" fill="${ENZ}" opacity="${f1(enz)}"/>
    ${bac}${frags}
    <circle cx="${PX}" cy="${PY}" r="${PR - 14}" fill="none" stroke="#fff" stroke-width="6" opacity="0.5" stroke-dasharray="60 400"/>
    ${glow > 0 ? `<circle cx="${PX}" cy="${PY}" r="${PR * 1.6}" fill="url(#glowG)" opacity="${f1(glow)}"/>` : ''}
    ${gran}${ripples}
    ${callout(330, 470, 230, 700, 'NÚCLEO', t, 75.6, { size: 28, bg: LILAC_L })}`;
  return `${scope(inner, t, { vig: 0.6, scale: '1 µm' })}
    ${seqLabel(540, 300, t, [[74.8, 'DENTRO DO NEUTRÓFILO', PEARL], [77.8, 'O FAGOSSOMO', '#fff'], [81.0, 'ENZIMAS ✂️', ENZ, '#fff'], [88.6, 'DIGERIDA ✓', LIME]], { size: 52 })}
    ${seqLabel(540, 1320, t, [[76.0, 'PRESA NUMA BOLHA', '#fff'], [79.3, 'SACOS CHEIOS DE ENZIMAS', '#fdba74'], [83.8, 'ATACAM A PAREDE', CORAL, '#fff'], [87.1, 'PEDAÇO POR PEDAÇO', SUN]])}`;
}

// ---------- CENA 7: explicação ----------
function card(y, n, title, pic, t, at) {
  const k = pop(t, at, 0.4);
  if (k <= 0) return '';
  return `<g transform="translate(540 ${y}) scale(${k}) translate(-540 ${-y})">
    <rect x="110" y="${y - 115}" width="860" height="230" rx="40" fill="${INK}" transform="translate(9 11)"/>
    <rect x="110" y="${y - 115}" width="860" height="230" rx="40" fill="#fff" stroke="${INK}" stroke-width="8"/>
    <circle cx="245" cy="${y}" r="92" fill="url(#tissue)" stroke="${INK}" stroke-width="6"/>${pic}
    ${txt(380, y - 18, n, 40, { fill: TEAL, stroke: 'none', sw: 0, anchor: 'start' })}
    ${txt(380, y + 50, title, 66, { fill: INK, stroke: 'none', sw: 0, anchor: 'start' })}
  </g>`;
}
function sExplica(t) {
  if (t < 98.3) {
    const inShield = t >= 95.4;
    const lens = `<g transform="translate(540 700)">
      <circle r="320" fill="${INK}" transform="translate(10 12)"/>
      <circle r="320" fill="url(#cyto)" stroke="${INK}" stroke-width="10"/>
      <g transform="translate(-540 -830)">${neutrophil(500, 830, 250, t, { seed: 2, look: { x: 0.2, y: 0 }, inner: `<circle cx="600" cy="880" r="100" fill="#fff" fill-opacity="0.55" stroke="${LILAC}" stroke-width="7"/>` })}
      ${bacterium(600 + Math.sin(t * 4) * 8, 880, 0.48, t, { fear: 1 })}</g></g>`;
    const shield = `<g transform="translate(540 720) scale(${pop(t, 95.5)})">
      <path d="M0 -300 L250 -210 Q250 120 0 300 Q-250 120 -250 -210 Z" fill="${INK}" transform="translate(10 12)"/>
      <path d="M0 -300 L250 -210 Q250 120 0 300 Q-250 120 -250 -210 Z" fill="${TEAL}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M0 -240 L190 -170 Q190 90 0 235 Q-190 90 -190 -170 Z" fill="none" stroke="#5eead4" stroke-width="8"/>
      <g transform="translate(-540 -830)">${neutrophil(540, 830, 130, t, { seed: 5, look: { x: 0, y: 0 } })}</g></g>`;
    return `${inShield ? shield : lens}
      ${t > 93.3 && !inShield ? txt(540, 1085, 'TEM NOME:', 60, { fill: '#fff', opacity: prog(t, 93.3, 93.6) }) : ''}
      ${t > 93.9 && !inShield ? `<g transform="translate(540 1240) scale(${pop(t, 94.0, 0.45)}) rotate(-3)">${txt(0, 0, 'FAGOCITOSE!', 140, { fill: SUN, sw: 24 })}</g>` : ''}
      ${inShield ? label(540, 1190, 'MECANISMO DE DEFESA', t, 96.1, { size: 54, bg: '#fff' }) : ''}
      ${label(540, 300, 'O QUE VOCÊ VIU', t, 91.3, { size: 54, bg: '#fff' })}`;
  }
  if (t < 105.0) {
    const p1 = `<g transform="translate(245 ${520})">${bacterium(10, 0, 0.42, t, { face: false })}<circle cx="-40" cy="-40" r="30" fill="none" stroke="${SUN}" stroke-width="8"/><path d="M-18 -18 L10 10" stroke="${SUN}" stroke-width="10" stroke-linecap="round"/></g>`;
    const p2 = `<g transform="translate(-295 ${-830 + 800}) ">${''}</g><g transform="translate(245 800) scale(0.3) translate(-540 -860)">${engulfArms(260, 860, 160, 540, 860, 150, 0.7 + 0.25 * Math.sin(t * 2), 70)}${neutrophil(260, 860, 160, t, { face: false })}${bacterium(540, 860, 0.9, t, { face: false })}</g>`;
    const p3 = `<g transform="translate(245 1080)"><circle r="62" fill="${ENZ}" opacity="0.6" stroke="${INK}" stroke-width="5"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${f1(Math.cos(i * 1.3 + t) * 28 - 9)}" y="${f1(Math.sin(i * 1.3 + t) * 28 - 6)}" width="18" height="12" rx="6" fill="#8b8f5e" stroke="${INK}" stroke-width="3"/>`).join('')}</g>`;
    return `${label(540, 300, 'CÉLULAS COMO OS NEUTRÓFILOS', t, 98.4, { size: 42, bg: PEARL })}
      ${card(520, '1 · RECONHECER', 'IDENTIFICAR', p1, t, 100.9)}
      ${card(800, '2 · ENGOLIR', 'CAPTURAR', p2, t, 101.6)}
      ${card(1080, '3 · DIGERIR', 'DESTRUIR', p3, t, 102.9)}`;
  }
  // sistema de defesa: corpo com células patrulhando
  let patrol = '';
  for (let i = 0; i < 12; i++) {
    const a = t * (0.6 + rnd(i) * 0.4) + i * 0.52, rx = 40 + rnd(i + 3) * 70, ry = 150 + rnd(i + 5) * 170;
    patrol += `<circle cx="${f1(540 + Math.cos(a) * rx)}" cy="${f1(820 + Math.sin(a) * ry)}" r="16" fill="${PEARL}" stroke="${INK}" stroke-width="4"/><circle cx="${f1(540 + Math.cos(a) * rx)}" cy="${f1(820 + Math.sin(a) * ry)}" r="6" fill="${LILAC}" opacity="0.6"/>`;
  }
  const k = pop(t, 105.1, 0.5);
  return `<g transform="translate(540 880) scale(${k * 0.88}) translate(-540 -820)">
      <circle cx="540" cy="800" r="440" fill="${TEAL}" opacity="0.18"/>
      <circle cx="540" cy="400" r="95" fill="#ffd9c2" stroke="${INK}" stroke-width="9"/>
      <path d="M410 520 Q540 490 670 520 L700 820 L650 830 L640 1200 L560 1200 L540 900 L520 1200 L440 1200 L430 830 L380 820 Z" fill="#ffd9c2" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
      <path d="M410 540 L300 860 M670 540 L780 860" stroke="${INK}" stroke-width="70" stroke-linecap="round"/><path d="M410 540 L300 860 M670 540 L780 860" stroke="#ffd9c2" stroke-width="54" stroke-linecap="round"/>
      ${patrol}
    </g>
    ${label(540, 300, 'SISTEMA IMUNOLÓGICO 🛡️', t, 107.6, { size: 48, bg: '#fff' })}
    ${seqLabel(540, 1290, t, [[105.6, 'SÓ UMA PEQUENA PARTE', '#fff'], [109.6, 'TRABALHA POR VOCÊ', SUN], [110.5, 'TODOS OS DIAS 💪', TEAL, '#fff']])}`;
}

// ---------- CENA 8: encerramento ----------
function sFim(t) {
  const k = pop(t, 113.2, 0.5);
  const globe = `<g transform="translate(540 560) scale(${k})">
    <circle r="250" fill="${INK}" transform="translate(10 12)"/>
    <circle r="250" fill="#38bdf8" stroke="${INK}" stroke-width="10"/>
    <path d="M-150 -120 q60 -60 130 -20 q40 50 -20 90 q-70 20 -110 -10 Z M40 60 q80 -30 140 20 q-10 90 -90 110 q-60 -40 -50 -130 Z" fill="#4ade80" stroke="${INK}" stroke-width="6"/>
    <path d="M-250 0 H250 M0 -250 V250" stroke="#fff" stroke-width="3" opacity="0.4"/>
    <g transform="rotate(${-20 + Math.sin(t) * 3})"><path d="M0 0 L250 0 A250 250 0 0 0 ${f1(250 * Math.cos(-1.1))} ${f1(250 * Math.sin(-1.1))} Z" fill="#f59fb2" stroke="${INK}" stroke-width="8"/>
      ${rbc(130, -60, 30, t * 40, 0.8)}${rbc(190, -25, 24, t * 30 + 40, 0.6)}<circle cx="105" cy="-125" r="26" fill="${PEARL}" stroke="${INK}" stroke-width="4"/><circle cx="105" cy="-125" r="10" fill="${LILAC}" opacity="0.6"/></g>
  </g>`;
  const follow = pop(t, 118.0);
  return `${globe}
    <g transform="translate(540 930) scale(${pop(t, 113.6)})">${txt(0, 0, 'O MUNDO', 104, { fill: '#fff', ls: 4 })}${txt(0, 108, 'POR DENTRO', 104, { fill: SUN })}</g>
    ${label(540, 1150, 'ONDE SEUS OLHOS NÃO ALCANÇAM 👁️', t, 115.7, { size: 38, bg: '#fff' })}
    ${follow > 0 ? `<g transform="translate(760 1262) scale(${follow}) rotate(2)">
      <rect x="-230" y="-55" width="460" height="100" rx="50" fill="${TEAL}" stroke="${INK}" stroke-width="7"/>
      ${txt(0, 14, '+ SEGUE O CANAL', 46, { fill: '#fff', stroke: 'none', sw: 0 })}</g>` : ''}`;
}

export const SCENES = [
  { a: 0, b: 6.0, f: sTitulo, tag: null },
  { a: 6.0, b: 15.0, f: sMergulho, tag: `EP. ${globalThis.process?.env?.EPNUM ?? '05'} · O CORPO HUMANO` }, // EPNUM=02 → número de outra plataforma
  { a: 15.0, b: 32.0, f: sInvasao, tag: '1 · A INVASÃO' },
  { a: 32.0, b: 45.0, f: sAlerta, tag: '2 · O ALERTA' },
  { a: 45.0, b: 59.0, f: sRecrut, tag: '3 · O RECRUTAMENTO' },
  { a: 59.0, b: 74.5, f: sConfronto, tag: '4 · O CONFRONTO' },
  { a: 74.5, b: 91.0, f: sDestruicao, tag: '5 · A DESTRUIÇÃO' },
  { a: 91.0, b: 113.0, f: sExplica, tag: 'FAGOCITOSE' },
  { a: 113.0, b: 999, f: sFim, tag: null },
];

export const render = makeRender(SCENES, {
  intro: [0, 6.0], cta: 113.0, defs: MICRO_DEFS,
  rest: [[74.5, 91.0]], surprise: [[59.0, 61.5], [68.9, 70.6], [41.0, 42.5]],
});
