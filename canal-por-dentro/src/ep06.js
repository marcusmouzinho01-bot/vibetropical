// EP. 06 — O que acontece no seu corpo quando você leva um susto (versão 2D, cheia de efeitos).
import { clamp, lerp, prog, easeOut, easeInOut, back, pop, rnd, INK, TEAL, CORAL, SUN, txt, label, makeRender } from './engine.js';
import { scope, mixC, MICRO_DEFS } from './micro.js';
import {
  f1, GOLD, NIGHT, NIGHT_L, CALM, shake, flash, burst, ring, speedLines, sparkle, bolt, travel, poly,
  heart, ecg, monitor, kid, head, BRAIN, AMY, THAL, EYE, EAR, amygdala, alarmButton, siren,
  body, B, VESSELS, adrenFlow, molecule, adrenHero, bigEye, liver, sugar, gauge, arm, stomach, skinHairs,
  cat, ancestor, lungs, o2, room, ghost, modeSwitch, stopwatch, SUSTO_DEFS,
} from './susto.js';

const EPNUM = globalThis.process?.env?.EPNUM ?? '06';
const easeIn = (k) => k * k * k;
// rótulo que troca de texto ao longo do tempo: [[t, texto, fundo, cor do texto]]
function seqLabel(x, y, t, items, o = {}) {
  let cur = null;
  for (const it of items) if (t >= it[0]) cur = it;
  if (!cur) return '';
  return label(x, y, cur[1], t, cur[0], { size: o.size ?? 46, bg: cur[2] ?? SUN, fg: cur[3] ?? INK, rot: o.rot });
}
function callout(px, py, lx, ly, s, t, at, o = {}) {
  const k = easeOut(prog(t, at, at + 0.3));
  if (k <= 0) return '';
  return `<path d="M${lx} ${ly} L${f1(lerp(lx, px, k))} ${f1(lerp(ly, py, k))}" stroke="${o.line ?? '#fff'}" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 14"/>
    <circle cx="${px}" cy="${py}" r="${10 * k}" fill="#fff" stroke="${INK}" stroke-width="4"/>
    ${label(lx, ly, s, t, at, { size: o.size ?? 34, bg: o.bg ?? '#fff', fg: o.fg ?? INK, rot: o.rot ?? 0 })}`;
}
// câmera: aproxima o ponto (cx, cy) para o centro do painel com escala s
const cam = (inner, cx, cy, s) => `<g transform="translate(540 830) scale(${s.toFixed(3)}) translate(${f1(-cx)} ${f1(-cy)})">${inner}</g>`;
// fase do batimento com BPM variando (pontos [t, bpm], integra por partes)
function beats(t, pts) {
  let ph = 0;
  for (let i = 0; i < pts.length; i++) {
    const [a, b0] = pts[i], [c, b1] = pts[i + 1] ?? [Infinity, b0];
    if (t <= a) break;
    const e = Math.min(t, c), u = (e - a) / ((c - a) || 1);
    ph += ((b0 + (b0 + (b1 - b0) * u)) / 2) * (e - a) / 60;
  }
  return ph;
}
const bpmAt = (t, pts) => { let v = pts[0][1]; for (let i = 0; i < pts.length; i++) { const [a, b0] = pts[i], [c, b1] = pts[i + 1] ?? [Infinity, b0]; if (t >= a) v = t < c ? lerp(b0, b1, (t - a) / (c - a)) : b1; } return v; };
// coração/monitor guiados pela fase (bpm "virtual" = fase*60/t)
function heartAt(x, y, s, t, pts, o = {}) {
  // usa t' = fase em batidas → beat(t', 60) dá o mesmo desenho
  return heart(x, y, s, beats(t, pts), { ...o, bpm: 60 });
}
function monitorAt(x, y, t, pts, o = {}) {
  const bpm = bpmAt(t, pts);
  return monitor(x, y, t, bpm, { ...o, show: o.show ?? bpm });
}

// ---------- CENA 1: abertura ----------
function sTitulo(t) {
  const k = pop(t, 0.15, 0.45);
  const jit = t < 6.6 ? Math.sin(t * 47) * 4 : 0;
  const heartK = pop(t, 1.9, 0.4), ecgOp = prog(t, 2.1, 2.5) * (1 - prog(t, 4.6, 4.9));
  return `<g transform="translate(540 425) scale(${k}) rotate(-3)">
      <rect x="-450" y="-190" width="900" height="370" rx="44" fill="${INK}" transform="translate(10 12)"/>
      <rect x="-450" y="-190" width="900" height="370" rx="44" fill="#b91c1c" stroke="${INK}" stroke-width="8"/>
      ${txt(0, -118, 'O QUE ACONTECE QUANDO', 50, { fill: '#fff', stroke: 'none', sw: 0, ls: 2 })}
      ${txt(0, -60, 'VOCÊ LEVA UM', 50, { fill: '#fff', stroke: 'none', sw: 0, ls: 2 })}
      <g transform="translate(${f1(jit)} ${f1(Math.cos(t * 53) * 3)})">${txt(0, 122, 'SUSTO?!', 158, { fill: SUN, stroke: INK, sw: 18 })}</g>
    </g>
    ${burst(540, 520, t, 0.2, { n: 22, r0: 300, grow: 200, color: SUN, len: 120 })}
    <g opacity="${f1(ecgOp)}">${ecg(70, 680, 700, t, 160, { color: CORAL, amp: 70, w: 8 })}</g>
    ${heartK > 0 && t < 4.9 ? heart(930, 670, 0.85 * heartK, t, { bpm: 160, scared: true, amp: 0.18 }) : ''}
    ${ring(930, 670, t, 2.4, { color: CORAL, r: 200 })}${ring(930, 670, t, 2.8, { color: CORAL, r: 200 })}
    ${t > 4.7 ? modeSwitch(540, 690, 0.62 * pop(t, 4.8), easeOut(prog(t, 5.6, 5.9)), t, { t0: 'NORMAL', t1: 'ALERTA' }) : ''}
    ${burst(540, 690, t, 5.75, { n: 14, r0: 160, grow: 120, color: CORAL, len: 70 })}`;
}

// ---------- CENA 1b: câmera lenta ----------
function sCamLenta(t) {
  const z = lerp(1, 1.18, easeInOut(prog(t, 6.6, 11.7)));
  const k = kid(470, 860, 0.85, t, { look: { x: 0.4, y: 0.3 } });
  let film = '';
  for (let i = 0; i < 8; i++) film += `<rect x="86" y="${410 + i * 112}" width="34" height="56" rx="8" fill="#fff" opacity="0.85"/><rect x="960" y="${410 + i * 112}" width="34" height="56" rx="8" fill="#fff" opacity="0.85"/>`;
  let scratches = '';
  for (let i = 0; i < 3; i++) { const fx = 140 + rnd(i + Math.floor(t * 8) * 5) * 800; scratches += `<path d="M${f1(fx)} 380 V1280" stroke="#fff" stroke-width="2" opacity="0.35"/>`; }
  const inner = `${cam(room(t, { dark: 0 }) + k, 520, 840, z)}
    <rect x="70" y="380" width="160" height="900" fill="#000" opacity="0.55"/><rect x="850" y="380" width="160" height="900" fill="#000" opacity="0.55"/>
    ${film}${scratches}
    <g opacity="${f1(prog(t, 7.0, 7.3))}"><circle cx="270" cy="440" r="${f1(14 + Math.sin(t * 8) * 2)}" fill="#ef4444"/>${txt(330, 454, 'REC', 40, { fill: '#fff', sw: 8 })}</g>
    <g transform="translate(800 452) scale(${pop(t, 8.15)})"><rect x="-80" y="-40" width="160" height="74" rx="20" fill="${SUN}" stroke="${INK}" stroke-width="6"/>${txt(0, 14, '0,25×', 40, { fill: INK, stroke: 'none', sw: 0 })}</g>`;
  return `${scope(inner, t, { bg: '#000', particles: 0, vig: 0.6 })}
    ${seqLabel(540, 300, t, [[7.9, 'EM CÂMERA LENTA 🎬', '#fff']], { size: 54 })}
    ${seqLabel(540, 1320, t, [[9.0, 'TUDO O QUE ACONTECE LÁ DENTRO', SUN]], { size: 42 })}`;
}

// ---------- CENA 2: a calmaria e o susto ----------
const SCARE = 16.0, FREEZE = 16.75;
function sSusto(t) {
  const tf = Math.min(t, FREEZE);
  const dark = easeInOut(prog(t, 11.7, 12.6));
  const sc = easeOut(prog(tf, SCARE, SCARE + 0.12));
  const jump = Math.sin(clamp((tf - SCARE) / 0.5) * Math.PI) * 90;
  const peek = easeOut(prog(t, 14.9, 15.9));
  const gk = back(prog(tf, SCARE, SCARE + 0.3));
  let g = '';
  if (tf < SCARE) g = `<g clip-path="url(#aboveSofa)">${ghost(700, lerp(1200, 1010, peek), 0.55, t, { arms: 0 })}</g>`;
  else g = ghost(lerp(700, 660, gk), lerp(1010, 760, gk), lerp(0.55, 1.0, gk), tf, { mouth: true, rot: -6 });
  const k = kid(430, 860 - jump, 0.85, tf, {
    scared: sc, closed: tf < SCARE && t > 12.2 && t < 14.9 ? 1 : 0, look: sc > 0 ? { x: 0.9, y: -0.2 } : { x: 0.6, y: 0.4 },
    extra: tf < SCARE ? `<g transform="translate(40 150) rotate(-8)"><rect x="-70" y="-50" width="140" height="96" rx="8" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M0 -50 V46" stroke="${INK}" stroke-width="5"/><path d="M-56 -26 H-14 M-56 -6 H-14 M14 -26 H56 M14 -6 H56" stroke="#9ca3af" stroke-width="5"/></g>` : '',
  });
  const bpmPts = [[0, 72], [SCARE, 72], [SCARE + 0.4, 150]];
  const bu = prog(tf, SCARE, SCARE + 0.25);
  const buText = tf >= SCARE ? `<g transform="translate(760 560) scale(${f1(lerp(2.6, 1, easeOut(bu)))}) rotate(-10)">${txt(0, 0, 'BU!', 190, { fill: '#fff', stroke: INK, sw: 24 })}</g>` : '';
  const zz = t < 14.9 && t > 12.6 ? [0, 1, 2].map((i) => { const ph = ((t * 0.6 + i / 3) % 1); return txt(560 + ph * 80, 720 - ph * 140, 'z', 40 + ph * 30, { fill: '#fff', sw: 8, opacity: Math.sin(ph * Math.PI) }); }).join('') : '';
  let inner = `${room(t, { dark })}${g}${k}${zz}${buText}
    ${burst(700, 620, t, SCARE, { n: 24, r0: 120, grow: 320, len: 180, color: '#fff', w: 16 })}
    ${ring(470, 800, t, SCARE, { r: 520, w: 24 })}
    <g transform="translate(830 1170) scale(0.72)">${monitorAt(0, 0, tf, bpmPts, { color: tf >= SCARE ? '#f87171' : '#4ade80' })}</g>`;
  // congelamento: tudo para, fica azulado e a câmera entra na cabeça
  if (t >= FREEZE) {
    const zk = easeIn(prog(t, 17.15, 17.75));
    inner = `${cam(inner, 430, 790, lerp(1, 4.2, zk))}
      <rect x="70" y="380" width="940" height="900" fill="#1e3a8a" opacity="${f1(0.28 * prog(t, FREEZE, FREEZE + 0.1))}"/>
      ${[...Array(10)].map((_, i) => `<path d="M70 ${f1(380 + ((i * 97 + t * 600) % 900))} H1010" stroke="#fff" stroke-width="3" opacity="0.18"/>`).join('')}`;
  }
  const top = t < SCARE ? seqLabel(540, 300, t, [[13.3, 'TUDO EM SILÊNCIO...', NIGHT_L, '#fff'], [14.45, 'TUDO CALMO...', NIGHT_L, '#fff']], { size: 50 })
    : t >= FREEZE ? label(540, 300, '⏸  PAUSA! VAMOS VER POR DENTRO', t, FREEZE + 0.05, { size: 42, bg: '#fff' }) : '';
  return `${scope(inner, t, { bg: '#000', particles: 0, vig: 0.4, stroke: t >= FREEZE ? '#fff' : INK })}${top}
    ${t >= SCARE && t < FREEZE ? speedLines(t, 1 - prog(t, SCARE + 0.4, FREEZE), { color: '#fff' }) : ''}`;
}

// ---------- CENA 3: cérebro e amígdala ----------
const HX = 170, HY = 470, HS = 1.3;
const hp = (p) => [HX + p[0] * HS, HY + p[1] * HS];
function sCerebro(t) {
  const glow = prog(t, 19.6, 20.2) * (1 - prog(t, 25.9, 26.2));
  let sig = '';
  // olhos e ouvidos mandam o sinal (18.0 → 20.0)
  if (t < 23.2) {
    const k1 = prog(t, 18.3, 19.9), k2 = prog(t, 18.8, 20.0);
    const eyeP = [EYE, [400, 280], THAL], earP = [EAR, [270, 290], THAL];
    if (k1 > 0 && k1 < 1) { const [x, y] = travel(eyeP, k1); sig += bolt(EYE[0], EYE[1], x, y, t, { w: 7, amp: 10, n: 5 }); }
    if (k2 > 0 && k2 < 1) { const [x, y] = travel(earP, k2); sig += bolt(EAR[0], EAR[1], x, y, t, { w: 7, amp: 10, n: 5, color: '#60a5fa', glow: '#bfdbfe' }); }
    sig += ring(THAL[0], THAL[1], t, 19.95, { color: SUN, r: 120, w: 10 });
  }
  // corrida: rota rápida (amígdala) × rota lenta (córtex, "entender")
  let race = '';
  if (t >= 20.6 && t < 23.4) {
    const kf = easeOut(prog(t, 20.9, 21.4)), ks = prog(t, 20.9, 23.4) * 0.55;
    const fast = [THAL, AMY], slow = [THAL, [300, 170], [380, 140], [440, 190]];
    race += `<path d="${poly(slow)}" stroke="#93c5fd" stroke-width="10" fill="none" stroke-dasharray="4 16" stroke-linecap="round"/>`;
    const [sx, sy] = travel(slow, ks);
    race += `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="14" fill="#60a5fa" stroke="${INK}" stroke-width="4"/>`;
    if (kf < 1) { const [fx, fy] = travel(fast, kf); race += bolt(THAL[0], THAL[1], fx, fy, t, { w: 8, amp: 8, n: 4, color: '#ff3b3b', glow: '#fecaca' }); }
    else race += `<path d="M${THAL[0]} ${THAL[1]} L${AMY[0]} ${AMY[1]}" stroke="#ff3b3b" stroke-width="10" stroke-linecap="round"/>`;
  }
  const amyK = pop(t, 21.3, 0.4), alarm = prog(t, 25.0, 25.6);
  const amy = t >= 21.3 ? amygdala(AMY[0], AMY[1], 0.62 * amyK, t, { alarm, face: t > 23.4 }) : '';
  const scene0 = `<g transform="translate(${HX} ${HY}) scale(${HS})">${head(t, { glow: glow * 0.7 })}${sig}${race}${amy}
      ${t >= 18.0 && t < 20.4 ? `<g opacity="${f1(1 - prog(t, 19.8, 20.3))}">${[0, 1, 2].map((i) => `<path d="M${560 + i * 26} ${250 + i * 18} L${520} ${296}" stroke="${SUN}" stroke-width="6" stroke-linecap="round" opacity="${f1(0.5 + 0.5 * Math.sin(t * 12 + i))}"/>`).join('')}
        ${[0, 1, 2].map((i) => `<path d="M${180 - i * 22} ${330} q-14 -${18 + i * 10} 0 -${36 + i * 20}" stroke="#60a5fa" stroke-width="6" fill="none" transform="translate(${-i * 4} ${18 + i * 10})" opacity="${f1(0.5 + 0.5 * Math.sin(t * 12 + i))}"/>`).join('')}</g>` : ''}
    </g>`;
  // aproxima da amígdala
  const zk = easeInOut(prog(t, 23.2, 24.6));
  const [ax, ay] = hp(AMY);
  let inner = cam(scene0, lerp(540, ax, zk), lerp(830, ay, zk), lerp(1, 2.6, zk));
  if (t >= 23.2 && t < 25.9) inner += `<circle cx="540" cy="830" r="${f1(lerp(500, 210, zk))}" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="14 18" opacity="${f1(zk)}"/>`;
  // alarme: a amígdala aperta o botão
  if (t >= 25.9) {
    const press = easeOut(prog(t, 26.25, 26.4)) * (1 - prog(t, 26.9, 27.1)) + easeOut(prog(t, 27.2, 27.3));
    const pulse = 0.5 + 0.5 * Math.sin(t * 16);
    inner = `<rect x="70" y="380" width="940" height="900" fill="url(#redBg)"/>
      <rect x="70" y="380" width="940" height="900" fill="#fff" opacity="${f1(0.15 * pulse * prog(t, 26.3, 26.4))}"/>
      ${siren(540, 560, 1.15, t, t > 26.3)}
      ${amygdala(330, 860, 2.3 * pop(t, 25.9), t, { alarm: 1, rot: -10 })}
      <path d="M${f1(lerp(420, 520, press))} ${f1(lerp(820, 880, press))} Q470 760 420 830" stroke="${INK}" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="M${f1(lerp(420, 520, press))} ${f1(lerp(820, 880, press))} Q470 760 420 830" stroke="#ff4d6d" stroke-width="18" fill="none" stroke-linecap="round"/>
      <circle cx="${f1(lerp(420, 540, press))}" cy="${f1(lerp(820, 890, press))}" r="26" fill="#ff4d6d" stroke="${INK}" stroke-width="7"/>
      ${alarmButton(700, 960, 1.15, press, t)}
      ${burst(700, 960, t, 26.36, { n: 20, r0: 150, grow: 260, color: SUN, len: 130 })}
      ${ring(700, 960, t, 26.36, { r: 520, color: '#fff' })}${ring(700, 960, t, 27.26, { r: 520, color: SUN })}`;
  }
  const top = seqLabel(540, 300, t, [[18.0, 'OLHOS + OUVIDOS 👀', '#fff'], [19.7, 'SINAL PRO CÉREBRO ⚡', SUN], [23.6, 'UMA PEQUENA REGIÃO...', '#fff'], [25.0, 'AMÍGDALA', '#ff8fab'], [26.35, 'ALARME LIGADO! 🚨', '#ef4444', '#fff']], { size: 52 });
  const bot = seqLabel(540, 1320, t, [[20.85, 'ANTES DE VOCÊ ENTENDER!', SUN], [25.3, 'FORMATO DE AMÊNDOA 🌰', '#fff'], [25.9, '']]);
  const callouts = t >= 21.2 && t < 23.2 ? `${callout(...hp(AMY), 840, 1180, 'ROTA RÁPIDA ⚡', t, 21.25, { bg: '#ff8fab' })}${callout(...hp([440, 190]), 820, 470, 'ROTA LENTA 🐢', t, 21.7, { bg: '#bfdbfe' })}` : '';
  return `${scope(inner, t, { bg: t >= 25.9 ? '#7f1d1d' : 'url(#nightBg)', particles: 14 })}${callouts}${top}${t < 25.9 ? bot : ''}`;
}

// ---------- CENA 4: nervos, suprarrenais e adrenalina ----------
const BX = 540, BY = 840, BS = 0.75;
function sGlandulas(t) {
  const nk = prog(t, 28.4, 30.1);
  const path = [B.brain, [0, -320], [0, -200], [0, 0], [0, 40]];
  let extra = '';
  if (nk > 0 && t < 30.6) {
    const [x, y] = travel(path, nk);
    extra += `<circle cx="${f1(x)}" cy="${f1(y)}" r="46" fill="url(#goldGlow)"/><circle cx="${f1(x)}" cy="${f1(y)}" r="16" fill="#fff" stroke="${SUN}" stroke-width="6"/>`;
    for (let i = 1; i < 6; i++) { const [tx, ty] = travel(path, Math.max(0, nk - i * 0.03)); extra += `<circle cx="${f1(tx)}" cy="${f1(ty)}" r="${12 - i * 2}" fill="${SUN}" opacity="${f1(0.8 - i * 0.14)}"/>`; }
    if (nk >= 1) extra += bolt(0, 40, B.adrenL[0], B.adrenL[1] - 10, t, { w: 7, amp: 8, n: 4 }) + bolt(0, 40, B.adrenR[0], B.adrenR[1] - 10, t, { w: 7, amp: 8, n: 4 });
  }
  const glandHi = t >= 30.2;
  const squeeze = t >= 35.2 ? 1 + 0.18 * Math.max(0, Math.sin(t * 14)) : 1 + (glandHi ? 0.08 * Math.sin(t * 6) : 0);
  // gotas douradas saindo das glândulas
  let drops = '';
  if (t >= 35.3) for (const sx of [-1, 1]) for (let i = 0; i < 14; i++) {
    const ph = ((t - 35.3) * 0.9 + i / 14) % 1; if (t - 35.3 < i / 14 / 0.9) continue;
    const x0 = sx * 66, y0 = 52;
    drops += `<circle cx="${f1(x0 + sx * ph * 70 + Math.sin(i * 3) * ph * 40)}" cy="${f1(y0 - ph * 120 + ph * ph * 160)}" r="${f1(8 * (1 - ph) + 3)}" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>`;
  }
  const glandGlow = glandHi ? [B.adrenL, B.adrenR].map(([x, y]) => `<circle cx="${x}" cy="${y - 8}" r="${f1(40 * squeeze)}" fill="url(#goldGlow)"/>`).join('') : '';
  const bodyG = `<g transform="translate(${BX} ${BY}) scale(${BS})">${body(t, { nerve: nk > 0 && nk < 1 ? 1 : 0, hi: { adrenL: glandHi, adrenR: glandHi, brain: nk > 0 && nk < 0.2 }, vessels: 0.45,
        organOp: { liver: 1 - 0.8 * prog(t, 30.3, 31.0), stomach: 1 - 0.8 * prog(t, 30.3, 31.0), lungL: 1 - 0.6 * prog(t, 30.3, 31.0), lungR: 1 - 0.6 * prog(t, 30.3, 31.0) } })}
      ${glandGlow}${extra}${drops}${t >= 36.0 ? adrenFlow(t, prog(t, 36.0, 37.8) * 0.5, { n: 4 }) : ''}</g>`;
  const zk = easeInOut(prog(t, 30.3, 31.4));
  const [kx, ky] = [BX + 0 * BS, BY + 95 * BS];
  let inner = cam(bodyG, lerp(540, kx, zk), lerp(830, ky, zk), lerp(1, 3.3, zk));
  const L = (p) => [540 + (BX + p[0] * BS - kx) * 3.3, 830 + (BY + p[1] * BS - ky) * 3.3];
  let pts = '';
  if (t >= 32.7 && t < 38.1) pts = `${callout(...L([-66, 125]), 300, 1150, 'RIM', t, 32.9, { bg: '#fecdd3' })}${callout(...L([66, 125]), 780, 1150, 'RIM', t, 33.0, { bg: '#fecdd3' })}
      ${callout(...L([-66, 60]), 290, 520, 'SUPRARRENAL', t, 33.75, { bg: GOLD })}${callout(...L([66, 60]), 790, 520, 'SUPRARRENAL', t, 33.85, { bg: GOLD })}`;
  // revelação: a adrenalina!
  if (t >= 38.0) {
    const k = pop(t, 38.2, 0.5);
    inner = `<rect x="70" y="380" width="940" height="900" fill="url(#goldBg)"/>
      ${[...Array(16)].map((_, i) => `<path d="M540 800 L${f1(540 + Math.cos(i * Math.PI / 8 + t * 0.6) * 900)} ${f1(800 + Math.sin(i * Math.PI / 8 + t * 0.6) * 900)} L${f1(540 + Math.cos(i * Math.PI / 8 + 0.18 + t * 0.6) * 900)} ${f1(800 + Math.sin(i * Math.PI / 8 + 0.18 + t * 0.6) * 900)}Z" fill="#fff" opacity="0.22"/>`).join('')}
      ${molecule(300, 560, 0.75 * k, t * 0.6)}${molecule(800, 1120, 0.6 * k, -t * 0.5)}
      ${adrenHero(540, 790, 1.35 * k, t)}
      ${[0, 1, 2, 3, 4, 5].map((i) => sparkle(160 + rnd(i) * 760, 450 + rnd(i + 2) * 760, 22 * Math.abs(Math.sin(t * 4 + i)), t * 90, '#fff', k)).join('')}
      <g transform="translate(540 1185) scale(${pop(t, 38.35, 0.45)}) rotate(-3)">${txt(0, 0, 'ADRENALINA!', 128, { fill: '#fff', stroke: INK, sw: 22 })}</g>
      ${burst(540, 790, t, 38.25, { n: 26, r0: 250, grow: 300, color: '#fff', len: 200, w: 18 })}${ring(540, 790, t, 38.25, { r: 600, w: 30 })}`;
  }
  const top = seqLabel(540, 300, t, [[28.4, 'O ALARME DESCE PELOS NERVOS ⚡', '#fff'], [30.4, '2 GLÂNDULAS PEQUENININHAS', '#fff'], [32.5, 'EM CIMA DOS RINS', '#fff'], [33.8, 'AS SUPRARRENAIS', GOLD], [38.1, 'O MENSAGEIRO PODEROSO', SUN]], { size: 44 });
  const bot = t < 38.0 ? seqLabel(540, 1320, t, [[35.35, 'DESPEJAM NO SANGUE 💧', GOLD], [36.6, 'UM MENSAGEIRO PODEROSO...', '#fff']], { size: 44 }) : '';
  return `${scope(inner, t, { bg: 'url(#nightBg)', particles: 10 })}${pts}${top}${bot}`;
}

// ---------- CENA 5: o corpo acelera (espalha, coração, pulmões) ----------
function sEspalha(t) {
  let inner = '', top = '', bot = '';
  if (t < 43.4) {
    const k = prog(t, 40.3, 42.7);
    const glow = `<circle cx="540" cy="760" r="${f1(200 + k * 400)}" fill="url(#goldGlow)" opacity="${f1(k * 0.8)}"/>`;
    inner = `<rect x="70" y="380" width="940" height="900" fill="url(#nightBg)"/>${glow}
      <g transform="translate(${BX} ${BY}) scale(${BS})">${body(t, { vessels: 0.35 + k * 0.4, bpm: 120 })}${adrenFlow(t, k, { n: 9 })}</g>
      ${stopwatch(870, 500, 0.6 * pop(t, 40.4), (t - 40.4) * 720)}
      ${ring(540, 840, t, 40.45, { color: GOLD, r: 600, w: 22 })}`;
    top = label(540, 300, 'EM SEGUNDOS ⏱️', t, 40.45, { size: 54, bg: '#fff' });
    bot = label(540, 1320, 'PELO CORPO INTEIRO ✨', t, 41.75, { size: 46, bg: GOLD });
  } else if (t < 46.0) {
    const pts = [[43.4, 80], [44.3, 80], [45.0, 155]];
    const ph = beats(t, pts), bb = Math.exp(-(((ph % 1) - 0.05) ** 2) / 0.003);
    const s = lerp(1.9, 2.5, prog(t, 45.0, 45.4)) * (1 + 0.06 * bb * prog(t, 44.9, 45.3));
    let rings = '';
    for (let i = 0; i < 4; i++) { const p = (ph - i) % 1; if (t > 44.2) rings += `<circle cx="540" cy="760" r="${f1(180 + ((ph % 1) + i) * 120)}" fill="none" stroke="#fecaca" stroke-width="${f1(10 * (1 - ((ph % 1) + i) / 4))}" opacity="${f1(0.6 * (1 - ((ph % 1) + i) / 4))}"/>`; }
    inner = `<rect x="70" y="380" width="940" height="900" fill="url(#redBg)"/>${rings}
      ${heartAt(540, 760, s, t, pts, { scared: false, amp: lerp(0.08, 0.2, prog(t, 44.4, 45.3)) })}
      <g transform="translate(540 1150)">${monitorAt(0, 0, t, pts, { color: '#4ade80' })}</g>
      ${t > 44.4 ? speedLines(t, prog(t, 44.4, 44.8) * 0.7, { cx: 540, cy: 760, color: '#fff' }) : ''}`;
    top = label(540, 300, 'O CORAÇÃO ❤️', t, 43.55, { size: 54, bg: '#fff' });
    bot = seqLabel(540, 1320, t, [[44.4, 'MAIS RÁPIDO ⚡', SUN], [45.15, 'MAIS FORTE 💥', CORAL, '#fff']], { size: 52 });
  } else {
    const open = easeOut(prog(t, 46.5, 47.4));
    let bubbles = '';
    for (let i = 0; i < 16; i++) {
      const ph = ((t * (0.55 + rnd(i) * 0.3) + i / 16) % 1);
      if (t < 46.6 + (i / 16) * 0.8) continue;
      const side = i % 2 ? 1 : -1;
      const pathO = [[540, 400], [540, 650], [540 + side * 60, 760], [540 + side * (120 + rnd(i) * 140), 800 + rnd(i + 2) * 200]];
      const [x, y] = travel(pathO, ph);
      bubbles += o2(x, y, 0.75 + 0.3 * open);
    }
    inner = `<rect x="70" y="380" width="940" height="900" fill="url(#tealBg)"/>
      ${lungs(540, 850, 1.35, t, { open, breath: Math.sin(t * 9) * open })}${bubbles}
      ${[0, 1, 2].map((i) => ring(540, 850, t, 47.2 + i * 0.25, { color: '#fff', r: 400, w: 12 })).join('')}`;
    top = label(540, 300, 'OS PULMÕES', t, 46.05, { size: 54, bg: '#fff' });
    bot = seqLabel(540, 1320, t, [[47.15, 'CANAIS DE AR SE ABREM', '#fff'], [48.75, '+ OXIGÊNIO 💨', '#7dd3fc']], { size: 48 });
  }
  return `${scope(inner, t, { bg: '#000', particles: 12 })}${top}${bot}`;
}

// ---------- CENA 6: pupilas, fígado, músculos ----------
function sTurbo(t) {
  let inner = '', top = '', bot = '';
  if (t < 52.7) {
    const pk = easeOut(prog(t, 50.75, 51.35)), pupil = lerp(34, 112, pk) + Math.sin(t * 3) * 2;
    let rays = '';
    for (let i = 0; i < 9; i++) {
      const k = prog(t, 51.4 + i * 0.05, 51.9 + i * 0.05);
      if (k <= 0) continue;
      const x0 = 120 + i * 50, y0 = 400;
      rays += `<path d="M${x0} ${y0} L${f1(lerp(x0, 540, k))} ${f1(lerp(y0, 830, k))}" stroke="#fde68a" stroke-width="${f1(26 - i)}" stroke-linecap="round" opacity="0.55"/>`;
    }
    inner = `<rect x="70" y="380" width="940" height="900" fill="#0f172a"/>
      <circle cx="160" cy="420" r="${f1(110 + Math.sin(t * 3) * 8)}" fill="url(#goldGlow)"/>${sparkle(160, 420, 46, t * 40, '#fde68a')}
      ${bigEye(540, 830, 1.38, t, pupil)}${rays}
      ${ring(540, 830, t, 50.8, { color: '#5eead4', r0: 60, r: 240, w: 14 })}`;
    top = label(540, 300, 'PUPILAS DILATADAS 👁️', t, 50.2, { size: 50, bg: '#fff' });
    bot = label(540, 1320, '+ LUZ ENTRANDO ☀️', t, 51.95, { size: 48, bg: SUN });
  } else if (t < 56.4) {
    let sug = '';
    for (let i = 0; i < 22; i++) {
      const st = 53.6 + i * 0.12; if (t < st) continue;
      const ph = ((t - st) * 0.45) % 1;
      const a = -Math.PI / 2 + (rnd(i) - 0.5) * 2.2, d = 120 + ph * 430;
      sug += sugar(540 + Math.cos(a) * d, 760 + Math.sin(a) * d * 0.9, 0.7 + rnd(i + 1) * 0.5, t * 90 + i * 30);
    }
    const fuel = easeOut(prog(t, 55.1, 55.9)) * 0.9 + 0.1;
    inner = `<rect x="70" y="380" width="940" height="900" fill="url(#goldBg)"/>
      <rect x="70" y="1080" width="940" height="120" fill="#d9364f" stroke="${INK}" stroke-width="8"/>
      ${[...Array(8)].map((_, i) => sugar(70 + ((i * 140 + t * 220) % 1000), 1140 + Math.sin(i) * 20, 0.6, t * 80 + i * 40)).join('')}
      ${liver(540, 780, 1.4, t, { squeeze: prog(t, 53.5, 53.9) })}${sug}
      ${gauge(850, 560, 0.85 * pop(t, 55.0), fuel, 'ENERGIA')}
      ${burst(850, 530, t, 55.65, { n: 14, r0: 110, grow: 120, color: '#22c55e', len: 70 })}`;
    top = label(540, 300, 'O FÍGADO', t, 52.85, { size: 54, bg: '#fff' });
    bot = seqLabel(540, 1320, t, [[53.65, 'SOLTA AÇÚCAR (GLICOSE)', '#fff'], [55.05, 'COMBUSTÍVEL EXTRA! ⛽', '#22c55e', '#fff']], { size: 46 });
  } else if (t < 58.5) {
    const k = prog(t, 56.6, 57.6);
    let arrows = '';
    for (const v of [VESSELS[1], VESSELS[2], VESSELS[3], VESSELS[4]]) for (let i = 0; i < 5; i++) {
      const ph = (t * 0.7 + i / 5) % 1; if (ph > k) continue;
      const [x, y] = travel(v, ph);
      arrows += `<circle cx="${f1(x)}" cy="${f1(y)}" r="12" fill="#ff3b3b" stroke="${INK}" stroke-width="3"/>`;
    }
    inner = `<rect x="70" y="380" width="940" height="900" fill="url(#nightBg)"/>
      <g transform="translate(${BX} ${BY}) scale(${BS})">${body(t, { vessels: 0.25, organOp: { stomach: 1 - 0.65 * k, liver: 1 - 0.3 * k }, bpm: 150 })}${arrows}
        ${[[-262, 100], [262, 100], [-80, 420], [80, 420]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${f1(60 + 12 * Math.sin(t * 9 + i))}" fill="url(#redGlow)" opacity="${f1(k)}"/>`).join('')}
        <g opacity="${f1(k)}">${txt(62, 110, '💤', 60, { stroke: 'none', sw: 0 })}</g></g>`;
    top = seqLabel(540, 300, t, [[57.1, 'O SANGUE É DESVIADO ➜', '#fff'], [57.85, 'PARA OS MÚSCULOS', CORAL, '#fff']], { size: 48 });
  } else {
    const flex = easeOut(prog(t, 58.7, 59.5)) + 0.08 * Math.sin(t * 10) * prog(t, 59.5, 59.8);
    inner = `<rect x="70" y="380" width="940" height="900" fill="url(#redBg)"/>
      ${speedLines(t, prog(t, 59.6, 59.9) * 0.8, { cx: 600, cy: 800, color: '#fff' })}
      ${arm(600, 900, 1.25, t, clamp(flex), { glow: prog(t, 59.0, 59.8) })}
      ${[0, 1, 2, 3].map((i) => sparkle(380 + i * 150, 560 + rnd(i) * 80, 26 * prog(t, 59.7, 60.0), t * 120 + i * 40, '#fff')).join('')}
      ${burst(540, 760, t, 59.75, { n: 22, r0: 220, grow: 240, color: SUN, len: 160 })}${ring(540, 800, t, 59.75, { r: 560, w: 26 })}`;
    top = label(540, 300, 'OS MÚSCULOS 💪', t, 58.55, { size: 54, bg: '#fff' });
    bot = label(540, 1320, 'PRONTOS PRA AGIR!', t, 59.0, { size: 54, bg: SUN });
  }
  return `${scope(inner, t, { bg: '#000', particles: 10 })}${top}${bot}`;
}

// ---------- CENA 7: pálido, suor frio, frio na barriga, arrepio ----------
function sSinais(t) {
  let inner = '', top = '', bot = '';
  if (t < 63.4) {
    const pale = easeInOut(prog(t, 61.4, 62.3)), sweat = prog(t, 62.4, 62.8);
    inner = `<rect x="70" y="380" width="940" height="900" fill="${mixC('#fecaca', '#bfdbfe', pale)}"/>
      ${[...Array(7)].map((_, i) => `<circle cx="${f1(140 + rnd(i) * 800)}" cy="${f1(420 + ((rnd(i + 3) * 860 + t * 80) % 860))}" r="${f1(8 + rnd(i) * 10)}" fill="#fff" opacity="${f1(0.3 * pale)}"/>`).join('')}
      ${kid(540, 790, 2.1, t, { scared: 0.55, pale, sweat, look: { x: -0.2, y: 0 }, frown: 1 })}
      ${t > 61.6 ? `<g transform="translate(860 520) scale(${pop(t, 61.7)})"><rect x="-70" y="-110" width="140" height="220" rx="16" fill="#fff" stroke="${INK}" stroke-width="7"/>
        ${[0, 1, 2, 3, 4].map((i) => `<rect x="-50" y="${-90 + i * 40}" width="100" height="30" rx="6" fill="${mixC('#f2c09a', '#eef0e6', i / 4)}" stroke="${INK}" stroke-width="3"/>`).join('')}
        <path d="M-90 ${f1(lerp(-75, 85, pale))} l22 12 l-22 12Z" fill="${CORAL}" stroke="${INK}" stroke-width="4"/></g>` : ''}`;
    top = seqLabel(540, 300, t, [[61.65, 'VOCÊ FICA PÁLIDO 😨', '#fff'], [62.45, 'SUOR FRIO 💧', '#7dd3fc']], { size: 50 });
  } else if (t < 67.2) {
    const frost = prog(t, 63.9, 64.9), paused = t >= 66.35;
    const tt = paused ? 66.35 : t;
    inner = `<rect x="70" y="380" width="940" height="900" fill="${mixC('#ffe4e6', '#dbeafe', frost)}"/>
      ${[...Array(10)].map((_, i) => sparkle(120 + rnd(i) * 840, 420 + rnd(i + 4) * 820, 14 * frost, t * 50 + i * 30, '#fff', 0.9)).join('')}
      ${stomach(540, 820, 1.55, tt, { frost, churn: paused ? 0 : 1 - frost * 0.5, zz: paused })}
      ${paused ? `<g transform="translate(540 820) scale(${pop(t, 66.35, 0.35)})"><circle r="150" fill="${INK}" opacity="0.75"/><rect x="-62" y="-80" width="44" height="160" rx="10" fill="#fff"/><rect x="18" y="-80" width="44" height="160" rx="10" fill="#fff"/></g>` : ''}`;
    top = seqLabel(540, 300, t, [[63.6, 'FRIO NA BARRIGA 🧊', '#bae6fd']], { size: 52 });
    bot = seqLabel(540, 1320, t, [[65.5, 'A DIGESTÃO...', '#fff'], [66.35, 'ENTRA EM PAUSA ⏸', SUN]], { size: 50 });
  } else {
    const k = back(prog(t, 67.6, 68.4)), z = lerp(1, 1.12, prog(t, 67.2, 69.4));
    inner = `${cam(skinHairs(t, clamp(k, 0, 1.15)), 540, 830, z)}
      ${[...Array(8)].map((_, i) => sparkle(120 + rnd(i) * 840, 420 + rnd(i + 7) * 820, 20 * prog(t, 68.2, 68.5) * Math.abs(Math.sin(t * 5 + i)), t * 80, '#fff')).join('')}`;
    top = label(540, 300, 'E ATÉ OS PELOS SE ARREPIAM!', t, 67.6, { size: 42, bg: '#fff' });
  }
  return `${scope(inner, t, { bg: '#000', particles: 8 })}${top}${bot}`;
}

// ---------- CENA 8: luta ou fuga + herança peluda ----------
function sLutaFuga(t) {
  let inner = '', top = '', bot = '';
  if (t < 76.3) {
    const hiL = prog(t, 73.8, 74.0) * (1 - prog(t, 75.2, 75.4)), hiR = prog(t, 75.35, 75.55);
    const punch = Math.max(0, Math.sin(t * 9)) * (t > 71.0 ? 1 : 0.3);
    const gloves = `<g fill="#ef4444" stroke="${INK}" stroke-width="7"><ellipse cx="-92" cy="132" rx="50" ry="56"/><ellipse cx="${f1(96 + punch * 70)}" cy="${f1(126 - punch * 50)}" rx="50" ry="56"/></g>
      <path d="M-120 112 q16 -20 40 -14 M${f1(70 + punch * 70)} ${f1(106 - punch * 50)} q16 -20 40 -14" stroke="#fff" stroke-width="7" fill="none" opacity="0.6" stroke-linecap="round"/>`;
    const left = `<g clip-path="url(#leftHalf)"><rect x="70" y="380" width="940" height="900" fill="${mixC('#fb7185', '#ef4444', hiL)}"/>
        ${speedLines(t, 0.4 + hiL * 0.5, { cx: 300, cy: 860, color: '#fff' })}
        ${kid(300, 820, lerp(0.95, 1.08, hiL), t, { scared: 0.0, frown: 1, look: { x: 0.8, y: 0 }, shirt: '#7f1d1d', extra: gloves })}
        ${txt(300, 1200, 'LUTA', 96, { fill: '#fff' })}</g>`;
    let streaks = '';
    for (let i = 0; i < 7; i++) { const yy = 650 + i * 70, xx = 600 + ((t * 900 + i * 130) % 500); streaks += `<path d="M${f1(xx)} ${yy} h${f1(120 + rnd(i) * 80)}" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.6"/>`; }
    const right = `<g clip-path="url(#rightHalf)"><rect x="70" y="380" width="940" height="900" fill="${mixC('#2dd4bf', '#0d9488', hiR)}"/>
        ${streaks}
        <g transform="rotate(-12 790 820)">${kid(790 + Math.sin(t * 14) * 6, 820 + Math.abs(Math.sin(t * 14)) * -14, lerp(0.95, 1.08, hiR), t, { scared: 0.9, look: { x: -0.9, y: 0 }, shirt: '#134e4a' })}</g>
        ${[0, 1, 2].map((i) => `<circle cx="${f1(960 - ((t * 300 + i * 60) % 200))}" cy="${1080 + i * 14}" r="${18 + i * 6}" fill="#fff" opacity="0.5"/>`).join('')}
        ${txt(790, 1200, 'FUGA', 96, { fill: '#fff' })}</g>`;
    const vs = pop(t, 71.45, 0.4);
    inner = `${left}${right}
      ${bolt(640, 380, 440, 1280, t, { w: 14, amp: 30, n: 10, color: '#fff', glow: SUN })}
      <g transform="translate(540 830) scale(${f1(vs * (1 + 0.05 * Math.sin(t * 12)))}) rotate(-8)"><circle r="96" fill="${INK}"/><circle r="84" fill="${SUN}" stroke="#fff" stroke-width="8"/>${txt(0, 30, 'VS', 84, { fill: INK, stroke: 'none', sw: 0 })}</g>
      ${burst(300, 820, t, 73.8, { color: '#fff', n: 16, r0: 160, grow: 160 })}${burst(790, 820, t, 75.37, { color: '#fff', n: 16, r0: 160, grow: 160 })}`;
    top = seqLabel(540, 300, t, [[70.1, 'REAÇÃO DE LUTA OU FUGA', '#fff'], [73.8, 'ENFRENTAR O PERIGO 🥊', CORAL, '#fff'], [75.35, '...OU CORRER DELE! 🏃', TEAL, '#fff']], { size: 46 });
  } else if (t < 82.3) {
    const puff = back(prog(t, 80.25, 80.9));
    const q = t < 77.3 ? pop(t, 76.45, 0.4) : 0;
    const anc = t >= 77.3 ? ancestor(540, 880, 1.25 * pop(t, 77.35, 0.4), t, clamp(puff, 0, 1.1)) : '';
    const ghostOutline = t >= 80.9 ? `<ellipse cx="540" cy="900" rx="${f1(250 + 20 * Math.sin(t * 6))}" ry="${f1(350 + 20 * Math.sin(t * 6))}" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="20 16" opacity="${f1(prog(t, 80.9, 81.2))}"/>
      ${[[-1, 0], [1, 0]].map(([s]) => `<path d="M${540 + s * 300} 900 l${s * 80} 0 m${-s * 24} -24 l${s * 24} 24 l${-s * 24} 24" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" opacity="${f1(prog(t, 81.8, 82.0))}"/>`).join('')}` : '';
    inner = `<rect x="70" y="380" width="940" height="900" fill="url(#goldBg)"/>
      <path d="M70 1180 Q300 1120 540 1170 T1010 1150 V1280 H70Z" fill="#a16207" opacity="0.5"/>
      ${q > 0 ? `<g transform="translate(540 830) scale(${q}) rotate(${f1(Math.sin(t * 6) * 6)})">${txt(0, 110, '?', 360, { fill: '#fff', stroke: INK, sw: 26 })}</g>` : ''}
      ${anc}${ghostOutline}
      ${burst(540, 760, t, 80.3, { n: 18, r0: 250, grow: 150, color: '#fff', len: 90 })}`;
    top = seqLabel(540, 300, t, [[76.4, 'E O ARREPIO? 🤔', '#fff'], [77.45, 'HERANÇA DOS ANCESTRAIS', '#fff'], [78.85, 'PELUDOS!', '#a16207', '#fff'], [80.3, 'COM OS PELOS EM PÉ...', '#fff']], { size: 50 });
    bot = seqLabel(540, 1320, t, [[81.75, 'PARECIAM MAIORES! ↔', SUN]], { size: 50 });
  } else {
    const puff = back(prog(t, 83.0, 83.4));
    inner = `<rect x="70" y="380" width="940" height="900" fill="url(#tealBg)"/>
      <rect x="70" y="1100" width="940" height="180" fill="#115e59" opacity="0.6"/>
      ${cat(600, 920, 1.25, t, clamp(puff, 0, 1.1))}
      ${burst(420, 760, t, 83.05, { n: 16, r0: 180, grow: 140, color: '#fff', len: 90 })}
      ${t >= 83.05 ? `<g transform="translate(820 560) scale(${pop(t, 83.1, 0.3)}) rotate(8)">${txt(0, 0, 'FSSST!', 80, { fill: '#fff', sw: 14 })}</g>` : ''}`;
    top = label(540, 300, 'IGUAL UM GATO ASSUSTADO 🐱', t, 82.55, { size: 44, bg: '#fff' });
  }
  return `${scope(inner, t, { bg: '#000', particles: 8 })}${top}${bot}`;
}

// ---------- CENA 9: o corpo se acalma ----------
function sCalma(t) {
  let inner = '', top = '', bot = '';
  if (t < 88.7) {
    const k = easeInOut(prog(t, 87.75, 88.2));
    const wave = prog(t, 87.8, 88.7);
    const symp = pop(t, 85.9, 0.4), para = pop(t, 86.8, 0.4);
    inner = `<rect x="70" y="380" width="940" height="900" fill="${mixC('#7f1d1d', '#0f766e', k)}"/>
      ${wave > 0 && wave < 1 ? `<circle cx="540" cy="830" r="${f1(wave * 900)}" fill="#5eead4" opacity="${f1(0.4 * (1 - wave))}"/>` : ''}
      ${modeSwitch(540, 620, 1.05 * pop(t, 84.85), 1 - k, t, { t0: 'CALMO', t1: 'ALERTA', c0: '#14b8a6', c1: '#ef4444' })}
      <g transform="translate(300 1010) scale(${symp})"><rect x="-200" y="-90" width="400" height="180" rx="30" fill="#fecaca" stroke="${INK}" stroke-width="7" opacity="${f1(1 - 0.5 * k)}"/>
        ${txt(0, -20, 'SIMPÁTICO ⚡', 42, { fill: INK, stroke: 'none', sw: 0 })}${txt(0, 40, 'ACELERA', 34, { fill: '#b91c1c', stroke: 'none', sw: 0 })}</g>
      <g transform="translate(780 1010) scale(${para * (1 + 0.08 * k)})"><rect x="-210" y="-90" width="420" height="180" rx="30" fill="#ccfbf1" stroke="${k > 0.5 ? '#fff' : INK}" stroke-width="${k > 0.5 ? 12 : 7}"/>
        ${txt(0, -20, 'PARASSIMPÁTICO', 40, { fill: INK, stroke: 'none', sw: 0 })}${txt(0, 40, 'ACALMA 😌', 34, { fill: '#0f766e', stroke: 'none', sw: 0 })}</g>
      <g opacity="${f1(prog(t, 85.3, 85.8))}">${ecg(90, 820, 900, t, lerp(150, 75, k), { color: mixC('#f87171', '#ccfbf1', k), amp: 80, w: 8 })}</g>`;
    top = seqLabel(540, 300, t, [[85.2, 'O PERIGO PASSOU ✅', '#fff'], [85.8, 'OUTRO SISTEMA ENTRA EM AÇÃO', CALM]], { size: 42 });
  } else if (t < 92.9) {
    const pts = [[0, 150], [90.6, 150], [92.2, 80]];
    const br = Math.sin(t * 2.2);
    inner = `<rect x="70" y="380" width="940" height="900" fill="url(#tealBg)"/>
      ${lungs(320, 760, 0.85, t, { open: 0.5, breath: br })}
      <g opacity="${f1(0.6 + 0.4 * br)}">${[0, 1, 2].map((i) => `<path d="M${200 + i * 60} ${f1(470 - (br + 1) * 20)} q20 -30 40 0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}</g>
      ${heartAt(790, 740, 1.15, t, pts, { amp: 0.1 })}
      <g transform="translate(540 1140)">${monitorAt(0, 0, t, pts, { color: '#4ade80' })}</g>`;
    top = seqLabel(540, 300, t, [[88.9, 'A RESPIRAÇÃO DESACELERA', '#fff'], [90.7, 'O CORAÇÃO VOLTA AO NORMAL', CALM]], { size: 42 });
  } else {
    const lvl = lerp(1, 0.32, easeOut(prog(t, 93.0, 98.6)));
    const pts = [[0, 98]];
    let mols = '';
    for (let i = 0; i < 9; i++) {
      const life = rnd(i + 3) * 5 + 93.2;
      const out = prog(t, life, life + 0.5);
      if (out >= 1) { mols += t < life + 1.0 ? `<circle cx="${f1(180 + rnd(i) * 300)}" cy="${f1(470 + rnd(i + 1) * 700)}" r="${f1(20 + prog(t, life + 0.5, life + 1) * 40)}" fill="none" stroke="#fff" stroke-width="6" opacity="${f1(1 - prog(t, life + 0.5, life + 1))}"/>` : ''; continue; }
      mols += molecule(180 + rnd(i) * 300 + Math.sin(t + i) * 10, 470 + rnd(i + 1) * 700, 0.32 * (1 - out), t * 0.4 + i, { glow: false });
    }
    inner = `<rect x="70" y="380" width="940" height="900" fill="url(#tealBg)"/>
      ${mols}
      <g transform="translate(560 830)"><rect x="-70" y="-330" width="140" height="660" rx="34" fill="#fff" stroke="${INK}" stroke-width="9"/>
        <rect x="-52" y="${f1(-312 + 624 * (1 - lvl))}" width="104" height="${f1(624 * lvl)}" rx="22" fill="${GOLD}"/>
        ${[0, 1, 2, 3].map((i) => `<path d="M-70 ${-160 + i * 120} h30" stroke="${INK}" stroke-width="6"/>`).join('')}
        <g transform="rotate(-90)">${txt(0, 120, 'ADRENALINA', 44, { fill: INK, stroke: 'none', sw: 0, ls: 3 })}</g>
        ${txt(0, 380, `${Math.round(lvl * 100)}%`, 48, { fill: '#fff' })}</g>
      ${stopwatch(840, 560, 0.75 * pop(t, 95.4), (t - 95.4) * 120)}
      ${heartAt(840, 900, 0.85 * pop(t, 95.9), t, pts, { amp: 0.12 })}
      <g transform="translate(840 1110) scale(${f1(0.62 * pop(t, 96.0))})">${monitor(0, 0, t, 98, {})}</g>`;
    top = seqLabel(540, 300, t, [[92.95, 'A ADRENALINA SAI AOS POUCOS', GOLD], [95.4, 'POR ISSO O CORAÇÃO...', '#fff']], { size: 42 });
    bot = seqLabel(540, 1320, t, [[96.7, 'AINDA FICA ACELERADO', SUN], [97.6, 'POR ALGUNS MINUTOS ⏱️', '#fff']], { size: 46 });
  }
  return `${scope(inner, t, { bg: '#000', particles: 14 })}${top}${bot}`;
}

// ---------- CENA 10: encerramento ----------
function sFim(t) {
  const k = pop(t, 99.5, 0.5);
  const globe = `<g transform="translate(540 560) scale(${k})">
    <circle r="250" fill="${INK}" transform="translate(10 12)"/>
    <circle r="250" fill="#38bdf8" stroke="${INK}" stroke-width="10"/>
    <path d="M-150 -120 q60 -60 130 -20 q40 50 -20 90 q-70 20 -110 -10 Z M40 60 q80 -30 140 20 q-10 90 -90 110 q-60 -40 -50 -130 Z" fill="#4ade80" stroke="${INK}" stroke-width="6"/>
    <path d="M-250 0 H250 M0 -250 V250" stroke="#fff" stroke-width="3" opacity="0.4"/>
    <g transform="rotate(${f1(-20 + Math.sin(t) * 3)})"><path d="M0 0 L250 0 A250 250 0 0 0 ${f1(250 * Math.cos(-1.1))} ${f1(250 * Math.sin(-1.1))} Z" fill="#fecaca" stroke="${INK}" stroke-width="8"/>
      ${heart(150, -70, 0.45, t, { bpm: 75, face: false })}${molecule(80, -150, 0.22, t * 0.5, { glow: false })}</g>
  </g>`;
  const follow = pop(t, 105.6);
  return `${globe}
    <g transform="translate(540 930) scale(${pop(t, 99.8)})">${txt(0, 0, 'O MUNDO', 104, { fill: '#fff', ls: 4 })}${txt(0, 108, 'POR DENTRO', 104, { fill: SUN })}</g>
    ${label(540, 1150, 'ONDE SEUS OLHOS NÃO ALCANÇAM 👁️', t, 104.4, { size: 38, bg: '#fff' })}
    ${follow > 0 ? `<g transform="translate(760 1262) scale(${follow}) rotate(2)">
      <rect x="-230" y="-55" width="460" height="100" rx="50" fill="${TEAL}" stroke="${INK}" stroke-width="7"/>
      ${txt(0, 14, '+ SEGUE O CANAL', 46, { fill: '#fff', stroke: 'none', sw: 0 })}</g>` : ''}`;
}

export const SCENES = [
  { a: 0, b: 6.6, f: sTitulo, tag: null },
  { a: 6.6, b: 11.7, f: sCamLenta, tag: `EP. ${EPNUM} · O CORPO HUMANO` }, // EPNUM=04 → número de outra plataforma
  { a: 11.7, b: 17.75, f: sSusto, tag: '1 · O SUSTO' },
  { a: 17.75, b: 28.1, f: sCerebro, tag: '2 · O ALARME' },
  { a: 28.1, b: 40.0, f: sGlandulas, tag: '3 · A ADRENALINA' },
  { a: 40.0, b: 49.9, f: sEspalha, tag: '4 · O CORPO ACELERA' },
  { a: 49.9, b: 60.6, f: sTurbo, tag: '4 · O CORPO ACELERA' },
  { a: 60.6, b: 69.4, f: sSinais, tag: '5 · OS SINAIS' },
  { a: 69.4, b: 84.6, f: sLutaFuga, tag: 'LUTA OU FUGA' },
  { a: 84.6, b: 99.3, f: sCalma, tag: '6 · A CALMARIA' },
  { a: 99.3, b: 999, f: sFim, tag: null },
];

// ---------- efeitos globais: tremidas, flashes e vinhetas de cor ----------
const HITS = [[0.15, 0.6, 0.9], [SCARE, 0.9, 1.4], [26.36, 0.6, 0.8], [27.26, 0.4, 0.4], [38.25, 0.8, 1.1], [44.5, 0.3, 0.3], [45.2, 0.35, 0.45],
  [55.65, 0.3, 0.25], [59.75, 0.45, 0.6], [66.35, 0.3, 0.3], [68.27, 0.3, 0.3], [71.45, 0.4, 0.5], [73.8, 0.3, 0.3], [75.37, 0.3, 0.3], [80.3, 0.4, 0.4], [83.05, 0.5, 0.6]];
function fx(t) {
  let over = '';
  const alert = prog(t, 26.3, 26.8) * (1 - prog(t, 84.6, 87.9));
  if (alert > 0 && !(t >= 46.0 && t < 49.9) && !(t >= 76.3 && t < 84.6)) over += `<rect width="1080" height="1920" fill="url(#redVig)" opacity="${f1(alert * (0.22 + 0.2 * Math.max(0, Math.sin(t * 7.5)) ** 6))}"/>`;
  const calm = prog(t, 87.8, 88.8) * (1 - prog(t, 99.0, 99.5));
  if (calm > 0) over += `<rect width="1080" height="1920" fill="url(#blueVig)" opacity="${f1(calm * 0.55)}"/>`;
  const night = prog(t, 11.8, 12.6) * (1 - prog(t, 17.6, 17.9));
  if (night > 0) over += `<rect width="1080" height="1920" fill="url(#darkVig)" opacity="${f1(night * (t >= SCARE && t < SCARE + 0.5 ? 0.3 : 0.85))}"/>`;
  over += flash(t, 0.15, 0.35, '#ff3b3b', 0.6) + flash(t, SCARE, 0.5) + flash(t, 26.36, 0.35, '#ff3b3b', 0.45) + flash(t, 38.25, 0.55, '#fff7c2')
    + flash(t, 59.75, 0.3, '#fff', 0.5) + flash(t, 71.45, 0.25, '#fff', 0.6) + flash(t, 83.05, 0.25, '#fff', 0.5) + flash(t, 87.8, 0.5, '#ccfbf1', 0.5);
  return { shake: shake(t, HITS), over };
}

export const render = makeRender(SCENES, {
  intro: [0, 6.6], cta: 99.3, fx,
  defs: MICRO_DEFS + SUSTO_DEFS + `<clipPath id="aboveSofa"><rect x="70" y="380" width="940" height="585"/></clipPath>
    <clipPath id="leftHalf"><path d="M70 380 H640 L440 1280 H70Z"/></clipPath><clipPath id="rightHalf"><path d="M640 380 H1010 V1280 H440Z"/></clipPath>`,
  rest: [[11.7, 17.75]], surprise: [[SCARE, 17.75], [26.3, 27.9], [38.2, 39.6], [83.0, 84.4]],
});
