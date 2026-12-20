// Tela final reutilizável: "Qual eu abro no próximo?" + comenta + segue.
import { pop, INK, TEAL, CORAL, SUN, SKY, txt } from './engine.js';

const STEEL = '#cbd5e1';
export const ICONS = {
  GELADEIRA: (x, y) => `<rect x="${x - 50}" y="${y - 80}" width="100" height="160" rx="14" fill="#e0f2fe" stroke="${INK}" stroke-width="7"/><path d="M${x - 50} ${y - 20} H${x + 50}" stroke="${INK}" stroke-width="6"/><rect x="${x + 26}" y="${y - 64}" width="8" height="30" rx="4" fill="${INK}"/><rect x="${x + 26}" y="${y - 4}" width="8" height="40" rx="4" fill="${INK}"/>`,
  'AVIÃO': (x, y) => `<g transform="rotate(-25 ${x} ${y})"><path d="M${x - 90} ${y} Q${x} ${y - 26} ${x + 90} ${y} Q${x} ${y + 26} ${x - 90} ${y} Z" fill="#fff" stroke="${INK}" stroke-width="7"/><path d="M${x - 10} ${y - 10} L${x - 40} ${y - 70} L${x + 10} ${y - 10} Z M${x - 10} ${y + 10} L${x - 40} ${y + 70} L${x + 10} ${y + 10} Z" fill="${SKY}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/></g>`,
  CHUVEIRO: (x, y) => `<path d="M${x - 70} ${y - 80} H${x + 10} V${y - 50}" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${x - 40} ${y - 50} H${x + 60} L${x + 40} ${y - 20} H${x - 20} Z" fill="${STEEL}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${[0, 1, 2, 3].map((i) => `<path d="M${x - 12 + i * 16} ${y - 6} l${-6 + i * 4} 60" stroke="${SKY}" stroke-width="7" stroke-linecap="round"/>`).join('')}`,
  ELEVADOR: (x, y) => `<rect x="${x - 60}" y="${y - 85}" width="120" height="170" rx="10" fill="${STEEL}" stroke="${INK}" stroke-width="7"/><path d="M${x} ${y - 70} V${y + 85}" stroke="${INK}" stroke-width="6"/><path d="M${x - 20} ${y - 105} l20 -18 l20 18 Z" fill="${SUN}" stroke="${INK}" stroke-width="5"/>`,
  'AR-CONDICIONADO': (x, y) => `<rect x="${x - 90}" y="${y - 45}" width="180" height="80" rx="16" fill="#fff" stroke="${INK}" stroke-width="7"/><path d="M${x - 70} ${y + 15} H${x + 70}" stroke="${INK}" stroke-width="5"/>${[0, 1, 2].map((i) => `<path d="M${x - 40 + i * 40} ${y + 45} q-10 20 0 40" stroke="${SKY}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}<circle cx="${x + 60}" cy="${y - 20}" r="7" fill="#22c55e"/>`,
  'MICRO-ONDAS': (x, y) => `<rect x="${x - 85}" y="${y - 55}" width="170" height="110" rx="14" fill="#f1f5f9" stroke="${INK}" stroke-width="7"/><rect x="${x - 70}" y="${y - 40}" width="100" height="80" rx="8" fill="#1e293b"/><circle cx="${x + 55}" cy="${y - 20}" r="10" fill="${INK}"/><circle cx="${x + 55}" cy="${y + 14}" r="10" fill="${INK}"/>`,
};

export function ctaScene(t, a, comentaAt, segueAt, names) {
  const pos = [[230, 520], [850, 500], [230, 860], [850, 840]];
  let g = '';
  names.forEach((name, i) => {
    const k = pop(t, a + 0.3 + i * 0.22);
    if (k <= 0) return;
    const [x, y] = pos[i];
    const bob = Math.sin(t * 2.5 + i) * 10;
    g += `<g transform="translate(${x} ${y + bob}) scale(${k}) translate(${-x} ${-y})">
      <circle cx="${x}" cy="${y}" r="125" fill="#fff" stroke="${INK}" stroke-width="7" opacity="0.95"/>
      ${ICONS[name](x, y - 10)}
      ${txt(x, y + 115, name, 30, { fill: '#fff' })}
      ${txt(x + 100, y - 90, '?', 80, { fill: SUN, rot: 12 })}
    </g>`;
  });
  const follow = pop(t, segueAt);
  return `
    ${g}
    <g transform="translate(540 230) scale(${pop(t, a + 0.05)})">${txt(0, 0, 'QUAL EU ABRO', 96, { fill: '#fff' })}${txt(0, 105, 'NO PRÓXIMO?', 96, { fill: SUN })}</g>
    ${t > comentaAt ? `<g transform="translate(540 1110) scale(${pop(t, comentaAt)}) rotate(-3)">
      <rect x="-300" y="-70" width="600" height="130" rx="65" fill="${INK}" transform="translate(8 10)"/>
      <rect x="-300" y="-70" width="600" height="130" rx="65" fill="${CORAL}" stroke="${INK}" stroke-width="7"/>
      ${txt(0, 20, 'COMENTA AÍ ↓', 64, { fill: '#fff', stroke: 'none', sw: 0 })}</g>` : ''}
    ${follow > 0 ? `<g transform="translate(540 1250) scale(${follow}) rotate(2)">
      <rect x="-250" y="-55" width="500" height="100" rx="50" fill="${TEAL}" stroke="${INK}" stroke-width="7"/>
      ${txt(0, 14, '+ SEGUE O PINO', 48, { fill: '#fff', stroke: 'none', sw: 0 })}</g>` : ''}`;
}
