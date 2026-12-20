// EP. 03 — Como funciona o vaso sanitário por dentro.
import { clamp, lerp, prog, easeOut, easeInOut, pop, rnd, INK, TEAL, CORAL, SUN, SKY, txt, label, makeRender } from './engine.js';
import { ctaScene } from './cta.js';

const CER = '#fbfaf6', CUT = '#e6e0d2', WATER = '#5bb8f5', WATER_D = '#2f8fd8', STINK = '#8bc34a', STEEL = '#cbd5e1';
const TRAP = 'M480 1000 C480 1095, 600 1095, 600 990 C600 925, 670 925, 670 1000 L670 1250';
const SEAL = 0.56; // fração do sifão cheia em repouso (até o topo da curva)

// ---------- vaso em corte (vista lateral, frente para a esquerda) ----------
export function toilet(t, s = {}) {
  const tank = s.tank ?? 1, flap = s.flap ?? 0, bowlY = s.bowlY ?? 945, trap = s.trap ?? SEAL;
  const hi = s.hi ?? null;
  const waterY = 780 - tank * 300;
  const floatY = Math.max(468, waterY - 14);
  const hl = (k) => (hi === k ? SUN : INK);
  const hw = (k) => (hi === k ? 13 : 7);
  // corrente de água da borda para dentro da bacia
  const rim = s.rim ? Array.from({ length: 5 }, (_, i) => {
    const ph = (t * 2.2 + i / 5) % 1;
    return `<path d="M${270 + i * 14} ${805 + ph * 40} q-6 30 ${4 + i * 6} ${lerp(60, bowlY - 830, 0.8)}" stroke="${WATER}" stroke-width="9" fill="none" stroke-linecap="round" opacity="${s.rim}"/>`;
  }).join('') + `<path d="M790 800 V815" stroke="${WATER}" stroke-width="22" opacity="${s.rim}"/>` : '';
  const inlet = s.inlet ? `<path d="M650 572 Q${646 + Math.sin(t * 20) * 4} ${(572 + waterY) / 2} 650 ${waterY}" stroke="${WATER}" stroke-width="12" fill="none" stroke-linecap="round" opacity="${s.inlet}"/>` : '';
  const flow = s.flow ? `<path d="${TRAP}" pathLength="1" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="0.03 0.05" stroke-dashoffset="${-t * 0.6}" stroke-linecap="round" opacity="${0.8 * s.flow}"/>` : '';
  let bubbles = '';
  if (s.bubbles) for (let i = 0; i < 7; i++) {
    const ph = (t * 1.3 + rnd(i)) % 1;
    const x = lerp(670, 600, ph) + Math.sin(t * 8 + i) * 6, y = lerp(1180, 960, ph);
    bubbles += `<circle cx="${x}" cy="${y}" r="${8 + rnd(i + 3) * 12}" fill="#fff" stroke="${WATER_D}" stroke-width="4" opacity="${s.bubbles}"/>`;
  }
  let stink = '';
  if (s.stink) for (let i = 0; i < 4; i++) {
    const ph = (t * 0.5 + i / 4) % 1;
    const y = lerp(1250, 985, easeOut(ph));
    stink += `<path d="M${662 + Math.sin(t * 3 + i) * 6} ${y} q14 -14 0 -28 q-14 -14 0 -28" stroke="${STINK}" stroke-width="10" fill="none" stroke-linecap="round" opacity="${s.stink * (1 - ph * 0.6)}"/>`;
  }
  return `<g>
    <!-- chão e esgoto -->
    <rect x="80" y="1225" width="920" height="34" fill="#d6c7ae" stroke="${INK}" stroke-width="6"/>
    <!-- louça (corte) -->
    <path d="M200 770 H700 V800 Q690 930 640 990 L705 1225 H380 L420 1020 Q220 960 200 800 Z" fill="${CUT}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    ${Array.from({ length: 10 }, (_, i) => `<path d="M${400 + i * 30} 1215 l40 -60" stroke="#cfc6b3" stroke-width="5"/>`).join('')}
    <!-- bacia -->
    <path d="M250 790 H630 Q615 940 480 1010 Q300 990 250 790 Z" fill="#fff" stroke="${INK}" stroke-width="6"/>
    <clipPath id="bacia"><path d="M250 790 H630 Q615 940 480 1010 Q300 990 250 790 Z"/></clipPath>
    <g clip-path="url(#bacia)"><rect x="240" y="${bowlY}" width="400" height="200" fill="${WATER}"/>
      <path d="M240 ${bowlY} ${Array.from({ length: 21 }, (_, i) => `L${240 + i * 20} ${bowlY + Math.sin(i * 0.9 + t * 6) * 4}`).join(' ')} L640 ${bowlY + 20} L240 ${bowlY + 20} Z" fill="${WATER}"/></g>
    ${rim}
    <!-- sifão -->
    <path d="${TRAP}" fill="none" stroke="${hl('sifao')}" stroke-width="${hi === 'sifao' ? 82 : 74}" stroke-linecap="butt" stroke-linejoin="round"/>
    <path d="${TRAP}" fill="none" stroke="#fff" stroke-width="58" stroke-linejoin="round"/>
    <path d="${TRAP}" pathLength="1" fill="none" stroke="${WATER}" stroke-width="58" stroke-dasharray="${trap} 2" stroke-linejoin="round"/>
    ${flow}${bubbles}${stink}
    <!-- assento -->
    <rect x="186" y="752" width="470" height="26" rx="13" fill="${CER}" stroke="${INK}" stroke-width="6"/>
    <!-- caixa -->
    <rect x="600" y="420" width="280" height="375" rx="22" fill="${CER}" stroke="${hl('caixa')}" stroke-width="${hw('caixa')}"/>
    <rect x="620" y="440" width="240" height="340" rx="10" fill="#eef6fb"/>
    <rect x="620" y="${waterY}" width="240" height="${780 - waterY}" fill="${WATER}" opacity="0.85"/>
    <path d="M620 ${waterY} ${Array.from({ length: 13 }, (_, i) => `L${620 + i * 20} ${waterY + Math.sin(i + t * 5) * 3}`).join(' ')}" stroke="${WATER_D}" stroke-width="4" fill="none"/>
    <!-- registro de entrada + boia -->
    <path d="M650 790 V835 H950" stroke="${INK}" stroke-width="18" fill="none"/><path d="M650 790 V835 H950" stroke="${STEEL}" stroke-width="9" fill="none"/>
    <rect x="642" y="560" width="16" height="225" fill="${STEEL}" stroke="${INK}" stroke-width="4"/>
    <rect x="632" y="530" width="36" height="40" rx="8" fill="${hi === 'boia' ? SUN : '#94a3b8'}" stroke="${INK}" stroke-width="5"/>
    ${inlet}
    <path d="M665 548 L790 ${floatY}" stroke="${INK}" stroke-width="7"/>
    <ellipse cx="800" cy="${floatY}" rx="44" ry="26" fill="${hi === 'boia' ? SUN : CORAL}" stroke="${INK}" stroke-width="6"/>
    <!-- válvula de descarga -->
    <rect x="782" y="470" width="16" height="300" fill="${STEEL}" stroke="${INK}" stroke-width="4" opacity="0.8"/>
    <g transform="rotate(${-flap * 65} 752 780)"><rect x="752" y="770" width="76" height="18" rx="8" fill="${hi === 'valvula' ? SUN : '#334155'}" stroke="${INK}" stroke-width="5"/></g>
    <path d="M${812 - flap * 30} ${770 - flap * 50} L840 448" stroke="${INK}" stroke-width="3" stroke-dasharray="6 5"/>
    <!-- tampa e botão -->
    <rect x="590" y="400" width="300" height="34" rx="12" fill="${CER}" stroke="${INK}" stroke-width="7"/>
    <g transform="translate(0 ${(s.press ?? 0) * 10})"><rect x="812" y="380" width="56" height="26" rx="10" fill="${hi === 'botao' ? SUN : STEEL}" stroke="${INK}" stroke-width="6"/></g>
  </g>`;
}

const zoomTo = (inner, k, fx, fy, z) => {
  const s = lerp(1, z, k);
  return `<g transform="translate(${lerp(540, 540, k)} ${lerp(820, 800, k)}) scale(${s}) translate(${-lerp(540, fx, k)} ${-lerp(820, fy, k)})">${inner}</g>`;
};

// ---------- cenas ----------
function sHook(t) {
  const sp = t * 200 + (t > 3.3 ? (t - 3.3) * 500 : 0);
  let swirl = '';
  for (let i = 0; i < 5; i++) {
    const r0 = 60 + i * 50;
    swirl += `<path d="M${540 + r0} 860 A${r0} ${r0 * 0.6} 0 0 1 ${540 - r0 * 0.4} ${860 + r0 * 0.55}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.8" transform="rotate(${sp + i * 72} 540 860)"/>`;
  }
  const pull = pop(t, 3.35, 0.3);
  return `
    <ellipse cx="540" cy="860" rx="420" ry="330" fill="${CER}" stroke="${INK}" stroke-width="10"/>
    <ellipse cx="540" cy="860" rx="330" ry="250" fill="${WATER}" stroke="${INK}" stroke-width="7"/>
    <g clip-path="url(#hookc)"><clipPath id="hookc"><ellipse cx="540" cy="860" rx="330" ry="250"/></clipPath>${swirl}</g>
    <circle cx="540" cy="860" r="${50 + Math.sin(t * 8) * 6}" fill="${WATER_D}" stroke="${INK}" stroke-width="6"/>
    <g transform="translate(540 300) scale(${pop(t, 0.1, 0.4)})">${txt(0, 0, 'A DESCARGA', 104, { fill: '#fff' })}${txt(0, 112, 'NÃO EMPURRA...', 96, { fill: '#fff' })}</g>
    ${pull > 0 ? `<g transform="translate(540 1290) scale(${pull}) rotate(-4)">${txt(0, 0, 'ELA PUXA!', 130, { fill: SUN, sw: 20 })}</g>` : ''}`;
}

function sIntro(t) {
  const split = 8.4;
  if (t < split) {
    const k = pop(t, 4.6, 0.5);
    return `<g transform="translate(540 420) scale(${k}) rotate(-3)">
        <rect x="-430" y="-150" width="860" height="300" rx="40" fill="${INK}" transform="translate(10 12)"/>
        <rect x="-430" y="-150" width="860" height="300" rx="40" fill="${TEAL}" stroke="${INK}" stroke-width="8"/>
        ${txt(0, -62, 'COMO FUNCIONA', 62, { fill: '#fff', stroke: 'none', sw: 0, ls: 2 })}
        ${txt(0, 30, 'O VASO SANITÁRIO', 80, { fill: SUN, stroke: INK, sw: 13 })}
        ${txt(0, 108, 'POR DENTRO', 62, { fill: '#fff', stroke: 'none', sw: 0, ls: 6 })}
      </g>`;
  }
  let sparkles = '';
  if (t > 11.4) for (let i = 0; i < 7; i++) {
    const k = Math.abs(Math.sin(t * 4 + i * 1.7));
    const x = 220 + rnd(i) * 640, y = 450 + rnd(i + 5) * 650;
    sparkles += `<path d="M${x} ${y - 34 * k} L${x + 9} ${y - 9} L${x + 34 * k} ${y} L${x + 9} ${y + 9} L${x} ${y + 34 * k} L${x - 9} ${y + 9} L${x - 34 * k} ${y} L${x - 9} ${y - 9} Z" fill="#fff" stroke="${SUN}" stroke-width="4"/>`;
  }
  return `${toilet(t)}${sparkles}
    ${label(540, 300, 'CAMADA POR CAMADA', t, split + 0.1, { size: 54, bg: SUN })}
    ${label(330, 1320, '✨ 100% LIMPINHO', t, 11.5, { size: 44, bg: '#86efac', rot: -4 })}`;
}

function sCaixa(t) {
  const k = easeInOut(prog(t, 12.3, 13.4));
  return `${zoomTo(toilet(t, { hi: t > 13.1 ? 'caixa' : null }), k, 740, 610, 1.55)}
    ${label(540, 300, 'CAIXA DE DESCARGA', t, 13.1, { size: 58, bg: '#fff' })}
    ${t > 15.2 ? `<g transform="translate(540 1300) scale(${pop(t, 15.2)}) rotate(-3)">${txt(0, 0, '≈ 6 LITROS', 110, { fill: SKY, sw: 18 })}</g>` : ''}`;
}

function sBotao(t) {
  const press = t > 18.8 && t < 20.2 ? 1 : 0;
  const flap = easeOut(prog(t, 19.6, 21.2)) * (1 - easeInOut(prog(t, 24.0, 24.5)));
  const tank = 1 - easeInOut(prog(t, 21.3, 23.8));
  const bowlY = lerp(945, 885, easeOut(prog(t, 21.6, 24.2)));
  const z = 1 - easeInOut(prog(t, 21.0, 22.0));
  const hi = t < 19.5 ? 'botao' : t < 21.4 ? 'valvula' : null;
  return `${zoomTo(toilet(t, { press, flap, tank, bowlY, rim: prog(t, 21.6, 22) * (1 - prog(t, 24.0, 24.4)), hi }), z, 760, 640, 1.5)}
    ${label(540, 300, t < 19.5 ? 'APERTOU O BOTÃO...' : 'A VÁLVULA ABRE!', t, t < 19.5 ? 18.8 : 19.5, { size: 56, bg: t < 19.5 ? '#fff' : SUN })}
    ${label(540, 1310, '💧 DESPENCA NO VASO', t, 22.1, { size: 48, bg: SKY, fg: '#fff' })}`;
}

function sSifao(t) {
  const k = easeInOut(prog(t, 24.6, 25.8));
  const glow = t > 27.1 ? 'sifao' : null;
  // contorno "S" desenhado por cima
  const draw = prog(t, 28.2, 29.6);
  return `${zoomTo(toilet(t, { hi: glow }), k, 560, 1000, 1.5)}
    ${draw > 0 ? zoomTo(`<path d="${'M480 1000 C480 1095, 600 1095, 600 990 C600 925, 670 925, 670 1000'}" pathLength="1" fill="none" stroke="${CORAL}" stroke-width="16" stroke-dasharray="${draw} 2" stroke-linecap="round"/>`, 1, 560, 1000, 1.5) : ''}
    ${label(540, 300, 'O SEGREDO TÁ AQUI ATRÁS', t, 25.9, { size: 50, bg: '#fff' })}
    ${t > 29.3 ? `<g transform="translate(250 560) scale(${pop(t, 29.3)}) rotate(-8)">${txt(0, 0, 'S', 220, { fill: CORAL, sw: 26 })}</g>` : ''}
    ${label(540, 1320, 'O SIFÃO', t, 30.2, { size: 70, bg: SUN })}`;
}

function sSelo(t) {
  const stink = prog(t, 35.4, 36.0);
  const x = pop(t, 36.4, 0.3);
  return `${zoomTo(toilet(t, { stink, hi: t > 32.6 && t < 35 ? 'sifao' : null }), 1, 560, 1000, 1.5)}
    ${label(540, 300, 'SEMPRE TEM ÁGUA PARADA', t, 31.0, { size: 50, bg: '#fff' })}
    ${label(780, 520, '= UMA TAMPA', t, 34.6, { size: 46, bg: SKY, fg: '#fff', rot: 4 })}
    ${x > 0 ? `<g transform="translate(470 640) scale(${x})"><circle r="70" fill="${CORAL}" stroke="${INK}" stroke-width="8"/><path d="M-30 -30 L30 30 M30 -30 L-30 30" stroke="#fff" stroke-width="16" stroke-linecap="round"/></g>` : ''}
    ${label(540, 1320, 'CHEIRO DO ESGOTO BLOQUEADO', t, 36.4, { size: 42, bg: STINK })}`;
}

function sPuxa(t) {
  const bowlY = t < 41.6 ? lerp(945, 860, easeOut(prog(t, 37.4, 39.6))) : lerp(860, 1005, easeInOut(prog(t, 41.8, 44.4)));
  const trap = t < 39.6 ? SEAL : lerp(SEAL, 1, easeOut(prog(t, 39.6, 40.8)));
  const flow = prog(t, 41.4, 41.9);
  const rim = prog(t, 37.2, 37.6) * (1 - prog(t, 40.5, 41));
  const arrow = t > 41.7 ? `<g opacity="${prog(t, 41.7, 42)}"><path d="M700 900 V1120" stroke="${CORAL}" stroke-width="22" stroke-linecap="round"/><path d="M660 1100 L700 1170 L740 1100 Z" fill="${CORAL}" stroke="${INK}" stroke-width="6"/></g>` : '';
  const straw = t > 43.8 ? `<g transform="translate(880 520) scale(${pop(t, 43.8)}) rotate(12)">
      <rect x="-60" y="-10" width="120" height="150" rx="16" fill="#e0f2fe" stroke="${INK}" stroke-width="7"/>
      <rect x="-56" y="40" width="112" height="96" rx="12" fill="${CORAL}" opacity="0.7"/>
      <path d="M10 120 V-90 L50 -130" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M10 120 V-90 L50 -130" fill="none" stroke="${SUN}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>` : '';
  return `${zoomTo(toilet(t, { bowlY, trap, flow, rim }) + arrow, 1, 560, 880, 1.1)}
    ${straw}
    ${label(540, 300, t < 41.6 ? 'ENCHE A CURVA INTEIRA...' : 'A GRAVIDADE PUXA!', t, t < 41.6 ? 39.6 : 41.7, { size: 52, bg: t < 41.6 ? '#fff' : SUN })}
    ${label(780, 380 + 0, 'IGUAL UM CANUDO', t, 44.0, { size: 40, bg: '#fff', rot: 4 })}`;
}

function sGargarejo(t) {
  const bowlY = lerp(1005, 945, easeInOut(prog(t, 48.6, 50.2)));
  const trap = t < 48.6 ? lerp(0.35, 0.5, 0.5 + 0.5 * Math.sin(t * 9)) : lerp(0.4, SEAL, prog(t, 48.6, 50));
  const bub = 1 - prog(t, 48.8, 49.4);
  let glub = '';
  for (let i = 0; i < 3; i++) {
    const k = pop(t, 45.9 + i * 0.5);
    if (k > 0 && t < 49) glub += `<g transform="translate(${760 + i * 70} ${1040 - i * 110}) scale(${k}) rotate(${-8 + i * 8})">${txt(0, 0, 'GLUB', 54, { fill: SKY })}</g>`;
  }
  return `${zoomTo(toilet(t, { bowlY, trap, bubbles: bub, rim: prog(t, 48.6, 49) * (1 - prog(t, 50, 50.3)) }), 1, 560, 960, 1.45)}
    ${glub}
    ${label(540, 300, 'O BARULHO DE GARGAREJO', t, 44.9, { size: 50, bg: '#fff' })}
    ${label(540, 1320, 'AR ENTRANDO = SIFÃO DESLIGA', t, 47.7, { size: 42, bg: SUN })}`;
}

function sBoia(t) {
  const tank = t < 55.4 ? 0.12 : lerp(0.12, 1, easeInOut(prog(t, 55.5, 58.6)));
  const inlet = t >= 55.4 && t < 58.9 ? 1 : 0;
  const k = easeInOut(prog(t, 50.4, 51.4));
  const closed = t > 58.6;
  return `${zoomTo(toilet(t, { tank, inlet, hi: t > 52.9 ? 'boia' : null, flap: 0 }), k, 740, 610, 1.6)}
    ${label(540, 300, 'A CAIXA ENCHE DE NOVO', t, 50.5, { size: 52, bg: '#fff' })}
    ${label(280, 1150, 'BOIA', t, 52.9, { size: 56, bg: CORAL, fg: '#fff', rot: -5 })}
    ${label(540, 1320, inlet ? '🚰 TORNEIRA ABERTA' : closed ? '✓ FECHOU SOZINHA' : 'BOIA DESCEU...', t, closed ? 58.6 : inlet ? 55.4 : 53.4, { size: 46, bg: closed ? '#86efac' : SKY, fg: closed ? INK : '#fff' })}`;
}

function sHistoria(t) {
  const a = 60.0;
  if (t < 62.3) {
    return `<g transform="translate(540 820) scale(${pop(t, a + 0.1, 0.45)})">
      ${txt(0, -20, 'CURIOSIDADE', 110, { fill: SUN })}
      ${txt(0, 110, 'A CURVA EM S', 84, { fill: '#fff' })}
    </g>`;
  }
  const ang = t * 120;
  const clock = `<g transform="translate(290 640) scale(${pop(t, 64.9)})">
    <circle r="150" fill="#fff8e6" stroke="${INK}" stroke-width="12"/><circle r="130" fill="none" stroke="${SUN}" stroke-width="8"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M0 -112 V-96" stroke="${INK}" stroke-width="8" transform="rotate(${i * 30})"/>`).join('')}
    <path d="M0 0 V-80" stroke="${INK}" stroke-width="12" stroke-linecap="round" transform="rotate(${ang / 12})"/>
    <path d="M0 0 V-108" stroke="${CORAL}" stroke-width="7" stroke-linecap="round" transform="rotate(${ang})"/>
    <circle r="12" fill="${INK}"/></g>`;
  const s = prog(t, 62.4, 63.6);
  const globe = t > 67.2 ? `<g transform="translate(760 1120) scale(${pop(t, 67.2) * 0.8})">
    <circle r="110" fill="${SKY}" stroke="${INK}" stroke-width="9"/>
    <path d="M-60 -60 q30 10 40 40 q-30 20 -20 50 q-30 -10 -40 -50 Z M30 -80 q40 10 50 60 q-20 10 -40 0 q-20 -30 -10 -60 Z M10 30 q40 -10 60 20 q-10 40 -40 50 q-20 -30 -20 -70 Z" fill="#86efac" stroke="${INK}" stroke-width="5"/>
    <ellipse rx="110" ry="40" fill="none" stroke="#fff" stroke-width="4" opacity="0.6"/></g>` : '';
  return `
    <rect x="80" y="400" width="920" height="860" rx="60" fill="#fff8e6" stroke="${INK}" stroke-width="8"/>
    <g transform="translate(560 520) scale(1.1)"><path d="M40 0 C40 120, 200 120, 200 40 C200 -40, 300 -40, 300 60 L300 200" pathLength="1" fill="none" stroke="${CORAL}" stroke-width="40" stroke-dasharray="${s} 2" stroke-linecap="round"/></g>
    ${t > 63.0 ? `<g transform="translate(${t > 64.8 ? 730 : 540} ${t > 64.8 ? 900 : 950}) scale(${pop(t, 63.0)})">${txt(0, 0, '1775', t > 64.8 ? 130 : 200, { fill: SUN, sw: 24 })}</g>` : ''}
    ${t > 64.8 ? clock : ''}
    ${globe}
    ${label(540, 300, 'INVENTADA EM 1775', t, 63.1, { size: 56, bg: '#fff' })}
    ${label(290, 890, 'UM RELOJOEIRO', t, 65.2, { size: 40, bg: SUN, rot: -4 })}
    ${label(290, 990, 'DE LONDRES', t, 66.1, { size: 40, bg: CORAL, fg: '#fff', rot: 3 })}
    ${label(540, 1320, 'USADA ATÉ HOJE', t, 67.3, { size: 50, bg: '#86efac' })}`;
}

export const SCENES = [
  { a: 0, b: 4.5, f: sHook, tag: null },
  { a: 4.5, b: 12.3, f: sIntro, tag: 'EP. 03 · VASO SANITÁRIO' },
  { a: 12.3, b: 17.8, f: sCaixa, tag: 'CAMADA 1 · A CAIXA' },
  { a: 17.8, b: 24.5, f: sBotao, tag: 'CAMADA 2 · A VÁLVULA' },
  { a: 24.5, b: 30.8, f: sSifao, tag: 'CAMADA 3 · O SIFÃO' },
  { a: 30.8, b: 37.1, f: sSelo, tag: 'CAMADA 3 · O SIFÃO' },
  { a: 37.1, b: 44.8, f: sPuxa, tag: 'A DESCARGA EM AÇÃO' },
  { a: 44.8, b: 50.4, f: sGargarejo, tag: 'A DESCARGA EM AÇÃO' },
  { a: 50.4, b: 60.0, f: sBoia, tag: 'CAMADA 4 · A BOIA' },
  { a: 60.0, b: 69.1, f: sHistoria, tag: 'CURIOSIDADE' },
  { a: 69.1, b: 99, f: (t) => ctaScene(t, 69.1, 71.9, 72.5, ['AVIÃO', 'GELADEIRA', 'CHUVEIRO', 'ELEVADOR']), tag: 'PRÓXIMO EPISÓDIO' },
];

export const render = makeRender(SCENES, { intro: [4.5, 8.4], cta: 69.1, rest: [[60, 69.1]], surprise: [[60, 62.3]] });
