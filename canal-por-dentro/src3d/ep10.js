// EP. 10 (3D, Natal) — "Como o Papai Noel vai entrar pela chaminé?" — com o Professor Pino, o Téo e o Papai Noel.
import { THREE, makePerson, frame, cam, drawCaption, capCanvas, camera, clamp, lerp, prog, ease, easeOut, back, rnd, v3, toon, glow, ball, box, at, walkPose, W, H } from './world.js';
import { studio, bedroom, bigSign, glowText } from './gym.js';
import { dizzyStars } from './fat.js';
import { roof, cutaway, living, brasil, makeSanta, santaHat, cat, book, shoulders, plate, bucket, goldKey, sack, gift, puffs, brick, RIM, TOP } from './natal.js';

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
  CAPS = await (await fetch('/ep10/legendas.json')).json();
  WORDS = await (await fetch('/ep10/palavras-brutas.json')).json();
  S = { roof: roof(), cut: cutaway(), liv: living(), br: brasil(), st: studio(), bed: bedroom() };
  S.noel = makeSanta();
  S.teo = makePerson({ skin: '#c98a5a', shirt: '#f5b82e', pants: '#1f8f86', hair: '#2b1a12', sole: '#e05a47', bald: true });
  const nuca = new THREE.Mesh(new THREE.SphereGeometry(0.205 * 1.035, 32, 16, Math.PI, Math.PI, 0.3, 1.65), toon('#2b1a12')); S.teo.head.add(nuca);
  S.pino = makePerson({ skin: '#c98a5c', shirt: '#f5b82e', coat: '#e9e4da', pants: '#2f3550', shoe: '#5a3a28', sole: '#3a2418', hoodie: false, bald: true, puffs: '#e3e6ee', glasses: '#0f766e', mustache: true, pencil: true, headR: 0.225, tie: '#ef5a4c' });
  const hp = santaHat(0.225); hp.position.set(0.02, 0.225 * 0.68, -0.02); hp.rotation.set(-0.2, 0, -0.1); S.pino.head.add(hp);
  const ht = santaHat(0.205, 1.12); ht.position.set(0, 0.205 * 0.6, -0.015); ht.rotation.x = -0.2; S.teo.head.add(ht);
  S.cat = cat(); S.cat2 = null; S.magic = magic(); S.stars = dizzyStars(6); S.key = goldKey(1.1); S.sack = sack(0.9);
  S.smoke = puffs(34, '#5c5866', 0.75); S.burst = puffs(1, '#fff', 0);
  S.snowb = new THREE.Group(); for (let i = 0; i < 46; i++) { const b = ball(0.02 + rnd(i) * 0.04, toon('#eef3ff'), 8); S.snowb.add(b); }
  S.sweat = new THREE.Group(); S.noel.head.add(S.sweat); for (let i = 0; i < 8; i++) S.sweat.add(ball(0.02, toon('#9fe0ff'), 10));
  const add = (k, o) => { S[k] = o; (S.tags ??= []).push(o); };
  add('s30', bigSign('30 cm', '#47f0d0', 1.0, 0.36)); add('s60', bigSign('60 cm', '#ff6b6b', 1.0, 0.36)); add('qm', glowText('?', '#f6b730', 0.7, 0.7, 900));
  add('t1', bigSign('TESTE 1', '#f6b730', 1.2, 0.42)); add('t2', bigSign('TESTE 2', '#f6b730', 1.2, 0.42)); add('x', glowText('X', '#ff4d5e', 0.9, 0.9, 900));
  add('solta', bigSign('SOLTA', '#46e07a', 0.95, 0.34)); add('presa', bigSign('PRESA', '#ff6b6b', 0.95, 0.34)); add('clav', bigSign('CLAVÍCULA', '#ffffff', 1.1, 0.32, null, 150));
  add('ouq', glowText('OU', '#f6b730', 0.5, 0.3, 480)); add('bis', bigSign('BISCOITO', '#f6b730', 1.0, 0.32, null, 160)); add('rab', bigSign('RABANADA', '#ff8f6b', 1.0, 0.32, null, 160));
  // réguas: vão da chaminé e barriga
  const ruler = (w, c) => { const g = new THREE.Group(), m = glow(c, 1.5); g.add(box(w, 0.018, 0.018, m, 0)); for (const x of [-1, 1]) at(box(0.018, 0.14, 0.018, m, 0), x * w / 2, 0, 0, g); g.traverse((o) => { if (o.isMesh) { o.material.depthTest = false; o.material.transparent = true; o.renderOrder = 9; o.castShadow = false; } }); return g; };
  add('r30', ruler(0.34, '#47f0d0')); add('r60', ruler(0.62, '#ff6b6b'));
  // vão estreito de tijolos (teste do gato)
  S.gap = new THREE.Group(); for (const x of [-1, 1]) { const b = brick(1.1, 1.9, 0.4); b.position.set(x * 0.655, 0.95, 0); S.gap.add(b); } const lt = brick(2.4, 0.3, 0.42); lt.position.y = 2.05; S.gap.add(lt); S.st.scene.add(S.gap);
  S.shG = shoulders(true, '#46e07a'); S.shN = shoulders(false, '#ff4d5e'); S.st.scene.add(S.shG, S.shN);
  S.book = book(); S.liv.scene.add(S.book);
  S.pb = plate('biscoito'); S.pr = plate('rabanada'); S.liv.scene.add(S.pb, S.pr);
  S.bk = bucket(); S.drops = new THREE.Group(); for (let i = 0; i < 60; i++) S.drops.add(ball(0.025 + rnd(i) * 0.03, toon('#6fc4ff', { emissive: new THREE.Color('#2a7ad0'), emissiveIntensity: 0.5 }), 8)); S.liv.scene.add(S.drops);
  S.cover = box(1.16, 0.42, 1.65, toon('#c9303a'), 0.16); S.cover.position.set(0, 0.84, -0.26); S.bed.scene.add(S.cover);
  S.props = [S.cover, S.gap, S.shG, S.shN, S.book, S.pb, S.pr, S.drops];
  const h = brickGift(); S.gifts = h; S.liv.scene.add(h);
}
function brickGift() { const g = new THREE.Group(); [['#4aa8ff', '#ffffff', 0.34, 0.85, 0, 0.35], ['#d8262f', '#ffd23a', 0.3, 1.45, 0.25, -0.2], ['#8a5ad8', '#ffd23a', 0.26, 1.0, 0.95, 0.5]].forEach(([a, b, s, x, z, r], i) => { const q = gift(a, b, s, 1); q.position.set([0.95, 1.4, 1.15][i], 0, [-0.5, -0.2, 0.25][i]); q.rotation.y = r; g.add(q); }); return g; }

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
const NOTE = 'Nunca entre numa chaminé: é perigoso!';
const STUCK = 0.1; // altura do Papai Noel entalado no telhado

const SHOTS = []; const shot = (start, f, cap = 'top') => SHOTS.push({ start, f, cap });

// ===== A — gancho
shot(0, (t, k) => { // chaminé + régua de 30 cm
  const R = S.roof, N = noelIn(R.scene, 1.05, 0, -0.15, -0.6); N.pose({ ...REST, nod: 0.25, turn: -0.2 }); N.expr({ mouth: 'o', brow: 0.6, look: [-0.7, 0.5] });
  tagAt(S.s30, R.scene, t, 1.0, 0, 1.45, 0.3, 0.55); R.scene.add(S.r30); pop(S.r30, t, 0.7); S.r30.position.set(0, 1.08, 0.3);
  cam(k, { p: [-0.7, 2.5, 3.6], l: [0.2, 1.05, 0], fov: 40, roll: 0.05 }, { p: [-0.3, 2.05, 3.0], l: [0.12, 1.2, 0], roll: 0 }, { t, ease: easeOut });
  return { scene: R.scene, flash: flashAt(t, 0, 0.2, 0.4) };
});
shot(2.18, (t, k) => { // barriga de 60 cm balançando
  const R = S.roof, N = noelIn(R.scene, -0.95, 0, 0.75, 0.12); N.pose({ armR: { fwd: 0.35, out: 0.75, bend: 1.0 }, armL: { fwd: 0.35, out: 0.75, bend: 1.0 }, nod: 0.2, lean: -0.06 }); N.tum(1, Math.sin(t * 15) * (0.4 + pulse(t, 3.6, 0.5))); N.expr({ mouth: 'grin', brow: 0.4, look: [0, -0.5], blink: autoBlink(t) });
  R.scene.add(S.r60); pop(S.r60, t, 3.35); S.r60.position.set(-0.95, 1.05, 1.12); tagAt(S.s60, R.scene, t, 3.5, -0.95, 0.66, 1.2, 0.6);
  cam(k, { p: [-0.55, 1.4, 4.9], l: [-0.95, 1.3, 0.75], fov: 38, roll: -0.05 }, { p: [-0.8, 1.35, 4.0], l: [-0.95, 1.28, 0.75], roll: 0.02 }, { t });
  return { scene: R.scene, flash: flashAt(t, 3.5, 0.12, 0.25) };
});
shot(4.18, (t, k) => { // como ele vai entrar?
  const R = S.roof, N = noelIn(R.scene, -0.78, 0, 0.1, 1.2); N.pose({ armR: { fwd: 0.3, out: 0.6, bend: 0.4 }, armL: { fwd: 2.2, out: 0.5, bend: 1.9 }, lean: 0.22, nod: 0.3 }); N.expr({ mouth: 'flat', brow: 0.6, browTilt: -0.4, look: [0.6, 0.5] });
  tagAt(S.qm, R.scene, t, 4.55, 0.05, 1.75 + Math.sin(t * 4) * 0.04, 0.1, 1);
  cam(k, { p: [0.0, 1.7, 4.6], l: [-0.2, 1.4, 0], fov: 46 }, { p: [0.75, 2.1, 6.4], l: [0.65, 1.45, 0], fov: 50, roll: 0.03 }, { t, ease: easeOut });
  return { scene: R.scene };
});
// ===== B — Professor Pino
shot(5.56, (t, k) => { // Pino pula de trás da chaminé
  const R = S.roof, u = back(prog(t, 5.56, 5.95)); const P = pinoIn(R.scene, 0.02, lerp(-1.1, 0, clamp(u, 0, 1.15)), -0.72, 0); P.pose({ armR: wave(t), armL: { fwd: 0.3, out: 0.3, bend: 0.8 }, tilt: Math.sin(t * 3) * 0.05 }); pinoTalk(t, { brow: 0.6 });
  snowBurst(R.scene, t, 5.6, [0, 0.95, -0.3]);
  cam(k, { p: [0.1, 1.6, 2.9], l: [0, 1.35, -0.6], fov: 38, roll: -0.05 }, { p: [0.05, 1.65, 2.6], l: [0, 1.48, -0.6], roll: 0.02 }, { t });
  return { scene: R.scene, flash: flashAt(t, 5.56, 0.12, 0.35) };
});
shot(6.86, (t, k) => { // bora testar: Pino e Noel lado a lado
  const R = S.roof, P = pinoIn(R.scene, -0.56, 0, 0.75, 0.3), N = noelIn(R.scene, 0.56, 0, 0.6, -0.3); P.pose({ armR: { fwd: 0.2, out: 0.2, bend: 0.4 }, armL: { fwd: 1.4, out: 0.5, bend: 0.2 }, turn: 0.2 }); pinoTalk(t, { look: [0.6, 0] }); N.pose({ armR: { fwd: 1.2, bend: 1.7, out: 0.55 }, armL: { fwd: 1.2, bend: 1.7, out: 0.55 }, bob: Math.abs(Math.sin(t * 7)) * 0.05 }); N.expr({ mouth: 'grin', brow: 0.6, browTilt: 0.3 });
  cam(k, { p: [0, 1.45, 6.3], l: [0, 1.35, 0.4], fov: 40, roll: 0.03 }, { p: [0, 1.45, 5.7], l: [0, 1.35, 0.4], roll: -0.02 }, { t });
  return { scene: R.scene };
});
// ===== C — teste 1: pular
shot(7.86, (t, k) => { // agacha para pular
  const R = S.roof, N = noelIn(R.scene, -1.35, 0, 0.1, 1.35); const c = ease(prog(t, 8.1, 8.75)); N.pose({ crouch: c, lean: 0.35 * c, armR: { fwd: -0.9 * c, out: 0.4 }, armL: { fwd: -0.9 * c, out: 0.4 }, legL: { lift: 0.8 * c, knee: 1.5 * c }, legR: { lift: 0.8 * c, knee: 1.5 * c } }); N.expr({ mouth: 'smirk', brow: 0.1, browTilt: 0.8, look: [0.4, 0] });
  tagAt(S.t1, R.scene, t, 7.95, -0.25, 1.75, 0.4, 0.62);
  cam(k, { p: [0.5, 1.35, 5.8], l: [-0.62, 1.4, 0.1], fov: 42, roll: 0.05 }, { p: [0.2, 1.25, 5.2], l: [-0.62, 1.35, 0.1], roll: 0.02 }, { t });
  return { scene: R.scene, note: NOTE };
});
shot(8.78, (t, k) => { // salto em câmera baixa
  const R = S.roof, u = prog(t, 8.78, 9.98); const y = u < 0.55 ? lerp(0.1, 1.55, easeOut(u / 0.55)) : lerp(1.55, STUCK, Math.pow((u - 0.55) / 0.45, 2)); const N = noelIn(R.scene, lerp(-1.2, 0, Math.min(1, u * 1.6)), y, 0, lerp(1.2, 0.1, clamp(u * 1.6)));
  N.pose({ armR: { fwd: 0.3, out: 2.5 }, armL: { fwd: 0.3, out: 2.5 }, legL: { lift: 0.3 * (1 - u), knee: 0.8 * (1 - u) }, legR: { lift: 0.1, knee: 1.1 * (1 - u) } }); N.expr({ mouth: 'grin', brow: 0.8 });
  cam(k, { p: [0.75, 0.55, 4.6], l: [-0.35, 2.05, 0], fov: 50, roll: -0.08 }, { p: [0.45, 0.85, 4.2], l: [0, 1.75, 0], roll: 0.05 }, { t, shake: 0.008 });
  return { scene: R.scene, note: NOTE };
});
shot(10.0, (t, k) => { // ENTALOU!
  const R = S.roof, hit = Math.exp(-(t - 10.02) * 5); const N = noelIn(R.scene, 0, STUCK + Math.sin(t * 40) * 0.025 * hit, 0, 0.05); N.pose({ ...flail(t), side: Math.sin(t * 8) * 0.06 }); N.tum(1 + hit * 0.18, Math.sin(t * 18) * hit); N.expr({ mouth: 'scream', brow: 1, browTilt: -0.6, eyeScale: 1.15 }); sweat(t);
  snowBurst(R.scene, t, 10.0, [0, 1.0, 0]);
  cam(k, { p: [0.12, 1.75, 3.4], l: [0, 1.5, 0], fov: 42, roll: 0.08 }, { p: [0.05, 1.7, 2.9], l: [0, 1.5, 0], roll: -0.03 }, { t, shake: 0.004 + hit * 0.03, ease: easeOut });
  return { scene: R.scene, flash: flashAt(t, 10.0, 0.14, 0.45), note: NOTE };
});
const CY = TOP - 0.72; // Papai Noel entalado no corte
shot(11.15, (t, k) => { // corte: Pino empurra, pernas balançando
  const C = S.cut, p = Math.abs(Math.sin((t - 11.2) * 6)) ; const N = noelIn(C.scene, 0, CY - p * 0.03, 0.02, 0); N.pose({ armR: { fwd: 0.3, out: 1.3, bend: 0.6 }, armL: { fwd: 0.3, out: 1.3, bend: 0.6 }, ...kick(t, 11) }); N.tum(1 + p * 0.1, 0); N.expr({ mouth: 'frown', brow: 0.6, browTilt: -0.7, blink: 0.5 * p }); sweat(t);
  const P = pinoIn(C.scene, -0.85, TOP - 0.32, 0.15, 1.2); P.pose({ armR: { fwd: 1.7 + p * 0.1, out: 0.1, bend: 0.5 - p * 0.3 }, armL: { fwd: 1.7 + p * 0.1, out: 0.1, bend: 0.5 - p * 0.3 }, lean: 0.25 + p * 0.12, legL: { lift: 0.4, knee: 0.5 }, legR: { lift: -0.4 } }); pinoTalk(t, { browTilt: 0.4 });
  cam(k, { p: [0.1, 3.4, 6.6], l: [-0.2, 3.25, 0], fov: 42, roll: -0.03 }, { p: [-0.05, 3.35, 5.9], l: [-0.2, 3.25, 0], roll: 0.02 }, { t });
  return { scene: C.scene, note: NOTE };
});
shot(12.6, (t, k) => { // a barriga aperta nos tijolos
  const C = S.cut, p = Math.abs(Math.sin(t * 5)); const N = noelIn(C.scene, 0, CY - 0.02, 0.02, 0); N.pose({ armR: { fwd: 0.6, out: 0.95, bend: 0.4 }, armL: { fwd: 0.6, out: 0.95, bend: 0.4 }, ...kick(t, 7, 0.8) }); N.tum(1.05 - p * 0.06, p * 0.4); N.expr({ mouth: 'o', brow: 0.7, look: [0, 0.9] });
  C.press.visible = true; C.press.userData.set(t, TOP + 0.13, 0.42, 0.42);
  cam(k, { p: [0.45, 3.2, 3.7], l: [0, 2.85, 0], fov: 42, roll: 0.05 }, { p: [0.15, 3.05, 3.1], l: [0, 2.85, 0], roll: 0 }, { t });
  return { scene: C.scene, note: NOTE };
});
shot(14.3, (t, k) => { // atrito: vista de dentro da chaminé
  const C = S.cut, N = noelIn(C.scene, 0, CY, 0.02, 0); N.pose({ ...REST, ...kick(t, 12) }); N.expr({ mouth: 'frown' });
  cam(k, { p: [0.35, 1.15, 2.6], l: [0, 2.35, 0], fov: 44, roll: -0.08 }, { p: [-0.2, 1.35, 2.5], l: [0, 2.35, 0], roll: 0.03 }, { t, shake: 0.008 });
  return { scene: C.scene, note: NOTE, tag: ['ATRITO', '#ff6b6b', 14.62] };
});
// ===== D — teste 2: o gato
shot(15.88, (t, k) => { // gato no telhado, Noel imita
  const R = S.roof, c = put(S.cat, R.scene, 0.62, 0, 1.15, -0.25, 1.35); c.userData.set(t);
  const N = noelIn(R.scene, -0.55, 0, 0.75, 0.3); N.pose({ armR: { fwd: 1.5 + Math.sin(t * 9) * 0.25, out: 0.45, bend: 1.2 }, armL: { fwd: 1.5 - Math.sin(t * 9) * 0.25, out: 0.45, bend: 1.2 }, tilt: 0.15 }); N.expr({ mouth: 'grin', brow: 0.7, look: [0.7, 0.4] });
  tagAt(S.t2, R.scene, t, 15.95, 0.62, 1.55, 0.8, 0.62);
  cam(k, { p: [0.35, 1.3, 6.6], l: [0.08, 1.35, 0.9], fov: 40, roll: 0.04 }, { p: [0.4, 1.2, 5.7], l: [0.08, 1.32, 0.9], roll: -0.02 }, { t });
  return { scene: R.scene };
});
shot(18.2, (t, k) => { // gato passa no vão
  const St = S.st, c = put(S.cat, St.scene, 0, 0, lerp(-0.95, 1.05, prog(t, 18.2, 19.88)), 0, 1.25); S.gap.visible = true; S.gap.position.set(0, 0, 0);
  const q = clamp(1 - Math.abs(c.position.z) / 0.5); c.userData.set(t, 1, lerp(1, 0.58, ease(q)));
  cam(k, { p: [0.35, 0.6, 3.0], l: [0, 0.62, 0], fov: 42, roll: -0.04 }, { p: [0.12, 0.5, 3.1], l: [0, 0.55, 0.3], roll: 0.02 }, { t });
  return { scene: St.scene };
});
shot(19.86, (t, k) => { // clavícula solta
  const St = S.st, g = S.shG; g.visible = true; g.position.set(0, 1.5, 0); const sq = clamp(0.5 - 0.5 * Math.cos((t - 21.6) * 4.2)) * prog(t, 21.5, 21.9); g.userData.set(t, sq); g.rotation.y = Math.sin(t) * 0.12;
  const c = put(S.cat, St.scene, 0.62, 0, 0.65, -0.4, 1.15); c.userData.set(t);
  tagAt(S.clav, St.scene, t, 20.24, 0, 1.98, 0.2, 0.58); tagAt(S.solta, St.scene, t, 21.1, -0.2, 0.78, 0.5, 0.62);
  cam(k, { p: [-0.3, 1.5, 4.7], l: [0.12, 1.4, 0], fov: 42, roll: 0.04 }, { p: [0.1, 1.45, 4.3], l: [0.12, 1.4, 0], roll: -0.02 }, { t });
  return { scene: St.scene };
});
shot(23.22, (t, k) => { // clavícula presa
  const St = S.st, g = S.shN; g.visible = true; g.position.set(0, 1.5, 0); const sh = Math.sin(t * 30) * 0.012 * pulse(t, 24.2, 0.5); g.userData.set(t); g.position.x = sh; g.rotation.y = -0.1;
  tagAt(S.clav, St.scene, t, 23.24, 0, 1.98, 0.2, 0.58); tagAt(S.presa, St.scene, t, 24.08, 0, 0.78, 0.5, 0.62);
  cam(k, { p: [0.35, 1.5, 4.6], l: [0, 1.4, 0], fov: 42, roll: -0.04 }, { p: [0, 1.45, 4.2], l: [0, 1.4, 0], roll: 0.02 }, { t });
  return { scene: St.scene, tint: 0.08 * prog(t, 24.0, 24.2), tintColor: '#ff3040' };
});
shot(24.56, (t, k) => { // não deu: Noel preso no vão
  const St = S.st, N = noelIn(St.scene, Math.sin(t * 22) * 0.02, 0, 0.55 + Math.abs(Math.sin(t * 9)) * 0.05, Math.PI); S.gap.visible = true; S.gap.position.set(0, 0, 0); N.pose({ armR: { fwd: 1.57, out: -0.12, bend: 0.1 }, armL: { fwd: 1.57, out: -0.12, bend: 0.1 }, turn: 1.25, twist: 0.5, lean: 0.1, ...kick(t, 16, 0.6) }); N.tum(1.08); N.expr({ mouth: 'frown', brow: 0.5, browTilt: -0.8, look: [0.8, 0] });
  tagAt(S.x, St.scene, t, 24.62, 0.05, 1.0, 1.15, 0.8);
  cam(k, { p: [0.9, 1.5, 4.8], l: [0, 1.25, 0.3], fov: 40, roll: 0.05 }, { p: [0.8, 1.45, 4.3], l: [0, 1.25, 0.3] }, { t, shake: 0.008 });
  return { scene: St.scene };
});
// ===== E — agora piora: a lareira
shot(25.44, (t, k) => { // lareira acesa e Téo se aquecendo
  const L = S.liv, T = teoIn(L.scene, 0.95, 0, -0.35, -2.0); T.pose({ armR: { fwd: 1.3, out: 0.15, bend: 0.3 }, armL: { fwd: 1.3, out: 0.15, bend: 0.3 }, turn: 0.9 }); T.expr({ mouth: 'smile', brow: 0.4, look: [0.4, 0] });
  cam(k, { p: [0.2, 1.6, 4.6], l: [0.35, 1.2, -1.2], fov: 44, roll: 0.03 }, { p: [-0.05, 0.75, 0.9], l: [0.02, 0.5, -1.4], roll: -0.03 }, { t, ease });
  return { scene: L.scene, warm: 0.12, tint: 0.12 * prog(t, 26.9, 27.2), tintColor: '#ff5030' };
});
shot(28.02, (t, k) => { // ar quente sobe (corte)
  const C = S.cut, N = noelIn(C.scene, 0, CY, 0.02, 0); C.fire.userData.k = 1; N.pose({ ...flail(t, 7), ...kick(t, 14, 1.3) }); N.expr({ mouth: 'o', brow: 1, browTilt: -0.7, look: [0, 1] }); sweat(t);
  C.heat.visible = true; C.heat.userData.set(t, 0, 0.55, 2.35, 0.1, 0.22); C.smoke.userData.set(t, [0, 0.5, 0.1], 1.9, 0.16, prog(t, 28.6, 29.4) * 0.8, 0.5, 0.75);
  cam(k, { p: [0.15, 0.75, 4.2], l: [0, 0.75, 0], fov: 44, roll: -0.03 }, { p: [0, 2.5, 6.8], l: [0, 2.6, 0], roll: 0.02 }, { t, ease });
  return { scene: C.scene, warm: 0.14 };
}, 'top');
shot(29.96, (t, k) => { // fumaça na cara do Noel
  const R = S.roof, N = noelIn(R.scene, 0, STUCK, 0, 0.05); N.pose({ ...flail(t, 12), nod: Math.sin(t * 16) * 0.1 }); N.expr({ mouth: 'open', mouthOpen: 0.5 + 0.5 * Math.abs(Math.sin(t * 9)), brow: 0.8, browTilt: -0.8, blink: 0.75 });
  R.scene.add(S.smoke); S.smoke.userData.set(t, [0, 0.85, 0.1], 2.1, 1.0, 1, 0.75, 1.15);
  cam(k, { p: [0.5, 1.55, 3.7], l: [0, 1.6, 0], fov: 42, roll: 0.06 }, { p: [0.3, 1.55, 3.3], l: [0, 1.6, 0], roll: -0.02 }, { t, shake: 0.008 });
  return { scene: R.scene, sat: 0.9 };
});
shot(31.32, (t, k) => { // Téo joga o balde d'água
  const L = S.liv, T = teoIn(L.scene, 0.62, 0, 0.3, Math.PI + 0.42), th = ease(prog(t, 31.55, 31.95)); T.pose({ armR: { fwd: lerp(0.5, 1.9, th), out: 0.05, bend: 0.4 }, armL: { fwd: lerp(0.5, 1.9, th), out: 0.05, bend: 0.4 }, lean: lerp(-0.1, 0.3, th), legR: { lift: -0.3 }, legL: { lift: 0.35, knee: 0.4 } }); T.expr({ mouth: 'scream' });
  T.spine.add(S.bk); S.bk.visible = true; S.bk.position.set(0, lerp(0.05, 0.5, th), 0.55); S.bk.rotation.set(lerp(0.1, 1.5, th), 0, 0); S.bk.scale.setScalar(1.15);
  const hit = prog(t, 32.15, 32.45); L.fire.userData.k = 1 - hit; S.drops.visible = t > 31.75; S.drops.children.forEach((d, i) => { const u = clamp((t - 31.78 - rnd(i) * 0.2) / 0.5); d.visible = u > 0 && u < 1; d.position.set(lerp(0.42, (rnd(i + 2) - 0.5) * 0.7, u), lerp(1.45, 0.25 + rnd(i + 4) * 0.35, u) + Math.sin(u * Math.PI) * 0.3, lerp(-0.25, -1.4, u)); });
  L.steam.userData.set(t, [0, 0.35, -1.2], 1.6, 0.9, hit, 0.7, 1.2);
  cam(k, { p: [-1.5, 1.7, 3.9], l: [0.2, 1.2, -0.5], fov: 44, roll: -0.05 }, { p: [-1.15, 1.55, 3.4], l: [0.2, 1.15, -0.5], roll: 0.03 }, { t });
  return { scene: L.scene, warm: 0.08 * (1 - hit) };
});
// ===== F — o segredo
shot(32.94, (t, k) => { // Pino: qual é o segredo?
  const L = S.liv, P = pinoIn(L.scene, 0.05, 0, 0.55, 0.05); L.fire.userData.k = 0; P.pose({ armR: { fwd: 1.9, out: 0.25, bend: 1.5 }, armL: { fwd: 0.3, out: 0.25, bend: 0.8 }, lean: 0.12, tilt: 0.08 }); pinoTalk(t, { brow: 0.7, browTilt: 0.3, look: [t % 1.6 < 0.8 ? -0.5 : 0.5, 0] });
  cam(k, { p: [0.45, 1.5, 3.3], l: [0.02, 1.4, 0.5], fov: 38, roll: 0.04 }, { p: [0.12, 1.55, 2.8], l: [0.02, 1.5, 0.5], roll: -0.02 }, { t });
  return { scene: L.scene, vig: 0.6 };
});
shot(34.92, (t, k) => { // o poema de 1823
  const L = S.liv; L.fire.userData.k = 0; S.book.visible = true; S.book.position.set(0, 1.25, 0.7); S.book.rotation.set(0.95, 0, 0); S.book.scale.setScalar(0.72); L.scene.add(S.magic); S.magic.userData.set(t, [0, 1.35, 0.8], 0.95, 1.4, 0.45);
  cam(k, { p: [-0.35, 2.2, 4.9], l: [0, 1.4, 0.7], fov: 40, roll: -0.06 }, { p: [-0.05, 2.2, 4.2], l: [0, 1.38, 0.7], roll: 0.02 }, { t });
  return { scene: L.scene, bloom: 0.5 };
});
shot(37.3, (t, k) => { // dedo no nariz
  const R = S.roof, N = noelIn(R.scene, 0.0, 0, 0.95, 0.0), a = ease(prog(t, 37.4, 38.3)); touchNose(N, a); N.pose({ ...N.nose, armL: { fwd: 0.2, out: 0.55, bend: 0.5 }, tilt: 0.05 }); N.expr({ mouth: 'smirk', brow: 0.5, look: [0, 0.2], blink: autoBlink(t) });
  R.scene.add(S.magic); S.magic.userData.set(t, [0, 1.42, 1.0], 0.4, 0.8, prog(t, 38.3, 38.7));
  cam(k, { p: [0.35, 1.5, 4.6], l: [0, 1.4, 0.95], fov: 36, roll: 0.04 }, { p: [0.12, 1.55, 3.4], l: [0, 1.5, 0.95] }, { t });
  return { scene: R.scene, bloom: 0.5 };
});
shot(39.12, (t, k) => { // balança a cabeça
  const R = S.roof, N = noelIn(R.scene, 0, 0, 0.95, 0); const n = Math.sin((t - 39.12) * 9); touchNose(N, 1); N.pose({ ...N.nose, armL: { fwd: 0.2, out: 0.55, bend: 0.5 }, nod: 0.12 + n * 0.16 }); N.expr({ mouth: 'grin', brow: 0.5, blink: t > 39.8 && t < 40.1 ? 1 : 0 });
  R.scene.add(S.magic); S.magic.userData.set(t, [0, 1.2, 0.95], 0.65, 1.9, 1.2);
  cam(k, { p: [-0.2, 1.5, 3.7], l: [0, 1.45, 0.95], fov: 38, roll: -0.04 }, { p: [-0.05, 1.45, 4.2], l: [0, 1.4, 0.95], roll: 0.02 }, { t });
  return { scene: R.scene, bloom: 0.5 + 0.15 * prog(t, 39.9, 40.3) };
});
shot(40.35, (t, k) => { // voa e encolhe para dentro da chaminé
  const R = S.roof, u = prog(t, 40.35, 41.35), a = u * Math.PI * 3; const up = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.9; const r = (1 - u) * 0.95, sz = lerp(1, 0.3, ease(prog(u, 0.45, 0.95))); const N = noelIn(R.scene, Math.sin(a) * r, up + lerp(0, RIM - 0.1, u) - prog(u, 0.9, 1) * 0.5, Math.cos(a) * r, a, sz); N.pose({ armR: { fwd: 0.3, out: 2.6 }, armL: { fwd: 0.3, out: 2.6 }, legL: { lift: 0.3, knee: 0.6 }, legR: { lift: -0.1, knee: 0.8 } }); N.expr({ mouth: 'grin', brow: 0.9 }); N.root.visible = u < 0.995;
  R.scene.add(S.magic); S.magic.userData.set(t, [N.root.position.x, N.root.position.y + 0.9 * sz, N.root.position.z], 0.6 * sz + 0.15, 1.9 * sz + 0.3, 1.6);
  cam(k, { p: [0.3, 1.1, 6.0], l: [0, 1.95, 0.1], fov: 46, roll: 0.05 }, { p: [0.1, 1.9, 4.4], l: [0, 1.5, 0], roll: -0.03 }, { t });
  return { scene: R.scene, bloom: 0.5, flash: flashAt(t, 41.28, 0.16, 0.5) };
});
shot(41.44, (t, k) => { // dentro da chaminé, com magia
  const C = S.cut, y = lerp(TOP - 0.25, 0.75, ease(prog(t, 41.44, 42.18))); C.fire.userData.k = 0; const N = noelIn(C.scene, Math.sin(t * 9) * 0.03, y, 0.1, t * 5, 0.32); N.pose({ armR: { out: 2.9 }, armL: { out: 2.9 }, ...kick(t, 8) }); N.expr({ mouth: 'grin', brow: 0.9 });
  C.scene.add(S.magic); S.magic.userData.set(t, [0, y + 0.45, 0.15], 0.2, 1.1, 1.3);
  cam(prog(t, 41.44, 42.18), { p: [0.1, 2.7, 3.0], l: [0, 2.6, 0], fov: 42 }, { p: [-0.05, 1.2, 3.0], l: [0, 1.05, 0], roll: 0.04 }, { t });
  return { scene: C.scene, bloom: 0.45 };
});
shot(42.18, (t, k) => { // sai pela lareira
  const L = S.liv, u = back(prog(t, 42.18, 42.6)); L.fire.userData.k = 0; const N = noelIn(L.scene, 0, 0.02, lerp(-1.35, 0.1, clamp(u, 0, 1.1)), 0, lerp(0.3, 1, clamp(u, 0, 1.05))); N.pose({ armR: { fwd: 0.4, out: 2.0, bend: 0.4 }, armL: { fwd: 0.4, out: 2.0, bend: 0.4 } }); N.tum(1, Math.sin(t * 16) * 0.6); N.expr({ mouth: 'grin', brow: 0.7 });
  L.scene.add(S.magic); S.magic.userData.set(t, [0, 1, 0], 1.0, 2.0, 1.4); S.gifts.visible = t > 42.5;
  cam(k, { p: [0.2, 1.3, 3.9], l: [0, 1.15, 0], fov: 42, roll: -0.04 }, { p: [0, 1.35, 3.5], l: [0, 1.2, 0] }, { t });
  return { scene: L.scene, bloom: 0.55, flash: flashAt(t, 42.18, 0.2, 0.6), warm: 0.1 };
});
// ===== G — casa sem chaminé
shot(43.42, (t, k) => { // Téo preocupado na frente de casa
  const B = S.br, T = teoIn(B.scene, 0.1, 0, 2.55, 0); B.house.userData.door(0); T.pose({ armR: { fwd: 0.3, out: 0.9, bend: 1.5 }, armL: { fwd: 0.3, out: 0.9, bend: 1.5 }, tilt: 0.12 }); T.expr({ mouth: 'frown', brow: 0.8, browTilt: -0.7, look: [0, -0.7] });
  tagAt(S.qm, B.scene, t, 44.62, 0.75, 3.15, 1.5, 1.1);
  cam(k, { p: [0.4, 1.4, 6.3], l: [0.05, 1.55, 1.2], fov: 42, roll: 0.03 }, { p: [0.1, 1.45, 5.4], l: [0.05, 1.6, 1.2], roll: -0.02 }, { t });
  return { scene: B.scene };
});
shot(45.58, (t, k) => { // relaxa
  const B = S.br, P = pinoIn(B.scene, 0, 0, 2.7, 0.05); B.house.userData.door(0); P.pose({ armR: { fwd: 1.3, out: 0.35, bend: 1.0 }, armL: { fwd: 0.2, out: 0.2, bend: 0.4 }, tilt: -0.08 }); pinoTalk(t, { brow: 0.6 });
  cam(k, { p: [0.15, 1.5, 5.5], l: [0, 1.46, 2.7], fov: 38, roll: -0.05 }, { p: [0.1, 1.52, 5.0], l: [0, 1.48, 2.7] }, { t });
  return { scene: B.scene };
});
shot(46.24, (t, k) => { // rua brasileira sem chaminés
  const B = S.br; B.house.userData.door(0);
  cam(k, { p: [-3.8, 6.2, 14.5], l: [-1.2, 2.2, 0], fov: 46, roll: 0.03 }, { p: [2.6, 5.6, 13.5], l: [1.0, 2.2, 0], roll: -0.02 }, { t });
  return { scene: B.scene, tag: ['QUASE NENHUMA CHAMINÉ', '#47f0d0', 47.1] };
});
shot(48.22, (t, k) => { // chave mágica
  const B = S.br, N = noelIn(B.scene, -0.45, 0, 2.75, 0.2); B.house.userData.door(0); N.pose({ armR: { fwd: 0.2, out: 0.5, bend: 0.5 }, armL: { fwd: 1.5, out: 0.45, bend: 1.15 } }); N.expr({ mouth: 'grin', brow: 0.7, look: [0.7, -0.1] });
  B.scene.add(S.key); pop(S.key, t, 48.75, 1.15); S.key.position.set(0.2, 1.5 + Math.sin(t * 4) * 0.02, 3.15); S.key.rotation.set(0, t * 3, 0.2); B.scene.add(S.magic); S.magic.userData.set(t, [0.2, 1.5, 3.1], 0.3, 0.8, prog(t, 48.8, 49.0));
  cam(k, { p: [0.4, 1.45, 7.0], l: [-0.12, 1.42, 2.8], fov: 38, roll: 0.04 }, { p: [0.2, 1.45, 6.4], l: [-0.12, 1.42, 2.8], roll: -0.02 }, { t });
  return { scene: B.scene, bloom: 0.55 };
});
shot(49.7, (t, k) => { // entra pela porta
  const B = S.br, u = prog(t, 49.95, 50.95), N = noelIn(B.scene, 0, 0, lerp(2.3, 0.75, u), Math.PI); B.house.userData.door(ease(prog(t, 49.75, 50.15))); N.pose({ ...walkPose(t * 1.9, 0.8), armL: { fwd: 0.9, out: 0.3, bend: 1.9 } }); N.expr({ mouth: 'smile' });
  N.spine.add(S.sack); S.sack.visible = true; S.sack.position.set(0.08, -0.02, -0.36); S.sack.rotation.set(0.1, Math.PI, 0); S.sack.scale.setScalar(0.62);
  cam(k, { p: [0.9, 1.5, 6.4], l: [0, 1.35, 1.2], fov: 40, roll: -0.03 }, { p: [0.4, 1.45, 5.4], l: [0, 1.3, 1.0], roll: 0.02 }, { t });
  return { scene: B.scene, warm: 0.08 };
});
shot(50.95, (t, k) => { // dormir cedo
  const D = S.bed, T = teoIn(D.scene, 0, 0.72, 0.1, 0); T.root.rotation.set(-Math.PI / 2, 0, 0); T.root.position.set(0, 0.78, 0.14); T.pose({ armR: { out: 0.1 }, armL: { out: 0.1 }, nod: 0.15 }); S.cover.visible = true; S.cover.scale.y = 1 + Math.sin(t * 2.5) * 0.04; T.expr({ mouth: 'smile', blink: 1 });
  D.gh.visible = false; D.zzz.forEach((z, i) => { const u = (t * 0.6 + i / 3) % 1; z.visible = true; z.position.set(0.3 + u * 0.35, 1.15 + u * 0.75, -1.3); z.scale.setScalar(0.4 + u * 0.7); z.material.opacity = Math.sin(u * Math.PI); face2cam(z); });
  cam(k, { p: [0.95, 2.9, 2.9], l: [0.08, 1.1, -0.9], fov: 44, roll: 0.04 }, { p: [0.7, 2.75, 2.3], l: [0.08, 1.1, -0.95], roll: -0.02 }, { t });
  return { scene: D.scene };
});
// ===== H — Feliz Natal + CTA
const trio = (t, L, z = 0.2) => { const P = pinoIn(L.scene, -0.72, 0, z + 0.25, 0.18), N = noelIn(L.scene, 0, 0, z - 0.25, 0), T = teoIn(L.scene, 0.74, 0, z + 0.25, -0.18); S.gifts.visible = true; return { P, N, T }; };
shot(52.58, (t, k) => {
  const L = S.liv, { P, N, T } = trio(t, L), b = Math.abs(Math.sin(t * 7)) * 0.07; P.pose({ armR: wave(t), armL: { fwd: 0.2, out: 0.2, bend: 0.4 }, bob: b }); pinoTalk(t, { brow: 0.7 }); N.pose({ armR: { fwd: 0.3, out: 2.3 }, armL: { fwd: 0.3, out: 2.3 }, bob: b * 0.6 }); N.tum(1, Math.sin(t * 15) * 0.7); N.expr({ mouth: 'grin', brow: 0.7 }); T.pose({ armL: wave(t + 0.1), armR: { fwd: 0.2, out: 0.2, bend: 0.4 }, bob: Math.abs(Math.cos(t * 7)) * 0.09 }); T.expr({ mouth: 'grin', brow: 0.7 });
  L.scene.add(S.magic); S.magic.userData.set(t, [0, 1.6, 0.3], 1.4, 2.4, 1.2);
  cam(k, { p: [0, 1.55, 6.8], l: [0, 1.4, 0], fov: 42, roll: 0.03 }, { p: [0, 1.5, 6.0], l: [0, 1.4, 0], roll: -0.02 }, { t });
  return { scene: L.scene, bloom: 0.5, flash: flashAt(t, 52.58, 0.15, 0.4), warm: 0.1 };
});
shot(53.84, (t, k) => { // e você?
  const L = S.liv, P = pinoIn(L.scene, 0, 0, 0.75, 0); P.pose({ armR: { fwd: 1.45, out: 0.1, bend: 0.25 }, armL: { fwd: 0.25, out: 0.3, bend: 0.9 }, lean: 0.12 }); pinoTalk(t, { brow: 0.7, browTilt: 0.2 });
  cam(k, { p: [-0.3, 1.5, 3.4], l: [0, 1.42, 0.7], fov: 38, roll: -0.05 }, { p: [0.05, 1.52, 3.2], l: [0, 1.48, 0.7], roll: 0.02 }, { t });
  return { scene: L.scene, warm: 0.08 };
});
shot(56.0, (t, k) => { // biscoito ou rabanada
  const L = S.liv, N = noelIn(L.scene, 0, 0, 0, 0), side = t < 56.6 ? -1 : 1; N.pose({ armR: { fwd: 1.35, out: 0.6, bend: 0.3 }, armL: { fwd: 1.35, out: 0.6, bend: 0.3 }, turn: side * 0.4, nod: 0.12 }); N.expr({ mouth: 'open', mouthOpen: 0.6, brow: 0.7, look: [side * 0.8, 0.5] });
  for (const [p, sg, x, t0] of [[S.pb, S.bis, -0.4, 56.02], [S.pr, S.rab, 0.4, 56.78]]) { pop(p, t, t0, 0.85); p.position.set(x, 1.12, 0.75); p.rotation.set(0.45, t * 0.8, 0, 'XYZ'); tagAt(sg, L.scene, t, t0 + 0.05, x, 0.72, 0.95, 0.68); }
  tagAt(S.ouq, L.scene, t, 56.58, 0, 0.88, 1.05, 0.7);
  cam(k, { p: [0, 1.7, 5.7], l: [0, 1.35, 0.3], fov: 38, roll: 0.03 }, { p: [0, 1.7, 5.3], l: [0, 1.35, 0.3], roll: -0.02 }, { t });
  return { scene: L.scene, warm: 0.08 };
});
shot(57.5, (t, k) => { // CTA + ho ho ho
  const L = S.liv, { P, N, T } = trio(t, L); P.pose({ armR: wave(t), armL: { fwd: 0.2, out: 0.2, bend: 0.4 } }); pinoTalk(t, { brow: 0.6 }); T.pose({ armL: wave(t + 0.15), armR: { fwd: 0.2, out: 0.2, bend: 0.4 } }); T.expr({ mouth: 'grin', brow: 0.6, blink: autoBlink(t) });
  const ho = t > 59.3 ? Math.abs(Math.sin((t - 59.3) * 7.5)) : 0; N.pose({ armR: { fwd: 0.45, out: 0.7, bend: 1.05 }, armL: { fwd: 0.45, out: 0.7, bend: 1.05 }, lean: -0.1 * ho }); N.tum(1, ho ? Math.sin(t * 22) * 0.9 : 0); N.expr({ mouth: ho > 0.15 ? 'open' : 'grin', mouthOpen: 0.5 + ho * 0.6, brow: 0.7, blink: ho > 0.6 ? 0.6 : 0 });
  L.scene.add(S.magic); S.magic.userData.set(t, [0, 1.6, 0.3], 1.4, 2.4, 0.9);
  cam(prog(t, 57.5, 61.6), { p: [0, 1.5, 6.0], l: [0, 1.4, 0], fov: 42 }, { p: [0, 1.75, 6.9], l: [0, 1.5, -0.2], fov: 44 }, { t, ease: easeOut });
  return { scene: L.scene, bloom: 0.5, warm: 0.1, fade: prog(t, 61.5, 62.0), tag: t > 59.35 ? ['FELIZ NATAL!', '#f6b730', 59.4] : null };
});
shot(500, (t) => { // capa
  const R = S.roof, N = noelIn(R.scene, 0.12, STUCK, 0, -0.08), P = pinoIn(R.scene, -0.72, 0, 0.8, 0.45); N.pose({ armR: { fwd: 0.4, out: 1.9, bend: 0.5 }, armL: { fwd: 0.4, out: 2.2, bend: 0.5 } }); N.expr({ mouth: 'scream', brow: 1, browTilt: -0.6, eyeScale: 1.15 }); S.sweat.visible = false;
  P.pose({ armL: { fwd: 1.35, out: 0.35, bend: 0.2 }, armR: { fwd: 0.2, out: 0.2, bend: 0.5 } }); P.expr({ mouth: 'open', mouthOpen: 0.8, brow: 0.7, look: [0.7, -0.1] });
  cam(0, { p: [-0.05, 1.35, 4.9], l: [-0.2, 1.75, 0], fov: 44 }, { p: [0, 1.35, 4.2], l: [0, 1.6, 0] }, { t: 3 }); return { scene: R.scene };
});
// dedo no nariz: resolve ombro/cotovelo por busca numérica (uma vez só)
let NOSE = null; const _p = new THREE.Vector3(), _q = new THREE.Vector3();
function touchNose(N, a) {
  if (!NOSE) { let best = 1e9; const rp = N.root.position.clone(), rr = N.root.rotation.clone(); for (let f = 0.8; f <= 2.6; f += 0.1) for (let y = -0.4; y <= 1.6; y += 0.1) for (let b = 0.8; b <= 2.5; b += 0.1) for (const o of [0.2, 0.5, 0.8]) { N.pose({ armR: { fwd: f, yaw: y, bend: b, out: o } }); N.root.updateMatrixWorld(true); N.R.hand.getWorldPosition(_p); N.head.localToWorld(_q.set(-0.055, 0.0, 0.27)); const d = _p.distanceTo(_q); if (d < best) { best = d; NOSE = { fwd: f, yaw: y, bend: b, out: o }; } } N.root.position.copy(rp); N.root.rotation.copy(rr); if (best > 0.08) console.warn('dedo longe do nariz', best.toFixed(3)); }
  N.nose = { armR: { fwd: NOSE.fwd * a + 0.2 * (1 - a), yaw: NOSE.yaw * a, bend: lerp(0.4, NOSE.bend, a), out: lerp(0.55, NOSE.out, a) } };
}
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
  S.noel.tum(1); S.sweat.visible = false;
  for (const o of [S.cat, S.magic, S.stars, S.key, S.sack, S.smoke, S.snowb, S.bk]) { o.parent?.remove(o); o.visible = false; }
  for (const o of [...S.props, ...S.tags]) o.visible = false;
  for (const g of [S.st.cal.group, S.st.chart.group, S.st.bat.group, S.st.neuro.group, S.st.papers.group]) g.visible = false;
  S.gifts.visible = false; S.liv.fire.userData.k = t > 32.9 ? 0 : 1; S.liv.steam.visible = false; S.cut.fire.userData.k = 0; S.cut.heat.visible = S.cut.smoke.visible = S.cut.press.visible = false;
  BILL.length = 0; const fx = sh.f(t, k) ?? {};
  for (const o of BILL) o.quaternion.copy(camera.quaternion);
  frame(fx.scene, t, { bloom: 0.35, ...fx });
  if (location.search.includes('nocap')) return;
  drawCaption(CAPS.find((c) => t >= c.s && t < c.e), t, fx.cap ?? sh.cap);
  drawNote(fx.note); if (fx.tag) drawTag(fx.tag, t);
}
