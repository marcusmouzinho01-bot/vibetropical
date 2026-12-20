// EP. 04 — Como funciona o chuveiro elétrico por dentro.
import { clamp, lerp, prog, easeOut, easeInOut, pop, rnd, INK, TEAL, CORAL, SUN, SKY, txt, label, makeRender } from './engine.js';
import { ctaScene, ICONS } from './cta.js';
import { shower, knob, HOUSING, WATER } from './chuveiro.js';

const HOUSING_PATH = 'M370 470 H710 V610 L800 640 Q820 900 780 1000 H300 Q260 900 280 640 L370 610 Z';
export const cover = (op = 1) => `<g opacity="${op}">
  <path d="${HOUSING_PATH}" fill="${HOUSING}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
  <path d="M330 660 Q540 630 760 660" stroke="#e6e0d2" stroke-width="14" fill="none"/>
  <circle cx="540" cy="560" r="34" fill="${TEAL}" stroke="${INK}" stroke-width="6"/>${txt(540, 572, 'P', 36, { fill: '#fff', stroke: 'none', sw: 0 })}
</g>`;
const at = (inner, s, cx, cy) => `<g transform="translate(${cx} ${cy}) scale(${s}) translate(-540 -790)">${inner}</g>`;

function thermo(x, y, k, h = 420) {
  return `<g transform="translate(${x} ${y})">
    <rect x="-24" y="${-h / 2}" width="48" height="${h}" rx="24" fill="#fff" stroke="${INK}" stroke-width="7"/>
    <rect x="-12" y="${h / 2 - 20 - (h - 40) * k}" width="24" height="${(h - 40) * k + 10}" rx="12" fill="${CORAL}"/>
    <circle cx="0" cy="${h / 2 + 22}" r="42" fill="${k > 0.5 ? CORAL : SKY}" stroke="${INK}" stroke-width="7"/>
  </g>`;
}

// ---------- cenas ----------
function sHook(t) {
  const sec = Math.min(0.5, t * 0.25).toFixed(1).replace('.', ',');
  const heat = easeOut(prog(t, 0.4, 2.2));
  let steam = '';
  for (let i = 0; i < 5; i++) { const ph = (t * 0.5 + i / 5) % 1; steam += `<path d="M${250 + i * 140} ${1250 - ph * 300} q30 -40 0 -80 q-30 -40 0 -80" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" opacity="${heat * 0.7 * (1 - ph)}"/>`; }
  let tiles = '';
  for (let x = 60; x < 1020; x += 120) for (let y = 380; y < 1300; y += 120) tiles += `<rect x="${x}" y="${y}" width="116" height="116" rx="6" fill="#d9f2f0"/>`;
  return `
    <rect x="56" y="376" width="968" height="928" rx="40" fill="#b7e4df" stroke="${INK}" stroke-width="8"/>${tiles}
    ${at(shower(t, { water: 1, heat: 1, outTemp: heat }) + cover(), 0.82, 540, 760)}
    ${steam}
    ${thermo(930, 760, 0.15 + heat * 0.8, 380)}
    <g transform="translate(540 1230) scale(${pop(t, 1.0)})"><rect x="-150" y="-60" width="300" height="100" rx="50" fill="${INK}"/>${txt(0, 12, `⏱ ${sec} s`, 54, { fill: SUN, stroke: 'none', sw: 0 })}</g>
    <g transform="translate(540 270) scale(${pop(t, 0.1, 0.4)})">${txt(0, 0, 'ÁGUA QUENTE EM', 90, { fill: '#fff' })}${txt(0, 100, 'MENOS DE 1 SEGUNDO', 76, { fill: SUN })}</g>`;
}

function sIntro(t) {
  const split = 8.0;
  if (t < split) {
    const k = pop(t, 4.1, 0.5);
    return `<g transform="translate(540 420) scale(${k}) rotate(-3)">
        <rect x="-430" y="-150" width="860" height="300" rx="40" fill="${INK}" transform="translate(10 12)"/>
        <rect x="-430" y="-150" width="860" height="300" rx="40" fill="${TEAL}" stroke="${INK}" stroke-width="8"/>
        ${txt(0, -62, 'COMO FUNCIONA', 62, { fill: '#fff', stroke: 'none', sw: 0, ls: 2 })}
        ${txt(0, 30, 'O CHUVEIRO ELÉTRICO', 70, { fill: SUN, stroke: INK, sw: 12 })}
        ${txt(0, 108, 'POR DENTRO', 62, { fill: '#fff', stroke: 'none', sw: 0, ls: 6 })}
      </g>`;
  }
  const k = easeInOut(prog(t, split, split + 1.2));
  return `${at(shower(t, {}), 0.95, 540, 800)}
    <g transform="translate(${k * 900} ${-k * 200}) rotate(${k * 25} 540 800)">${at(cover(), 0.95, 540, 800)}</g>
    ${label(540, 300, 'CAMADA POR CAMADA', t, split + 0.5, { size: 54, bg: SUN })}`;
}

function sDiafragma(t) {
  const water = easeOut(prog(t, 11.0, 12.5));
  const dia = easeInOut(prog(t, 12.4, 14.0));
  const power = t > 15.6 ? 1 : 0;
  const off = t > 17.0 && t < 17.6; // "sem água..." pisca desligado
  const reg = `<g transform="translate(180 470)">
      <circle r="62" fill="#fff" stroke="${INK}" stroke-width="8"/>
      <g transform="rotate(${-easeOut(prog(t, 10.4, 11.2)) * 90})"><rect x="-14" y="-62" width="28" height="124" rx="12" fill="${CORAL}" stroke="${INK}" stroke-width="6"/></g>
      ${txt(0, 104, 'REGISTRO', 30, { fill: '#fff' })}</g>`;
  return `${at(shower(t, { water: off ? 0 : water, diaphragm: off ? 0 : dia, power: off ? 0 : power, hi: t > 13.8 && t < 15.5 ? 'diafragma' : null }), 1.05, 560, 820)}
    ${reg}
    ${t > 15.8 && t < 17 ? `<g transform="translate(860 560) scale(${pop(t, 15.8)})">${txt(0, 0, '⚡', 120, { fill: SUN, stroke: 'none', sw: 0 })}</g>` : ''}
    ${label(560, 300, 'O DIAFRAGMA', t, 14.0, { size: 64, bg: '#fff' })}
    ${label(780, 420, 'BORRACHINHA', t, 13.0, { size: 36, bg: SUN, rot: 5 })}
    ${label(540, 1320, t < 17 ? 'ELA LIGA A ENERGIA ⚡' : 'SEM ÁGUA = SEM ENERGIA', t, t < 17 ? 16.0 : 17.0, { size: 46, bg: t < 17 ? SUN : CORAL, fg: t < 17 ? INK : '#fff' })}`;
}

function sResistencia(t) {
  const heat = easeInOut(prog(t, 23.2, 26.2));
  const z = easeInOut(prog(t, 18.8, 20.2)) * (1 - easeInOut(prog(t, 26.9, 27.9)));
  const s = lerp(1.0, 1.6, z);
  return `<g transform="translate(540 ${lerp(800, 830, z)}) scale(${s}) translate(-540 ${-lerp(790, 800, z)})">${shower(t, { water: 1, heat, outTemp: t > 27.2 ? easeOut(prog(t, 27.2, 28.5)) : 0, hi: t > 20 && t < 23 ? 'resistencia' : null })}</g>
    ${label(540, 300, 'A RESISTÊNCIA', t, 22.0, { size: 64, bg: '#fff' })}
    ${label(760, 470, 'FIO ENROLADO', t, 20.0, { size: 38, bg: SUN, rot: 5 })}
    ${label(540, 1320, t < 27.2 ? 'FICA VERMELHO! 🔥' : 'A ÁGUA ESQUENTA ENCOSTANDO', t, t < 27.2 ? 25.9 : 27.2, { size: 46, bg: t < 27.2 ? CORAL : SKY, fg: '#fff' })}`;
}

function sEnergia(t) {
  const sc = 0.115; // px por watt
  const base = 1150;
  const k1 = easeOut(prog(t, 29.6, 30.8));
  const parts = [['MICRO-ONDAS', 1200, '#94a3b8', 33.1], ['TV', 100, SKY, 32.5], ['GELADEIRA', 150, '#7dd3fc', 31.7]];
  let stack = '', y = base;
  for (const [n, w, c, at0] of parts) {
    const k = easeOut(prog(t, at0, at0 + 0.4));
    if (k <= 0) continue;
    const h = w * sc * k;
    stack += `<rect x="640" y="${y - h}" width="200" height="${h}" fill="${c}" stroke="${INK}" stroke-width="6"/>`;
    if (h > 30) stack += txt(740, y - h / 2 + 12, n, 28, { fill: '#fff' });
    y -= h;
  }
  const tvIcon = (x, yy) => `<rect x="${x - 60}" y="${yy - 40}" width="120" height="80" rx="10" fill="#1e293b" stroke="${INK}" stroke-width="6"/><path d="M${x - 20} ${yy + 52} H${x + 20}" stroke="${INK}" stroke-width="8"/>`;
  return `
    <rect x="110" y="380" width="860" height="880" rx="50" fill="#fff8e6" stroke="${INK}" stroke-width="8"/>
    <rect x="240" y="${base - 5500 * sc * k1}" width="200" height="${5500 * sc * k1}" fill="${CORAL}" stroke="${INK}" stroke-width="7"/>
    ${k1 > 0.9 ? txt(340, base - 5500 * sc - 24, '≈ 5.500 W', 46, { fill: CORAL }) : ''}
    ${stack}
    ${t > 33.5 ? txt(740, y - 24, '≈ 1.450 W', 42, { fill: '#fff' }) : ''}
    <path d="M180 ${base} H900" stroke="${INK}" stroke-width="8"/>
    ${txt(340, base + 60, 'CHUVEIRO', 40, { fill: '#fff' })}
    ${t > 31.6 ? `<g transform="translate(740 ${base + 70}) scale(0.5)">${ICONS.GELADEIRA(-160, 0)}${tvIcon(0, 0)}${ICONS['MICRO-ONDAS'](190, 0)}</g>` : ''}
    ${label(540, 300, 'ELE PUXA MUITA ENERGIA', t, 29.4, { size: 50, bg: '#fff' })}
    ${label(540, 1320, 'MAIS QUE OS TRÊS JUNTOS!', t, 34.0, { size: 46, bg: SUN })}`;
}

function sVeraoInverno(t) {
  const winter = t >= 37.5;
  const pos = winter ? 2 : 1;
  const heat = winter ? lerp(0.62, 1, easeOut(prog(t, 37.6, 38.6))) : 1;
  const hi = t > 39.3 && t < 41 ? 'tap' : null;
  const seq = t < 42.1 ? null : t < 43.1 ? ['MENOS RESISTÊNCIA', '#fff', INK] : t < 44.2 ? ['→ MAIS CORRENTE', SKY, '#fff'] : ['→ MAIS CALOR 🔥', CORAL, '#fff'];
  const seqAt = t < 43.1 ? 42.1 : t < 44.2 ? 43.1 : 44.2;
  return `${at(shower(t, { water: 1, heat, mode: winter ? 'inverno' : 'verao', outTemp: winter ? 1 : 0.6, hi }), 0.9, 560, 800)}
    <g transform="translate(175 1150) scale(${pop(t, 34.8)})">${knob(0, 0, pos, t, 0.85)}</g>
    ${label(560, 300, winter ? 'INVERNO: PEDAÇO MENOR!' : 'VERÃO: FIO INTEIRO', t, winter ? 37.5 : 36.4, { size: 52, bg: winter ? CORAL : SUN, fg: winter ? '#fff' : INK })}
    ${winter && t > 39.3 ? `<g opacity="${prog(t, 39.3, 39.6)}"><path d="M${350 + 7 * 27.1} 700 H730" stroke="${SUN}" stroke-width="10" stroke-dasharray="16 12"/>${txt(560, 670, 'SÓ ESTE PEDAÇO', 36, { fill: SUN })}</g>` : ''}
    ${seq ? label(540, 1320, seq[0], t, seqAt, { size: 50, bg: seq[1], fg: seq[2] }) : ''}`;
}

function sDica(t) {
  const water = 1 - 0.55 * easeInOut(prog(t, 47.6, 48.8));
  const outTemp = lerp(0.5, 1, easeInOut(prog(t, 48.9, 50.6)));
  const reg = `<g transform="translate(180 520)">
      <circle r="62" fill="#fff" stroke="${INK}" stroke-width="8"/>
      <g transform="rotate(${-90 + easeInOut(prog(t, 47.6, 48.8)) * 40})"><rect x="-14" y="-62" width="28" height="124" rx="12" fill="${CORAL}" stroke="${INK}" stroke-width="6"/></g>
      ${txt(0, 104, 'REGISTRO', 30, { fill: '#fff' })}</g>`;
  return `${at(shower(t, { water, heat: 1, mode: 'inverno', outTemp }), 0.86, 560, 790)}
    ${reg}
    ${thermo(940, 780, outTemp * 0.9, 400)}
    ${label(540, 300, 'DICA DO PROFESSOR 💡', t, 45.3, { size: 54, bg: SUN })}
    ${label(240, 690, 'FECHA UM POUQUINHO', t, 47.4, { size: 30, bg: '#fff', rot: -4 })}
    ${label(540, 1320, 'MENOS ÁGUA = MAIS QUENTE', t, 48.9, { size: 48, bg: CORAL, fg: '#fff' })}`;
}

function sQueimada(t) {
  const water = t < 54.4 ? 1 : lerp(1, 0.12, easeInOut(prog(t, 54.4, 55.8)));
  const heat = t < 55.5 ? 0.8 : lerp(0.8, 1, prog(t, 55.5, 56.8));
  const broken = t > 58.1 ? 1 : 0;
  const shake = t > 56.6 && t < 58.1 ? Math.sin(t * 60) * 5 : 0;
  const flash = t > 58.1 && t < 58.35 ? `<rect x="0" y="0" width="1080" height="1920" fill="#fff" opacity="0.7"/>` : '';
  return `<g transform="translate(${shake} 0)">${at(shower(t, { water: broken ? 0.12 : water, diaphragm: 0.9, power: broken ? 0 : 1, heat: broken ? 0 : heat, mode: 'inverno', broken, outTemp: broken ? 0 : 0.9 }), 1.25, 540, 860)}</g>
    ${t > 58.1 ? `<g transform="translate(540 720) scale(${pop(t, 58.1)}) rotate(-6)">${txt(0, 0, 'PLEC!', 150, { fill: SUN, sw: 22 })}</g>` : ''}
    ${flash}
    ${label(540, 300, 'RESISTÊNCIA QUEIMADA', t, 52.5, { size: 54, bg: '#fff' })}
    ${label(540, 1320, t < 56.8 ? 'POUCA ÁGUA EM VOLTA...' : 'DERRETE E ARREBENTA 💥', t, t < 56.8 ? 55.5 : 56.8, { size: 48, bg: t < 56.8 ? SKY : CORAL, fg: '#fff' })}`;
}

function sGringo(t) {
  const a = 59.4;
  if (t < 63.1) {
    return `<g transform="translate(540 800) scale(${pop(t, a + 0.1, 0.45)})">
      ${txt(0, -60, 'CURIOSIDADE', 110, { fill: SUN })}
      ${txt(0, 60, 'LÁ FORA, QUASE', 74, { fill: '#fff' })}${txt(0, 150, 'NINGUÉM USA!', 90, { fill: CORAL })}
    </g>`;
  }
  const sh = Math.sin(t * 40) * 6;
  const face = `<g transform="translate(${720 + sh} 820) scale(${pop(t, 63.2)})">
    <circle r="170" fill="#f2c6a0" stroke="${INK}" stroke-width="10"/>
    <path d="M-160 -60 Q-150 -190 0 -190 Q150 -190 160 -60 Q90 -120 0 -110 Q-90 -120 -160 -60 Z" fill="${SUN}" stroke="${INK}" stroke-width="8"/>
    <circle cx="-60" cy="-10" r="40" fill="#fff" stroke="${INK}" stroke-width="7"/><circle cx="60" cy="-10" r="40" fill="#fff" stroke="${INK}" stroke-width="7"/>
    <circle cx="-60" cy="-6" r="12" fill="${INK}"/><circle cx="60" cy="-6" r="12" fill="${INK}"/>
    <ellipse cx="0" cy="90" rx="44" ry="${46 + Math.sin(t * 12) * 8}" fill="#5b1f24" stroke="${INK}" stroke-width="7"/>
    <path d="M130 -80 q20 30 0 50 q-20 -20 0 -50 Z" fill="${SKY}" stroke="${INK}" stroke-width="5"/>
    <path d="M-110 -70 l40 18 M110 -70 l-40 18" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
  </g>`;
  let sparks = '';
  for (let i = 0; i < 4; i++) { const k = Math.abs(Math.sin(t * 7 + i * 2)); sparks += `<path d="M${200 + i * 60} ${560 + (i % 2) * 40} l18 -30 l-8 34 l20 -10" stroke="${SUN}" stroke-width="7" fill="none" opacity="${k}"/>`; }
  return `
    <rect x="80" y="400" width="920" height="860" rx="60" fill="#fff8e6" stroke="${INK}" stroke-width="8"/>
    ${at(shower(t, { water: 1, heat: 1, outTemp: 1 }) + cover(), 0.42, 300, 760)}
    ${sparks}
    ${face}
    ${label(720, 1080, 'O GRINGO', t, 63.3, { size: 46, bg: '#fff', rot: 3 })}
    ${label(540, 300, 'É COISA DE BRASILEIRO', t, 61.1, { size: 52, bg: '#86efac' })}
    ${label(540, 1320, 'MEDO DE TOMAR BANHO! 😱', t, 65.1, { size: 46, bg: SUN })}`;
}

export const SCENES = [
  { a: 0, b: 4.0, f: sHook, tag: null },
  { a: 4.0, b: 9.8, f: sIntro, tag: 'EP. 04 · CHUVEIRO ELÉTRICO' },
  { a: 9.8, b: 18.8, f: sDiafragma, tag: 'CAMADA 1 · O DIAFRAGMA' },
  { a: 18.8, b: 29.3, f: sResistencia, tag: 'CAMADA 2 · A RESISTÊNCIA' },
  { a: 29.3, b: 34.5, f: sEnergia, tag: 'CAMADA 2 · A RESISTÊNCIA' },
  { a: 34.5, b: 45.2, f: sVeraoInverno, tag: 'CAMADA 3 · VERÃO E INVERNO' },
  { a: 45.2, b: 51.5, f: sDica, tag: 'DICA' },
  { a: 51.5, b: 59.4, f: sQueimada, tag: 'RESISTÊNCIA QUEIMADA' },
  { a: 59.4, b: 66.4, f: sGringo, tag: 'CURIOSIDADE' },
  { a: 66.4, b: 99, f: (t) => ctaScene(t, 66.4, 69.2, 69.8, ['AVIÃO', 'GELADEIRA', 'ELEVADOR', 'AR-CONDICIONADO']), tag: 'PRÓXIMO EPISÓDIO' },
];

export const render = makeRender(SCENES, { intro: [4.0, 8.0], cta: 66.4, rest: [[59.4, 66.4]], surprise: [[59.4, 61.1]] });
