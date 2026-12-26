// EP. 13 (3D) — "Como o remédio sabe onde dói?" — com o Professor Pino, o Téo, o comprimido e o Paçoca escondido (5 vezes).
import { THREE, makePerson, frame, cam, drawCaption, capCanvas, camera, clamp, lerp, prog, ease, easeOut, back, rnd, v3, toon, glow, ball, box, cyl, at, sign, textTex, W, H } from './world.js';
import { studio, glowText, bigSign } from './gym.js';
import { clock } from './voo.js';
import { dog, sala, heart } from './pet.js';
import { vessel } from './fat.js';
import { pill, mini, minis, throat, stomach, raft, gut, liver, customs, toes, factory, bodyScene, flowDots, leaflet } from './remedio.js';

let S, D, CAPS = [], WORDS = []; const PI = Math.PI, END = 59.9;
const pulse = (t, a, d = 0.25) => Math.max(0, 1 - Math.abs(t - a) / d);
const flashAt = (t, a, d = 0.18, m = 0.5) => (t >= a && t < a + d ? (1 - (t - a) / d) * m : 0);
const autoBlink = (t, seed = 0) => { const p = (((t + seed * 1.7) % 3.1) + 3.1) % 3.1; return p < 0.12 ? 1 - Math.abs(p - 0.06) / 0.06 : 0; };
function talk(t) { const w = WORDS.find((x) => t >= x.s && t < x.e + 0.04); if (!w) return 0; const u = (t - w.s) / Math.max(0.08, w.e - w.s); return 0.35 + 0.65 * Math.abs(Math.sin(u * PI * Math.max(1, Math.round((w.e - w.s) / 0.16)))); }
const pop = (o, t, a, s = 1, d = 0.25) => { const k = back(prog(t, a, a + d)); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k) * s); };
const BILL = [];

export async function init() {
  CAPS = await (await fetch('/ep13/legendas.json')).json(); WORDS = await (await fetch('/ep13/palavras-brutas.json')).json();
  S = { st: studio(), sala: sala(), thr: throat(), est: stomach(), gut: gut(), cus: customs(), ves: vessel(), body: bodyScene(), toe: toes(), fac: factory() }; D = dog();
  for (const o of S.st.scene.children) if (Math.abs(o.position.x + 3.6) < 0.01 && Math.abs(o.position.z + 5.9) < 0.01) o.visible = false; // placa que vazava na borda
  S.ves.scene.traverse((o) => { if (o.isMesh && o.geometry.type === 'TubeGeometry') o.visible = false; });
  S.teo = makePerson({ skin: '#c98a5a', shirt: '#3a7be0', pants: '#e9e4da', hair: '#2b1a12', sole: '#e05a47' });
  S.pino = makePerson({ skin: '#c98a5c', shirt: '#f5b82e', coat: '#e9e4da', pants: '#2f3550', shoe: '#5a3a28', sole: '#3a2418', hoodie: false, bald: true, puffs: '#e3e6ee', glasses: '#0f766e', mustache: true, pencil: true, headR: 0.225, tie: '#ef5a4c' });
  S.pill = pill(); S.pill2 = pill(); S.m = minis(14); S.liver = liver(); S.raft = raft(); S.raft2 = raft(); S.clock = clock(0.6, '#ff6b6b'); S.bula = leaflet();
  S.qs = []; for (let i = 0; i < 5; i++) S.qs.push(glowText('?', i % 2 ? '#47f0d0' : '#f6b730', 0.5, 0.5, 900));
  S.pain = new THREE.Group(); for (let i = 0; i < 4; i++) S.pain.add(new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 48), new THREE.MeshBasicMaterial({ color: '#ff3a2a', transparent: true, toneMapped: false, depthWrite: false })));
  S.map = new THREE.Group(); const mt = sign(0.62, 0.46, textTex([], { w: 620, h: 460, draw: (g) => { g.fillStyle = '#ffeec2'; g.fillRect(0, 0, 620, 460); g.strokeStyle = '#d8303a'; g.lineWidth = 14; g.setLineDash([34, 22]); g.beginPath(); g.moveTo(70, 380); g.bezierCurveTo(180, 120, 330, 430, 470, 150); g.stroke(); g.fillStyle = '#d8303a'; g.font = '900 170px "Roboto Condensed"'; g.fillText('?', 465, 165); } }), { basic: true, color: 0xb4b4b4 }); mt.position.z = 0.012; S.map.add(mt, box(0.66, 0.5, 0.02, toon('#b07a3a'), 0));
  S.poster = new THREE.Group(); S.poster.add(box(1.15, 1.6, 0.05, toon('#e8c88a'), 0.02)); const pt = sign(1.0, 0.26, textTex([{ t: 'PROCURADO', size: 200, y: 130, color: '#5a2a10' }], { w: 1000, h: 260, bg: '#e8c88a' }), { basic: true }); pt.position.set(0, 0.62, 0.03); S.poster.add(pt); const pb = sign(1.0, 0.2, textTex([{ t: 'CONTE TODOS!', size: 130, y: 100, color: '#c8202f' }], { w: 1000, h: 200, bg: '#e8c88a' }), { basic: true }); pb.position.set(0, -0.67, 0.03); S.poster.add(pb);
  S.x = new THREE.Group(); for (const a of [-1, 1]) { const b = box(0.14, 0.9, 0.08, glow('#ff3a3a', 1.1), 0.03); b.rotation.z = a * PI / 4; S.x.add(b); }
  S.smoke = new THREE.Group(); for (let i = 0; i < 16; i++) S.smoke.add(ball(0.12, toon('#ffd8e4', { transparent: true, opacity: 0.9 }), 12));
  S.ok = []; for (let i = 0; i < 5; i++) { const s = bigSign('OK', '#38e07b', 0.3, 0.18, null, 420); S.ok.push(s); }
  S.rain = new THREE.Group(); for (let i = 0; i < 34; i++) { const c = cyl(0.13, 0.13, 0.07, toon(['#ff8fb8', '#ffffff', '#ffd23a', '#8fc4ff'][i % 4]), 20); S.rain.add(c); }
  S.sweat = new THREE.Group(); for (let i = 0; i < 10; i++) S.sweat.add(ball(0.045, toon('#9fe0ff'), 10));
  S.cells = [0, 1, 2].map(() => { const c = new THREE.Group(); const r = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.2, 14, 34), toon('#ff3a4e')); r.rotation.x = PI / 2; c.add(r, cyl(0.4, 0.4, 0.14, toon('#c8202f'))); return c; });
  const B = [[[0, 1.02, 0.12], [0, 1.25, 0.12], [0, 1.5, 0.1], [0, 1.72, 0.12]], [[0, 1.25, 0.12], [0.2, 1.3, 0.08], [0.36, 1.12, 0.06], [0.52, 0.95, 0.06]], [[0, 1.25, 0.12], [-0.2, 1.3, 0.08], [-0.36, 1.12, 0.06], [-0.52, 0.95, 0.06]], [[0, 1.2, 0.12], [0.06, 0.9, 0.1], [0.12, 0.5, 0.08], [0.14, 0.08, 0.14]], [[0, 1.2, 0.12], [-0.06, 0.9, 0.1], [-0.12, 0.5, 0.08], [-0.14, 0.08, 0.14]]]; S.flow = flowDots(B, 210, '#ff7fb0'); S.hrt = heart();
  S.props = [D, S.pill, S.pill2, S.m, S.liver, S.raft, S.raft2, S.clock, S.bula, S.pain, S.map, S.poster, S.x, S.smoke, S.rain, S.sweat, S.flow, S.hrt, ...S.qs, ...S.ok, ...S.cells];
}

// ---------- auxiliares ----------
function place(P, sc, x, y, z, ry = 0, s = 1) { sc.add(P.root); P.root.position.set(x, y, z); P.root.rotation.set(0, ry, 0); P.root.scale.setScalar(s); P.invis(0); return P; }
const pinoIn = (sc, x, y, z, ry, s) => place(S.pino, sc, x, y, z, ry, s), teoIn = (sc, x, y, z, ry, s) => place(S.teo, sc, x, y, z, ry, s);
const pinoTalk = (t, e = {}) => { const m = talk(t); S.pino.expr({ mouth: m > 0 ? 'open' : 'smile', mouthOpen: m * 0.75, mouthW: 0.9, brow: 0.3, blink: autoBlink(t, 2), ...e }); };
const wave = (t) => ({ fwd: 0.3, bend: 0.7, out: 2.45 + Math.sin(t * 10) * 0.25 }), REST = { fwd: 0.3, out: 0.3, bend: 0.8 }, POINT = { fwd: 1.4, out: 0.8, bend: 0.15 }, HEAD = { fwd: 1.5, out: 0.95, bend: 2.15 };
const put = (o, sc, x, y, z, ry = 0, s = 1) => { sc.add(o); o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(s); return o; };
const dogIn = (sc, t, x, y, z, ry, e, s = 1) => { put(D, sc, x, y, z, ry, s); D.userData.set(t, { blink: autoBlink(t, 1), ...e }); return D; };
const painAt = (sc, t, x, y, z, k = 1, s = 1) => { sc.add(S.pain); S.pain.visible = k > 0; S.pain.position.set(x, y, z); S.pain.children.forEach((r, i) => { const u = (t * 1.3 + i / 4) % 1; r.scale.setScalar((0.18 + u * 0.4) * s); r.material.opacity = k * (1 - u); }); };
const eachMini = (sc, n, f) => { sc.add(S.m); S.m.visible = true; S.m.position.set(0, 0, 0); S.m.children.forEach((m, i) => { m.visible = i < n; if (i < n) { m.scale.setScalar(1); m.rotation.set(0, 0, 0); m.userData.set({ blink: autoBlink(0, i) }); f(m, i); } }); };
const puff = (sc, t, t0, x, y, z, s = 1) => { const u = (t - t0) / 0.7; sc.add(S.smoke); S.smoke.visible = u > 0 && u < 1; S.smoke.children.forEach((b, i) => { const a = i * 2.4; b.position.set(x + Math.cos(a) * u * 0.7 * s, y + Math.sin(a) * u * 0.6 * s, z + rnd(i) * 0.2); b.scale.setScalar(Math.max(0.01, (1 - u) * (1 + rnd(i)) * s)); }); };
const night = () => { S.sala.fw.userData.set(0, []); S.sala.flash.intensity = 0; S.sala.curtain(0.55); return S.sala; };
const SHOTS = []; const shot = (start, f) => SHOTS.push({ start, f });

// ===== A — gancho (o fim do vídeo emenda aqui: w negativo = últimos segundos)
const lost = (w) => {
  const St = S.st, P = put(S.pill, St.scene, 0, 0, 0.4, 0, 1.45); P.userData.set(w, { look: [Math.sin(w * 3.2), -0.2 + 0.3 * Math.cos(w * 2)], turn: Math.sin(w * 3.2) * 0.35, tilt: Math.sin(w * 2.4) * 0.07, mouth: 0.35, sad: 0.35, brow: 0.7, armL: 0.75, armR: 1.35, walk: 0.35 }); P.userData.body.add(S.map); S.map.visible = true; S.map.position.set(0.02, -0.42, 0.42); S.map.rotation.set(-0.5, 0, Math.sin(w * 5) * 0.06); S.map.scale.setScalar(0.85);
  S.qs.forEach((q, i) => { const a = 0.35 + i / 4 * (PI - 0.7), k = w < 0 ? prog(w, -1.2 + i * 0.12, -0.9 + i * 0.12) : 1; q.visible = k > 0; St.scene.add(q); q.position.set(Math.cos(a) * 0.85, 1.4 + Math.sin(a) * 0.85 + Math.sin(w * 4 + i) * 0.05, 0.1); q.scale.setScalar(Math.max(0.01, 0.62 * k)); BILL.push(q); });
  const k = (w + 1.44) / 3.4; cam(0, { p: [lerp(0.5, -0.35, k), 1.4, lerp(6.3, 5.5, k)], l: [0, 1.3, 0.3], fov: 40, roll: lerp(0.05, -0.04, k) }, { p: [0, 1, 4], l: [0, 1, 0] }, { t: w });
  return { scene: St.scene };
};
shot(0, (t) => lost(t));
shot(1.94, (t, k) => { // onde dói?
  const L = night(), T = teoIn(L.scene, 0.3, 0, 0.3, -0.12), P = put(S.pill, L.scene, -0.46, 0, 0.75, 0.5, 0.78); T.pose({ armL: HEAD, armR: { ...HEAD, out: 0.8 }, nod: 0.12, tilt: Math.sin(t * 5) * 0.06 }); T.expr({ mouth: 'frown', brow: 0.4, browTilt: -0.9, blink: 0.45 }); P.userData.set(t, { look: [0.7, 0.8], mouth: 0.4, brow: 1, armR: 2.4 + Math.sin(t * 9) * 0.2, armL: 0.5, bob: Math.abs(Math.sin(t * 8)) * 0.05 }); painAt(L.scene, t, 0.3, 1.78, 0.55);
  cam(k, { p: [0.2, 1.45, 5.4], l: [0, 1.25, 0.3], fov: 40, roll: 0.05 }, { p: [0, 1.4, 4.8], l: [0, 1.25, 0.3], roll: -0.02 }, { t });
  return { scene: L.scene };
});
// ===== B — Pino, promessa e jogo
shot(3.56, (t, k) => {
  const L = night(), P = pinoIn(L.scene, 0, lerp(-1.1, 0, clamp(back(prog(t, 3.56, 3.88)), 0, 1.1)), 0.6, 0); P.pose({ armR: wave(t), armL: REST, tilt: Math.sin(t * 3) * 0.05 }); pinoTalk(t, { brow: 0.6 });
  cam(k, { p: [0.15, 1.5, 4.1], l: [0, 1.38, 0.5], fov: 38, roll: -0.05 }, { p: [0.05, 1.5, 3.7], l: [0, 1.4, 0.5], roll: 0.02 }, { t });
  return { scene: L.scene, flash: flashAt(t, 3.56, 0.12, 0.35) };
});
shot(5.62, (t, k) => { // o erro (promessa)
  const C = S.cus; C.sign.visible = false; const V = put(S.liver, C.scene, 0.3, 1.5 + Math.sin(t * 30) * 0.012, 0.2, -0.1, 0.74); V.userData.set({ sad: 1, brow: 1, mouth: 0.5, look: [Math.sin(t * 6) * 0.6, 0.2], stamp: 0 }); const P = pinoIn(C.scene, -0.6, 0, 0.5, 0.4, 0.95); C.beltOn = false; P.pose({ armL: POINT, armR: { fwd: 1.9, out: 0.1, bend: 1.9 } }); pinoTalk(t, { brow: 0.8, browTilt: -0.4 });
  const r = 0.5 + 0.5 * Math.sin(t * 9); cam(k, { p: [0.2, 1.5, 5.6], l: [0, 1.35, 0], fov: 40, roll: 0.05 }, { p: [0, 1.45, 4.8], l: [0, 1.35, 0], roll: -0.03 }, { t });
  return { scene: C.scene, tint: 0.12 + r * 0.14, tintColor: '#ff2020', vig: 0.5, tag: ['EU CONTO NO FINAL!', '#ff6b6b', 5.9] };
});
shot(8.76, (t, k) => { // procurado
  const L = night(), P = pinoIn(L.scene, -0.55, 0, 0.45, 0.35); P.pose({ armL: POINT, armR: REST }); pinoTalk(t, { brow: 0.7, look: [0.5, 0] }); const q = put(S.poster, L.scene, 0.36, 1.25, 0.2, -0.12); pop(S.poster, t, 9.0, 0.72); q.rotation.z = Math.sin(t * 2.5) * 0.03; S.poster.add(D); D.visible = true; D.position.set(0, -0.54, 0.05); D.rotation.set(0, 0, 0); D.scale.set(1.12, 1.12, 0.35); D.userData.set(t, { sit: 1, wag: 1, mouth: 0.7, tilt: Math.sin(t * 2.5) * 0.12, blink: autoBlink(t) });
  cam(k, { p: [0.15, 1.35, 4.8], l: [0, 1.25, 0.4], fov: 40, roll: -0.04 }, { p: [0, 1.35, 4.3], l: [0, 1.25, 0.4], roll: 0.02 }, { t });
  return { scene: L.scene, warm: 0.06, tag: ['ESTE AQUI NÃO VALE!', '#47f0d0', 10.9] };
});
// ===== C — viagem
shot(12.72, (t, k) => { // garganta
  const T = S.thr, y = -4 - (t - 12.72) * 11; const P = put(S.pill, T.scene, Math.sin(t * 7) * 0.12, y, 0, 0, 0.95); P.userData.set(t, { mouth: 1, eye: 1.2, brow: 1, armL: 2.6 + Math.sin(t * 22) * 0.3, armR: 2.6 + Math.cos(t * 22) * 0.3, tilt: Math.sin(t * 8) * 0.25, lean: -1.2, legs: 0.5 }); 
  cam(0, { p: [0.15, y + 3.6, 1.0], l: [0, y + 0.4, 0], fov: 62, roll: Math.sin(t * 5) * 0.2 }, { p: [0, 1, 4], l: [0, 1, 0] }, { t, shake: 0.03 });
  return { scene: T.scene, flash: prog(t, 13.62, 13.74) * 0.4 };
});
const seaPino = (t, x, z, ry) => { const E = S.est, b = Math.sin(t * 2.4) * 0.06; put(S.raft, E.scene, x, 0.02 + b, z, 0, 0.95); S.raft.rotation.z = Math.sin(t * 2) * 0.06; const P = pinoIn(E.scene, x, 0.08 + b, z, ry, 0.92); P.root.rotation.z = Math.sin(t * 2) * 0.05; return P; };
const seaDog = (t, x, z) => { const b = Math.sin(t * 2.7 + 1) * 0.05; put(S.raft2, S.est.scene, x, b, z, 0, 0.75); dogIn(S.est.scene, t, x, 0.05 + b, z, 0.35, { sit: 1, wag: 1, mouth: 0.6 }, 0.95); };
shot(13.72, (t, k) => { // estômago
  const E = S.est; E.set(t); const f = prog(t, 13.72, 14.3), y = lerp(3.4, 0.0, f * f) + (f >= 1 ? Math.sin(t * 3) * 0.05 : 0); const P = put(S.pill, E.scene, 0.42, y - 0.18, 1.1, -0.15, 1.05); P.userData.set(t, { mouth: 0.7, brow: 1, look: [-0.4, 0.3], armL: 2.2 + Math.sin(t * 9) * 0.3, armR: 2.2 + Math.cos(t * 9) * 0.3 }); puff(E.scene, t, 14.28, 0.42, 0.25, 1.4, 1.2);
  const N = seaPino(t, -0.62, 0.5, 0.35); N.pose({ armL: POINT, armR: REST }); pinoTalk(t, { look: [0.5, -0.1] });
  cam(k, { p: [0.2, 1.7, 6.0], l: [0, 1.1, 0.4], fov: 42, roll: 0.05 }, { p: [0, 1.5, 5.3], l: [0, 0.95, 0.4], roll: -0.02 }, { t });
  return { scene: E.scene, tag: ['1. ESTÔMAGO', '#c8ff5a', 14.7] };
});
shot(15.74, (t, k) => { // desmancha — cachorro 1
  const E = S.est; E.set(t); const u = prog(t, 16.3, 17.85), P = put(S.pill, E.scene, 0.1, -0.15 - u * 0.1, 1.5, -0.05, 1.25 * (1 - u * 0.35)); P.userData.set(t, { mouth: 0.5 + 0.4 * u, brow: 1, look: [0, 0.2], tilt: Math.sin(t * 26) * 0.05 * (1 + u), armL: 2.0 + Math.sin(t * 12) * 0.4, armR: 2.0 + Math.cos(t * 12) * 0.4 }); P.visible = t < 17.72; puff(E.scene, t, 17.7, 0.1, 0.8, 1.7, 1.7);
  eachMini(E.scene, 14, (m, i) => { const t0 = i < 6 ? 16.4 + i * 0.22 : 17.72, w = t - t0; m.visible = w > 0; const a = i * 2.4, q = Math.min(1, w / 0.6); m.position.set(0.1 + Math.cos(a) * (0.3 + 0.75 * easeOut(clamp(q))) * (0.7 + rnd(i) * 0.5), 0.55 + Math.sin(a) * 0.55 * q + Math.sin(t * 4 + i) * 0.06, 1.75 + rnd(i) * 0.3); m.scale.setScalar(clamp(back(clamp(w / 0.25)), 0.01, 1.2)); m.userData.set({ mouth: 0.5, blink: autoBlink(t, i), look: [Math.cos(a), Math.sin(a)] }); });
  seaDog(t, lerp(-1.55, -0.55, prog(t, 15.74, 18.8)), -1.4);
  cam(k, { p: [0.2, 1.35, 5.4], l: [0, 0.85, 0.8], fov: 40, roll: -0.04 }, { p: [0, 1.25, 4.9], l: [0, 0.85, 0.8], roll: 0.03 }, { t });
  return { scene: E.scene, flash: flashAt(t, 17.72, 0.12, 0.3), tag: ['MIL PEDACINHOS', '#ff8fb8', 17.8] };
});
shot(18.8, (t, k) => { // intestino — cachorro 2
  const Q = S.gut; Q.set(t); const P = pinoIn(Q.scene, -0.55, 0.42, 0.75, 0.3, 0.92); P.pose({ armL: POINT, armR: REST }); pinoTalk(t, { look: [0.5, 0] }); eachMini(Q.scene, 9, (m, i) => { const u = (t - 18.8) * 0.75 - i * 0.16; m.position.set(lerp(2.4, 0.1, clamp(u * 0.55 + 0.25)) + (i % 3) * 0.22, 1.05 + Math.abs(Math.sin(t * 7 + i)) * 0.2 + (i % 3) * 0.12, 1.1 - (i % 3) * 0.3); m.userData.set({ mouth: 0.4, look: [-0.6, 0], blink: autoBlink(t, i) }); });
  const h = clamp(prog(t, 19.2, 19.5) - prog(t, 20.4, 20.64)); dogIn(Q.scene, t, 0.78, lerp(0.1, 0.95, h), -2.1, -0.25, { sit: 1, ears: 0.4, look: [-0.6, 0.1] }, 1.05);
  cam(k, { p: [0.2, 1.9, 5.8], l: [0, 1.25, 0], fov: 42, roll: 0.05 }, { p: [0, 1.75, 5.3], l: [0, 1.2, 0], roll: -0.02 }, { t });
  return { scene: Q.scene, tag: ['2. INTESTINO', '#ffb0ba', 19.9] };
});
shot(20.6, (t, k) => { // entra no sangue
  const Q = S.gut; Q.set(t); eachMini(Q.scene, 12, (m, i) => { const w = (t - 20.75) * 1.15 - i * 0.11, u = clamp(w); const x0 = (i % 6 - 2.5) * 0.36; m.position.set(x0 + Math.max(0, w - 1) * 1.6, w < 0 ? 1.05 + Math.sin(t * 7 + i) * 0.05 : lerp(1.05, -0.95, ease(u)), 2.15 + (i % 2) * 0.18); m.userData.set({ mouth: u > 0 && u < 1 ? 0.8 : 0.3, look: [0, -0.8], blink: autoBlink(t, i) }); });
  cam(k, { p: [0.15, 0.6, 6.2], l: [0, 0.25, 1], fov: 38, roll: -0.04 }, { p: [0, 0.0, 5.4], l: [0, -0.05, 1], roll: 0.02 }, { t });
  return { scene: Q.scene, tag: ['ENTROU NO SANGUE!', '#ff6b6b', 21.9] };
});
// ===== D — alfândega do fígado
shot(22.58, (t, k) => { // cachorro 3 na esteira
  const C = S.cus; C.belt(t); const V = put(S.liver, C.scene, 0.3, 1.45 + Math.sin(t * 3) * 0.02, 0.05, -0.12, 0.68), P = pinoIn(C.scene, -0.72, 0, 0.0, 0.4, 0.95); V.userData.set({ angry: 0.9, look: [Math.sin(t * 2.5) * 0.7, -0.7], blink: autoBlink(t), stamp: 0 }); P.pose({ armL: { fwd: 1.2, out: 0.5, bend: 0.3 }, armR: REST }); pinoTalk(t, { look: [0.6, 0.1] });
  const x = (t - 22.58) * 0.7; eachMini(C.scene, 7, (m, i) => { m.position.set(-2.6 + x + i * 0.4 + (i > 4 ? 1.0 : 0), 0.82, 0.98); m.visible = Math.abs(m.position.x) < 3; m.userData.set({ sad: 0.4, look: [0.5, 0.6], blink: autoBlink(t, i) }); }); dogIn(C.scene, t, -2.6 + x + 2.55, 0.68, 0.98, 0.5, { sit: 1, look: [0.3, 0.3], tilt: 0.1 }, 0.72);
  cam(k, { p: [0.25, 1.75, 5.9], l: [0, 1.6, 0], fov: 42, roll: 0.05 }, { p: [0, 1.6, 5.2], l: [0, 1.5, 0], roll: -0.02 }, { t });
  return { scene: C.scene, tag: ['3. FÍGADO', '#ffb07a', 24.7] };
});
shot(25.48, (t, k) => { // destrói uma parte, libera o resto
  const C = S.cus; C.sign.visible = false; C.belt(t); const hits = [25.75, 26.4, 27.0], oks = [27.46, 27.8, 28.1]; let st = 0; for (const h of [...hits, ...oks]) st = Math.max(st, pulse(t, h, 0.16)); const good = t > 27.28; const V = put(S.liver, C.scene, 0.08, 1.5 - st * 0.06, 0.45, 0, 0.75); V.userData.set({ angry: good ? 0 : 1, mouth: good ? 0.4 : 0.15 + st * 0.5, look: [0.5, -0.8], stamp: st, brow: good ? 0.8 : 0 });
  eachMini(C.scene, 6, (m, i) => { const h = i < 3 ? hits[i] : oks[i - 3], dt = t - h; m.position.set(0.5 + dt * 1.5, 0.82 + (i > 2 && dt > 0 ? Math.abs(Math.sin(dt * 10)) * 0.12 : 0), 1.0); m.visible = (i < 3 ? dt < 0.02 : true) && m.position.x > -2.6; m.userData.set(i < 3 ? { sad: 1, mouth: 0.3, look: [0, 1] } : { mouth: 0.5, look: [0.4, 0.5] }); if (i > 2 && dt > 0) { const s = S.ok[i - 3]; put(s, C.scene, m.position.x, 1.13, 1.1, 0, 1); } });
  const h = hits.filter((x) => t >= x).pop(); if (h) puff(C.scene, t, h, 0.5, 0.85, 1.15, 0.9);
  cam(k, { p: [0.3, 1.45, 5.1], l: [0.1, 1.25, 0.3], fov: 40, roll: -0.05 }, { p: [0.2, 1.4, 4.7], l: [0.12, 1.2, 0.3], roll: 0.03 }, { t, shake: st * 0.03 });
  return { scene: C.scene, tag: good ? ['LIBERADO!', '#38e07b', 27.3] : null };
});
// ===== E — correnteza
shot(28.3, (t, k) => { // cachorro 4
  const V = S.ves, z = -(t - 28.3) * 6; V.flow(t, z); V.scene.children.forEach((g) => { if (g.isGroup && g.userData.d) g.visible = g.position.z < z - 4.6 || Math.abs(g.position.z - z) > 40; }); const sw = Math.sin(t * 3) * 0.12; put(S.cells[0], V.scene, -0.3 + sw, -0.95, z - 4.2, 0, 1); const P = pinoIn(V.scene, -0.3 + sw, -0.88, z - 4.2, 0.1, 0.92); S.cells[0].rotation.z = P.root.rotation.z = Math.sin(t * 4) * 0.08; P.pose({ armR: { fwd: 0.3, out: 2.0 + Math.sin(t * 9) * 0.3, bend: 0.3 }, armL: { fwd: 0.3, out: 2.0 + Math.cos(t * 9) * 0.3, bend: 0.3 }, crouch: 0.12 }); pinoTalk(t, { mouth: 'open', mouthOpen: 0.5 + talk(t) * 0.4, brow: 0.9 });
  eachMini(V.scene, 10, (m, i) => { const a = i * 2.4 + t * 0.5; m.position.set(Math.cos(a) * (0.75 + rnd(i) * 0.4), Math.sin(a) * 0.9 + 0.15, z - 3.6 - rnd(i + 4) * 3 + Math.sin(t * 2 + i) * 0.4); m.userData.set({ mouth: 0.8, brow: 1, blink: autoBlink(t, i) }); m.rotation.z = Math.sin(t * 5 + i) * 0.3; });
  const dz = z - 7.0, dx = 0.85 + Math.sin(t * 2.2) * 0.1; put(S.cells[1], V.scene, dx, 0.5, dz, 0, 0.9); dogIn(V.scene, t, dx, 0.6, dz, -0.15, { sit: 1, ears: 0.9 + Math.sin(t * 14) * 0.15, mouth: 0.8, wag: 1 }, 0.95);
  cam(0, { p: [0.1, 0.35, z], l: [0, -0.05, z - 4], fov: 52, roll: Math.sin(t * 2.2) * 0.12 }, { p: [0, 1, 4], l: [0, 1, 0] }, { t, shake: 0.02 });
  return { scene: V.scene, bloom: 0.4, flash: flashAt(t, 28.3, 0.15, 0.35), tag: ['4. SANGUE', '#ff6b6b', 28.8] };
});
shot(29.82, (t, k) => { // corpo inteiro em 1 minuto
  const B = S.body, T = teoIn(B.scene, 0.28, 0, 0, 0); T.pose({ armR: { fwd: 0.05, out: 0.75, bend: 0.1 }, armL: { fwd: 0.05, out: 0.75, bend: 0.1 } }); T.expr({ mouth: 'smile', blink: autoBlink(t) }); T.invis(0.72, t, 0, 0.9); put(S.flow, B.scene, 0.28, 0, 0); S.flow.userData.set(t, prog(t, 29.9, 31.6), 0.55); const p = (t * 1.3) % 1; put(S.hrt, B.scene, 0.28, 1.27, 0.16, 0, 0.13 * (1 + 0.3 * Math.exp(-p * 6)));
  put(S.clock, B.scene, -0.55, 2.15, -0.2, 0.15, 0.62); S.clock.userData.set(12 + prog(t, 30.2, 32.3) / 60, 60 * prog(t, 30.2, 32.3)); const P = pinoIn(B.scene, -0.62, 0, 0.45, 0.35, 0.8); P.pose({ armL: { fwd: 1.2, out: 0.5, bend: 0.3 }, armR: REST }); pinoTalk(t, { look: [0.6, 0.3] });
  cam(k, { p: [0.2, 1.4, 5.7], l: [0, 1.25, 0], fov: 42, roll: 0.04 }, { p: [0, 1.35, 5.2], l: [0, 1.25, 0], roll: -0.02 }, { t });
  return { scene: B.scene, bloom: 0.5, tag: ['VOLTA COMPLETA: 1 MIN', '#47f0d0', 30.5] };
});
shot(32.74, (t, k) => { // dedão
  const T = S.toe; T.wig(t); eachMini(T.scene, 7, (m, i) => { const a = i / 7 * PI * 2; if (i < 3) m.position.set(-0.56 + (i - 1) * 0.24, 0.72 + Math.abs(Math.sin(t * 8 + i)) * 0.16, 0.2 + (i % 2) * 0.1); else m.position.set(-0.55 + (i - 3) * 0.3, 0.11 + Math.abs(Math.sin(t * 7 + i)) * 0.2, 1.1); m.userData.set({ mouth: 0.8, brow: 1, blink: autoBlink(t, i) }); m.scale.setScalar(0.85); }); const P = pinoIn(T.scene, 0.66, 0, 0.75, -0.3, 0.6); P.pose({ armR: POINT, armL: REST }); pinoTalk(t, { look: [-0.5, 0.1] });
  cam(k, { p: [0.3, 2.3, 4.9], l: [0, 0.72, 0], fov: 38, roll: -0.05 }, { p: [0, 2.1, 4.5], l: [0, 0.68, 0], roll: 0.03 }, { t });
  return { scene: T.scene, tag: ['OI, DEDÃO!', '#f6b730', 33.6] };
});
// ===== F — fábrica da dor
shot(34.5, (t, k) => {
  const L = night(), T = teoIn(L.scene, 0.42, 0, 0.35, -0.2), P = pinoIn(L.scene, -0.5, 0, 0.45, 0.35); T.pose({ armL: HEAD, armR: { fwd: 0.2, out: 0.3, bend: 0.4 }, tilt: 0.12 }); T.expr({ mouth: 'frown', browTilt: -0.8, brow: 0.3, blink: autoBlink(t) }); painAt(L.scene, t, 0.42, 1.78, 0.6); P.pose({ armR: { fwd: 1.9, out: 0.1, bend: 1.9 }, armL: { fwd: 0.6, out: 0.7, bend: 0.8 } }); pinoTalk(t, { brow: 0.7, look: [0.4, 0.1] });
  const u = ease(prog(t, 35.95, 36.6)); cam(0, { p: [lerp(0.1, 0.4, u), lerp(1.4, 1.75, u), lerp(4.8, 1.6, u)], l: [lerp(0, 0.42, u), lerp(1.28, 1.76, u), 0.4], fov: 40, roll: lerp(0.04, 0.2, u) }, { p: [0, 1, 4], l: [0, 1, 0] }, { t });
  return { scene: L.scene, flash: prog(t, 36.45, 36.6) * 0.4, tag: t < 36 ? ['POR QUE SÓ ALI?', '#f6b730', 34.8] : null };
});
shot(36.6, (t, k) => { // a máquina — cachorro 5
  const F = S.fac; F.set(t, 1, t * 5); const P = pinoIn(F.scene, -0.78, 0, 0.3, 0.45, 0.88); P.pose({ armL: { ...HEAD }, armR: { ...HEAD } }); pinoTalk(t, { brow: 0.7, browTilt: -0.5, look: [0.6, 0.2] }); const h = clamp(prog(t, 38.2, 38.45) - prog(t, 39.7, 39.95)); if (h > 0) dogIn(F.scene, t, lerp(0.7, 1.08, h), 0, -0.75, 0.2, { sit: 1, tilt: -0.2, look: [-0.2, 0.2] }, 1.15);
  cam(k, { p: [0.4, 1.6, 5.9], l: [0.05, 1.2, 0], fov: 42, roll: 0.05 }, { p: [0.05, 1.5, 5.3], l: [0.08, 1.15, 0], roll: -0.02 }, { t, shake: 0.012 });
  return { scene: F.scene, tint: 0.1 * (0.5 + 0.5 * Math.sin(t * 15)), tintColor: '#ff2020', tag: ['5. A DOR', '#ff6b6b', 37.1] };
});
shot(40.26, (t, k) => { // travou!
  const F = S.fac, on = t < 41.5 ? 1 : Math.max(0, 1 - (t - 41.5) * 3), ang = 40.26 * 5 + (Math.min(t, 41.5) - 40.26) * 5 + 0.4 * Math.min(1, Math.max(0, t - 41.5) * 4); F.set(t, on, ang); eachMini(F.scene, 10, (m, i) => { const w = clamp((t - 40.35 - i * 0.09) / 0.55), a = i * 2.4; const tx = F.slot.x + Math.cos(a) * 0.12, ty = F.slot.y + Math.sin(a) * 0.12; m.position.set(lerp(-1.6, tx, w), lerp(1.3 + (i % 3) * 0.3, ty, w) + Math.sin(w * PI) * 0.7, lerp(1.6, 0.42 + (i % 2) * 0.1, w)); m.scale.setScalar(lerp(1.0, 0.68, w)); m.userData.set({ angry: w < 1 ? 1 : 0, mouth: w < 1 ? 0.6 : 0.4, look: [0.5, 0], blink: autoBlink(t, i) }); });
  puff(F.scene, t, 41.5, 0.3, 1.1, 0.7, 1.7); const P = pinoIn(F.scene, -0.74, 0, 0.3, 0.45, 0.88), sh = t > 42.3; P.pose(sh ? { armR: { fwd: 1.75, out: 0.05, bend: 1.55 }, armL: REST } : { armL: { fwd: 1.4, out: 0.6, bend: 0.2 }, armR: REST, bob: Math.abs(Math.sin(t * 8)) * 0.04 }); pinoTalk(t, { brow: 0.8, look: [0.4, 0] });
  const q = pulse(t, 41.5, 0.25); cam(k, { p: [0.0, 1.45, 5.4], l: [0.05, 1.15, 0], fov: 42, roll: -0.05 }, { p: [0.2, 1.4, 5.0], l: [0.05, 1.1, 0], roll: 0.02 }, { t, shake: q * 0.08 });
  return { scene: F.scene, flash: flashAt(t, 41.5, 0.15, 0.5), sat: 1 - 0.45 * prog(t, 41.7, 42.4), tag: ['MÁQUINA TRAVADA', '#47f0d0', 41.7] };
});
shot(43.6, (t, k) => { // passou
  const L = night(), T = teoIn(L.scene, 0.35, 0, 0.45, -0.1), P = pinoIn(L.scene, -0.45, 0, 0.35, 0.25); T.pose({ armR: { fwd: 0.3, out: 2.3, bend: 0.4 }, armL: { fwd: 0.3, out: 2.3, bend: 0.4 }, bob: Math.abs(Math.sin(t * 8)) * 0.07 }); T.expr({ mouth: 'grin', brow: 0.8 }); P.pose({ armR: { fwd: 1.5, out: 0.2, bend: 1.1 }, armL: REST }); pinoTalk(t, { brow: 0.6 });
  cam(k, { p: [0.2, 1.4, 4.9], l: [0, 1.3, 0.4], fov: 40, roll: 0.04 }, { p: [0, 1.4, 4.4], l: [0, 1.32, 0.4], roll: -0.02 }, { t });
  return { scene: L.scene, warm: 0.12 };
});
// ===== G — o erro
shot(44.7, (t, k) => {
  const L = night(), T = teoIn(L.scene, 0.4, 0, 0.45, -0.2), stop = prog(t, 47.85, 48.05); T.pose({ armR: { fwd: 1.5, out: 0.25, bend: lerp(0.7, 1.5, prog(t, 47.1, 47.7)) }, armL: { fwd: 0.9, out: 0.4, bend: 1.2 }, tilt: 0.06 }); T.expr(stop > 0.5 ? { mouth: 'o', brow: 1, eyeScale: 1.15 } : { mouth: 'flat', brow: -0.1, browTilt: 0.5, look: [-0.3, -0.4] }); T.R.hand.add(S.pill2); S.pill2.visible = t > 45.6; S.pill2.position.set(0, -0.12, 0.06); S.pill2.rotation.set(0, 0, 0); S.pill2.scale.setScalar(0.24); S.pill2.userData.set(t, { mouth: 0.4, brow: 1 });
  const P = pinoIn(L.scene, -0.5, 0, 0.55, 0.35); P.pose(stop > 0 ? { armL: { fwd: 1.55, out: 0.5, bend: 0.1 }, armR: { fwd: 1.55, out: 0.3, bend: 0.3 }, lean: 0.1 } : { armR: { fwd: 1.5, out: 0.2, bend: 1.4 }, armL: REST }); pinoTalk(t, { browTilt: 0.4, brow: 0 }); if (stop > 0) { put(S.x, L.scene, 0.1, 1.38, 1.25); pop(S.x, t, 47.85, 0.46); }
  cam(k, { p: [-0.2, 1.45, 4.9], l: [0, 1.32, 0.4], fov: 40, roll: -0.05 }, { p: [0, 1.4, 4.4], l: [0, 1.32, 0.4], roll: 0.02 }, { t });
  return { scene: L.scene, flash: flashAt(t, 44.7, 0.15, 0.4), vig: 0.45, tint: 0.06 + 0.1 * pulse(t, 47.95, 0.4), tintColor: '#ff2020', tag: ['O ERRO', '#ff6b6b', 45.0] };
});
shot(48.84, (t, k) => { // até uma hora
  const St = S.st, P = pinoIn(St.scene, -0.55, 0, 0.45, 0.3); P.pose({ armL: POINT, armR: REST }); pinoTalk(t, { look: [0.5, 0.1] }); const u = ease(prog(t, 49.1, 50.5)); put(S.clock, St.scene, 0.36, 1.66, 0.2, -0.12, 0.8); S.clock.userData.set(8 + u, t * 60); const p = put(S.pill, St.scene, 0.42, 0, 0.75, -0.2, 0.62); p.userData.set(t, { walk: 1, mouth: 0.5, look: [0, 0.5], brow: 0.6 });
  cam(k, { p: [0.2, 1.45, 5.0], l: [0, 1.28, 0.3], fov: 40, roll: 0.05 }, { p: [0, 1.4, 4.6], l: [0, 1.28, 0.3], roll: -0.02 }, { t });
  return { scene: St.scene, tag: ['ESPERA: ATÉ 1 HORA', '#f6b730', 49.6] };
});
shot(51.04, (t, k) => { // fígado soterrado
  const C = S.cus, w = t - 51.04, sh = Math.sin(t * 34) * 0.02 * prog(t, 51.8, 52.6); C.sign.visible = false; const V = put(S.liver, C.scene, 0.15 + sh, lerp(1.5, 1.32, prog(t, 51.8, 53.2)), 0.35, 0, 0.82); V.userData.set({ sad: 1, brow: 1, mouth: 0.4 + 0.5 * prog(t, 52, 53), look: [Math.sin(t * 5) * 0.5, 0.7], eye: 1.12, stamp: Math.abs(Math.sin(t * 11)) }); V.rotation.z = Math.sin(t * 9) * 0.05;
  C.scene.add(S.rain); S.rain.visible = true; S.rain.children.forEach((c, i) => { const t0 = i * 0.065, f = w - t0, gx = (rnd(i + 2) - 0.5) * 2.5, gy = 0.12 + Math.floor(i / 9) * 0.17, y = 4.4 - 5.5 * f * f; c.visible = f > 0; c.position.set(gx, Math.max(gy, y), 1.05 + (rnd(i + 5) - 0.5) * 0.5); c.rotation.set(y > gy ? t * 6 + i : 0.25 * rnd(i), 0, y > gy ? t * 5 : 0.3 * (rnd(i + 7) - 0.5)); });
  C.scene.add(S.sweat); S.sweat.visible = true; S.sweat.children.forEach((d, i) => { const u = (t * 1.3 + rnd(i)) % 1, s = i % 2 ? 1 : -1; d.position.set(0.1 + s * (0.55 + u * 0.4), 1.75 + Math.sin(u * 3) * 0.35 - u * 0.3, 0.7); d.scale.set(0.9, 1.4, 0.9).multiplyScalar(1 - u * 0.7); });
  const P = pinoIn(C.scene, -0.85, 0, -0.5, 0.4, 0.95); P.pose({ armL: HEAD, armR: HEAD }); pinoTalk(t, { brow: 0.8, browTilt: -0.7, look: [0.5, 0] });
  const r = 0.5 + 0.5 * Math.sin(t * 12); cam(k, { p: [0.2, 1.6, 5.6], l: [0, 1.35, 0], fov: 40, roll: -0.05 }, { p: [0, 1.45, 4.8], l: [0, 1.25, 0], roll: 0.03 }, { t, shake: 0.02 });
  return { scene: C.scene, tint: 0.08 + 0.16 * r, tintColor: '#ff2020', vig: 0.5, tag: ['LIMITE!', '#ff6b6b', 51.9] };
});
// ===== H — fechamento e loop
shot(53.92, (t, k) => {
  const L = night(), P = pinoIn(L.scene, -0.5, 0, 0.5, 0.3); P.pose({ armL: { fwd: 1.3, out: 0.7, bend: 0.3 }, armR: REST }); pinoTalk(t, { brow: 0.6 }); put(S.bula, L.scene, 0.36, 1.3, 0.5, -0.15); pop(S.bula, t, 54.0, 0.78);
  cam(k, { p: [0.15, 1.4, 4.7], l: [0, 1.28, 0.4], fov: 40, roll: 0.04 }, { p: [0, 1.4, 4.3], l: [0, 1.28, 0.4], roll: -0.02 }, { t });
  return { scene: L.scene, warm: 0.08, tag: ['DOSE + HORÁRIO', '#38e07b', 54.9] };
});
shot(55.72, (t, k) => {
  const L = night(), P = pinoIn(L.scene, -0.5, 0, 0.5, 0.2), T = teoIn(L.scene, 0.5, 0, 0.45, -0.2); const c = prog(t, 57.6, 57.8); P.pose({ armR: c < 0.5 ? { fwd: 1.9, out: 0.1, bend: 1.9 } : { fwd: 1.5, out: 0.15, bend: 0.3 + Math.sin(t * 10) * 0.15 }, armL: REST }); pinoTalk(t, { brow: 0.8 }); T.pose({ armR: { fwd: 1.2, out: 0.2, bend: 1.7 }, armL: { fwd: 1.2, out: 0.2, bend: 1.7 }, nod: 0.1, tilt: 0.1 }); T.expr({ mouth: 'smirk', brow: 0.5, look: [Math.sin(t * 4), 0.6] });
  const n = 1 + (Math.floor((t - 55.7) * 7) % 9); S.qs[0].visible = false; put(S.poster, L.scene, 0, 1.95, -0.7, 0, 0.0001); S.poster.visible = false;
  cam(k, { p: [-0.15, 1.45, 5.0], l: [0, 1.32, 0.4], fov: 40, roll: -0.04 }, { p: [0, 1.4, 4.5], l: [0, 1.32, 0.4], roll: 0.02 }, { t });
  return { scene: L.scene, warm: 0.06, tag: t < 57.62 ? ['QUANTOS?  ' + n, '#47f0d0', 56.0] : ['COMENTA O NÚMERO!', '#f6b730', 57.62] };
});
shot(58.44, (t) => lost(t - END));
shot(500, (t) => { // capa
  const L = night(); L.curtain(1); const P = put(S.pill, L.scene, 0.3, 0, 0.9, -0.15, 1.2); P.userData.set(0.2, { look: [-0.5, 0.5], mouth: 0.6, brow: 1, sad: 0.4, armL: 0.75, armR: 1.4, eye: 1.12 }); P.userData.body.add(S.map); S.map.visible = true; S.map.position.set(0.02, -0.42, 0.42); S.map.rotation.set(-0.45, 0, 0.05); S.map.scale.setScalar(0.85);
  const N = pinoIn(L.scene, -0.6, 0, 0.1, 0.35); N.pose({ armL: { fwd: 1.0, out: 0.6, bend: 0.4 }, armR: { fwd: 1.9, out: 0.1, bend: 1.9 } }); N.expr({ mouth: 'o', brow: 0.9, look: [0.6, -0.1] }); cam(0, { p: [0, 1.15, 5.2], l: [0, 1.1, 0], fov: 42 }, { p: [0, 1, 4], l: [0, 1, 0] }, { t: 3 }); return { scene: L.scene, bloom: 0.4 };
});
for (let i = 0; i < SHOTS.length; i++) { SHOTS[i].s = SHOTS[i].start; SHOTS[i].e = SHOTS[i + 1]?.start ?? 999; }

// ---------- etiqueta e mapa da viagem ----------
const ng = capCanvas.getContext('2d');
function drawTag([text, color, t0], t) {
  if (t < t0) return; const a = back(prog(t, t0, t0 + 0.22)); ng.save(); ng.font = '900 76px "Roboto Condensed"'; const w = ng.measureText(text).width + 96;
  ng.translate(W / 2, 1440); ng.scale(a, a); ng.fillStyle = 'rgba(10,14,40,0.88)'; ng.beginPath(); ng.roundRect(-w / 2, -56, w, 112, 56); ng.fill();
  ng.strokeStyle = color; ng.lineWidth = 8; ng.stroke(); ng.fillStyle = color; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillText(text, 0, 4); ng.restore();
}
const STOPS = [['ESTÔMAGO', 14.3], ['INTESTINO', 19.4], ['FÍGADO', 24.2], ['SANGUE', 28.6], ['DOR', 37.0], ['O ERRO', 45.0]];
function drawMap(t) { // barra de progresso com cadeado no fim
  if (t < 5.6 || t > 58.44) return; const a = easeOut(prog(t, 5.6, 6.0)) * (1 - prog(t, 58.2, 58.44)), y = 196, x0 = 160, x1 = 920, n = STOPS.length, X = (i) => lerp(x0, x1, i / (n - 1)); ng.save(); ng.globalAlpha = a; ng.fillStyle = 'rgba(10,14,40,0.72)'; ng.beginPath(); ng.roundRect(90, y - 52, 900, 134, 46); ng.fill();
  let q = -0.5; for (let i = 0; i < n; i++) { const p = i ? STOPS[i - 1][1] : 12.7; q += (i ? 1 : 0.5) * prog(t, p, STOPS[i][1]); } const px = lerp(x0, x1, clamp(q / (n - 1))); ng.lineCap = 'round'; ng.lineWidth = 12; ng.strokeStyle = 'rgba(255,255,255,0.28)'; ng.beginPath(); ng.moveTo(x0, y); ng.lineTo(x1, y); ng.stroke(); ng.strokeStyle = '#ff8fb8'; ng.beginPath(); ng.moveTo(x0, y); ng.lineTo(px, y); ng.stroke();
  STOPS.forEach(([name, ts], i) => { const on = t >= ts, last = i === n - 1, x = X(i), s = 1 + 0.5 * pulse(t, ts + 0.1, 0.25) + (last && !on ? 0.1 * Math.sin(t * 6) : 0); ng.fillStyle = on ? (last ? '#ff5a5a' : '#ff8fb8') : last ? '#f6b730' : '#5a6490'; ng.beginPath(); ng.arc(x, y, (last ? 27 : 19) * s, 0, 7); ng.fill(); ng.strokeStyle = '#ffffff'; ng.lineWidth = 5; ng.stroke();
    if (last) { ng.strokeStyle = ng.fillStyle = '#1a1430'; ng.lineWidth = 5; ng.beginPath(); if (!on) { ng.arc(x, y - 5, 8, PI, 0); ng.stroke(); ng.fillRect(x - 11, y - 5, 22, 17); } else { ng.fillStyle = '#fff'; ng.font = '900 38px "Roboto Condensed"'; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillText('!', x, y + 2); } }
    ng.font = '900 27px "Roboto Condensed"'; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillStyle = on ? '#ffffff' : last ? '#f6b730' : '#aab4dc'; ng.fillText(name, x, y + 52); });
  if (t > 12.7 && t < 45.5) { ng.fillStyle = '#ffffff'; ng.beginPath(); ng.arc(px, y, 14, 0, 7); ng.fill(); ng.fillStyle = '#ff5a98'; ng.beginPath(); ng.arc(px, y, 9, 0, 7); ng.fill(); } ng.restore();
}
export function renderAt(t) {
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) ?? SHOTS[SHOTS.length - 1], k = prog(t, sh.s, Math.min(sh.e, sh.s + 60));
  for (const P of [S.teo, S.pino]) { P.root.parent?.remove(P.root); P.root.visible = true; P.muscle(1); P.belly(0); }
  for (const o of S.props) { o.parent?.remove(o); o.visible = false; }
  for (const g of [S.st.cal.group, S.st.chart.group, S.st.bat.group, S.st.neuro.group, S.st.papers.group]) g.visible = false;
  S.cus.sign.visible = true; BILL.length = 0; const fx = sh.f(t, k) ?? {}; for (const o of BILL) o.quaternion.copy(camera.quaternion);
  frame(fx.scene, t, { bloom: 0.35, ...fx });
  if (location.search.includes('nocap')) return;
  drawCaption(CAPS.find((c) => t >= c.s && t < c.e), t, 'top'); drawMap(t); if (fx.tag) drawTag(fx.tag, t);
}
