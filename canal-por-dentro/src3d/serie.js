// Base da série "Pino virou..." (EP. 21 em diante): Pino, auxiliares de cena, botões INSCREVER + CURTIR, legendas e laço de quadros.
import { THREE, makePerson, frame, cam, drawCaption, capCanvas, clamp, lerp, prog, ease, easeOut, back, rnd, toon, glow, ball, box, cyl, at, W } from './world.js';
import { drawTag } from './hud.js';
import { glowText } from './gym.js';
import { confete, lupa } from './ressaca.js';
export * from './world.js'; export { glowText, bigSign } from './gym.js';
export const PI = Math.PI, G = () => new THREE.Group(), many = (f, n) => { const g = G(); for (let i = 0; i < n; i++) g.add(f(i)); return g; };
export const cap = (r, l, m) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 14), m); c.castShadow = true; return c; };
export const torus = (R, r, m, seg = 40, arc = PI * 2) => { const c = new THREE.Mesh(new THREE.TorusGeometry(R, r, 12, seg, arc), m); c.castShadow = true; return c; };
export const basic = (color, opacity = 1, o = {}) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, ...o });
const estrela = (() => { const h = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + PI / 2, q = i % 2 ? 0.055 : 0.125; h[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return new THREE.ExtrudeGeometry(h, { depth: 0.04, bevelEnabled: false }); })();
export const S = {}; let CAPS = [], WORDS = []; const SHOTS = [];
export const PINO = { skin: '#c98a5c', shirt: '#f5b82e', coat: '#e9e4da', pants: '#2f3550', shoe: '#5a3a28', sole: '#3a2418', hoodie: false, bald: true, puffs: '#e3e6ee', glasses: '#0f766e', mustache: true, pencil: true, headR: 0.225, tie: '#ef5a4c' };
export async function base(ep) {
  CAPS = await (await fetch(`/${ep}/legendas.json`)).json(); WORDS = await (await fetch(`/${ep}/palavras.json`)).json(); S.pino = makePerson(PINO); S.conf = confete(90); S.lup = lupa();
  S.q = glowText('?', '#ffd23a', 0.7, 0.7, 900); S.num = ['3', '2', '1'].map((n, i) => glowText(n, ['#ffd23a', '#ff9a3a', '#ff4a4a'][i], 1.6, 1.6, 900));
  S.est = many(() => { const s = new THREE.Mesh(estrela, glow('#ffe23a', 1.2)); s.scale.z = 0.4; return s; }, 7); S.fum = many((i) => ball(0.16, toon(i % 2 ? '#fff3ee' : '#ffe6e0', { transparent: true, opacity: 0.88 }), 14), 26); S.suo = many(() => { const b = ball(0.04, toon('#8fdcff'), 10); b.scale.y = 1.5; return b; }, 6);
  S.props = [S.conf, S.lup, S.q, ...S.num, S.est, S.fum, S.suo];
}
export const autoBlink = (t, seed = 0) => { const p = (((t + seed * 1.7) % 3.1) + 3.1) % 3.1; return p < 0.12 ? 1 - Math.abs(p - 0.06) / 0.06 : 0; };
export const flashAt = (t, a, d = 0.18, m = 0.5) => (t >= a && t < a + d ? (1 - (t - a) / d) * m : 0);
export function talk(t) { const w = WORDS.find((x) => t >= x.s && t < x.e + 0.04); if (!w) return 0; const u = (t - w.s) / Math.max(0.08, w.e - w.s); return 0.35 + 0.65 * Math.abs(Math.sin(u * PI * Math.max(1, Math.round((w.e - w.s) / 0.16)))); }
export const put = (o, sc, x, y, z, ry = 0, s = 1) => { sc.add(o); o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(Math.max(0.001, s)); return o; };
export const pin = (sc, x, y, z, ry = 0, s = 1) => { const P = S.pino; sc.add(P.root); P.root.position.set(x, y, z); P.root.rotation.set(0, ry, 0); P.root.scale.setScalar(s); return P; };
export const fala = (t, e = {}) => { const m = talk(t); S.pino.expr({ mouth: m > 0 ? 'open' : 'smile', mouthOpen: m * 0.8, mouthW: 0.95, brow: 0.4, blink: autoBlink(t, 2), ...e }); };
export const each = (g, sc, n, f) => { sc.add(g); g.visible = true; g.position.set(0, 0, 0); g.children.forEach((m, i) => { m.visible = i < n; if (i < n) { m.scale.setScalar(1); m.rotation.set(0, 0, 0); f(m, i); } }); };
export const pop = (o, t, a, s = 1, d = 0.25) => { const k = back(prog(t, a, a + d)); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k) * s); };
export const REST = { fwd: 0.3, out: 0.3, bend: 0.8 }, POINT = { fwd: 1.4, out: 0.8, bend: 0.15 }, UP = (t, i = 0) => ({ fwd: 0.2, out: 2.5 + 0.25 * Math.sin(t * 13 + i * 2), bend: 0.3 }), WAVE = (t) => ({ fwd: 0.3, bend: 0.7, out: 2.3 + Math.sin(t * 11) * 0.3 }), BATE = (t, i) => ({ fwd: 1.65 + 0.35 * Math.sin(t * 22 + i * PI), out: 0.25, bend: 0.5 + 0.4 * Math.sin(t * 22 + i * PI) });
export const suor = (sc, t, x, y, z) => each(S.suo, sc, 6, (b, i) => { const u = (t * 1.3 + i / 6) % 1, d = i % 2 ? 1 : -1; b.position.set(x + d * (0.26 + u * 0.2), y + 0.1 + u * 0.25 - u * u * 0.55, z + 0.1); b.scale.set(1, 1.5, 1).multiplyScalar(Math.max(0.01, Math.sin(u * PI) * 1.2)); });
export const fumaca = (sc, t, a, x, y, z, s = 1, d = 0.9) => { const u = (t - a) / d; if (u <= 0 || u >= 1) return; each(S.fum, sc, 26, (b, i) => { const g = i * 2.4, r = easeOut(u) * (1.2 + rnd(i)) * s; b.position.set(x + Math.cos(g) * r, y + Math.sin(g) * r * 0.9, z + (rnd(i + 4) - 0.3) * r); b.scale.setScalar(Math.max(0.01, (1 - u) * (1.4 + rnd(i) * 1.4) * s)); }); };
export const jato = (sc, t, x, y, z, dx, dy, k = 1) => each(S.fum, sc, 14, (b, i) => { const u = (t * 2.2 + i / 14) % 1; b.position.set(x + dx * u + (rnd(i) - 0.5) * u * 0.3, y + dy * u + (rnd(i + 3) - 0.5) * u * 0.3, z); b.scale.setScalar(Math.max(0.01, (0.25 + u * 1.1) * (1 - u) * 1.7 * k)); });
export const confetes = (sc, t, a, y = 3.4) => each(S.conf, sc, 90, (b, i) => { const u = t - a - rnd(i) * 0.5; b.visible = u > 0; b.position.set((rnd(i + 3) - 0.5) * 4 + Math.sin(u * 4 + i) * 0.15, y - u * (1.1 + rnd(i + 8)), -0.6 + rnd(i + 5) * 2.4); b.rotation.set(u * 6 + i, u * 5, i); });
export const estrelas = (sc, t, x, y, z, r = 0.46) => each(S.est, sc, 5, (s, i) => { const a = t * 5 + i * PI * 0.4; s.position.set(x + Math.cos(a) * r, y, z + Math.sin(a) * r * 0.9); s.rotation.z = t * 4; });
export const NADA = (t) => ({ armL: { fwd: 0.4, out: 1.5 + 0.5 * Math.sin(t * 6), bend: 0.3 }, armR: { fwd: 0.4, out: 1.5 + 0.5 * Math.sin(t * 6), bend: 0.3 }, legL: { lift: 0.4 * Math.sin(t * 9), knee: 0.4 }, legR: { lift: -0.4 * Math.sin(t * 9), knee: 0.4 } });
export const DANCA = (t) => ({ armL: { fwd: 0.3, out: 2.2 + 0.5 * Math.sin(t * 9), bend: 0.4 }, armR: { fwd: 0.3, out: 2.2 - 0.5 * Math.sin(t * 9), bend: 0.4 }, side: 0.13 * Math.sin(t * 9), hipZ: -0.08 * Math.sin(t * 9), legL: { lift: 0.35 * Math.max(0, Math.sin(t * 9)), knee: 0.5 * Math.max(0, Math.sin(t * 9)) }, legR: { lift: 0.35 * Math.max(0, -Math.sin(t * 9)), knee: 0.5 * Math.max(0, -Math.sin(t * 9)) }, bob: 0.05 * Math.abs(Math.sin(t * 9)) });
export const tagT = (t, ...l) => l.filter((x) => t >= x[2]).pop() ?? null;
export const shot = (start, f) => SHOTS.push({ start, f });
export function fecha(END, capa) { SHOTS.sort((a, b) => a.start - b.start); SHOTS.forEach((s, i) => { s.s = s.start; s.e = SHOTS[i + 1]?.start ?? END; }); SHOTS.push({ s: 500, e: 501, f: capa }); }
// ---------- botões INSCREVER + CURTIR ----------
const g2 = capCanvas.getContext('2d');
const coracao = (x, y, s) => { g2.beginPath(); g2.moveTo(x, y + s * 0.9); g2.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.1, x, y - s * 0.35); g2.bezierCurveTo(x + s * 0.8, y - s * 1.1, x + s * 1.5, y - s * 0.1, x, y + s * 0.9); g2.fill(); };
function botao(x, w, cor, txt, t, a, c, extra) { const on = t >= c, k = back(prog(t, a, a + 0.25)), ap = 1 - 0.16 * Math.max(0, 1 - Math.abs(t - c) / 0.1); g2.save(); g2.translate(x, 1290); g2.scale(k * ap, k * ap); if (on) { const u = prog(t, c, c + 0.5); for (let i = 0; i < 12; i++) { const r = i / 12 * PI * 2, d = 130 + u * 200; g2.globalAlpha = 1 - u; g2.fillStyle = ['#ffd23a', '#47f0d0', '#ff7ab8'][i % 3]; g2.beginPath(); g2.arc(Math.cos(r) * d * 1.3, Math.sin(r) * d * 0.55, 15 * (1 - u) + 3, 0, 7); g2.fill(); } g2.globalAlpha = 1; } g2.shadowColor = 'rgba(0,0,0,.5)'; g2.shadowBlur = 24; g2.shadowOffsetY = 9; g2.fillStyle = cor; g2.beginPath(); g2.roundRect(-w / 2, -72, w, 144, 72); g2.fill(); g2.shadowBlur = 0; g2.shadowOffsetY = 0; g2.strokeStyle = '#ffffff'; g2.lineWidth = 8; g2.stroke(); g2.fillStyle = '#ffffff'; g2.font = '900 80px "Roboto Condensed"'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; extra?.(on); g2.fillText(txt, extra ? 38 : 0, 6); g2.restore(); }
function drawBotoes([a, c1, c2], t, corre) {
  if (t < a) return; const o1 = t >= c1, o2 = t >= c2, tr = corre && !o2 ? Math.sin(t * 60) * 5 : 0;
  botao(292 + tr, 456, o1 ? '#1fa855' : '#f0263a', o1 ? 'INSCRITO!' : 'INSCREVER', t, a, c1); botao(782 - tr, 420, o2 ? '#e8307a' : '#3a4264', o2 ? 'CURTI!' : 'CURTIR', t, a + 0.1, c2, (on) => { g2.fillStyle = on ? '#ffffff' : '#ff8ab8'; coracao(-138, 0, 36 * (on ? 1 + 0.25 * Math.abs(Math.sin((t - c2) * 9)) : 1)); g2.fillStyle = '#ffffff'; });
  if (t < c2 + 0.35) { const e1 = easeOut(prog(t, a + 0.1, c1)), e2 = ease(prog(t, c1 + 0.08, c2)); g2.save(); g2.translate(lerp(lerp(620, 400, e1), 880, e2), lerp(1440, 1330, e1) + Math.sin(e2 * PI) * 30); g2.rotate(-0.25); g2.fillStyle = '#ffffff'; g2.strokeStyle = '#14162e'; g2.lineWidth = 9; g2.lineJoin = 'round'; g2.beginPath(); g2.roundRect(-19, -10, 38, 120, 19); g2.roundRect(-48, 74, 120, 92, 34); g2.fill('nonzero'); g2.stroke(); g2.beginPath(); g2.roundRect(-14, 20, 28, 100, 10); g2.fill(); g2.restore(); }
}
export function renderAt(t) {
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) ?? SHOTS[SHOTS.length - 2], k = prog(t, sh.s, sh.e);
  S.pino.root.parent?.remove(S.pino.root); S.pino.root.visible = true; S.pino.muscle(1); S.pino.belly(0);
  for (const o of S.props) { o.parent?.remove(o); o.visible = false; }
  const fx = sh.f(t, k); frame(fx.scene, t, { bloom: 0.14, leak: 0.1, ...fx });
  if (location.search.includes('nocap')) return;
  drawCaption(CAPS.find((c) => t >= c.s && t < c.e), t, 'top'); if (fx.tag) drawTag(fx.tag, t); if (fx.botoes) drawBotoes(fx.botoes, t, fx.corre);
}
