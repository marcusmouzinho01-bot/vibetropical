// Etiquetas e barra de etapas dos vídeos (usar em todo episódio novo).
// Regras do canal: nada importante abaixo de y = 1450 (o YouTube põe o título ali) e letra legível no celular (mínimo 56 px em 1080).
import { capCanvas, W, prog, lerp, easeOut, back } from './world.js';
const ng = capCanvas.getContext('2d'), F = (s) => `900 ${s}px "Roboto Condensed"`;
export const RODAPE = 1450, TAG_Y = 1370;
export function drawTag([text, color, t0], t) {
  if (t < t0) return; const a = back(prog(t, t0, t0 + 0.22)); ng.save(); ng.font = F(80); const w = ng.measureText(text).width + 96;
  ng.translate(W / 2, TAG_Y); ng.scale(a, a); ng.fillStyle = 'rgba(10,14,40,0.88)'; ng.beginPath(); ng.roundRect(-w / 2, -58, w, 116, 58); ng.fill();
  ng.strokeStyle = color; ng.lineWidth = 8; ng.stroke(); ng.fillStyle = color; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillText(text, 0, 5); ng.restore();
}
// stops: [['RIM', 14.4], ...]; a última é o segredo com cadeado. Mostra só a etapa atual, em letra grande.
export function drawEtapas(stops, t, t0, t1, inicio = 'SEGREDO NO FINAL') {
  if (t < t0 || t > t1) return; const n = stops.length, i = stops.findLastIndex(([, s]) => t >= s), fim = i === n - 1, a = easeOut(prog(t, t0, t0 + 0.35)) * (1 - prog(t, t1 - 0.25, t1));
  const x0 = 130, x1 = 950, gap = 14, sw = (x1 - x0 - gap * (n - 1)) / n, y = 128; ng.save(); ng.globalAlpha = a; ng.fillStyle = 'rgba(10,14,40,0.82)'; ng.beginPath(); ng.roundRect(90, 96, 900, 168, 44); ng.fill();
  for (let j = 0; j < n; j++) { const x = x0 + j * (sw + gap), last = j === n - 1, k = j < i ? 1 : j === i ? (last ? 1 : prog(t, stops[j][1], stops[j + 1][1])) : 0; ng.fillStyle = last ? 'rgba(246,183,48,0.45)' : 'rgba(255,255,255,0.25)'; ng.beginPath(); ng.roundRect(x, y, sw, 22, 11); ng.fill(); if (k > 0.04) { ng.fillStyle = last ? '#38e07b' : '#8aff5a'; ng.beginPath(); ng.roundRect(x, y, Math.max(22, sw * k), 22, 11); ng.fill(); } }
  const ts = i >= 0 ? stops[i][1] : t0, s = lerp(1.25, 1, easeOut(prog(t, ts, ts + 0.3))), txt = i < 0 ? inicio : fim ? stops[i][0] + '!' : `${i + 1}. ${stops[i][0]}`; ng.font = F(68); ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillStyle = i < 0 ? '#f6b730' : fim ? '#38e07b' : '#ffffff'; ng.translate(W / 2, 212); ng.scale(s, s); ng.fillText(txt, 0, 0); ng.restore();
}
