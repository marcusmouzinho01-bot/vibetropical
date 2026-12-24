// EP. 11 (3D, Natal) — "Como o Papai Noel entrega tudo em uma noite só?" — com o Professor Pino, o Téo e o Papai Noel.
import { THREE, makePerson, frame, cam, drawCaption, capCanvas, camera, clamp, lerp, prog, ease, easeOut, back, rnd, v3, toon, glow, ball, box, at, walkPose, W, H } from './world.js';
import { studio, bigSign, glowText } from './gym.js';
import { roof, living, makeSanta, santaHat, cat, plate, sack, gift, puffs } from './natal.js';
import { team, space, ll, faceLon, pins, city, sky, fireball, clock, pocketWatch, plane, board, list, armchair, seesaw } from './voo.js';

let S, CAPS = [], WORDS = [];
const pulse = (t, a, d = 0.25) => Math.max(0, 1 - Math.abs(t - a) / d);
const flashAt = (t, a, d = 0.18, m = 0.5) => (t >= a && t < a + d ? (1 - (t - a) / d) * m : 0);
const autoBlink = (t, seed = 0) => { const p = (t + seed * 1.7) % 3.1; return p < 0.12 ? 1 - Math.abs(p - 0.06) / 0.06 : 0; };
function talk(t) { const w = WORDS.find((x) => t >= x.s && t < x.e + 0.04); if (!w) return 0; const u = (t - w.s) / Math.max(0.08, w.e - w.s); return 0.35 + 0.65 * Math.abs(Math.sin(u * Math.PI * Math.max(1, Math.round((w.e - w.s) / 0.16)))); }
const pop = (o, t, a, s = 1, d = 0.25) => { const k = back(prog(t, a, a + d)); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k) * s); };
const BILL = []; const face2cam = (o) => BILL.push(o);
function magic(n = 80) {
  const g = new THREE.Group(), cs = ['#ffd84a', '#ffffff', '#ff9ad0', '#8af0ff'].map((c) => glow(c, 1.05));
  for (let i = 0; i < n; i++) { const b = ball(0.008 + rnd(i) * 0.013, cs[i % 4], 6); b.castShadow = false; g.add(b); }
  // espiral de brilho em volta de um ponto; k = intensidade
  g.userData.set = (t, c, r = 0.5, h = 1.2, k = 1) => { g.visible = k > 0.01; g.children.forEach((b, i) => { const u = (t * 0.6 + rnd(i)) % 1, a = i * 2.4 + t * 4; const q = r * (0.5 + rnd(i + 3) * 0.7); b.position.set(c[0] + Math.cos(a) * q, c[1] + (u - 0.5) * h, c[2] + Math.sin(a) * q); b.scale.setScalar(Math.max(0.01, k * Math.sin(u * Math.PI) * 1.5)); }); };
  return g;
}

export async function init() {
  CAPS = await (await fetch('/ep11/legendas.json')).json();
  WORDS = await (await fetch('/ep11/palavras-brutas.json')).json();
  const tex = await new THREE.TextureLoader().loadAsync('/ep11/terra.png'); tex.anisotropy = 4; tex.wrapS = THREE.RepeatWrapping;
  S = { sp: space(tex), city: city(), sky: sky(), roof: roof(), liv: living(), st: studio() };
  S.noel = makeSanta(); S.st.scene.traverse((o) => { if (o.isMesh && o.position.z < -5.8 && o.geometry.parameters?.width === 3.6) o.visible = false; });
  S.teo = makePerson({ skin: '#c98a5a', shirt: '#f5b82e', pants: '#1f8f86', hair: '#2b1a12', sole: '#e05a47', bald: true });
  const nuca = new THREE.Mesh(new THREE.SphereGeometry(0.205 * 1.035, 32, 16, Math.PI, Math.PI, 0.3, 1.65), toon('#2b1a12')); S.teo.head.add(nuca);
  S.pino = makePerson({ skin: '#c98a5c', shirt: '#f5b82e', coat: '#e9e4da', pants: '#2f3550', shoe: '#5a3a28', sole: '#3a2418', hoodie: false, bald: true, puffs: '#e3e6ee', glasses: '#0f766e', mustache: true, pencil: true, headR: 0.225, tie: '#ef5a4c' });
  const hp = santaHat(0.225); hp.position.set(0.02, 0.225 * 0.68, -0.02); hp.rotation.set(-0.2, 0, -0.1); S.pino.head.add(hp);
  const ht = santaHat(0.205, 1.12); ht.position.set(0, 0.205 * 0.6, -0.015); ht.rotation.x = -0.2; S.teo.head.add(ht);
  S.team = team(2); S.fire = fireball(); S.team.add(S.fire); S.cat = cat(); S.magic = magic(); S.list = list(); S.plate = plate('rabanada'); S.chair = armchair();
  S.snowb = new THREE.Group(); for (let i = 0; i < 46; i++) { const b = ball(0.02 + rnd(i) * 0.04, toon('#eef3ff'), 8); S.snowb.add(b); }
  S.sweat = new THREE.Group(); S.noel.head.add(S.sweat); for (let i = 0; i < 8; i++) S.sweat.add(ball(0.02, toon('#9fe0ff'), 10));
  S.globe = space(tex).E; // globo de mesa para o estúdio
  S.watch = pocketWatch(0.17); S.c1 = clock(0.44, '#ff6b6b'); S.c2 = clock(0.44, '#47f0d0'); S.c3 = clock(0.5);
  S.bk1 = board([{ t: '200.000.000', size: 175, y: 190, color: '#ffe27a' }, { t: 'de casas', size: 100, y: 330, color: '#ffffff' }, { t: '÷ 1 noite = ?', size: 130, y: 510, color: '#ffffff' }]);
  S.bk2 = board([{ t: 'E = mc²', size: 260, color: '#ffe27a' }], 1.9, 0.8);
  S.sack = sack(1); S.saw = seesaw(); S.pl = new THREE.Group(); for (let i = 0; i < 24; i++) S.pl.add(plane(0.62));
  S.rab = box(0.13, 0.05, 0.08, toon('#c97a30'), 0.02); S.crumb = new THREE.Group(); for (let i = 0; i < 18; i++) S.crumb.add(ball(0.009 + rnd(i) * 0.008, toon('#e0a050'), 6));
  S.gifts = new THREE.Group(); [['#4aa8ff', '#ffffff'], ['#d8262f', '#ffd23a'], ['#8a5ad8', '#ffd23a'], ['#1f9e8f', '#ffffff'], ['#f5b82e', '#d8262f']].forEach(([a, b]) => S.gifts.add(gift(a, b, 0.28, 1)));
  S.pins = pins(S.sp.E, [[-23.5, -46.6], [-1.4, -48.5], [-8, -35], [-12.9, -38.5], [-30, -51.2], [-15.8, -47.9], [-3.1, -60], [-22.9, -43.2]]);
  const add = (k, o) => { S[k] = o; (S.tags ??= []).push(o); };
  add('qm', glowText('?', '#f6b730', 0.7, 0.7, 900)); add('t31', bigSign('31 HORAS', '#f6b730', 1.3, 0.42)); add('oeste', bigSign('← OESTE', '#47f0d0', 1.2, 0.36, null, 170));
  add('lento', bigSign('DEVAGAR', '#ff6b6b', 0.9, 0.3, null, 170)); add('rapido', bigSign('RÁPIDO', '#47f0d0', 0.9, 0.3, null, 170));
  S.props = [S.snowb, S.list, S.plate, S.chair, S.globe, S.watch, S.c1, S.c2, S.c3, S.bk1, S.bk2, S.sack, S.saw, S.pl, S.rab, S.crumb, S.gifts, S.cat, S.magic, S.team];
  S.globe.scale.setScalar(0.25);
}

// ---------- personagens ----------
function place(P, sc, x, y, z, ry = 0, s = 1) { sc.add(P.root); P.root.position.set(x, y, z); P.root.rotation.set(0, ry, 0); P.root.scale.setScalar(s); P.invis(0); return P; }
const noelIn = (sc, x, y, z, ry, s) => place(S.noel, sc, x, y, z, ry, s), pinoIn = (sc, x, y, z, ry, s) => place(S.pino, sc, x, y, z, ry, s), teoIn = (sc, x, y, z, ry, s) => place(S.teo, sc, x, y, z, ry, s);
const pinoTalk = (t, e = {}) => { const m = talk(t); S.pino.expr({ mouth: m > 0 ? 'open' : 'smile', mouthOpen: m * 0.75, mouthW: 0.9, brow: 0.3, blink: autoBlink(t, 2), ...e }); };
const REST = { armR: { fwd: 0.15, out: 0.55, bend: 0.35 }, armL: { fwd: 0.15, out: 0.55, bend: 0.35 } };
const wave = (t) => ({ fwd: 0.3, bend: 0.7, out: 2.45 + Math.sin(t * 10) * 0.25 });
const flail = (t, sp = 9) => ({ armR: { fwd: 0.4 + Math.sin(t * sp) * 0.5, out: 1.7 + Math.cos(t * sp) * 0.5, bend: 0.5 }, armL: { fwd: 0.4 + Math.cos(t * sp) * 0.5, out: 1.7 + Math.sin(t * sp + 1) * 0.5, bend: 0.5 } });
const kick = (t, sp = 8, a = 1) => ({ legL: { lift: (0.12 + 0.22 * Math.sin(t * sp)) * a, knee: (0.35 + 0.3 * Math.cos(t * sp)) * a }, legR: { lift: (0.12 - 0.22 * Math.sin(t * sp)) * a, knee: (0.35 - 0.3 * Math.cos(t * sp)) * a } });
const put = (o, sc, x, y, z, ry = 0, s = 1) => { sc.add(o); o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(s); return o; };
function sweat(t, k = 1) { S.sweat.visible = k > 0; S.sweat.children.forEach((d, i) => { const u = (t * (0.9 + rnd(i) * 0.6) + rnd(i + 3)) % 1, s = i % 2 ? 1 : -1; d.position.set(s * (0.2 + u * 0.18), 0.12 + Math.sin(u * 3) * 0.12 - u * 0.1, 0.12); d.scale.set(0.8, 1.3, 0.8).multiplyScalar(k * Math.min(1, (1 - u) * 3)); }); }
function snowBurst(sc, t, t0, c) { const u = t - t0; if (u < 0 || u > 1.1) return; sc.add(S.snowb); S.snowb.visible = true; S.snowb.children.forEach((b, i) => { const a = rnd(i) * 6.28, v = 0.7 + rnd(i + 2) * 1.5; b.position.set(c[0] + Math.cos(a) * (0.3 + v * u), c[1] + (1.4 + rnd(i + 5) * 1.6) * u - 3.6 * u * u, c[2] + Math.sin(a) * (0.3 + v * u)); b.scale.setScalar(Math.max(0.01, 1 - u * 0.8)); }); }
const tagAt = (o, sc, t, t0, x, y, z, s = 1) => { sc.add(o); pop(o, t, t0, s); o.position.set(x, y, z); face2cam(o); };
const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
const reins = { armR: { fwd: 1.15, out: 0.25, bend: 0.5 }, armL: { fwd: 1.15, out: 0.25, bend: 0.5 } };
// põe o trenó (com o Papai Noel) numa cena; devolve o grupo
function fly(sc, x, y, z, ry = 0, s = 1, t = 0, run = 1) { put(S.team, sc, x, y, z, ry, s); S.team.userData.run(t, run); S.fire.userData.set(t, 0); const N = S.noel; N.invis(0); S.team.userData.seat(N); N.pose({ ...reins, ...S.team.userData.SIT, bob: Math.sin(t * 9) * 0.015 }); N.expr({ mouth: 'grin', brow: 0.5, blink: autoBlink(t) }); return S.team; }
const _n = new THREE.Vector3();
function onGlobe(sp, a, b, s = 0.15, h = 0.16) { // trenó sobre o globo, de a para b ([lat, lon])
  sp.E.updateMatrixWorld(true); const p = sp.E.localToWorld(ll(a[0], a[1], 2 + h)), q = sp.E.localToWorld(ll(b[0], b[1], 2 + h)); S.team.position.copy(p); S.team.up.copy(_n.copy(p).normalize()); S.team.lookAt(q); S.team.scale.setScalar(s);
}
const setEarth = (lon, tilt = 0, br = 0, lit = 1) => { const E = S.sp.E; E.rotation.set(tilt, faceLon(lon), 0); E.position.set(0, 0, 0); E.userData.u.br.value = br; E.userData.u.lit.value = lit; S.sp.trail.visible = false; };
const SHOTS = []; const shot = (start, f, cap = 'top') => SHOTS.push({ start, f, cap });

// ===== A — gancho
shot(0, (t, k) => { // a Terra à noite e o trenó passando
  setEarth(-48 + t * 3, 0.2, 0, 1); S.sp.setSun(2.3, 0.1);
  const u = prog(t, 0, 2.38), T = fly(S.sp.scene, 0, 0, 0, 0, 0.3, t); T.position.set(lerp(1.1, -0.25, u), lerp(-0.75, 0.45, ease(u)), lerp(3.4, 2.75, u)); T.rotation.set(-0.35, -0.95, 0.12, 'YXZ');
  cam(k, { p: [0.15, 0.25, 7.6], l: [0, 0.35, 0], fov: 42, roll: 0.06 }, { p: [0, 0.3, 6.9], l: [0, 0.35, 0], roll: -0.02 }, { t, ease: easeOut });
  return { scene: S.sp.scene, flash: flashAt(t, 0, 0.2, 0.4), bloom: 0.45, tag: t > 0.95 ? [fmt(2e8 * easeOut(prog(t, 0.95, 1.7))) + ' DE CASAS', '#f6b730', 0.95] : null };
});
shot(2.38, (t, k) => { // sobrevoando a cidade, presentes caindo
  const C = S.city, z = lerp(-9, -1, prog(t, 2.38, 3.62)); const T = fly(C.scene, 0.1, 3.5, z, 0, 0.85, t); T.rotation.z = Math.sin(t * 3) * 0.06; C.visit((x, hz) => (z - hz) * 0.8 - Math.abs(x) * 0.2);
  C.gifts.visible = true; C.gifts.children.forEach((g, i) => { const u = ((t - 2.38) * 0.75 + rnd(i)) % 1; g.position.set((rnd(i + 3) - 0.5) * 3.4, 3.6 - u * u * 3.4, z - 1 - rnd(i + 6) * 4 - u); g.rotation.set(t * 3 + i, t * 2, 0); });
  cam(k, { p: [1.6, 5.2, 7.5], l: [0, 3.5, -5], fov: 46, roll: 0.06 }, { p: [0.9, 5.0, 9.5], l: [0, 3.9, 0], roll: -0.02 }, { t });
  return { scene: C.scene };
});
shot(3.62, (t, k) => { // lista gigante: como é que consegue?
  const R = S.roof, N = noelIn(R.scene, -0.15, 0, 0.75, 0.1); N.pose({ armR: { fwd: 2.5, out: 0.45, bend: 1.55 }, armL: { fwd: 1.2, out: 0.15, bend: 0.4 }, tilt: 0.14, nod: 0.18 }); N.expr({ mouth: 'frown', brow: 0.8, browTilt: -0.6, look: [0.4, 0.7] });
  put(S.list, R.scene, 0.26, 0, 1.28, 0.05); tagAt(S.qm, R.scene, t, 4.5, 0.55, 1.95, 0.8, 0.9);
  cam(k, { p: [0.4, 1.5, 5.8], l: [0.03, 1.35, 0.8], fov: 38, roll: -0.05 }, { p: [0.2, 1.45, 5.0], l: [0.03, 1.36, 0.8], roll: 0.03 }, { t });
  return { scene: R.scene };
});
// ===== B — Professor Pino
shot(5.48, (t, k) => {
  const St = S.st, u = back(prog(t, 5.48, 5.85)), P = pinoIn(St.scene, 0.0, lerp(-1.2, 0, clamp(u, 0, 1.12)), 0.5, 0); const d = ease(prog(t, 6.86, 7.2)); P.root.position.x = -0.5 * d; P.root.rotation.y = 0.35 * d;
  P.pose({ armR: d < 0.5 ? wave(t) : { fwd: 0.3, out: 0.3, bend: 0.8 }, armL: { fwd: lerp(0.3, 1.5, d), out: lerp(0.3, 0.9, d), bend: lerp(0.8, 0.1, d) }, tilt: Math.sin(t * 3) * 0.05 }); pinoTalk(t, { brow: 0.6 });
  put(S.bk1, St.scene, 0.47, 1.6, -0.6, -0.12); pop(S.bk1, t, 6.8, 0.62); snowBurst(St.scene, t, 5.5, [0, 0.4, 0.6]);
  cam(k, { p: [0.1, 1.5, 4.0], l: [0, 1.4, 0], fov: 40, roll: -0.05 }, { p: [0.12, 1.5, 4.9], l: [0.1, 1.42, 0], roll: 0.02 }, { t });
  return { scene: St.scene, flash: flashAt(t, 5.48, 0.12, 0.35) };
});
// ===== C — a noite dele é maior
shot(8.04, (t, k) => { // Pino e o globo
  const St = S.st, P = pinoIn(St.scene, -0.56, 0, 0.35, 0.4); P.pose({ armR: { fwd: 0.3, out: 0.25, bend: 0.8 }, armL: { fwd: 1.45, out: 0.35, bend: 0.5 }, turn: 0.1 }); pinoTalk(t, { look: [0.4, 0.1] });
  const g = put(S.globe, St.scene, 0.46, 1.15 + Math.sin(t * 2) * 0.02, 0.6, 0, 0.23 * clamp(back(prog(t, 8.1, 8.45)), 0.01, 1.2)); g.rotation.y = t * 0.7; g.userData.u.sun.value.set(1, 0.15, 0.1); g.userData.u.br.value = 0;
  cam(k, { p: [0.15, 1.45, 5.6], l: [0.02, 1.35, 0.4], fov: 40, roll: 0.04 }, { p: [0.05, 1.45, 4.9], l: [0.03, 1.36, 0.4], roll: -0.02 }, { t });
  return { scene: St.scene };
});
shot(10.48, (t, k) => { // a Terra gira e a noite anda
  setEarth(20 - (t - 10.48) * 34, 0.15); S.sp.setSun(1.55, 0.12);
  cam(k, { p: [0.2, 0.5, 8.2], l: [0, 0.35, 0], fov: 42, roll: -0.04 }, { p: [-0.1, 0.3, 7.3], l: [0, 0.35, 0], roll: 0.04 }, { t });
  return { scene: S.sp.scene, bloom: 0.45, tag: ['DIA E NOITE', '#47f0d0', 11.5] };
});
shot(13.22, (t, k) => { // voando pro oeste, fugindo do Sol
  const w = t - 13.22; setEarth(-10 - w * 30, 0.12); S.sp.setSun(1.95 - 0.1 * Math.sin(w * 2), 0.12); const T = fly(S.sp.scene, 0, 0, 0, 0, 0.26, t); T.position.set(0.3, 0.35 + Math.sin(t * 2.4) * 0.04, 2.45); T.rotation.set(0.12, -Math.PI / 2 + 0.3, 0, 'YXZ');
  tagAt(S.oeste, S.sp.scene, t, 13.6, -0.3, 0.95, 2.5, 0.55);
  cam(k, { p: [0.4, 0.75, 6.8], l: [0.02, 0.5, 1.2], fov: 42, roll: 0.05 }, { p: [-0.1, 0.6, 6.0], l: [0, 0.5, 1.2], roll: -0.03 }, { t });
  return { scene: S.sp.scene, bloom: 0.45 };
});
shot(16.34, (t, k) => { // 31 horas!
  const R = S.roof, N = noelIn(R.scene, 0, 0, 0.75, 0); N.pose({ armR: { fwd: 0.4, out: 2.2, bend: 0.4 }, armL: { fwd: 0.4, out: 2.2, bend: 0.4 }, bob: Math.abs(Math.sin(t * 8)) * 0.07 }); N.tum(1, Math.sin(t * 16) * 0.6); N.expr({ mouth: 'grin', brow: 0.8 });
  tagAt(S.t31, R.scene, t, 16.4, 0, 0.62, 1.4, 0.95); 
  cam(k, { p: [0.2, 1.4, 5.3], l: [0, 1.42, 0.7], fov: 40, roll: -0.05 }, { p: [0, 1.45, 4.6], l: [0, 1.42, 0.7], roll: 0.02 }, { t, ease: easeOut });
  return { scene: R.scene, flash: flashAt(t, 16.34, 0.15, 0.4) };
});
// ===== D — 1.800 casas por segundo
shot(17.8, (t, k) => { // disparado entre as casas
  const C = S.city, u = prog(t, 17.8, 21.2), z = lerp(-34, 24, u); const T = fly(C.scene, Math.sin(t * 3.4) * 0.25, 1.35 + Math.sin(t * 5) * 0.1, z, 0, 0.8, t, 1.2); T.rotation.z = Math.cos(t * 3.4) * 0.16; S.noel.expr({ mouth: 'open', mouthOpen: 0.7, brow: 0.8 }); C.visit((x, hz) => (z - hz) * 0.7 - Math.abs(x) * 0.12); C.sun.position.set(-5, 10, z + 7); C.sun.target.position.set(0, 0, z);
  cam(k, { p: [1.3, 2.5, z + 9.4], l: [0, 1.95, z + 1], fov: 50, roll: 0.07 }, { p: [-0.9, 3.1, z + 8.4], l: [0, 2.05, z + 1], roll: -0.05 }, { t, shake: 0.01 });
  return { scene: C.scene, ca: 0.005, tag: t > 18.7 ? [fmt(1800 * easeOut(prog(t, 18.7, 19.6))) + ' POR SEGUNDO', '#f6b730', 18.7] : null };
});
shot(21.2, (t, k) => { // você piscou?
  const L = S.liv, T = teoIn(L.scene, 0, 0, 0.6, 0); const b = Math.max(pulse(t, 21.62, 0.16), pulse(t, 21.95, 0.12)); T.pose({ armR: { fwd: 0.2, out: 0.2, bend: 0.3 }, armL: { fwd: 0.2, out: 0.2, bend: 0.3 }, tilt: 0.08 }); T.expr({ mouth: 'o', brow: 0.8, eyeScale: 1.2, blink: Math.min(1, b * 1.6) });
  cam(k, { p: [0.1, 1.52, 3.0], l: [0, 1.55, 0.6], fov: 34, roll: 0.03 }, { p: [0, 1.5, 2.4], l: [0, 1.53, 0.6], roll: -0.02 }, { t });
  return { scene: L.scene, warm: 0.08 };
});
shot(22.26, (t, k) => { // um rastro de casas acesas
  const C = S.city, u = ease(prog(t, 22.3, 23.4)); const z = lerp(-22, 6, u); const T = fly(C.scene, 0, 2.4, z, 0, 1.7, t); C.visit((x, hz) => (z - hz) * 0.7 - Math.abs(x) * 0.15); C.sun.position.set(-5, 10, 4); C.sun.target.position.set(0, 0, -3);
  cam(k, { p: [3, 13, 17], l: [0, 1, -3], fov: 48, roll: -0.06 }, { p: [-1, 15, 18], l: [0, 1, -4], roll: 0.03 }, { t });
  return { scene: C.scene, bloom: 0.45, tag: t > 22.8 ? ['+' + fmt(358 * easeOut(prog(t, 22.8, 23.3))) + ' CASAS', '#46e07a', 22.8] : null };
});
// ===== E — velocidade
shot(24.22, (t, k) => { // e a velocidade?
  const St = S.st, P = pinoIn(St.scene, 0, 0, 0.6, 0); P.pose({ armR: { fwd: 1.5, out: 0.3, bend: 1.3 }, armL: { fwd: 1.5, out: 0.3, bend: 1.3 }, lean: 0.12 }); pinoTalk(t, { brow: 0.9 });
  cam(k, { p: [-0.25, 1.5, 3.5], l: [0, 1.5, 0.6], fov: 38, roll: -0.05 }, { p: [0, 1.5, 3.1], l: [0, 1.5, 0.6] }, { t }); return { scene: St.scene };
});
const PATH = (u) => [lerp(5, -33, u), lerp(-61, -52.5, u) + Math.sin(u * Math.PI) * 4];
shot(24.84, (t, k) => { // cruza o Brasil de ponta a ponta
  const u = prog(t, 25.2, 27.6); setEarth(-53, -0.1, prog(t, 24.9, 25.2), 0.8); S.sp.setSun(2.6, 0.1); fly(S.sp.scene, 0, 0, 0, 0, 0.15, t); onGlobe(S.sp, PATH(u), PATH(u + 0.02), 0.13, 0.1);
  S.sp.trail.visible = true; S.sp.trail.children.forEach((b, i) => { const q = i / 90; b.visible = q < u; b.position.copy(ll(...PATH(q), 2.07)); });
  cam(k, { p: [0.2, -0.1, 5.8], l: [0, -0.15, 1.5], fov: 40, roll: 0.05 }, { p: [0, -0.35, 5.1], l: [0, -0.3, 1.5], roll: -0.02 }, { t });
  return { scene: S.sp.scene, bloom: 0.45, tag: t > 25.2 ? [(5 * u).toFixed(1).replace('.', ',') + ' SEGUNDOS', '#f6b730', 25.2] : null };
});
shot(28.0, (t, k) => { // o ar esquenta → bola de fogo
  const Y = S.sky, h = prog(t, 28.6, 30.4), f = ease(prog(t, 30.3, 30.75)); Y.set(t, 1.4, -0.9); fly(Y.scene, 1.1, 0.1 + Math.sin(t * 3) * 0.05, 0, -0.9, 0.82, t, 1.3); S.team.rotation.z = Math.sin(t * 17) * 0.03 * h; S.fire.userData.set(t, Math.max(h * 0.4, f)); sweat(t, h);
  S.noel.pose({ ...(f > 0.3 ? flail(t, 14) : reins), ...S.team.userData.SIT }); S.noel.expr(f > 0.3 ? { mouth: 'scream', brow: 1, browTilt: -0.7, eyeScale: 1.2 } : { mouth: h > 0.3 ? 'o' : 'grin', brow: 0.7, browTilt: -0.5 * h });
  const c = prog(t, 28.0, 31.66); cam(c, { p: [0.5, 2.0, 10.4], l: [-0.1, 1.35, 0.5], fov: 44, roll: -0.05 }, { p: [0.1, 2.3, 9.0], l: [0.0, 1.4, 0.5], roll: 0.05 }, { t, shake: 0.006 + f * 0.02 });
  return { scene: Y.scene, bloom: 0.4, warm: h * 0.15, tint: h * 0.1 + f * 0.06, tintColor: '#ff5020', flash: flashAt(t, 30.7, 0.18, 0.55), tag: t > 28.75 && t < 30.3 ? ['AR SUPERQUENTE', '#ff6b4a', 28.75] : null };
});
// ===== F — o saco
shot(31.66, (t, k) => { // Noel empurra o saco gigante
  const St = S.st, p = Math.abs(Math.sin(t * 6)), d = back(prog(t, 31.66, 31.95)); put(S.sack, St.scene, 0.42, lerp(3, 0, clamp(d, 0, 1.03)), -0.5, -0.3, 2.35); S.sack.scale.x *= 1 + p * 0.02; const N = noelIn(St.scene, -0.62, 0, 0.55, 1.15); N.pose({ armR: { fwd: 1.55, out: 0.15, bend: 0.4 - p * 0.2 }, armL: { fwd: 1.55, out: 0.15, bend: 0.4 - p * 0.2 }, lean: 0.3 + p * 0.08, legL: { lift: 0.45, knee: 0.5 }, legR: { lift: -0.5 } }); N.expr({ mouth: 'frown', brow: 0.7, browTilt: -0.8, blink: p * 0.6 }); sweat(t);
  cam(k, { p: [-0.35, 1.5, 6.2], l: [0, 1.38, 0], fov: 40, roll: 0.05 }, { p: [0.1, 1.5, 5.6], l: [0.03, 1.38, 0], roll: -0.02 }, { t, shake: 0.004 + 0.03 * pulse(t, 31.95, 0.3) });
  return { scene: St.scene, tag: ['200 MIL TONELADAS', '#ff8f6b', 33.3] };
});
shot(34.02, (t, k) => { // gangorra: saco × 500 aviões
  const St = S.st, sw = put(S.saw, St.scene, 0, 0, 0), u = prog(t, 34.3, 35.5); sw.userData.beam.rotation.z = lerp(0.2, 0, easeOut(prog(t, 34.5, 35.6))) + Math.sin(t * 9) * 0.015; const a = sw.userData.beam.rotation.z; put(S.sack, St.scene, -0.66, 0.56 - Math.sin(a) * 0.66, 0, 0.2, 0.98); S.sack.rotation.z = a;
  put(S.pl, St.scene, 0.68, 0.62 + Math.sin(a) * 0.68, 0); S.pl.rotation.z = a; S.pl.children.forEach((p, i) => { const r = Math.floor(i / 3), q = clamp((u * 1.15 - i / 24 * 0.9) / 0.15); p.visible = q > 0; p.position.set((i % 3 - 1) * 0.17 + (rnd(i) - 0.5) * 0.06, 0.02 + r * 0.115 + (1 - q) * (1 - q) * 1.8, (i % 3 - 1) * 0.14); p.rotation.set(0, (r % 2 ? 0.4 : -0.35) + (i % 2 ? Math.PI : 0), (rnd(i + 4) - 0.5) * 0.12); });
  cam(k, { p: [0.4, 1.5, 7.0], l: [0, 1.2, 0], fov: 40, roll: -0.04 }, { p: [0.05, 1.4, 6.3], l: [0, 1.15, 0], roll: 0.02 }, { t });
  return { scene: St.scene, tag: t > 34.85 ? [fmt(500 * easeOut(prog(t, 34.85, 35.4))) + ' AVIÕES', '#f6b730', 34.85] : null };
});
// ===== G — o segredo
shot(36.12, (t, k) => {
  const L = S.liv, P = pinoIn(L.scene, 0.05, 0, 0.55, 0.05); P.pose({ armR: { fwd: 1.9, out: 0.25, bend: 1.5 }, armL: { fwd: 0.3, out: 0.25, bend: 0.8 }, lean: 0.12, tilt: 0.08 }); pinoTalk(t, { brow: 0.7, browTilt: 0.3, look: [t % 1.6 < 0.8 ? -0.5 : 0.5, 0] });
  cam(k, { p: [0.45, 1.5, 3.7], l: [0.02, 1.45, 0.5], fov: 38, roll: 0.04 }, { p: [0.12, 1.55, 3.0], l: [0.02, 1.5, 0.5], roll: -0.02 }, { t }); return { scene: L.scene, vig: 0.6 };
});
shot(38.42, (t, k) => { // Einstein: dois relógios, dois ritmos
  const St = S.st, P = pinoIn(St.scene, 0, 0, 0.1, 0); P.pose({ armR: { fwd: 0.5, out: 1.15, bend: 0.5 }, armL: { fwd: 0.5, out: 1.15, bend: 0.5 } }); pinoTalk(t, { look: [t % 1.4 < 0.7 ? -0.7 : 0.7, 0.1] }); put(S.bk2, St.scene, 0, 2.42, -1.3, 0);
  const w = t - 38.42; for (const [c, x, sp, g, t0] of [[S.c1, -0.52, 0.12, S.lento, 39.3], [S.c2, 0.52, 4.5, S.rapido, 39.5]]) { St.scene.add(c); pop(c, t, t0 - 0.35, 0.72); c.position.set(x, 1.02 + Math.sin(t * 3 + x) * 0.015, 0.75); c.rotation.set(0, -x * 0.2, 0); c.userData.set(10.1 + w * sp * 0.6, w * sp * 14); tagAt(g, St.scene, t, t0, x, 0.55, 0.95, 0.6); }
  cam(k, { p: [0.25, 1.5, 5.9], l: [0, 1.4, 0.2], fov: 40, roll: -0.04 }, { p: [0, 1.5, 5.3], l: [0, 1.38, 0.2], roll: 0.02 }, { t });
  return { scene: St.scene };
});
shot(41.44, (t, k) => { // relógio mágico
  const R = S.roof, N = noelIn(R.scene, 0, 0, 0.75, 0); N.pose({ armR: { fwd: 0.2, out: 0.5, bend: 0.5 }, armL: { fwd: 1.45, out: -0.15, bend: 0.9 }, nod: 0.05 }); N.expr({ mouth: 'smirk', brow: 0.6, browTilt: 0.4, look: [0.2, 0.4], blink: autoBlink(t) });
  put(S.watch, R.scene, 0.2, 1.12 + Math.sin(t * 3) * 0.015, 1.42, 0, 1.15); S.watch.userData.set(lerp(11, 12, prog(t, 41.5, 42.9)), t * 30); R.scene.add(S.magic); S.magic.userData.set(t, [0.15, 1.2, 1.3], 0.5, 1.3, prog(t, 41.7, 42.1) * 1.2);
  cam(k, { p: [0.4, 1.45, 4.3], l: [0.05, 1.42, 0.8], fov: 38, roll: 0.05 }, { p: [0.1, 1.42, 3.6], l: [0.05, 1.42, 0.8], roll: -0.02 }, { t });
  return { scene: R.scene, bloom: 0.5, flash: flashAt(t, 42.95, 0.17, 0.0) + prog(t, 42.98, 43.12) * 0.5 };
});
// ----- a sala congelada no tempo
const FT = 43.9; // instante congelado
function frozen(live = 0) { // Téo no meio do pulo, presentes e gato no ar
  const L = S.liv, f = FT + live, T = teoIn(L.scene, 0.62, 0.32, -0.15, -0.35, 0.95); T.pose({ armR: { fwd: 0.4, out: 2.4, bend: 0.3 }, armL: { fwd: 0.4, out: 2.1, bend: 0.5 }, legL: { lift: 0.7, knee: 1.3 }, legR: { lift: -0.2, knee: 1.1 } }); T.expr({ mouth: 'grin', brow: 0.9 });
  const c = put(S.cat, L.scene, -0.85, 0.42, -0.3, 0.7, 1.05); c.userData.set(1.1, 1); c.rotation.x = -0.4; return { L, T };
}
shot(43.12, (t, k) => { // pra gente: um segundo
  const { L, T } = frozen(); const q = Math.min(t, FT) - 43.12; T.root.position.y = 0.32 * easeOut(prog(q, 0, 0.5)); T.root.position.x = 0.5; S.cat.position.y = 0.42 * easeOut(prog(q, 0.1, 0.6)); S.cat.position.x = -0.55; const z = prog(t, FT - 0.1, FT + 0.15);
  L.scene.add(S.c3); S.c3.visible = true; S.c3.position.set(-0.25, 1.95, 0.0); S.c3.scale.setScalar(0.66); S.c3.userData.set(12, prog(t, 43.2, 44.6));
  cam(k, { p: [0.3, 1.4, 5.7], l: [0, 1.3, 0], fov: 42, roll: -0.04 }, { p: [-0.1, 1.4, 5.1], l: [0, 1.28, 0], roll: 0.03 }, { t });
  return { scene: L.scene, ft: Math.min(t, FT), sat: 1.08 - z * 0.75, tint: z * 0.12, tintColor: '#6090ff', flash: flashAt(t, 43.12, 0.15, 0.5) + flashAt(t, FT, 0.12, 0.25), tag: ['1 SEGUNDO', '#8fc4ff', 43.95] };
});
shot(45.3, (t, k) => { // pra ele: passeia pela sala parada
  const { L } = frozen(), u = prog(t, 45.3, 47.18); const N = noelIn(L.scene, lerp(-0.95, 0.12, u), 0, 0.85, u < 0.8 ? 1.2 : lerp(1.2, 0.1, ease(prog(u, 0.8, 0.95)))); N.pose({ ...walkPose(t * 1.7, 0.75), armL: { fwd: 1.2, out: 0.2, bend: 0.9 }, armR: { fwd: 1.2, out: 0.2, bend: 0.9 } }); N.expr({ mouth: 'smile', brow: 0.4, blink: autoBlink(t) }); N.spine.add(S.gifts); S.gifts.visible = true; S.gifts.position.set(0, 0.18, 0.42); S.gifts.children.forEach((g, i) => { g.visible = i < 3; g.position.set((i % 2 ? 0.02 : -0.02), i * 0.2 - 0.1, 0); g.scale.setScalar(0.24 - i * 0.03); });
  L.scene.add(S.c3); S.c3.visible = true; S.c3.position.set(-0.15, 2.1, -0.3); S.c3.scale.setScalar(0.66); S.c3.userData.set(12 + u * 7, t * 120); L.scene.add(S.magic); S.magic.userData.set(t, [N.root.position.x, 1.0, 0.85], 0.75, 1.9, 0.7);
  cam(k, { p: [-0.35, 1.45, 6.0], l: [-0.1, 1.3, 0], fov: 42, roll: 0.04 }, { p: [0.1, 1.45, 5.4], l: [0, 1.3, 0], roll: -0.02 }, { t });
  return { scene: L.scene, ft: FT, warm: 0.08, bloom: 0.42, tag: ['A NOITE INTEIRA', '#f6b730', 46.42] };
});
shot(47.18, (t, k) => { // rabanada na poltrona
  const { L, T } = frozen(); T.root.position.set(0.72, 0.32, -0.75); S.cat.position.set(-0.8, 0.42, -0.55); put(S.chair, L.scene, 0, 0, 0.35, 0.1, 1.05);
  const N = noelIn(L.scene, 0, -0.26, 0.52, 0.1); const m = t > 48.1 ? Math.abs(Math.sin((t - 48.1) * 9)) : 0, bite = pulse(t, 48.12, 0.22) + pulse(t, 48.75, 0.2); N.pose({ legL: { lift: 1.45, knee: 1.4 }, legR: { lift: 1.45, knee: 1.4 }, armR: { fwd: lerp(1.05, 1.75, Math.min(1, bite)), out: 0.05, bend: lerp(1.5, 1.75, Math.min(1, bite)) }, armL: { fwd: 0.9, out: 0.15, bend: 0.75 }, lean: -0.08, nod: bite * 0.12 }); N.tum(1, m * 0.3); N.expr({ mouth: t > 48.1 ? 'open' : 'grin', mouthOpen: 0.25 + m * 0.4, brow: 0.6, blink: t > 48.9 ? 1 : 0 });
  N.L.hand.add(S.plate); S.plate.visible = true; S.plate.position.set(-0.05, -0.05, 0.1); S.plate.scale.setScalar(0.62); N.root.updateMatrixWorld(true); const q = new THREE.Quaternion(); N.L.hand.getWorldQuaternion(q); S.plate.quaternion.copy(q.invert());
  N.R.hand.add(S.rab); S.rab.visible = true; S.rab.position.set(0, -0.05, 0.05); S.rab.rotation.set(0.6, 0, 0);
  L.scene.add(S.crumb); S.crumb.visible = t > 48.1; S.crumb.children.forEach((b, i) => { const v = (t * 1.6 + rnd(i)) % 1; b.position.set((rnd(i + 2) - 0.5) * 0.24, 1.25 - v * v * 0.5, 0.95 + rnd(i + 5) * 0.12); });
  cam(k, { p: [0.4, 1.3, 4.6], l: [0, 1.12, 0.4], fov: 40, roll: -0.04 }, { p: [0.05, 1.3, 4.0], l: [0, 1.12, 0.4], roll: 0.02 }, { t });
  return { scene: L.scene, ft: FT, warm: 0.08 };
});
// ===== H — Feliz Natal + CTA
const trio = (t, L, z = 0.2) => { const P = pinoIn(L.scene, -0.72, 0, z + 0.25, 0.18), N = noelIn(L.scene, 0, 0, z - 0.25, 0), T = teoIn(L.scene, 0.74, 0, z + 0.25, -0.18); return { P, N, T }; };
shot(49.28, (t, k) => {
  const L = S.liv, { P, N, T } = trio(t, L), b = Math.abs(Math.sin(t * 7)) * 0.07; P.pose({ armR: wave(t), armL: { fwd: 0.2, out: 0.2, bend: 0.4 }, bob: b }); pinoTalk(t, { brow: 0.7 }); N.pose({ armR: { fwd: 0.3, out: 2.3 }, armL: { fwd: 0.3, out: 2.3 }, bob: b * 0.6 }); N.tum(1, Math.sin(t * 15) * 0.7); N.expr({ mouth: 'grin', brow: 0.7 }); T.pose({ armL: wave(t + 0.1), armR: { fwd: 0.2, out: 0.2, bend: 0.4 }, bob: Math.abs(Math.cos(t * 7)) * 0.09 }); T.expr({ mouth: 'grin', brow: 0.7 });
  L.scene.add(S.magic); S.magic.userData.set(t, [0, 1.6, 0.3], 1.4, 2.4, 1.2);
  cam(k, { p: [0, 1.55, 6.8], l: [0, 1.4, 0], fov: 42, roll: 0.03 }, { p: [0, 1.5, 6.0], l: [0, 1.4, 0], roll: -0.02 }, { t });
  return { scene: L.scene, bloom: 0.5, flash: flashAt(t, 49.28, 0.15, 0.4), warm: 0.1 };
});
shot(50.68, (t, k) => { // em que cidade? alfinetes no mapa
  setEarth(-52 + Math.sin(t) * 1.5, -0.1, 1, 0.6); S.sp.setSun(2.6, 0.1); S.pins.forEach((p, i) => { pop(p, t, 50.8 + i * 0.13, 1.35, 0.2); });
  cam(k, { p: [0.1, -0.35, 6.1], l: [0, -0.2, 1.5], fov: 38, roll: -0.04 }, { p: [0, -0.4, 5.4], l: [0, -0.24, 1.5], roll: 0.02 }, { t });
  return { scene: S.sp.scene, bloom: 0.4, tag: ['QUAL É A SUA CIDADE?', '#f6b730', 51.3] };
});
shot(52.3, (t, k) => { // CTA no telhado; o trenó decola passando pela Lua
  const R = S.roof; R.sl.visible = R.rd.visible = false; const P = pinoIn(R.scene, -0.5, 0, 0.95, 0.12), T = teoIn(R.scene, 0.52, 0, 0.9, -0.12); P.pose({ armR: t < 54.6 ? { fwd: 1.4, out: 0.2, bend: 0.5 + Math.sin(t * 7) * 0.2 } : wave(t), armL: { fwd: 0.2, out: 0.25, bend: 0.5 }, turn: 0.05 }); pinoTalk(t, { brow: 0.6 }); T.pose({ armL: wave(t), armR: { fwd: 0.2, out: 0.2, bend: 0.4 } }); T.expr({ mouth: 'grin', brow: 0.7, blink: autoBlink(t) });
  const u = prog(t, 53.3, 57.3); if (u > 0) { const G2 = fly(R.scene, lerp(3.6, -2.6, u), 2.75 + Math.sin(u * Math.PI) * 0.95, -4.2, -Math.PI / 2 + 0.35, 0.62, t); G2.rotation.x = 0; const ho = t > 54.9 ? Math.abs(Math.sin((t - 54.9) * 7.5)) : 0; S.noel.expr({ mouth: ho > 0.15 ? 'open' : 'grin', mouthOpen: 0.4 + ho * 0.6, brow: 0.7 }); S.noel.pose({ armR: { fwd: 1.15, out: 0.25, bend: 0.5 }, armL: wave(t), ...S.team.userData.SIT }); R.scene.add(S.magic); S.magic.userData.set(t, [G2.position.x + 1.0, G2.position.y + 0.3, -4.2], 0.8, 0.9, 1.6); }
  cam(prog(t, 52.3, 57.2), { p: [0.1, 1.4, 5.6], l: [0, 1.5, 0.6], fov: 42 }, { p: [0, 1.35, 6.5], l: [0, 1.95, 0], fov: 46 }, { t });
  return { scene: R.scene, bloom: 0.45, fade: prog(t, 57.0, 57.5), tag: ['FELIZ NATAL!', '#f6b730', 55.1] };
});
shot(500, (t) => { // capa
  setEarth(-72, 0.1, 1, 1); S.sp.E.position.set(0, -0.9, -1.2); S.sp.setSun(2.0, 0.1); const T = fly(S.sp.scene, 0.55, 0.25, 1.35, -0.75, 0.62, 3.1); T.rotation.set(-0.1, -0.62, 0.05, 'YXZ'); S.noel.pose({ ...S.team.userData.SIT, armR: { fwd: 0.4, out: 2.1, bend: 0.5 }, armL: { fwd: 1.1, out: 0.3, bend: 0.6 } }); S.noel.expr({ mouth: 'open', mouthOpen: 0.9, brow: 0.9, eyeScale: 1.1 });
  cam(0, { p: [0, 0.9, 7.2], l: [0, 0.55, 0], fov: 42 }, { p: [0, 0.9, 7.2], l: [0, 0.5, 0] }, { t: 3 }); const P = pinoIn(S.sp.scene, -0.62, -1.95, 2.6, 0.3, 0.95); P.pose({ armL: { fwd: 0.6, out: 2.3, bend: 0.3 }, armR: { fwd: 0.3, out: 0.4, bend: 0.8 }, nod: -0.2 }); P.expr({ mouth: 'open', mouthOpen: 0.8, brow: 0.8, look: [0.5, -0.8] }); return { scene: S.sp.scene, bloom: 0.4 };
});
for (let i = 0; i < SHOTS.length; i++) { SHOTS[i].s = SHOTS[i].start; SHOTS[i].e = SHOTS[i + 1]?.start ?? 999; }

// ---------- nota de rodapé e etiqueta ----------
const ng = capCanvas.getContext('2d');
function drawNote(text) {
  if (!text) return; ng.save(); ng.font = '700 42px "Roboto Condensed"'; const w = ng.measureText(text).width + 64;
  ng.fillStyle = 'rgba(10,14,40,0.88)'; ng.beginPath(); ng.roundRect((W - w) / 2, 1560, w, 68, 34); ng.fill();
  ng.strokeStyle = '#ff6b6b'; ng.lineWidth = 3; ng.stroke(); ng.fillStyle = '#ffffff'; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillText(text, W / 2, 1595); ng.restore();
}
function drawTag([text, color, t0], t) {
  if (t < t0) return; const a = back(prog(t, t0, t0 + 0.22)); ng.save(); ng.font = '900 76px "Roboto Condensed"'; const w = ng.measureText(text).width + 96;
  ng.translate(W / 2, 1440); ng.scale(a, a); ng.fillStyle = 'rgba(10,14,40,0.88)'; ng.beginPath(); ng.roundRect(-w / 2, -56, w, 112, 56); ng.fill();
  ng.strokeStyle = color; ng.lineWidth = 8; ng.stroke(); ng.fillStyle = color; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillText(text, 0, 4); ng.restore();
}
// ---------- quadro ----------
export function renderAt(t) {
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) ?? SHOTS[SHOTS.length - 1], k = prog(t, sh.s, Math.min(sh.e, sh.s + 60));
  for (const P of [S.teo, S.pino, S.noel]) { P.root.parent?.remove(P.root); P.root.rotation.set(0, 0, 0); P.root.scale.setScalar(1); P.root.visible = true; P.muscle(1); P.belly(0); }
  S.noel.tum(1); S.sweat.visible = false; for (const o of S.props) { o.parent?.remove(o); o.visible = false; } for (const o of [...S.tags, ...S.pins]) o.visible = false;
  for (const g of [S.st.cal.group, S.st.chart.group, S.st.bat.group, S.st.neuro.group, S.st.papers.group]) g.visible = false;
  S.gifts.children.forEach((g) => (g.visible = true)); S.team.up.set(0, 1, 0); S.city.gifts.visible = false; S.roof.sl.visible = S.roof.rd.visible = true; S.liv.fire.userData.k = 0.85; S.liv.steam.visible = false;
  BILL.length = 0; const fx = sh.f(t, k) ?? {};
  for (const o of BILL) o.quaternion.copy(camera.quaternion);
  frame(fx.scene, fx.ft ?? t, { bloom: 0.35, ...fx });
  if (location.search.includes('nocap')) return;
  drawCaption(CAPS.find((c) => t >= c.s && t < c.e), t, fx.cap ?? sh.cap);
  drawNote(fx.note); if (fx.tag) drawTag(fx.tag, t);
}
