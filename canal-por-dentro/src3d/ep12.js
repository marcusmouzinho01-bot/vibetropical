// EP. 12 (3D) — "Por que os cães têm medo de fogos?" — com o Professor Pino, o Téo e o Paçoca (vira-lata caramelo).
import { THREE, makePerson, frame, cam, drawCaption, capCanvas, camera, clamp, lerp, prog, ease, easeOut, back, rnd, v3, toon, glow, ball, box, cyl, at, sign, textTex, lights, W, H } from './world.js';
import { bigSign, glowText } from './gym.js';
import { board } from './voo.js';
import { dog, fireworks, laje, sala, table, den, radio, notes, ouvido, brain, heart, hearts } from './pet.js';

let S, D, CAPS = [], WORDS = [];
const PI = Math.PI;
const pulse = (t, a, d = 0.25) => Math.max(0, 1 - Math.abs(t - a) / d);
const flashAt = (t, a, d = 0.18, m = 0.5) => (t >= a && t < a + d ? (1 - (t - a) / d) * m : 0);
const autoBlink = (t, seed = 0) => { const p = (t + seed * 1.7) % 3.1; return p < 0.12 ? 1 - Math.abs(p - 0.06) / 0.06 : 0; };
function talk(t) { const w = WORDS.find((x) => t >= x.s && t < x.e + 0.04); if (!w) return 0; const u = (t - w.s) / Math.max(0.08, w.e - w.s); return 0.35 + 0.65 * Math.abs(Math.sin(u * PI * Math.max(1, Math.round((w.e - w.s) / 0.16)))); }
const pop = (o, t, a, s = 1, d = 0.25) => { const k = back(prog(t, a, a + d)); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k) * s); };
const BILL = [];

function rocket() { const g = new THREE.Group(); g.add(cyl(0.09, 0.09, 0.5, toon('#e0303a'))); for (const y of [-0.12, 0.1]) g.add(at(cyl(0.094, 0.094, 0.07, toon('#ffd23a')), 0, y, 0)); const c = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 24), toon('#2f6bff')); c.position.y = 0.36; g.add(c); g.add(at(cyl(0.015, 0.015, 0.9, toon('#c99a5a'), 8), 0.08, -0.5, 0)); const f = new THREE.Group(); for (let i = 0; i < 40; i++) f.add(ball(0.05, glow(['#ffd23a', '#ff8a3a', '#fff2b0'][i % 3], 1.8), 8)); g.add(f); g.userData.set = (t) => f.children.forEach((b, i) => { const u = (t * 2.4 + rnd(i)) % 1; b.position.set((rnd(i + 2) - 0.5) * 0.35 * u, -0.28 - u * 1.8, (rnd(i + 5) - 0.5) * 0.35 * u); b.scale.setScalar(Math.max(0.01, 1.2 * (1 - u))); }); return g; }
function bolt() { const s = new THREE.Shape(); [[0.1, 1], [-0.32, -0.05], [-0.03, -0.05], [-0.18, -1], [0.34, 0.22], [0.04, 0.22], [0.32, 1]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), glow('#ffe95a', 1.35)); }
function phoneTag() { const g = new THREE.Group(); const m = toon('#ffc93a'); const d = cyl(0.5, 0.5, 0.1, m, 48); d.rotation.x = PI / 2; g.add(d); const r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 12, 48), toon('#e09a1a')); g.add(r); const h = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 10, 24), toon('#d9d9e2')); h.position.y = 0.6; g.add(h);
  const s = sign(0.84, 0.6, textTex([{ t: 'PAÇOCA', size: 215, y: 130, color: '#5a2a10' }, { t: '☎ 9 1234-5678', size: 132, y: 330, color: '#5a2a10' }], { w: 1024, h: 460, bg: '#ffc93a' }), { basic: false }); s.scale.set(1, 0.72, 1); s.position.z = 0.056; g.add(s); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g; }

export async function init() {
  CAPS = await (await fetch('/ep12/legendas.json')).json();
  WORDS = await (await fetch('/ep12/palavras-brutas.json')).json();
  S = { laje: laje(), sala: sala(), ouv: ouvido(), cer: { scene: new THREE.Scene() } };
  S.cer.scene.background = new THREE.Color('#1c0e38'); lights(S.cer.scene, { hemi: 1.2, rim: '#ff5a6a', rimI: 1.6 }); D = S.dog = dog();
  S.teo = makePerson({ skin: '#c98a5a', shirt: '#3a7be0', pants: '#e9e4da', hair: '#2b1a12', sole: '#e05a47' });
  S.pino = makePerson({ skin: '#c98a5c', shirt: '#f5b82e', coat: '#e9e4da', pants: '#2f3550', shoe: '#5a3a28', sole: '#3a2418', hoodie: false, bald: true, puffs: '#e3e6ee', glasses: '#0f766e', mustache: true, pencil: true, headR: 0.225, tie: '#ef5a4c' });
  S.table = table(); S.den = den(); S.radio = radio(); S.notes = notes(); S.brain = brain(); S.heart = heart(); S.hearts = hearts(); S.rocket = rocket(); S.bolt = bolt(); S.bolt2 = bolt(); S.ptag = phoneTag();
  S.bk = board([{ t: 'SALVE O PAÇOCA', size: 122, y: 105, color: '#ffe27a' }, { t: '1. Toquinha', size: 92, y: 245, color: '#ffffff' }, { t: '2. Janela + música', size: 92, y: 365, color: '#ffffff' }, { t: '3. Coleira', size: 92, y: 485, color: '#ffffff' }, { t: '4. Você!', size: 92, y: 605, color: '#ffffff' }], 1.35, 0.9);
  S.sweat = new THREE.Group(); for (let i = 0; i < 8; i++) S.sweat.add(ball(0.02, toon('#9fe0ff'), 10));
  S.rings = new THREE.Group(); for (let i = 0; i < 6; i++) S.rings.add(new THREE.Mesh(new THREE.TorusGeometry(1, 0.018, 8, 64), new THREE.MeshBasicMaterial({ color: '#7dffe6', transparent: true, toneMapped: false, depthWrite: false })));
  S.bars = new THREE.Group(); const mk = (h, c, x) => { const b = box(0.34, 1, 0.12, glow(c, 1.0), 0.02); b.position.x = x; b.userData.h = h; b.castShadow = false; S.bars.add(b); }; mk(0.62, '#ffb52e', -0.3); mk(1.4, '#37e8c4', 0.3);
  const lb = (t, c, x) => { const s = bigSign(t, c, 0.58, 0.2, null, 200); s.position.set(x, -0.16, 0.05); S.bars.add(s); return s; }; lb('VOCÊ', '#ffb52e', -0.32); lb('ELE', '#37e8c4', 0.32);
  S.qs = []; for (let i = 0; i < 6; i++) S.qs.push(glowText('?', i % 2 ? '#ff6b6b' : '#f6b730', 0.5, 0.5, 900));
  S.props = [D, S.table, S.den, S.radio, S.notes, S.brain, S.heart, S.hearts, S.rocket, S.bolt, S.bolt2, S.ptag, S.bk, S.sweat, S.rings, S.bars, ...S.qs];
  S.sg = bigSign('FELIZ ANO NOVO!', '#f6b730', 1.9, 0.42, null, 122); S.props.push(S.sg);
}

// ---------- auxiliares ----------
function place(P, sc, x, y, z, ry = 0, s = 1) { sc.add(P.root); P.root.position.set(x, y, z); P.root.rotation.set(0, ry, 0); P.root.scale.setScalar(s); P.invis(0); return P; }
const pinoIn = (sc, x, y, z, ry, s) => place(S.pino, sc, x, y, z, ry, s), teoIn = (sc, x, y, z, ry, s) => place(S.teo, sc, x, y, z, ry, s);
const pinoTalk = (t, e = {}) => { const m = talk(t); S.pino.expr({ mouth: m > 0 ? 'open' : 'smile', mouthOpen: m * 0.75, mouthW: 0.9, brow: 0.3, blink: autoBlink(t, 2), ...e }); };
const wave = (t) => ({ fwd: 0.3, bend: 0.7, out: 2.45 + Math.sin(t * 10) * 0.25 });
const up = (t, p = 0) => ({ fwd: 0.3, out: 2.4 + Math.sin(t * 9 + p) * 0.2, bend: 0.3 });
const EARS = { armR: { fwd: 1.5, out: 0.95, bend: 2.15 }, armL: { fwd: 1.5, out: 0.95, bend: 2.15 } };
const put = (o, sc, x, y, z, ry = 0, s = 1) => { sc.add(o); o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(s); return o; };
const dogIn = (sc, t, x, y, z, ry, e, s = 1) => { put(D, sc, x, y + (sc === S.sala.scene ? 0.024 : 0), z, ry, s); D.userData.set(t, { blink: autoBlink(t, 1), ...e }); return D; };
// fogos: lista por cenário; [t0,x,y,z,raio]
const LF = [[-0.35, 0.2, 4.5, -7, 1.9], [0.25, -1.5, 5.4, -8, 1.9], [0.7, 1.6, 5.2, -8, 1.9], [1.15, 0, 5.9, -9, 2.2], [25.3, -1.4, 5.2, -8, 1.8], [25.9, 1.4, 5.6, -8, 1.9], [26.5, 0, 4.9, -9, 2.1], [27.1, -1.6, 5.7, -9, 1.9]];
const SF = [[1.85, -0.35, 0.1, 0.06, 0.42], [2.6, 0.35, 0.2, 0.06, 0.45], [3.3, -0.2, 0, 0.06, 0.45], [17.7, 0.2, 0.1, 0.06, 0.6], [18.5, -0.3, 0.1, 0.06, 0.5]];
const SF2 = [[23.9, 0.2, 0.1, 0.06, 0.45], [24.5, -0.3, 0.1, 0.06, 0.45], [27.8, 0.3, 0.1, 0.06, 0.42], [28.7, -0.35, 0.2, 0.06, 0.42], [29.4, 0.1, 0, 0.06, 0.45]];
const SF3 = [[34.4, 0.3, 0.1, 0.06, 0.4], [35.0, -0.3, 0.1, 0.06, 0.4], [40.9, 0.3, 0.2, 0.06, 0.3], [41.9, -0.4, 0.1, 0.06, 0.3], [43.2, 0.2, 0.2, 0.06, 0.35]];
const lajeFx = (t, l = LF) => { S.laje.fw.userData.set(t, l); const q = Math.min(1.2, S.laje.fw.userData.lum(t, l)); S.laje.flash.intensity = q * 5; return q; };
const salaFx = (t, l, k = 1) => { S.sala.fw.userData.set(t, l); const q = Math.min(1.2, S.sala.fw.userData.lum(t, l)); S.sala.flash.intensity = q * 2.6 * k; return q; };
const heartIn = (sc, t, bpm, x, y, z, s) => { const p = (t * bpm / 60) % 1, b = 1 + 0.28 * Math.exp(-p * 7) + 0.14 * Math.exp(-Math.abs(p - 0.28) * 14); put(S.heart, sc, x, y, z, Math.sin(t * 2) * 0.25, s * b); };
const onFloor = { legL: { lift: 1.5, knee: 0.15, out: 0.22 }, legR: { lift: 1.5, knee: 0.15, out: 0.22 } };
const SHOTS = []; const shot = (start, f, cap = 'top') => SHOTS.push({ start, f, cap });

// ===== A — gancho: festa × fim do mundo
shot(0, (t, k) => {
  const L = S.laje; lajeFx(t); const j = Math.abs(Math.sin(t * 8)) * 0.1, P = pinoIn(L.scene, -0.46, j, 0.5, 0.15), T = teoIn(L.scene, 0.46, Math.abs(Math.cos(t * 8)) * 0.12, 0.45, -0.15);
  P.pose({ armR: up(t), armL: up(t, 1) }); pinoTalk(t, { brow: 0.8, look: [0, 0.3] }); T.pose({ armR: up(t, 2), armL: up(t, 3) }); T.expr({ mouth: 'grin', brow: 0.8 });
  cam(k, { p: [0.3, 1.2, 6.0], l: [0, 1.9, 0], fov: 44, roll: 0.05 }, { p: [0, 1.15, 5.2], l: [0, 1.95, 0], roll: -0.02 }, { t });
  return { scene: L.scene, bloom: 0.5, flash: flashAt(t, 0, 0.15, 0.3), sat: 1.12 };
});
shot(1.74, (t, k) => {
  const L = S.sala, q = salaFx(t, SF, 1.2); L.curtain(0); put(S.table, L.scene, 0, 0, 0.5); dogIn(L.scene, t, 0, 0, 0.45, 0.12, { fear: 1, lie: 1, look: [0.1, 0.6], nod: -0.05 - q * 0.06 });
  cam(k, { p: [0.45, 0.85, 4.9], l: [0, 0.95, 0.3], fov: 40, roll: -0.05 }, { p: [0.1, 0.62, 2.5], l: [0, 0.52, 0.4], roll: 0.03 }, { t, shake: q * 0.035 });
  return { scene: L.scene, sat: 0.72, vig: 0.55, tint: 0.1, tintColor: '#5a70ff', flash: q * 0.08 };
});
// ===== B — Professor Pino e Paçoca
shot(3.84, (t, k) => {
  const L = S.sala; salaFx(t, []); L.curtain(0); const P = pinoIn(L.scene, -0.42, lerp(-1.1, 0, clamp(back(prog(t, 3.84, 4.15)), 0, 1.1)), 0.5, 0.2), d = ease(prog(t, 5.7, 6.0)); P.pose({ armR: d < 0.5 ? wave(t) : { fwd: 0.2, out: 0.3, bend: 0.6 }, armL: { fwd: lerp(0.3, 0.75, d), out: lerp(0.3, 0.75, d), bend: 0.3 }, turn: 0.25 * d, tilt: Math.sin(t * 3) * 0.05 }); pinoTalk(t, { brow: 0.6, look: [0.5 * d, -0.3 * d] });
  dogIn(L.scene, t, 0.52, 0, 0.75, -0.3, { sit: 1, wag: 1.3, mouth: 0.8, ears: pulse(t, 6.2, 0.3), tilt: Math.sin(t * 2.2) * 0.14, look: [-0.3, 0.3] }, 1.35);
  cam(k, { p: [0.15, 1.35, 4.2], l: [0.02, 1.15, 0.5], fov: 40, roll: -0.05 }, { p: [0.05, 1.3, 4.7], l: [0.02, 1.2, 0.5], roll: 0.02 }, { t });
  return { scene: L.scene, flash: flashAt(t, 3.84, 0.12, 0.35), warm: 0.06, tag: ['PAÇOCA, O CARAMELO', '#f6b730', 6.1] };
});
shot(6.96, (t, k) => { // zoom até a orelha
  const L = S.sala; salaFx(t, []); L.curtain(0); const u = prog(t, 6.96, 8.66), P = pinoIn(L.scene, -0.5, 0, 0.3, 0.5); const ad = 1 - ease(prog(t, 7.6, 8.0)); P.pose({ armL: { fwd: 1.1 * ad + 0.1, out: 0.5 * ad + 0.1, bend: 0.2 }, armR: { fwd: 0.2, out: 0.3, bend: 0.8 }, lean: 0.12 }); pinoTalk(t, { look: [0.6, -0.3] });
  dogIn(L.scene, t, 0.3, 0, 0.75, -0.15, { sit: 1, wag: 1, ears: ease(prog(t, 7.3, 7.7)) * 1.1, look: [-0.7, 0.4], tilt: 0.08 }, 1.35);
  const z = ease(prog(u, 0.45, 1)); cam(z, { p: [0.1, 1.25, 4.3], l: [0.02, 1.1, 0.6], fov: 40 }, { p: [-0.35, 1.05, 2.3], l: [0.0, 1.1, 0.75], fov: 14, roll: 0.12 }, { t, ease: (x) => x });
  return { scene: L.scene, warm: 0.06, blur: prog(t, 8.4, 8.66) * 0.5, flash: prog(t, 8.5, 8.66) * 0.5 };
});
// ===== C — audição
shot(8.66, (t, k) => { // dentro do ouvido
  const O = S.ouv; O.waves(t, 0.55, 9, '#8affea', 1); const P = pinoIn(O.scene, -0.52, -0.03, 1.3, 0.35, 0.9); P.pose({ armL: { fwd: 1.2, out: 0.5, bend: 0.4 }, armR: { fwd: 0.4, out: 0.3, bend: 0.9 }, tilt: Math.sin(t * 3) * 0.05 }); pinoTalk(t, { look: [0.5, 0.2] });
  const B = put(S.bars, O.scene, 0.4, 0.92, 1.5, -0.12, 0.72); B.children.slice(0, 2).forEach((b, i) => { const h = b.userData.h * clamp(back(prog(t, 9.9 + i * 0.45, 10.3 + i * 0.45)), 0.02, 1.15); b.scale.y = h; b.position.y = h / 2; });
  cam(k, { p: [0.15, 1.5, 6.4], l: [0, 1.15, 0], fov: 42, roll: 0.06 }, { p: [0, 1.4, 5.7], l: [0, 1.1, 0], roll: -0.02 }, { t });
  return { scene: O.scene, flash: flashAt(t, 8.66, 0.2, 0.5), tag: ['ATÉ 45 MIL HERTZ', '#47f0d0', 10.8] };
});
shot(12.2, (t, k) => { // quatro vezes mais longe
  const L = S.laje; lajeFx(t, []); const P = pinoIn(L.scene, -0.62, 0, -0.2, 0.55); P.pose({ armL: { fwd: 1.5, out: 0.7, bend: 0.1 }, armR: { fwd: 1.5, out: 0.9, bend: 2.0 }, turn: 0.2 }); pinoTalk(t, { look: [0.6, 0.2] });
  dogIn(L.scene, t, 0.25, 0, 0.9, -0.35, { sit: 1, ears: 0.9 + 0.12 * Math.sin(t * 9), tilt: 0.2 * Math.sin(t * 3), look: [0.6, 0.5], turn: 0.3 }, 1.45);
  L.scene.add(S.rings); S.rings.visible = true; S.rings.position.set(0, 0, 0); S.rings.children.forEach((r, i) => { const u = (t * 0.7 + i / 6) % 1; r.position.set(lerp(2.4, 0.45, u), lerp(3.0, 1.3, u), lerp(-9, 0.8, u)); r.scale.setScalar(lerp(1.7, 0.18, u)); r.material.opacity = Math.min(1, u * 5, (1 - u) * 4); });
  cam(k, { p: [0.2, 1.05, 5.4], l: [0, 1.25, 0], fov: 42, roll: -0.05 }, { p: [0.0, 1.05, 4.9], l: [0, 1.25, 0], roll: 0.03 }, { t });
  return { scene: L.scene, tag: ['4× MAIS LONGE', '#f6b730', 12.9] };
});
// ===== D — o rojão
shot(13.94, (t, k) => {
  const L = S.laje, u = prog(t, 13.94, 15.32); lajeFx(t, []); put(S.rocket, L.scene, 0.1 + Math.sin(t * 30) * 0.015, lerp(1.0, 5.2, u * u), -0.4); S.rocket.rotation.z = Math.sin(t * 9) * 0.06; S.rocket.userData.set(t);
  cam(0, { p: [0.3, S.rocket.position.y - 0.5, 3.6], l: [0.05, S.rocket.position.y - 0.15, 0], fov: 42, roll: 0.08 * Math.sin(t * 4) }, { p: [0, 1, 4], l: [0, 1, 0] }, { t, shake: 0.03 });
  return { scene: L.scene, bloom: 0.5, flash: prog(t, 15.22, 15.32) * 0.8 };
});
shot(15.32, (t, k) => { // explosão dentro do ouvido
  const O = S.ouv, a = t - 15.32, q = Math.exp(-a * 1.1); O.waves(t, 1, 26, '#ff5a3a', 2.2); O.drum.position.z = -6.2 + Math.sin(t * 70) * 0.25; const P = pinoIn(O.scene, Math.sin(t * 40) * 0.03, 0.05 + Math.abs(Math.sin(t * 9)) * 0.1, lerp(0.6, 2.2, easeOut(prog(a, 0, 0.6))), Math.sin(t * 7) * 0.12, 0.95);
  P.pose({ ...EARS, legL: { lift: 0.3 + Math.sin(t * 20) * 0.2, knee: 0.5 }, legR: { lift: 0.3 - Math.sin(t * 20) * 0.2, knee: 0.5 }, lean: -0.12, tilt: Math.sin(t * 34) * 0.05 }); P.expr({ mouth: 'scream', mouthOpen: 0.6 + talk(t) * 0.4, brow: 0.9, browTilt: -0.6, eyeScale: 1.2, pupil: 0.7 });
  cam(k, { p: [0, 1.35, 5.6], l: [0, 1.1, 0], fov: 46, roll: 0.09 }, { p: [0, 1.4, 6.1], l: [0, 1.1, 0], roll: -0.05 }, { t, shake: 0.05 + q * 0.08 });
  return { scene: O.scene, flash: flashAt(t, 15.32, 0.25, 0.85), ca: 0.012, tint: 0.12, tintColor: '#ff3020', tag: ['+150 DECIBÉIS', '#ff6b6b', 15.8] };
});
shot(17.56, (t, k) => { // trovão dentro da sala
  const L = S.sala, a = t - 18.14, q = a > 0 ? Math.exp(-a * 2.2) : 0; salaFx(t, SF); L.curtain(0); const jump = a > 0 ? Math.max(0, Math.sin(Math.min(1, a / 0.5) * PI)) : 0;
  const hit = a > 0 && a < 0.75 && Math.sin(a * 42) > -0.4; for (const [b, x, r] of [[S.bolt, -0.75, 0.15], [S.bolt2, 0.85, -0.2]]) { put(b, L.scene, x, 2.0, 0.1, 0, 0.72); b.rotation.z = r; b.visible = hit; }
  dogIn(L.scene, t, 0.28, jump * 0.5, 0.75, 0.0, { fear: a > 0 ? 1 : 0.35, eye: 1 + 0.4 * q, mouth: jump * 0.8, look: [0, 0.7], ears: jump }, 1.3); L.sofa.position.y = jump * 0.12; const P = pinoIn(L.scene, -0.68, jump * 0.18, -0.2, 0.4); P.pose(a > 0 ? { ...EARS, crouch: 0.1 } : { armL: { fwd: 0.9, out: 0.4, bend: 0.6 }, armR: { fwd: 0.3, out: 0.3, bend: 0.8 } }); pinoTalk(t, a > 0 ? { brow: 0.9, browTilt: -0.5 } : {});
  cam(k, { p: [0.2, 1.2, 5.3], l: [-0.08, 1.2, 0], fov: 44, roll: -0.04 }, { p: [0.05, 1.15, 4.8], l: [-0.08, 1.15, 0], roll: 0.03 }, { t, shake: q * 0.12 });
  return { scene: L.scene, flash: flashAt(t, 18.14, 0.12, 0.6) + flashAt(t, 18.34, 0.1, 0.4), ca: q * 0.01, sat: 0.9, vig: 0.45 };
});
// ===== E — corpo em alarme
shot(19.28, (t, k) => {
  const C = S.cer, al = t > 20.2 ? 1 : 0.25, B = put(S.brain, C.scene, 0.12, 1.75, 0, Math.sin(t * 1.5) * 0.3, 1.02 + pulse(t, 20.68, 0.2) * 0.12); B.userData.set(t, al); const P = pinoIn(C.scene, -0.5, -0.1, 0.9, 0.35, 0.8); P.pose({ armL: { fwd: 1.6, out: 0.9, bend: 0.1 }, armR: { fwd: 0.3, out: 0.3, bend: 0.8 }, nod: -0.12 }); pinoTalk(t, { look: [0.5, 0.5], brow: 0.8 });
  const r = al === 1 ? 0.5 + 0.5 * Math.sin(t * 16) : 0; cam(k, { p: [0.1, 1.4, 5.8], l: [0, 1.2, 0], fov: 40, roll: 0.05 }, { p: [0, 1.4, 5.1], l: [0, 1.22, 0], roll: -0.03 }, { t, shake: al === 1 ? 0.03 : 0 });
  return { scene: C.scene, bloom: 0.45, tint: r * 0.22, tintColor: '#ff2020', tag: ['PERIGO!', '#ff6b6b', 20.66] };
});
shot(21.42, (t, k) => {
  const L = S.sala, q = salaFx(t, SF2); L.curtain(0); dogIn(L.scene, t, 0, 0, 0.6, 0, { fear: 1, sit: 1, look: [0.5 * Math.sin(t * 7), 0.4] }, 1.3); heartIn(L.scene, t, 200, 0, 0.4, 1.08, 0.2);
  const p = (t * 200 / 60) % 1; cam(k, { p: [0.1, 0.85, 3.7], l: [0, 0.68, 0.6], fov: 40, roll: -0.05 }, { p: [0, 0.82, 3.1], l: [0, 0.65, 0.6], roll: 0.03 }, { t, shake: Math.exp(-p * 6) * 0.025 });
  return { scene: L.scene, sat: 0.9, vig: 0.4 + 0.2 * Math.exp(-p * 5), tint: 0.12 * Math.exp(-p * 5), tintColor: '#ff2030' };
});
shot(22.66, (t, k) => { // patas tremendo
  const L = S.sala; salaFx(t, SF2); L.curtain(0); dogIn(L.scene, t, 0, 0, 0.6, 0.45, { fear: 1, tremble: 2.6 }, 1.3); L.scene.add(S.rings); S.rings.visible = true; S.rings.position.set(0, 0, 0); S.rings.children.forEach((r, i) => { r.visible = false; });
  cam(k, { p: [0.7, 0.3, 3.0], l: [0.02, 0.33, 0.6], fov: 34, roll: 0.06 }, { p: [0.5, 0.3, 2.6], l: [0.02, 0.3, 0.6], roll: -0.02 }, { t, shake: 0.012 });
  return { scene: L.scene, sat: 0.9, vig: 0.5 };
});
shot(23.76, (t, k) => { // foge
  const L = S.sala, u = prog(t, 23.76, 25.18), x = lerp(-1.3, 1.5, u); const q = salaFx(t, SF2); L.curtain(0); dogIn(L.scene, t, x, 0, 0.9, 1.35, { fear: 0.85, walk: 1.25, speed: 24, mouth: 0.4 }, 1.25); const P = pinoIn(L.scene, x * 0.35 - 0.55, 0, -0.1, 0.9); P.pose({ armL: { fwd: 1.5, out: 0.4, bend: 0.1 }, armR: { fwd: 1.3, out: 0.4, bend: 0.1 }, lean: 0.2 }); pinoTalk(t, { brow: 0.8, browTilt: -0.4, look: [0.7, -0.3] });
  cam(0, { p: [x * 0.6 + 0.2, 0.95, 4.3], l: [x * 0.6, 0.95, 0.4], fov: 42, roll: 0.05 }, { p: [0, 1, 4], l: [0, 1, 0] }, { t, shake: 0.03 + q * 0.03 });
  return { scene: L.scene, vig: 0.4 };
});
// ===== F — ele não sabe
shot(25.2, (t, k) => {
  const L = S.laje; lajeFx(t); const P = pinoIn(L.scene, -0.46, 0, 0.45, 0.2), T = teoIn(L.scene, 0.5, Math.abs(Math.sin(t * 7)) * 0.08, 0.35, -0.15); P.pose({ armR: { fwd: 1.3, out: 0.3, bend: 1.0 + Math.sin(t * 6) * 0.15 }, armL: { fwd: 0.2, out: 0.3, bend: 0.5 } }); pinoTalk(t, { brow: -0.1, browTilt: -0.3 }); T.pose({ armR: up(t), armL: up(t, 2) }); T.expr({ mouth: 'grin', brow: 0.7 });
  put(S.sg, L.scene, 0, 2.28, -0.6); pop(S.sg, t, 26.9, 0.92);
  cam(k, { p: [-0.2, 1.4, 5.6], l: [0, 1.6, 0], fov: 42, roll: -0.04 }, { p: [0, 1.35, 5.0], l: [0, 1.62, 0], roll: 0.02 }, { t });
  return { scene: L.scene, bloom: 0.45 };
});
shot(27.62, (t, k) => {
  const L = S.sala, q = salaFx(t, SF2); L.curtain(0); dogIn(L.scene, t, 0, 0, 0.7, 0, { fear: 1, sit: 1, turn: Math.sin((t - 27.6) * 3.4) * 0.55, look: [Math.sin((t - 27.6) * 3.4), 0.4] }, 1.1);
  S.qs.forEach((g, i) => { const a = 0.15 + ([2, 4, 0, 5, 1, 3][i] / 5) * (PI - 0.3); L.scene.add(g); pop(g, t, 27.95 + i * 0.2, 0.62); g.position.set(Math.cos(a) * 0.6, 0.85 + Math.sin(a) * 0.62 + Math.sin(t * 4 + i) * 0.03, 0.6); BILL.push(g); });
  cam(k, { p: [0.7, 2.1, 4.2], l: [0, 0.75, 0.5], fov: 38, roll: 0.07 }, { p: [0.0, 1.0, 3.9], l: [0, 0.85, 0.5], roll: -0.03 }, { t, shake: q * 0.03 });
  return { scene: L.scene, sat: 0.7, vig: 0.6, tint: 0.1, tintColor: '#5a70ff' };
});
// ===== G — as quatro dicas
shot(30.12, (t, k) => {
  const L = S.sala; salaFx(t, []); L.curtain(0); const P = pinoIn(L.scene, -0.55, 0, 0.6, 0.3); P.pose({ armL: { fwd: 1.4, out: 0.8, bend: 0.15 }, armR: { fwd: 0.6, out: 0.3, bend: 1.0 } }); pinoTalk(t, { brow: 0.6 }); put(S.bk, L.scene, 0.38, 1.62, 0.1, -0.1); pop(S.bk, t, 30.3, 0.7); dogIn(L.scene, t, 0.5, 0, 0.85, -0.25, { sit: 1, wag: 0.8, fear: 0.15, look: [-0.5, 0.6] }, 1.0);
  cam(k, { p: [0.15, 1.35, 4.7], l: [0.02, 1.25, 0.4], fov: 40, roll: 0.05 }, { p: [0.05, 1.35, 5.0], l: [0.02, 1.25, 0.4], roll: -0.02 }, { t });
  return { scene: L.scene, warm: 0.08, flash: flashAt(t, 30.12, 0.12, 0.3) };
});
shot(31.52, (t, k) => { // 1: toquinha
  const L = S.sala; salaFx(t, []); L.curtain(1); put(S.den, L.scene, 0.2, 0, 0.45, -0.05, 0.95 * clamp(back(prog(t, 31.6, 32.0)), 0.02, 1.15)); const w = prog(t, 32.3, 33.2), l = ease(prog(t, 33.2, 33.6));
  const tn = ease(prog(w, 0.72, 1)); dogIn(L.scene, t, lerp(1.35, 0.2, Math.min(1, w * 1.2)), l * 0.05, lerp(1.75, 1.22, w), lerp(-1.75, 0, tn), { walk: w > 0 && w < 1 ? 0.8 : 0, lie: l, wag: 0.7, look: [-0.2 * l, 0.4], eye: 1, mouth: 0 }, 1.0);
  const P = pinoIn(L.scene, -0.62, 0, -0.55, 0.35); P.pose({ armL: { fwd: 1.0, out: 0.4, bend: 0.5 }, armR: { fwd: 0.3, out: 0.3, bend: 0.8 }, lean: 0.1 }); pinoTalk(t, { look: [0.5, -0.4] });
  cam(k, { p: [0.25, 1.25, 5.6], l: [0, 0.85, 0.2], fov: 42, roll: -0.04 }, { p: [0.05, 1.2, 5.0], l: [0, 0.78, 0.2], roll: 0.02 }, { t });
  return { scene: L.scene, warm: 0.1, tag: ['1. TOQUINHA', '#f6b730', 31.6] };
});
shot(34.24, (t, k) => { // 2: janela e música
  const L = S.sala, c = ease(prog(t, 35.2, 36.0)); salaFx(t, SF3, 1 - c); L.curtain(c); const P = pinoIn(L.scene, -0.62, 0, -0.95, 0.45); P.pose({ armL: { fwd: 1.7, out: lerp(0.2, 0.75, c), bend: 0.2 }, armR: { fwd: 1.7, out: lerp(0.5, 0.1, c), bend: 0.3 } }); pinoTalk(t);
  const b = t > 36.1 ? Math.abs(Math.sin(t * 9)) : 0; put(S.radio, L.scene, 0.55, 0, 0.65, -0.25, 1.1 * (1 + b * 0.05)); L.scene.add(S.notes); S.notes.visible = t > 36.1; S.notes.userData.set(t, 0.55, 0.45, 0.8, 1.3);
  dogIn(L.scene, t, -0.3, 0, 0.9, 0.25, { sit: 1, fear: 0.5 * (1 - c), wag: c, tilt: b * 0.22 - 0.05, mouth: 0.7 * prog(t, 36.2, 36.5), look: [0.5, 0.2] }, 1.05);
  cam(k, { p: [0.1, 1.35, 5.3], l: [0.02, 1.25, 0], fov: 42, roll: 0.04 }, { p: [0.05, 1.25, 4.8], l: [0.02, 1.15, 0], roll: -0.02 }, { t });
  return { scene: L.scene, warm: 0.04 + 0.08 * c, tag: ['2. JANELA + MÚSICA', '#f6b730', 34.3] };
});
shot(37.04, (t, k) => { // 3: coleira
  const L = S.sala; salaFx(t, []); L.curtain(1); dogIn(L.scene, t, 0.08, 0, 0.5, -0.05, { sit: 1, wag: 1, mouth: 0.6, look: [0.2, 0.2], nod: -0.1 }, 1.45); const u = back(prog(t, 38.0, 38.35)); put(S.ptag, L.scene, lerp(0.08, 0.28, u), lerp(0.75, 0.62, u), lerp(0.95, 1.35, u), Math.sin(t * 3) * 0.22, Math.max(0.02, u) * 0.44); S.ptag.visible = u > 0.01;
  const P = pinoIn(L.scene, -0.62, 0, -0.1, 0.35); P.pose({ armL: { fwd: 1.1, out: 0.3, bend: 0.4 }, armR: { fwd: 0.3, out: 0.3, bend: 0.8 } }); pinoTalk(t, { look: [0.5, -0.2] });
  cam(k, { p: [0.0, 1.2, 5.1], l: [-0.05, 0.98, 0.4], fov: 40, roll: -0.04 }, { p: [0.05, 1.15, 4.4], l: [-0.02, 0.9, 0.5], roll: 0.02 }, { t });
  return { scene: L.scene, warm: 0.1, tag: ['3. COLEIRA COM TELEFONE', '#f6b730', 37.1] };
});
shot(39.22, (t, k) => { // fogem no susto
  const L = S.laje, x = lerp(1.7, -1.9, prog(t, 39.22, 40.9)); const l = [[39.35, 0.9, 4.2, -7, 1.7], [40.1, -1.0, 4.8, -8, 1.8]], q = lajeFx(t, l); dogIn(L.scene, t, x, Math.abs(Math.sin(t * 12)) * 0.1, 0.8, -1.35, { fear: 0.8, walk: 1.25, speed: 24, mouth: 0.5 }, 1.25);
  cam(0, { p: [x * 0.55, 0.9, 4.6], l: [x * 0.55, 1.25, 0], fov: 42, roll: -0.05 }, { p: [0, 1, 4], l: [0, 1, 0] }, { t, shake: 0.02 + q * 0.03 });
  return { scene: L.scene, sat: 0.85, vig: 0.45 };
});
const hug = (t, x, z, s = 1) => { // Téo sentado no tapete com o Paçoca encostado
  const L = S.sala, T = teoIn(L.scene, x - 0.2, -0.74, z, 0.28); T.pose({ ...onFloor, armL: { fwd: 0.95 + Math.sin(t * 3) * 0.06, out: 0.42, bend: 0.35 }, armR: { fwd: 0.7, out: 0.1, bend: 0.9 }, turn: 0.3, nod: 0.22, tilt: 0.1 }); return T; };
shot(40.88, (t, k) => { // 4: fica com ele
  const L = S.sala; salaFx(t, SF3, 0.5); L.curtain(0.85); const T = hug(t, -0.1, 0.55); T.expr({ mouth: 'smile', brow: 0.3, blink: autoBlink(t), look: [0.5, -0.4] }); dogIn(L.scene, t, 0.3, 0, 0.72, -0.25, { sit: 1, wag: 1, fear: 0.3 * (1 - prog(t, 41.2, 42)), look: [-0.7, 0.6], turn: -0.25, tilt: -0.15 }, 1.0); const P = pinoIn(L.scene, 0.72, 0, -0.75, -0.4); P.pose({ armR: { fwd: 0.9, out: 0.4, bend: 0.6 }, armL: { fwd: 0.3, out: 0.3, bend: 0.8 } }); pinoTalk(t, { look: [-0.5, -0.4] });
  cam(k, { p: [0.1, 1.25, 5.3], l: [0.08, 0.85, 0.3], fov: 42, roll: 0.03 }, { p: [0, 1.1, 4.8], l: [0.08, 0.78, 0.3], roll: -0.02 }, { t });
  return { scene: L.scene, warm: 0.12, tag: ['4. VOCÊ!', '#f6b730', 41.3] };
});
// ===== H — emoção
shot(42.72, (t, k) => {
  const L = S.sala; salaFx(t, SF3, 0.7); L.curtain(0.25); const T = hug(t, 0, 0.55); T.expr({ mouth: 'smile', brow: 0.2, blink: t > 43.4 ? 1 : 0 }); dogIn(L.scene, t, 0.3, 0, 0.68, -0.3, { sit: 1, wag: 0.5, look: [-0.5, 0.5], tilt: -0.28, blink: t > 43.7 ? 1 : 0 }, 1.0);
  cam(k, { p: [0.5, 1.1, 5.0], l: [0.05, 1.15, 0.1], fov: 40 }, { p: [0.2, 1.0, 4.2], l: [0.05, 1.0, 0.1] }, { t });
  return { scene: L.scene, warm: 0.14, vig: 0.45 };
});
shot(44.64, (t, k) => {
  const L = S.sala; salaFx(t, []); L.curtain(1); dogIn(L.scene, t, 0, 0, 0.6, 0.05, { sit: 1, wag: 1.1, eye: 1.18, look: [0, 0.35], tilt: Math.sin(t * 1.6) * 0.14, nod: -0.12, mouth: 0.75 * prog(t, 45.7, 45.95), ears: 0.15 }, 1.4); L.scene.add(S.hearts); S.hearts.visible = true; S.hearts.userData.set(t, 0, 0.75, 0.25, 1.9, prog(t, 45.1, 45.7) * 1.3);
  cam(k, { p: [0.12, 1.05, 3.8], l: [0, 0.98, 0.6], fov: 38, roll: 0.03 }, { p: [0, 1.0, 3.0], l: [0, 0.98, 0.7], roll: 0 }, { t });
  return { scene: L.scene, warm: 0.16, bloom: 0.4, vig: 0.4 };
});
// ===== I — CTA
shot(46.5, (t, k) => {
  const L = S.sala; salaFx(t, []); L.curtain(0.35); const b = Math.abs(Math.sin(t * 5)) * 0.03, P = pinoIn(L.scene, -0.52, b, 0.35, 0.18), T = teoIn(L.scene, 0.52, b, 0.25, -0.18), n = prog(t, 48.5, 48.8); P.pose({ armR: n < 0.5 ? { fwd: 1.4, out: 0.2, bend: 0.5 + Math.sin(t * 7) * 0.2 } : { fwd: 1.5, out: 0.15, bend: 0.25 }, armL: { fwd: 0.25, out: 0.25, bend: 0.6 } }); pinoTalk(t, { brow: 0.6 }); T.pose({ armL: wave(t), armR: { fwd: 0.4, out: 0.2, bend: 0.4 } }); T.expr({ mouth: 'grin', brow: 0.6, blink: autoBlink(t) });
  const w = pulse(t, 50.75, 0.12) + pulse(t, 51.15, 0.12); dogIn(L.scene, t, 0.03, w * 0.06, 0.95, 0, { sit: 1, wag: 1.4, mouth: 0.5 + w * 0.5, nod: -w * 0.25, tilt: Math.sin(t * 2.4) * 0.12, ears: w * 0.5 }, 1.15); L.scene.add(S.hearts); S.hearts.visible = true; S.hearts.userData.set(t, 0, 1.5, -0.6, 2.4, 0.9);
  cam(k, { p: [0.15, 1.25, 5.2], l: [0, 1.12, 0.2], fov: 42, roll: -0.03 }, { p: [0, 1.25, 5.7], l: [0, 1.12, 0.2], roll: 0.02 }, { t });
  return { scene: L.scene, warm: 0.1, fade: prog(t, 51.3, 51.6), flash: flashAt(t, 46.5, 0.12, 0.25), tag: t < 48.5 ? ['QUAL É O NOME DELE?', '#f6b730', 46.9] : ['MANDA PRA ALGUÉM!', '#47f0d0', 48.6] };
});
shot(500, (t) => { // capa
  const L = S.laje; lajeFx(1, [[0.35, -1.5, 5.0, -7, 1.7], [0.5, 1.5, 4.6, -7, 1.7], [0.2, 0, 3.2, -8, 1.8]]); L.flash.intensity = 3; dogIn(L.scene, 3.1, 0.24, 0, 1.0, -0.14, { fear: 1, sit: 1, eye: 1.38, look: [0.1, 0.75], tilt: 0.1, tremble: 0, blink: 0 }, 1.75);
  const P = pinoIn(L.scene, -0.62, 0, 0.0, 0.4); P.pose({ armL: { fwd: 1.2, out: 0.5, bend: 0.3 }, armR: { fwd: 0.4, out: 0.4, bend: 0.9 } }); P.expr({ mouth: 'o', brow: 0.9, browTilt: -0.5, look: [0.6, -0.3] });
  cam(0, { p: [0.0, 0.9, 4.7], l: [0, 1.12, 0], fov: 44 }, { p: [0, 1, 4], l: [0, 1, 0] }, { t: 3 }); return { scene: L.scene, bloom: 0.45 };
});
for (let i = 0; i < SHOTS.length; i++) { SHOTS[i].s = SHOTS[i].start; SHOTS[i].e = SHOTS[i + 1]?.start ?? 999; }

const ng = capCanvas.getContext('2d');
function drawTag([text, color, t0], t) {
  if (t < t0) return; const a = back(prog(t, t0, t0 + 0.22)); ng.save(); ng.font = '900 76px "Roboto Condensed"'; const w = ng.measureText(text).width + 96;
  ng.translate(W / 2, 1440); ng.scale(a, a); ng.fillStyle = 'rgba(10,14,40,0.88)'; ng.beginPath(); ng.roundRect(-w / 2, -56, w, 112, 56); ng.fill();
  ng.strokeStyle = color; ng.lineWidth = 8; ng.stroke(); ng.fillStyle = color; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillText(text, 0, 4); ng.restore();
}
export function renderAt(t) {
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) ?? SHOTS[SHOTS.length - 1], k = prog(t, sh.s, Math.min(sh.e, sh.s + 60));
  for (const P of [S.teo, S.pino]) { P.root.parent?.remove(P.root); P.root.visible = true; P.muscle(1); P.belly(0); }
  for (const o of S.props) { o.parent?.remove(o); o.visible = false; } S.rings.children.forEach((r) => (r.visible = true));
  S.sala.sofa.position.y = 0; S.ouv.drum.position.z = -6.2;
  BILL.length = 0; const fx = sh.f(t, k) ?? {}; for (const o of BILL) o.quaternion.copy(camera.quaternion);
  frame(fx.scene, t, { bloom: 0.35, ...fx });
  if (location.search.includes('nocap')) return;
  drawCaption(CAPS.find((c) => t >= c.s && t < c.e), t, sh.cap); if (fx.tag) drawTag(fx.tag, t);
}
