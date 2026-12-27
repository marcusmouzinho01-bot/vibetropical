// EP. 15 (3D) — "O que a ressaca faz no seu corpo?" — detetive Pino investiga quem bateu no Téo: rim, estômago, fígado e sono.
import { THREE, makePerson, frame, cam, drawCaption, capCanvas, camera, clamp, lerp, prog, ease, easeOut, back, rnd, v3, toon, glow, ball, box, cyl, W, H } from './world.js';
import { studio, glowText, plateFood } from './gym.js';
import { clock } from './voo.js';
import { sala } from './pet.js';
import { pill, stomach, raft, liver, customs } from './remedio.js';
import { alc, tox, many, rim, est, lua, placa, parede, usina, cama, cafe, chuveiro, cerveja, pedestal, copo, chave, cacto, chapeu, lupa, faixa, confete } from './ressaca.js';

let S, CAPS = [], WORDS = []; const PI = Math.PI, END = 62.7;
const pulse = (t, a, d = 0.25) => Math.max(0, 1 - Math.abs(t - a) / d);
const flashAt = (t, a, d = 0.18, m = 0.5) => (t >= a && t < a + d ? (1 - (t - a) / d) * m : 0);
const autoBlink = (t, seed = 0) => { const p = (((t + seed * 1.7) % 3.1) + 3.1) % 3.1; return p < 0.12 ? 1 - Math.abs(p - 0.06) / 0.06 : 0; };
function talk(t) { const w = WORDS.find((x) => t >= x.s && t < x.e + 0.04); if (!w) return 0; const u = (t - w.s) / Math.max(0.08, w.e - w.s); return 0.35 + 0.65 * Math.abs(Math.sin(u * PI * Math.max(1, Math.round((w.e - w.s) / 0.16)))); }
const pop = (o, t, a, s = 1, d = 0.25) => { const k = back(prog(t, a, a + d)); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k) * s); };
const BILL = [];

export async function init() {
  CAPS = await (await fetch('/ep15/legendas.json')).json(); WORDS = await (await fetch('/ep15/palavras-brutas.json')).json();
  S = { st: studio(), sala: sala(), par: parede(), usi: usina(), est: stomach(), cus: customs(), cama: cama() };
  for (const o of S.st.scene.children) if (Math.abs(o.position.x + 3.6) < 0.01 && Math.abs(o.position.z + 5.9) < 0.01) o.visible = false;
  S.sala.scene.traverse((o) => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && Math.abs(o.geometry.parameters.width - 1.52) < 0.01) o.material.color.set('#8fd0ff'); }); // manhã
  const fx = faixa(); fx.position.set(0.05, 2.86, -1.5); S.sala.scene.add(fx, confete());
  S.teo = makePerson({ skin: '#c98a5a', shirt: '#3a7be0', pants: '#e9e4da', hair: '#2b1a12', sole: '#e05a47' });
  S.pino = makePerson({ skin: '#c98a5c', shirt: '#f5b82e', coat: '#e9e4da', pants: '#2f3550', shoe: '#5a3a28', sole: '#3a2418', hoodie: false, bald: true, puffs: '#e3e6ee', glasses: '#0f766e', mustache: true, pencil: true, headR: 0.225, tie: '#ef5a4c' });
  S.pino.head.add(chapeu()); S.lupa = lupa(); S.pino.L.hand.add(S.lupa); S.lupa.position.set(0, -0.03, 0.06); S.lupa.rotation.x = PI * 0.62;
  S.party = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 24), toon('#d83a9a')); S.party.position.set(0.08, 0.27, 0); S.party.rotation.z = -0.35; S.teo.head.add(S.party);
  S.a = many(alc, 12); S.x = many(tox, 14); S.rim = rim(); S.estc = est(); S.lua = lua(); S.fig = liver(); S.fig2 = new THREE.Group(); S.fig2.add(S.fig); S.fig.userData.hat.visible = false;
  S.pl = [placa('RIM'), placa('ESTÔMAGO', '#ff9ab0'), placa('FÍGADO', '#ffb07a'), placa('SONO', '#ffe27a')]; S.raft = raft(); S.clock = clock(0.6, '#47c0f0'); S.pill = pill();
  S.cafe = cafe(); S.chu = chuveiro(); S.cer = cerveja(); S.ped = ['#c8693a', '#2f8ac8', '#d8a020'].map(pedestal); S.copo = copo(); S.gosma = copo('#7ad03a'); S.food = plateFood(); S.chave = chave(); S.cac = cacto();
  S.qs = [0, 1, 2, 3].map((i) => glowText('?', i % 2 ? '#47f0d0' : '#f6b730', 0.5, 0.5, 900));
  S.xs = [0, 1, 2].map(() => { const g = new THREE.Group(); for (const a of [-1, 1]) { const b = box(0.13, 0.85, 0.07, glow('#ff3a3a', 1.1), 0.03); b.rotation.z = a * PI / 4; g.add(b); } return g; });
  S.smoke = many(() => ball(0.12, toon('#fff2d8', { transparent: true, opacity: 0.9 }), 12), 16); S.stars = many(() => ball(0.05, glow('#ffe24a', 1.4), 8), 8); S.ice = many(() => box(0.1, 0.1, 0.1, toon('#c8f0ff', { transparent: true, opacity: 0.85 }), 0.01), 12);
  S.deg = box(2.3, 1.0, 0.6, toon('#3a4468'), 0.03); S.props = [S.deg, S.a, S.x, S.rim, S.estc, S.lua, S.fig2, ...S.pl, S.raft, S.clock, S.pill, S.cafe, S.chu, S.cer, ...S.ped, S.food, S.chave, S.cac, ...S.qs, ...S.xs, S.smoke, S.stars, S.ice, S.copo, S.gosma];
}

// ---------- auxiliares ----------
function place(P, sc, x, y, z, ry = 0, s = 1) { sc.add(P.root); P.root.position.set(x, y, z); P.root.rotation.set(0, ry, 0); P.root.scale.setScalar(s); P.invis(0); return P; }
const pinoIn = (sc, x, y, z, ry, s) => place(S.pino, sc, x, y, z, ry, s), teoIn = (sc, x, y, z, ry, s) => place(S.teo, sc, x, y, z, ry, s);
const pinoTalk = (t, e = {}) => { const m = talk(t); S.pino.expr({ mouth: m > 0 ? 'open' : 'smile', mouthOpen: m * 0.75, mouthW: 0.9, brow: 0.3, blink: autoBlink(t, 2), ...e }); };
const REST = { fwd: 0.3, out: 0.3, bend: 0.8 }, POINT = { fwd: 1.4, out: 0.8, bend: 0.15 }, HEAD = { fwd: 1.5, out: 0.95, bend: 2.15 }, LUPA = { fwd: 1.25, out: 0.35, bend: 0.95 };
const put = (o, sc, x, y, z, ry = 0, s = 1) => { sc.add(o); o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(s); return o; };
const each = (g, sc, n, f) => { sc.add(g); g.visible = true; g.children.forEach((m, i) => { m.visible = i < n; if (i < n) { m.scale.setScalar(1); m.rotation.set(0, 0, 0); if (m.userData.mala) m.userData.mala.visible = false; f(m, i); } }); };
const puff = (sc, t, t0, x, y, z, s = 1) => { const u = (t - t0) / 0.6; sc.add(S.smoke); S.smoke.visible = u > 0 && u < 1; S.smoke.children.forEach((b, i) => { const a = i * 2.4; b.position.set(x + Math.cos(a) * u * 0.7 * s, y + Math.sin(a) * u * 0.6 * s, z + rnd(i) * 0.2); b.scale.setScalar(Math.max(0.01, (1 - u) * (1 + rnd(i)) * s)); }); };
const manha = (k = 0.25) => { S.sala.fw.userData.set(0, []); S.sala.flash.intensity = 0; S.sala.curtain(k); return S.sala; };
const hitOf = (t, i, f = 2.6) => { const u = (((t * f + i * 0.37) % 1) + 1) % 1; return u < 0.35 ? ease(u / 0.35) : 1 - (u - 0.35) / 0.65; }; // batida do martelo
// monstrinhos martelando a cabeça do Téo (x,y,z = topo da cabeça)
const surra = (sc, t, x, y, z, n = 5, s = 1.15) => { each(S.x, sc, n, (m, i) => { const a = lerp(-1.3, 1.3, n > 1 ? i / (n - 1) : 0.5), h = hitOf(t, i); m.position.set(x + Math.sin(a) * 0.36, y - 0.3 + Math.cos(a) * 0.42 + h * 0.025, z + 0.06 + (i % 2) * 0.08); m.rotation.set(0, i < n / 2 ? 0 : PI * 0, 0); m.scale.set(i < n / 2 ? s : -s, s, s); m.userData.set({ hit: h, mouth: 0.3 + h * 0.4, look: [0.4, -0.6], blink: autoBlink(t, i) }); });
  sc.add(S.stars); S.stars.visible = true; S.stars.children.forEach((b, i) => { const u = (t * 2 + i / 8) % 1, a = PI * (0.1 + 0.8 * rnd(i)); b.position.set(x + Math.cos(a) * (0.3 + u * 0.5), y - 0.2 + Math.sin(a) * (0.3 + u * 0.5), z + 0.2); b.scale.setScalar(Math.max(0.01, 1 - u)); }); };
const teoRuim = (t, e = {}) => { S.teo.pose({ armL: HEAD, armR: HEAD, nod: 0.1, tilt: Math.sin(t * 5) * 0.06, bob: -0.015 * Math.abs(Math.sin(t * 8)) }); S.teo.expr({ mouth: 'frown', brow: 0.2, browTilt: -0.9, blink: 0.45, ...e }); };
const SHOTS = []; const shot = (start, f) => SHOTS.push({ start, f });
const TRIO = [-0.98, 0, 0.98];
const trio = (sc, t, z = 0.9, t0 = [-9, -9, -9], ex = () => ({})) => { [S.cafe, S.chu, S.cer].forEach((o, i) => { put(S.ped[i], sc, TRIO[i] * 0.56, 0, z, 0, 0.62); put(o, sc, TRIO[i] * 0.56, 0.33, z, 0, 1); pop(o, t, t0[i], 0.62); o.userData.set(t, { queda: 0.7, blink: autoBlink(t, i), mouth: 0.4, brow: 0.5, ...ex(i) }); o.rotation.z = Math.sin(t * 6 + i * 2) * 0.05; }); };

// ===== A — gancho (o fim emenda aqui: w negativo = últimos segundos)
const hook = (w) => {
  const L = manha(), T = teoIn(L.scene, 0, 0, 0.4, 0); S.party.visible = true; teoRuim(w + 20, { blink: 0.4, mouth: 'frown' }); surra(L.scene, w + 20, 0, 1.84, 0.4, 5);
  const g = clamp((w - 0.9) / 1.6), k = (w + 1.9) / 4.5; each(S.a, L.scene, 1, (m) => { m.userData.mala.visible = true; m.position.set(lerp(0.3, 1.2, g), 1.12 + Math.abs(Math.sin(w * 9)) * 0.09, 1.15); m.scale.setScalar(1.2); m.rotation.y = 0.5; m.userData.set({ mouth: 0.6, look: [-0.7, 0.3], brow: 0.8 }); });
  cam(0, { p: [lerp(0.35, -0.25, k), 1.55, lerp(3.9, 3.2, k)], l: [0, 1.52, 0.4], fov: 40, roll: lerp(0.05, -0.05, k) }, { p: [0, 1, 4], l: [0, 1, 0] }, { t: w, shake: 0.012 });
  return { scene: L.scene, warm: 0.02 };
};
shot(0, (t) => ({ ...hook(t), tag: t > 1.7 ? ['0% ÁLCOOL', '#ff6b6b', 1.76] : null }));
const fila = (t, o = {}) => { const P = S.par; P.set(t, o.k ?? 1); put(S.deg, P.scene, 0, 0.5, -0.65); [[S.rim, -0.46, 0], [S.estc, 0.46, 0], [S.lua, 0.5, 1]].forEach(([c, x, up], i) => { put(c, P.scene, x, up ? 1.0 : 0, up ? -0.6 : 0.3, 0, 0.56); c.userData.set(t, { armL: 0.3, armR: 0.3, look: [Math.sin(t * 3 + i), 0], sad: o.sad ?? 0, blink: autoBlink(t, i), ...o.e }); }); put(S.fig2, P.scene, -0.42, 1.55, -0.6, 0, 0.42); S.fig.userData.set({ sad: o.sad ?? 0, look: [Math.sin(t * 3), 0], stamp: 0, ...o.e }); return P; };
shot(2.6, (t, k) => { const P = fila(t, { k: 0.0 }); S.qs.forEach((q, i) => { put(q, P.scene, -0.75 + i * 0.5, 2.2 + Math.sin(t * 5 + i) * 0.05, 0.2); pop(q, t, 2.7 + i * 0.12, 0.9); BILL.push(q); });
  cam(k, { p: [0.3, 1.5, 6.3], l: [0, 1.25, 0], fov: 38, roll: 0.05 }, { p: [0, 1.45, 5.6], l: [0, 1.25, 0], roll: -0.03 }, { t }); return { scene: P.scene, bloom: 0.5, tag: ['QUEM TÁ BATENDO?', '#f6b730', 2.75] }; });
// ===== B — detetive, promessa
shot(4.3, (t, k) => { const L = manha(), P = pinoIn(L.scene, 0, lerp(-1.1, 0, clamp(back(prog(t, 4.3, 4.62)), 0, 1.1)), 0.7, 0); P.pose({ armL: LUPA, armR: REST, tilt: Math.sin(t * 3) * 0.05 }); pinoTalk(t, { brow: 0.6 });
  cam(k, { p: [0.15, 1.6, 4.6], l: [0, 1.52, 0.4], fov: 38, roll: -0.05 }, { p: [0.05, 1.6, 4.1], l: [0, 1.52, 0.4], roll: 0.02 }, { t }); return { scene: L.scene, flash: flashAt(t, 4.3, 0.12, 0.35), tag: ['DETETIVE PINO', '#47f0d0', 4.8] }; });
shot(6.74, (t, k) => { const L = manha(), P = pinoIn(L.scene, 0, 0, 0.7, 0); P.pose({ armL: { fwd: 1.5, out: 0.1, bend: 1.0 }, armR: REST, lean: 0.12 }); pinoTalk(t, { brow: 0.7, browArch: 1 });
  cam(k, { p: [-0.1, 1.55, 3.1], l: [0, 1.52, 0.7], fov: 38, roll: 0.05 }, { p: [0, 1.55, 2.75], l: [0, 1.54, 0.7], roll: -0.02 }, { t }); return { scene: L.scene, tag: ['SÓ NO FINAL!', '#ff6b6b', 7.4] }; });
const palco = (t, t0, ex) => { const s = S.st.scene; trio(s, t, 0.9, t0, ex); const P = pinoIn(s, 0, 0.3, -0.35, 0, 1.0); return P; };
shot(8.22, (t, k) => { const P = palco(t, [8.28, 8.94, 10.1]); P.pose({ armL: LUPA, armR: { fwd: 1.2, out: 0.5, bend: 0.4 } }); pinoTalk(t, { look: [t < 8.9 ? -0.6 : t < 10 ? 0 : 0.6, -0.4] });
  cam(k, { p: [0.3, 1.5, 6.4], l: [0, 1.07, 0.3], fov: 40, roll: 0.04 }, { p: [0, 1.45, 5.7], l: [0, 1.07, 0.3], roll: -0.02 }, { t }); return { scene: S.st.scene, tag: t > 10.8 ? ['QUAL CURA?', '#f6b730', 10.85] : null }; });
// ===== C — suspeitos
const ficha = (start, o, i, y, tag, col) => shot(start, (t, k) => { const P = S.par; P.set(t); const q = o(); put(q, P.scene, 0.36, y, 0.0, -0.1, i === 2 ? 0.55 : 0.72); const e = { armL: 0.35, armR: 0.35, look: [Math.sin((t - start) * 5) * 0.7, 0], brow: 0.6, sad: 0.4, blink: autoBlink(t, i) }; i === 2 ? S.fig.userData.set({ ...e, stamp: 0 }) : q.userData.set(t, e); put(S.pl[i], P.scene, 0.12, 0.5, 1.15, 0, 1.0); pop(S.pl[i], t, start + 0.15, 1.25);
  const N = pinoIn(P.scene, -0.58, 0, 0.3, 0.45, 0.95); N.pose({ armL: LUPA, armR: REST, lean: 0.1 }); pinoTalk(t, { look: [0.6, 0], browTilt: 0.4 }); const u = pulse(t, start + 0.45, 0.08); cam(k, { p: [0.2, 1.35, 5.7], l: [0, 1.2, 0], fov: 38, roll: i % 2 ? 0.05 : -0.05 }, { p: [0, 1.3, 5.0], l: [0, 1.2, 0], roll: i % 2 ? -0.02 : 0.02 }, { t }); return { scene: P.scene, flash: u * 0.6 + flashAt(t, start, 0.1, 0.3), tag: null }; });
ficha(12.92, () => S.rim, 0, 0.35, 'Nº 1: O RIM', '#ff8a9a');
const TAP = () => { S.rim.updateMatrixWorld(true); return S.rim.localToWorld(S.rim.userData.tap.clone()); };
shot(14.88, (t, k) => { // álcool desliga o hormônio
  const U = S.usi; U.P.visible = true; const off = prog(t, 15.62, 15.8); put(S.rim, U.scene, 0.42, 0, -0.1, -0.15, 0.72); S.rim.userData.set(t, { look: [-0.8, 0.2], brow: 1, mouth: off * 0.7, armL: 0.4 + off * 1.8, armR: 0.3, blink: autoBlink(t) }); U.set(t, 1 - off, 0, TAP());
  each(S.a, U.scene, 1, (m) => { const u = easeOut(prog(t, 14.95, 15.6)); m.position.set(lerp(1.5, -0.12, u), lerp(2.3, 1.95, u) - off * 0.25, 0.0); m.scale.setScalar(1.3); m.userData.set({ mouth: 0.7, look: [0.3, -0.5], brow: 0.8 }); }); puff(U.scene, t, 15.75, -0.42, 1.75, 0.1, 0.5);
  const P = pinoIn(U.scene, -0.45, 0, 0.7, 0.35, 0.68); P.pose({ armL: LUPA, armR: REST }); pinoTalk(t, { look: [0.3, 0.6] });
  cam(k, { p: [0.2, 1.5, 5.7], l: [0, 1.15, 0], fov: 40, roll: 0.05 }, { p: [0, 1.4, 5.0], l: [0, 1.15, 0], roll: -0.02 }, { t, shake: 0.004 + off * 0.004 }); return { scene: U.scene, tint: 0.12 * off * (0.5 + 0.5 * Math.sin(t * 14)), tintColor: '#ff2020', tag: ['HORMÔNIO: DESLIGADO', '#ff6b6b', 15.8] }; });
shot(17.68, (t, k) => { // xixi
  const U = S.usi, j = prog(t, 17.9, 18.15); put(S.rim, U.scene, -0.14, 0, 0.35, -0.1, 0.84); const b = pulse(t, 18.1, 0.15) + pulse(t, 18.55, 0.15) + pulse(t, 19.07, 0.15); S.rim.userData.set(t, { look: [0.5, -0.5], brow: 1, mouth: 0.7 + b * 0.3, armL: 2.3 + Math.sin(t * 18) * 0.3, armR: 0.3, open: t - 17.7, bob: b * 0.08, tilt: Math.sin(t * 14) * 0.04 }); U.P.visible = false; U.set(t, 0, j * (0.9 + b * 0.5), TAP());
  cam(k, { p: [0.35, 1.3, 5.3], l: [0.1, 0.95, 0.3], fov: 40, roll: -0.05 }, { p: [0.2, 1.2, 4.7], l: [0.1, 0.95, 0.3], roll: 0.04 }, { t, shake: 0.01 + b * 0.02 }); return { scene: U.scene, tag: ['XIXI x' + (t < 18.5 ? 1 : t < 19.02 ? 2 : 3), '#ffe24a', 18.08] }; });
shot(19.66, (t, k) => { const L = manha(0.1), T = teoIn(L.scene, 0.3, 0, 0.5, -0.1); S.party.visible = true; T.pose({ armR: { fwd: 0.9, out: 0.1, bend: 2.3 }, armL: { fwd: 0.2, out: 0.2, bend: 0.2 }, lean: 0.12 }); T.expr({ mouth: 'open', mouthOpen: 0.8, browTilt: -0.8, brow: 0.5, blink: 0.35 }); put(S.cac, L.scene, -0.44, 0, 0.6, 0.2, 1.15);
  cam(k, { p: [0.1, 1.4, 4.5], l: [0, 1.15, 0.5], fov: 40, roll: 0.05 }, { p: [0, 1.4, 3.9], l: [0, 1.2, 0.5], roll: -0.03 }, { t }); return { scene: L.scene, warm: 0.3, sat: 0.7, tag: ['SECO!', '#ffb050', 20.3] }; });
ficha(20.9, () => S.estc, 1, 0.35, 'Nº 2: O ESTÔMAGO', '#ff9ab0');
shot(23.3, (t, k) => { // ácido
  const E = S.est; E.set(t * 1.5); const up = ease(prog(t, 24.8, 25.6)) * 0.45, b = Math.sin(t * 3) * 0.06; put(S.raft, E.scene, -0.42, up + b, 0.6, 0, 0.95); const P = pinoIn(E.scene, -0.42, 0.06 + up + b, 0.6, 0.35, 0.92); P.root.rotation.z = Math.sin(t * 3) * 0.07; P.pose({ armL: LUPA, armR: { fwd: 0.4, out: 1.6 + Math.sin(t * 9) * 0.3, bend: 0.4 } }); pinoTalk(t, { look: [0.6, 0.1], brow: 0.8 });
  each(S.a, E.scene, 6, (m, i) => { const u = (t - 23.3 + i * 0.13) * 7; m.position.set(0.12 + (i % 3) * 0.3, 0.42 + up + Math.floor(i / 3) * 0.5 + Math.abs(Math.sin(u)) * 0.14, 1.0 - Math.floor(i / 3) * 0.7); m.scale.setScalar(1.1); m.rotation.z = Math.sin(u) * 0.3; m.userData.set({ angry: 0.7, mouth: 0.7, look: [0, 0.2], blink: autoBlink(t, i) }); });
  cam(k, { p: [0.2, 1.6, 5.7], l: [0, 1.2, 0.4], fov: 40, roll: 0.06 }, { p: [0, 1.7, 5.3], l: [0, 1.36, 0.4], roll: -0.04 }, { t, shake: 0.012 }); return { scene: E.scene, tint: 0.1 * prog(t, 24.8, 25.4), tintColor: '#a0e020', tag: ['ÁCIDO SUBINDO!', '#c8ff5a', 24.9] }; });
shot(25.68, (t, k) => { const L = manha(0.6), T = teoIn(L.scene, 0, 0, 0.6, 0); S.party.visible = true; T.pose({ armL: { fwd: 0.8, out: 0.1, bend: 1.5 }, armR: { fwd: 1.3, out: 0.05, bend: 2.2 }, tilt: Math.sin(t * 6) * 0.1, lean: 0.1 }); T.expr({ mouth: 'flat', browTilt: -1, brow: 0.6, eyeScale: 1.1, look: [Math.sin(t * 7), Math.cos(t * 7)] });
  cam(k, { p: [0, 1.5, 3.3], l: [0, 1.42, 0.6], fov: 40, roll: 0.12 }, { p: [0, 1.5, 2.9], l: [0, 1.45, 0.6], roll: -0.12 }, { t }); return { scene: L.scene, tint: 0.32, tintColor: '#7ad03a', tag: ['ENJOO', '#a8f050', 26.2] }; });
ficha(26.84, () => S.fig2, 2, 1.3, 'Nº 3: O FÍGADO', '#ffb07a');
shot(29.18, (t, k) => { // quebra o álcool
  const C = S.cus; C.sign.visible = false; C.belt(t); const hits = [29.62, 30.12, 30.62, 31.12]; let st = 0; for (const h of hits) st = Math.max(st, pulse(t, h, 0.16)); put(S.fig2, C.scene, 0.22, 1.52 - st * 0.06, 0.45, 0, 0.5); S.fig.userData.set({ mouth: 0.2 + st * 0.5, look: [0.5, -0.8], stamp: st, brow: 0.3, angry: 0.3 });
  each(S.a, C.scene, 4, (m, i) => { const dt = t - hits[i]; m.position.set(0.55 + dt * 1.5, 0.84, 1.0); m.visible = dt < 0.02 && m.position.x > -2.4; m.scale.setScalar(1.15); m.userData.set({ sad: 0.8, mouth: 0.4, look: [0.4, 0.8] }); }); each(S.x, C.scene, 4, (m, i) => { const dt = t - hits[i]; m.visible = dt > 0; m.position.set(0.55 + dt * 1.2, 0.86 + Math.abs(Math.sin(dt * 9)) * 0.16, 1.05); m.scale.setScalar(1.25 * clamp(dt * 6, 0.01, 1)); m.userData.set({ mouth: 0.7, hit: hitOf(t, i) }); }); const h = hits.filter((x) => t >= x).pop(); if (h) puff(C.scene, t, h, 0.55, 0.9, 1.15, 0.8);
  const P = pinoIn(C.scene, -0.6, 0, 0.1, 0.45, 0.88); P.pose({ armL: LUPA, armR: REST }); pinoTalk(t, { look: [0.6, -0.1] });
  cam(k, { p: [0.3, 1.5, 5.2], l: [0, 1.2, 0.3], fov: 40, roll: -0.05 }, { p: [0.15, 1.4, 4.6], l: [0.02, 1.18, 0.3], roll: 0.03 }, { t, shake: st * 0.03 }); return { scene: C.scene, tag: ['QUEBRANDO O ÁLCOOL', '#ffc02e', 29.7] }; });
shot(31.6, (t, k) => { // o monstrinho
  const C = S.cus; C.sign.visible = false; C.belt(t); each(S.x, C.scene, 1, (m) => { const g = back(prog(t, 31.75, 32.1)); m.position.set(0, 1.35 + Math.sin(t * 3) * 0.03, 0.9); m.scale.setScalar(Math.max(0.01, g) * 3.3); m.rotation.set(0, Math.sin(t * 2.5) * 0.25, Math.sin(t * 5) * 0.05); m.userData.set({ mouth: 0.4 + 0.4 * Math.abs(Math.sin(t * 7)), hit: hitOf(t, 0, 1.6), look: [0, 0] }); }); puff(C.scene, t, 31.75, 0, 1.3, 1.3, 1.6);
  cam(k, { p: [0.2, 1.1, 4.6], l: [0, 1.32, 0.8], fov: 40, roll: 0.07 }, { p: [0, 1.0, 3.9], l: [0, 1.32, 0.8], roll: -0.05 }, { t }); return { scene: C.scene, tint: 0.08, tintColor: '#60ff40', vig: 0.55, tag: ['ACETALDEÍDO', '#8aff5a', 32.7] }; });
shot(33.5, (t, k) => { const C = S.cus; C.sign.visible = false; C.belt(t); const w = t - 33.5; each(S.x, C.scene, 12, (m, i) => { const a = i * 2.4, r = 0.45 + rnd(i) * 0.55; m.position.set(Math.cos(a) * r * 1.0, 1.2 + Math.sin(a) * r * 1.15, -0.9 + w * 1.4 + rnd(i + 3) * 1.4); m.scale.setScalar(1.8); m.userData.set({ mouth: 0.8, hit: hitOf(t, i), look: [0, 0], blink: autoBlink(t, i) }); }); const P = pinoIn(C.scene, 0, 0, 1.55, 0, 0.78); P.pose({ armL: { fwd: 0.4, out: 2.2, bend: 0.5 }, armR: { fwd: 0.4, out: 2.2, bend: 0.5 }, bob: Math.abs(Math.sin(t * 12)) * 0.05 }); pinoTalk(t, { mouth: 'open', mouthOpen: 0.5 + talk(t) * 0.5, brow: 1, browTilt: -0.8, eyeScale: 1.25 });
  cam(k, { p: [0, 1.3, 5.2], l: [0, 1.25, 1], fov: 42, roll: -0.08 }, { p: [0, 1.25, 4.7], l: [0, 1.2, 1], roll: 0.06 }, { t, shake: 0.02 }); return { scene: C.scene, flash: flashAt(t, 33.5, 0.12, 0.35), tint: 0.18 * (0.5 + 0.5 * Math.sin(t * 13)), tintColor: '#60ff40', tag: ['TÓXICO!', '#8aff5a', 34.25] }; });
// ===== D — sono
const naCama = (t, e) => { const B = S.cama, T = teoIn(B.scene, 0, 0.02, -0.12, 0); S.party.visible = false; T.pose({ armL: { fwd: 0.1, out: 0.15, bend: 0.2 }, armR: { fwd: 0.1, out: 0.15, bend: 0.2 }, tilt: 0.12 }); T.expr(e); return B; };
shot(35.0, (t, k) => { const f = prog(t, 36.18, 36.3), B = naCama(t, f > 0.5 ? { mouth: 'o', brow: 1, eyeScale: 1.25, pupil: 0.7 } : { mouth: 'open', mouthOpen: 0.4 + 0.2 * Math.sin(t * 5), blink: 1 }); B.set(t, 0); put(S.lua, B.scene, 0.6, 2.02 + Math.sin(t * 2) * 0.03, 0.2, -0.2, 0.36); S.lua.userData.set(t, f > 0.5 ? { angry: 0.8, mouth: 0.5 } : { blink: 1 });
  const P = pinoIn(B.scene, -0.5, -0.45, 0.6, 0.4, 0.8); P.pose({ armL: LUPA, armR: REST }); pinoTalk(t, { look: [0.6, 0.1] }); cam(k, { p: [0.1, 1.5, 5.3], l: [0, 1.3, 0], fov: 40, roll: 0.05 }, { p: [0, 1.5, 4.7], l: [0, 1.35, 0], roll: -0.03 }, { t }); return { scene: B.scene, flash: flashAt(t, 36.18, 0.12, 0.4), tag: f > 0 ? ['SONO FALSO!', '#ff6b6b', 36.2] : null }; });
shot(36.84, (t, k) => { const o = Math.floor(t * 4) % 2, B = naCama(t, o ? { mouth: 'o', brow: 0.8, eyeScale: 1.1 } : { mouth: 'flat', blink: 1 }); B.set(t, 37.2, 2.3); each(S.a, B.scene, 2, (m, i) => { m.position.set(B.S.position.x + (i ? 0.18 : -0.18), 1.8 + Math.abs(Math.sin(t * 12 + i)) * 0.05, 0.62); m.scale.setScalar(0.85); m.userData.set({ mouth: 0.7, look: [0, 0.8], angry: 0.5 }); });
  cam(k, { p: [-0.2, 1.75, 4.5], l: [0, 1.6, 0], fov: 40, roll: -0.05 }, { p: [0.1, 1.7, 4.0], l: [0, 1.6, 0], roll: 0.04 }, { t }); return { scene: B.scene, tag: ['NOITE PICOTADA', '#7ab8ff', 37.5] }; });
// ===== E — culpados e teste
shot(39.02, (t, k) => { const P = fila(t, { sad: 1, e: { brow: 1, mouth: 0.4, armL: 2.4, armR: 2.4 } }); cam(k, { p: [0.3, 1.4, 6.6], l: [0, 1.1, 0], fov: 38, roll: -0.05 }, { p: [0, 1.4, 6.0], l: [0, 1.1, 0], roll: 0.03 }, { t }); const N = pinoIn(P.scene, 0.0, 0, 1.0, 0, 0.55); N.pose({ armL: { fwd: 0.4, out: 2.0, bend: 0.3 }, armR: { fwd: 0.4, out: 2.0, bend: 0.3 } }); pinoTalk(t, { brow: 0.8 }); return { scene: P.scene, flash: Math.max(flashAt(t, 39.94, 0.12, 0.5), flashAt(t, 40.2, 0.12, 0.4)), tag: ['TODOS JUNTOS!', '#ff6b6b', 39.94] }; });
shot(40.54, (t, k) => { const P = palco(t, [-9, -9, -9], (i) => ({ mouth: 0.5, look: [Math.sin(t * 5 + i) * 0.5, 0.2] })); P.pose({ armL: LUPA, armR: { fwd: 1.4, out: 0.4, bend: 0.3 }, bob: Math.abs(Math.sin(t * 7)) * 0.02 }); pinoTalk(t, { brow: 0.7 }); const n = 3 - Math.floor(clamp((t - 41.9) / 0.77, 0, 2.99));
  cam(k, { p: [-0.3, 1.5, 6.2], l: [0, 1.07, 0.3], fov: 40, roll: -0.05 }, { p: [0, 1.45, 5.6], l: [0, 1.07, 0.3], roll: 0.03 }, { t }); return { scene: S.st.scene, tag: t > 41.9 ? ['QUAL CURA?   ' + n, '#f6b730', 41.9] : ['RESPONDE RÁPIDO!', '#47f0d0', 40.9] }; });
shot(44.16, (t, k) => { const P = palco(t, [-9, -9, -9], () => ({ sad: 1, mouth: 0.6, brow: 1 })); P.pose({ armL: { fwd: 0.4, out: 2.1, bend: 0.3 }, armR: { fwd: 0.4, out: 2.1, bend: 0.3 } }); pinoTalk(t, { brow: 0.9 }); S.xs.forEach((x, i) => { put(x, S.st.scene, TRIO[i] * 0.54, 0.62, 1.4); pop(x, t, 44.18 + i * 0.09, 0.68, 0.16); });
  cam(k, { p: [0.1, 1.45, 5.7], l: [0, 1.07, 0.3], fov: 40 }, { p: [0, 1.45, 5.3], l: [0, 1.07, 0.3] }, { t, shake: 0.02 }); return { scene: S.st.scene, flash: flashAt(t, 44.18, 0.12, 0.4), tag: ['NENHUM!', '#ff6b6b', 44.2] }; });
shot(44.84, (t, k) => { const L = manha(), T = teoIn(L.scene, -0.1, 0, 0.5, 0.1); surra(L.scene, t, -0.1, 1.84, 0.5, 4); T.pose({ armL: { fwd: 1.2, out: 0.1, bend: 1.2 }, armR: { fwd: 1.2, out: 0.1, bend: 1.2 }, bob: Math.sin(t * 40) * 0.006 }); T.expr({ mouth: 'grin', eyeScale: 1.3, pupil: 0.45, brow: 1 }); put(S.cafe, L.scene, 0.34, 0.8, 1.25, -0.2, 0.5); S.cafe.userData.set(t, { sad: 0.6, look: [-0.6, 0.6] });
  cam(k, { p: [0.15, 1.5, 4.2], l: [0, 1.4, 0.5], fov: 40, roll: 0.06 }, { p: [0, 1.5, 3.8], l: [0, 1.42, 0.5], roll: -0.03 }, { t }); return { scene: L.scene, tag: ['SÓ ACORDA', '#ffb07a', 45.2] }; });
shot(46.12, (t, k) => { const s = S.st.scene, T = teoIn(s, 0, 0, 0.4, 0); surra(s, t, 0, 1.84, 0.4, 3, 1.0); const sh = Math.sin(t * 60) * 0.012; T.root.position.x = sh; T.pose({ armL: { fwd: 0.9, out: -0.2, bend: 1.9 }, armR: { fwd: 0.9, out: -0.2, bend: 1.9 }, crouch: 0.1 }); T.expr({ mouth: 'grin', browTilt: -1, brow: 0.7, eyeScale: 1.15 }); put(S.chu, s, 0, 1.45, 0.45, 0, 1.0); S.chu.userData.set(t, { queda: 1.9, mouth: 0.6, brow: 0.6, look: [0, -0.8] });
  s.add(S.ice); S.ice.visible = true; S.ice.children.forEach((b, i) => { const a = i * 2.4, r = 0.5 + rnd(i) * 0.35; b.position.set(Math.cos(a) * r, 0.05, 0.6 + Math.sin(a) * 0.4); b.rotation.set(i, i * 2, 0); b.scale.setScalar(1 + rnd(i + 2)); });
  cam(k, { p: [-0.2, 1.6, 5.3], l: [0, 1.55, 0.4], fov: 40, roll: -0.05 }, { p: [0, 1.6, 4.8], l: [0, 1.6, 0.4], roll: 0.03 }, { t }); return { scene: s, tint: 0.22, tintColor: '#6ac8ff', tag: ['SÓ GELA', '#8fdcff', 46.8] }; });
shot(47.56, (t, k) => { const L = manha(), g = prog(t, 48.5, 49.0); put(S.cer, L.scene, -0.42, 0.0, 1.0, 0.25, 0.95); S.cer.userData.set(t, { mouth: 0.6, brow: 0.8, look: [0.8, 0], angry: 0.4 }); each(S.x, L.scene, 7, (m, i) => { m.position.set(0.0 + (i % 4) * 0.25, 0.2 + Math.floor(i / 4) * 0.42 + Math.abs(Math.sin(t * 6 + i)) * 0.06, 1.15 - Math.floor(i / 4) * 0.35); m.scale.setScalar(1.1); m.userData.set({ mouth: 0.3, look: [-0.6, 0.6], hit: 0.15, blink: autoBlink(t, i) }); });
  put(S.clock, L.scene, 0.0, 1.52, 0.2, -0.1, 0.72); S.clock.userData.set(8 + prog(t, 47.7, 49.3) * 4, t * 60); cam(k, { p: [0.2, 1.3, 5.0], l: [0, 1.05, 0.6], fov: 40, roll: 0.05 }, { p: [0, 1.25, 4.5], l: [0, 1.05, 0.6], roll: -0.03 }, { t }); return { scene: L.scene, tag: ['SÓ ADIA!', '#ffd23a', 48.5] }; });
// ===== F — a cura e o alerta
shot(49.36, (t, k) => { const L = manha(), P = pinoIn(L.scene, -0.5, 0, 0.5, 0.35); P.pose({ armL: POINT, armR: REST }); pinoTalk(t, { look: [0.5, 0.2] }); const u = ease(prog(t, 49.4, 50.7)); put(S.clock, L.scene, 0.4, 1.6, 0.5, -0.15); pop(S.clock, t, 49.4, 0.72); S.clock.userData.set(8 + u * 6, t * 60);
  cam(k, { p: [0.2, 1.5, 4.7], l: [0, 1.38, 0.4], fov: 40, roll: 0.05 }, { p: [0, 1.45, 4.2], l: [0, 1.38, 0.4], roll: -0.02 }, { t }); return { scene: L.scene, warm: 0.1, tag: ['A CURA: TEMPO', '#38e07b', 50.2] }; });
shot(50.7, (t, k) => { const L = manha(0), T = teoIn(L.scene, 0.05, 0, 0.5, 0); S.party.visible = false; T.R.hand.add(S.copo); S.copo.visible = true; S.copo.position.set(0, -0.06, 0.07); S.copo.rotation.set(PI * 0.55, 0, 0); S.copo.scale.setScalar(1.25); const d = pulse(t, 51.15, 0.4); T.pose({ armR: { fwd: 1.15, out: 0.12, bend: 1.2 + d * 0.6 }, armL: { fwd: 1.0, out: 0.25, bend: 0.75 } }); T.expr({ mouth: d > 0.3 ? 'o' : 'smile', brow: 0.4, blink: d > 0.3 ? 1 : autoBlink(t) }); put(S.food, L.scene, 0.42, 1.03, 1.02, 0, 1.05);
  each(S.x, L.scene, 4, (m, i) => { const u = clamp((t - 51.0 - i * 0.15) / 1.4); m.position.set((i % 2 ? 1 : -1) * (0.4 + u * 0.8), 1.95 + (i > 1 ? 0.2 : 0) + u * 0.5, 0.4); m.scale.setScalar(Math.max(0.01, 1.1 * (1 - u))); m.userData.set({ angry: 0, sad: 1, mouth: 0.4, semMartelo: 1 }); });
  cam(k, { p: [-0.2, 1.5, 4.3], l: [0.05, 1.42, 0.5], fov: 40, roll: -0.04 }, { p: [0, 1.45, 3.8], l: [0.05, 1.42, 0.5], roll: 0.02 }, { t }); return { scene: L.scene, warm: 0.14, tag: ['ÁGUA + COMIDA', '#8fdcff', 51.5] }; });
shot(52.4, (t, k) => { // paracetamol
  const C = S.cus; C.sign.visible = false; C.belt(t); const r = 0.5 + 0.5 * Math.sin(t * 11), h = prog(t, 54.7, 55.1); put(S.fig2, C.scene, 0.3, 1.66 + Math.sin(t * 28) * 0.015 * h, 0.2, 0, 0.46); S.fig.userData.set({ sad: 1, brow: 1, mouth: 0.4 + h * 0.5, look: [Math.sin(t * 5) * 0.6, -0.7], stamp: 0 }); const inn = easeOut(prog(t, 52.95, 53.4)), in2 = easeOut(prog(t, 53.75, 54.15)); put(S.pill, C.scene, lerp(-2.0, -0.08, inn), 0.66, 0.98, 0.25, 0.56); S.pill.userData.set(t, { mouth: 0.4, brow: 0.8, look: [0.7, 0], walk: inn < 1 ? 1 : 0 }); put(S.cer, C.scene, lerp(2.0, 0.46, in2), 0.68, 1.0, -0.25, 0.62); S.cer.userData.set(t, { mouth: 0.4, look: [-0.7, 0], angry: 0.5 });
  const P = pinoIn(C.scene, -0.62, 0, -0.1, 0.4, 0.95); P.pose({ armL: { fwd: 1.5, out: 0.5, bend: 0.2 }, armR: REST }); pinoTalk(t, { browTilt: 0.4, brow: 0.2, look: [0.5, 0] }); S.lupa.visible = false;
  cam(k, { p: [0.2, 1.5, 5.6], l: [0, 1.3, 0.3], fov: 40, roll: 0.04 }, { p: [0, 1.45, 4.8], l: [0, 1.3, 0.3], roll: -0.02 }, { t, shake: 0.004 + h * 0.01 }); return { scene: C.scene, tint: 0.05 + (0.08 + 0.1 * h) * r, tintColor: '#ff2020', vig: 0.5, tag: t < 53.8 ? ['PARACETAMOL', '#ff8fb8', 53.0] : ['PERIGO PRO FÍGADO!', '#ff6b6b', 53.85] }; });
shot(55.54, (t, k) => { const s = S.st.scene, P = pinoIn(s, -0.5, 0, 0.4, 0.3); S.lupa.visible = false; P.pose({ armL: { fwd: 1.55, out: 0.35, bend: 0.1 }, armR: { fwd: 0.3, out: 0.4, bend: 1.2 } }); pinoTalk(t, { browTilt: 0.5, brow: 0.1 }); put(S.chave, s, 0.45, 1.3, 0.6, -0.15); pop(S.chave, t, 55.7, 0.78); S.chave.rotation.z = 0.25 + Math.sin(t * 6) * 0.06; put(S.xs[0], s, 0.45, 1.36, 0.95); pop(S.xs[0], t, 56.72, 0.85);
  cam(k, { p: [0.2, 1.45, 4.8], l: [0, 1.32, 0.4], fov: 40, roll: -0.05 }, { p: [0, 1.4, 4.3], l: [0, 1.32, 0.4], roll: 0.02 }, { t }); return { scene: s, flash: flashAt(t, 56.72, 0.12, 0.35), tag: ['BEBEU? NÃO DIRIGE!', '#ff6b6b', 56.72] }; });
shot(57.66, (t, k) => { const L = manha(0.1), P = pinoIn(L.scene, -0.46, 0, 0.4, 0.25), T = teoIn(L.scene, 0.46, 0, 0.5, -0.2); S.party.visible = true; const c = prog(t, 60.3, 60.45); T.R.hand.add(S.gosma); S.gosma.visible = true; S.gosma.position.set(0, -0.06, 0.07); S.gosma.rotation.set(PI * 0.55, 0, 0); S.gosma.scale.setScalar(1.6); T.pose({ armR: { fwd: 1.2, out: 0.1, bend: 1.0 }, armL: REST, tilt: 0.12 }); T.expr({ mouth: 'frown', brow: 0.6, browTilt: -0.7, look: [-0.7, -0.4], blink: autoBlink(t) }); P.pose({ armL: LUPA, armR: c < 0.5 ? REST : { fwd: 1.5, out: 0.15, bend: 0.3 + Math.sin(t * 10) * 0.15 } }); pinoTalk(t, { brow: 0.8, look: c < 0.5 ? [0.4, 0] : [0, 0] });
  cam(k, { p: [-0.15, 1.5, 4.7], l: [0, 1.4, 0.4], fov: 40, roll: -0.04 }, { p: [0, 1.45, 4.2], l: [0, 1.4, 0.4], roll: 0.02 }, { t }); return { scene: L.scene, warm: 0.06, tag: t < 60.36 ? ['RECEITA DA FAMÍLIA?', '#a8f050', 58.0] : ['COMENTA!', '#f6b730', 60.36] }; });
shot(60.8, (t) => hook(t - END));
shot(500, () => { // capa
  const L = manha(), T = teoIn(L.scene, 0.28, 0, 0.6, -0.1, 1.05); S.party.visible = true; teoRuim(20.1, { blink: 0.25, mouth: 'frown' }); surra(L.scene, 20.62, 0.28, 1.93, 0.62, 5, 1.35); const P = pinoIn(L.scene, -0.55, 0, 0.7, 0.4, 0.92); P.pose({ armL: LUPA, armR: REST }); P.expr({ mouth: 'o', brow: 0.9, look: [0.6, 0.4] });
  cam(0, { p: [0, 1.6, 4.9], l: [0, 1.62, 0.5], fov: 42 }, { p: [0, 1, 4], l: [0, 1, 0] }, { t: 3 }); return { scene: L.scene, bloom: 0.4 }; });
for (let i = 0; i < SHOTS.length; i++) { SHOTS[i].s = SHOTS[i].start; SHOTS[i].e = SHOTS[i + 1]?.start ?? 999; }

// ---------- etiqueta e mapa da investigação ----------
const ng = capCanvas.getContext('2d');
function drawTag([text, color, t0], t) {
  if (t < t0) return; const a = back(prog(t, t0, t0 + 0.22)); ng.save(); ng.font = '900 76px "Roboto Condensed"'; const w = ng.measureText(text).width + 96;
  ng.translate(W / 2, 1440); ng.scale(a, a); ng.fillStyle = 'rgba(10,14,40,0.88)'; ng.beginPath(); ng.roundRect(-w / 2, -56, w, 112, 56); ng.fill();
  ng.strokeStyle = color; ng.lineWidth = 8; ng.stroke(); ng.fillStyle = color; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillText(text, 0, 4); ng.restore();
}
const STOPS = [['RIM', 14.4], ['ESTÔMAGO', 22.5], ['FÍGADO', 28.5], ['SONO', 35.2], ['A CURA', 49.6]];
function drawMap(t) {
  if (t < 7.4 || t > 60.8) return; const a = easeOut(prog(t, 7.4, 7.8)) * (1 - prog(t, 60.55, 60.8)), y = 196, x0 = 170, x1 = 910, n = STOPS.length, X = (i) => lerp(x0, x1, i / (n - 1)); ng.save(); ng.globalAlpha = a; ng.fillStyle = 'rgba(10,14,40,0.72)'; ng.beginPath(); ng.roundRect(90, y - 52, 900, 134, 46); ng.fill();
  let q = 0; for (let i = 1; i < n; i++) q += prog(t, STOPS[i - 1][1], STOPS[i][1]); const px = lerp(x0, x1, q / (n - 1)); ng.lineCap = 'round'; ng.lineWidth = 12; ng.strokeStyle = 'rgba(255,255,255,0.28)'; ng.beginPath(); ng.moveTo(x0, y); ng.lineTo(x1, y); ng.stroke(); ng.strokeStyle = '#8aff5a'; ng.beginPath(); ng.moveTo(x0, y); ng.lineTo(px, y); ng.stroke();
  STOPS.forEach(([name, ts], i) => { const on = t >= ts, last = i === n - 1, x = X(i), s = 1 + 0.5 * pulse(t, ts + 0.1, 0.25) + (last && !on ? 0.1 * Math.sin(t * 6) : 0); ng.fillStyle = on ? (last ? '#38e07b' : '#8aff5a') : last ? '#f6b730' : '#5a6490'; ng.beginPath(); ng.arc(x, y, (last ? 27 : 19) * s, 0, 7); ng.fill(); ng.strokeStyle = '#ffffff'; ng.lineWidth = 5; ng.stroke();
    if (last) { ng.strokeStyle = ng.fillStyle = '#1a1430'; ng.lineWidth = 5; ng.beginPath(); if (!on) { ng.arc(x, y - 5, 8, PI, 0); ng.stroke(); ng.fillRect(x - 11, y - 5, 22, 17); } else { ng.moveTo(x - 11, y); ng.lineTo(x - 3, y + 9); ng.lineTo(x + 12, y - 9); ng.stroke(); } }
    ng.font = '900 29px "Roboto Condensed"'; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillStyle = on ? '#ffffff' : last ? '#f6b730' : '#aab4dc'; ng.fillText(name, x, y + 52); }); ng.restore();
}
export function renderAt(t) {
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) ?? SHOTS[SHOTS.length - 1], k = prog(t, sh.s, Math.min(sh.e, sh.s + 60));
  for (const P of [S.teo, S.pino]) { P.root.parent?.remove(P.root); P.root.visible = true; P.muscle(1); P.belly(0); }
  for (const o of S.props) { o.parent?.remove(o); o.visible = false; } S.lupa.visible = true; S.party.visible = false;
  for (const g of [S.st.cal.group, S.st.chart.group, S.st.bat.group, S.st.neuro.group, S.st.papers.group]) g.visible = false;
  S.cus.sign.visible = true; BILL.length = 0; const fx = sh.f(t, k) ?? {}; for (const o of BILL) o.quaternion.copy(camera.quaternion);
  frame(fx.scene, t, { bloom: 0.35, ...fx });
  if (location.search.includes('nocap')) return;
  drawCaption(CAPS.find((c) => t >= c.s && t < c.e), t, 'top'); drawMap(t); if (fx.tag) drawTag(fx.tag, t);
}
