// Professor Pino — mascote do canal "Por Dentro".
// Desenho vetorial original. Retorna um <g> SVG num espaço de 400x520.
// Opções animáveis: mouth (0..1 abertura), blink (0..1), look ({x,y} -1..1),
// brow (-1..1, sobe/desce), arm ('rest' | 'point' | 'wave' | 'hold'), armT (0..1 balanço).

const C = {
  line: '#1d1a2b',
  skin: '#c98a5c',
  skinShade: '#a96d45',
  skinLight: '#dfa57a',
  hair: '#eceef3',
  hairShade: '#c3c8d4',
  frame: '#0f766e',
  frameDark: '#0b4f4a',
  lens: '#e9fbf8',
  coat: '#fbf7ee',
  coatShade: '#e4dccb',
  shirt: '#f5b82e',
  shirtShade: '#d99a16',
  tie: '#ef5a4c',
  tieDark: '#c43f33',
  pencil: '#f7c948',
  mouth: '#5b1f24',
  tongue: '#e86a6a',
  teeth: '#ffffff',
};

function hairPuff(cx, cy, r, flip = 1) {
  // nuvem de cabelo crespo grisalho
  const blobs = [
    [0, 0, r],
    [flip * r * 0.55, -r * 0.55, r * 0.78],
    [flip * r * 0.75, r * 0.35, r * 0.72],
    [-flip * r * 0.15, r * 0.75, r * 0.66],
    [flip * r * 0.25, -r * 1.05, r * 0.6],
  ];
  const shade = blobs
    .map(([x, y, rr]) => `<circle cx="${cx + x + flip * 4}" cy="${cy + y + 5}" r="${rr}" fill="${C.hairShade}"/>`)
    .join('');
  const outline = blobs
    .map(([x, y, rr]) => `<circle cx="${cx + x}" cy="${cy + y}" r="${rr + 5}" fill="${C.line}"/>`)
    .join('');
  const fill = blobs
    .map(([x, y, rr]) => `<circle cx="${cx + x}" cy="${cy + y}" r="${rr}" fill="${C.hair}"/>`)
    .join('');
  return outline + shade + fill;
}

function arm(side, pose, t) {
  // side: -1 esquerda (do espectador), 1 direita
  const sx = 200 + side * 118;
  const sy = 395;
  let ex, ey, hx, hy;
  if (pose === 'point' && side === 1) {
    ex = sx + 70; ey = sy - 40 - t * 6;
    hx = ex + 40; hy = ey - 70 - t * 8;
  } else if (pose === 'wave' && side === 1) {
    const w = Math.sin(t * Math.PI * 2) * 18;
    ex = sx + 60; ey = sy - 70;
    hx = ex + 22 + w; hy = ey - 85;
  } else if (pose === 'hold' && side === -1) {
    ex = sx - 30; ey = sy + 40;
    hx = sx + 40; hy = sy + 10 + t * 4;
  } else {
    ex = sx + side * 22; ey = sy + 70;
    hx = sx + side * 8; hy = sy + 135;
  }
  const sleeve = `<path d="M${sx} ${sy} Q${(sx + ex) / 2 + side * 10} ${(sy + ey) / 2} ${ex} ${ey} L${hx} ${hy}"
      fill="none" stroke="${C.line}" stroke-width="54" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M${sx} ${sy} Q${(sx + ex) / 2 + side * 10} ${(sy + ey) / 2} ${ex} ${ey} L${hx} ${hy}"
      fill="none" stroke="${C.coat}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/>`;
  let hand = `<circle cx="${hx}" cy="${hy}" r="23" fill="${C.line}"/><circle cx="${hx}" cy="${hy}" r="17" fill="${C.skin}"/>`;
  if (pose === 'point' && side === 1) {
    // dedo indicador apontando pra cima
    hand += `<rect x="${hx - 6}" y="${hy - 52}" width="13" height="40" rx="6.5" fill="${C.line}"/>
             <rect x="${hx - 2.5}" y="${hy - 48}" width="6" height="34" rx="3" fill="${C.skin}"/>`;
  }
  return sleeve + hand;
}

export function professor(o = {}) {
  const mouth = Math.max(0, Math.min(1, o.mouth ?? 0));
  const blink = Math.max(0, Math.min(1, o.blink ?? 0));
  const look = o.look ?? { x: 0, y: 0 };
  const brow = o.brow ?? 0;
  const pose = o.arm ?? 'rest';
  const t = o.armT ?? 0;
  const L = C.line;

  // ---------- corpo ----------
  const body = `
  <g id="body">
    ${pose !== 'rest' ? '' : ''}
    <!-- tronco / jaleco -->
    <path d="M70 520 Q72 410 130 378 Q200 350 270 378 Q328 410 330 520 Z" fill="${L}"/>
    <path d="M80 520 Q84 418 136 388 Q200 362 264 388 Q316 418 320 520 Z" fill="${C.coat}"/>
    <path d="M250 392 Q300 420 312 520 L280 520 Q280 450 250 410 Z" fill="${C.coatShade}"/>
    <!-- camisa amarela -->
    <path d="M160 372 L200 470 L240 372 Q200 360 160 372 Z" fill="${L}"/>
    <path d="M166 378 L200 458 L234 378 Q200 368 166 378 Z" fill="${C.shirt}"/>
    <path d="M200 458 L234 378 L226 376 L200 440 Z" fill="${C.shirtShade}"/>
    <!-- lapelas -->
    <path d="M150 372 L200 470 L176 520 L140 520 L132 396 Z" fill="${C.coat}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M250 372 L200 470 L224 520 L260 520 L268 396 Z" fill="${C.coat}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <!-- gravata borboleta -->
    <path d="M200 386 L164 368 Q156 386 164 404 Z" fill="${C.tie}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M200 386 L236 368 Q244 386 236 404 Z" fill="${C.tie}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M170 376 Q166 386 170 396" fill="none" stroke="${C.tieDark}" stroke-width="4" stroke-linecap="round"/>
    <path d="M230 376 Q234 386 230 396" fill="none" stroke="${C.tieDark}" stroke-width="4" stroke-linecap="round"/>
    <rect x="189" y="375" width="22" height="22" rx="7" fill="${C.tieDark}" stroke="${L}" stroke-width="5"/>
    <!-- bolso com chave de fenda e caneta -->
    <rect x="96" y="452" width="7" height="44" rx="3" transform="rotate(-6 99 470)" fill="${L}"/>
    <rect x="98" y="440" width="12" height="40" rx="3" fill="${C.frame}" stroke="${L}" stroke-width="4" transform="rotate(-6 104 460)"/>
    <rect x="118" y="446" width="9" height="36" rx="4" fill="${C.tie}" stroke="${L}" stroke-width="4" transform="rotate(5 122 464)"/>
    <path d="M88 474 L140 474 L140 520 L92 520 Z" fill="${C.coat}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M88 474 L140 474" stroke="${L}" stroke-width="5"/>
    <!-- crachá -->
    <rect x="262" y="440" width="44" height="30" rx="5" fill="${C.frame}" stroke="${L}" stroke-width="4"/>
    <text x="284" y="461" text-anchor="middle" font-family="Inter, sans-serif" font-weight="900" font-size="15" fill="#fff">PINO</text>
  </g>`;

  const arms = pose === 'rest' ? '' : arm(1, pose, t) + (pose === 'hold' ? arm(-1, pose, t) : '');

  // ---------- cabeça ----------
  const ex = look.x * 9, ey = look.y * 7;
  const eyeH = 13 * (1 - blink) + 1.5;
  const eye = (cx) => blink > 0.85
    ? `<path d="M${cx - 13} ${190} Q${cx} ${197} ${cx + 13} ${190}" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`
    : `<ellipse cx="${cx + ex}" cy="${190 + ey}" rx="12" ry="${eyeH}" fill="${L}"/>
       <circle cx="${cx + ex + 4}" cy="${185 + ey}" r="${Math.min(4.5, eyeH * 0.35)}" fill="#fff"/>`;

  const by = -brow * 8;
  const mouthOpen = mouth * 34;
  const mouthW = 30 + mouth * 6;
  const mouthSvg = mouth < 0.08
    ? `<path d="M${200 - 26} 276 Q200 292 ${200 + 26} 276" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/>`
    : `<path d="M${200 - mouthW} 272 Q200 ${280 + mouthOpen * 1.25} ${200 + mouthW} 272 Q200 ${268 + mouthOpen * 0.1} ${200 - mouthW} 272 Z"
         fill="${C.mouth}" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
       <path d="M${200 - mouthW + 8} 274 Q200 ${279} ${200 + mouthW - 8} 274 L${200 + mouthW - 12} 271 Q200 274 ${200 - mouthW + 12} 271 Z" fill="${C.teeth}"/>
       ${mouth > 0.35 ? `<ellipse cx="200" cy="${272 + mouthOpen * 0.95}" rx="${mouthW * 0.5}" ry="${mouthOpen * 0.28}" fill="${C.tongue}"/>` : ''}`;

  const head = `
  <g id="head">
    <!-- pescoço -->
    <rect x="170" y="300" width="60" height="70" fill="${L}"/>
    <rect x="176" y="296" width="48" height="74" fill="${C.skinShade}"/>
    <!-- cabelo de trás -->
    ${hairPuff(108, 168, 40, -1)}
    ${hairPuff(292, 168, 40, 1)}
    <!-- orelhas -->
    <ellipse cx="108" cy="208" rx="22" ry="28" fill="${L}"/>
    <ellipse cx="108" cy="208" rx="16" ry="22" fill="${C.skin}"/>
    <path d="M110 198 Q100 208 110 220" fill="none" stroke="${C.skinShade}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="292" cy="208" rx="22" ry="28" fill="${L}"/>
    <ellipse cx="292" cy="208" rx="16" ry="22" fill="${C.skin}"/>
    <path d="M290 198 Q300 208 290 220" fill="none" stroke="${C.skinShade}" stroke-width="5" stroke-linecap="round"/>
    <!-- lápis atrás da orelha -->
    <g transform="rotate(-38 300 176)">
      <rect x="262" y="168" width="78" height="16" rx="3" fill="${C.pencil}" stroke="${L}" stroke-width="4.5"/>
      <path d="M340 168 L358 176 L340 184 Z" fill="#f3d9b1" stroke="${L}" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M352 173.5 L358 176 L352 178.5 Z" fill="${L}"/>
      <rect x="254" y="168" width="12" height="16" rx="3" fill="${C.tie}" stroke="${L}" stroke-width="4.5"/>
    </g>
    <!-- rosto -->
    <path d="M200 76 C 268 76 296 128 296 196 C 296 268 256 316 200 316 C 144 316 104 268 104 196 C 104 128 132 76 200 76 Z" fill="${L}"/>
    <path d="M200 84 C 262 84 288 132 288 196 C 288 262 252 308 200 308 C 148 308 112 262 112 196 C 112 132 138 84 200 84 Z" fill="${C.skin}"/>
    <path d="M262 110 C 286 140 292 200 276 246 C 262 288 232 304 210 306 C 250 284 272 240 272 196 C 272 160 268 130 262 110 Z" fill="${C.skinShade}" opacity="0.55"/>
    <!-- brilho da careca -->
    <ellipse cx="172" cy="108" rx="30" ry="12" fill="${C.skinLight}" transform="rotate(-14 172 108)"/>
    <ellipse cx="208" cy="100" rx="8" ry="5" fill="${C.skinLight}"/>
    <!-- topete fofo -->
    ${hairPuff(176, 92, 17, -1)}
    ${hairPuff(214, 86, 14, 1)}
    <!-- bochechas -->
    <ellipse cx="146" cy="246" rx="18" ry="10" fill="#e07a5f" opacity="0.45"/>
    <ellipse cx="254" cy="246" rx="18" ry="10" fill="#e07a5f" opacity="0.45"/>
    <!-- sobrancelhas grossas -->
    <path d="M128 ${146 + by} Q152 ${130 + by} 178 ${142 + by}" fill="none" stroke="${L}" stroke-width="15" stroke-linecap="round"/>
    <path d="M128 ${146 + by} Q152 ${130 + by} 178 ${142 + by}" fill="none" stroke="${C.hair}" stroke-width="7" stroke-linecap="round"/>
    <path d="M222 ${142 + by} Q248 ${130 + by} 272 ${146 + by}" fill="none" stroke="${L}" stroke-width="15" stroke-linecap="round"/>
    <path d="M222 ${142 + by} Q248 ${130 + by} 272 ${146 + by}" fill="none" stroke="${C.hair}" stroke-width="7" stroke-linecap="round"/>
    <!-- lentes (atrás dos olhos) -->
    <circle cx="156" cy="190" r="40" fill="${C.lens}"/>
    <circle cx="244" cy="190" r="40" fill="${C.lens}"/>
    <!-- olhos -->
    ${eye(156)}
    ${eye(244)}
    <!-- armação dos óculos -->
    <circle cx="156" cy="190" r="40" fill="none" stroke="${C.line}" stroke-width="15"/>
    <circle cx="244" cy="190" r="40" fill="none" stroke="${C.line}" stroke-width="15"/>
    <circle cx="156" cy="190" r="40" fill="none" stroke="${C.frame}" stroke-width="8"/>
    <circle cx="244" cy="190" r="40" fill="none" stroke="${C.frame}" stroke-width="8"/>
    <path d="M190 180 Q200 170 210 180" fill="none" stroke="${L}" stroke-width="12" stroke-linecap="round"/>
    <path d="M190 180 Q200 170 210 180" fill="none" stroke="${C.frame}" stroke-width="5" stroke-linecap="round"/>
    <path d="M116 186 L104 182" stroke="${L}" stroke-width="10" stroke-linecap="round"/>
    <path d="M284 186 L296 182" stroke="${L}" stroke-width="10" stroke-linecap="round"/>
    <!-- reflexo nas lentes -->
    <path d="M132 176 Q138 162 152 158" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.9"/>
    <path d="M220 176 Q226 162 240 158" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.9"/>
    <!-- nariz -->
    <path d="M196 214 Q186 236 194 246 Q204 252 214 244" fill="${C.skinShade}" stroke="${L}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- boca -->
    ${mouthSvg}
    <!-- bigode -->
    <path d="M200 252 C 186 244 160 246 150 262 C 158 268 178 266 188 262 C 194 260 198 258 200 258 C 202 258 206 260 212 262 C 222 266 242 268 250 262 C 240 246 214 244 200 252 Z"
      fill="${C.hair}" stroke="${L}" stroke-width="5.5" stroke-linejoin="round"/>
    <path d="M166 256 Q176 252 186 255" fill="none" stroke="${C.hairShade}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M214 255 Q224 252 234 256" fill="none" stroke="${C.hairShade}" stroke-width="3.5" stroke-linecap="round"/>
  </g>`;

  return `<g class="professor">${body}${head}${arms}</g>`;
}

export const PALETTE = C;
