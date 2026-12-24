// Cenários e personagens do EP. 10 (Natal): telhado com neve, chaminé em corte, sala com lareira, casa brasileira, Papai Noel, rena e gato.
import { THREE, makePerson, toon, glow, box, cyl, ball, at, textTex, sign, lights, dust, rnd, lerp, clamp, v3 } from './world.js';

const G = () => new THREE.Group();
const cone = (r, h, m, seg = 24) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m); c.castShadow = true; c.receiveShadow = true; return c; };
const torus = (R, r, m, seg = 40) => { const c = new THREE.Mesh(new THREE.TorusGeometry(R, r, 12, seg), m); c.castShadow = true; return c; };
const SNOW = '#dfe8fb';

// ---------------- tijolos ----------------
const brickCanvas = textTex([], { w: 512, h: 512, draw: (g) => {
  g.fillStyle = '#6b4038'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { const x = c * 128 + (r % 2 ? 64 : 0), n = rnd(r * 7 + ((c + 4) % 4) * 3); g.fillStyle = `hsl(${10 + n * 8},${48 + n * 10}%,${38 + n * 12}%)`; g.beginPath(); g.roundRect(x + 5, r * 64 + 5, 118, 54, 8); g.fill(); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 12, r * 64 + 9, 100, 7); }
} });
export function brick(w, h, d, tint = '#ffffff', s = 0.55) {
  const mk = (u, v) => { const t = brickCanvas.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(u / s, v / s); t.needsUpdate = true; return toon(tint, { map: t }); };
  const x = mk(d, h), y = mk(w, d), z = mk(w, h);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [x, x, y, y, z, z]); m.castShadow = m.receiveShadow = true; return m;
}

// ---------------- partículas ----------------
const flake = textTex([], { w: 64, h: 64, draw: (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, '#fff'); r.addColorStop(0.55, 'rgba(255,255,255,.95)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); } });
export function snow(scene, n = 500, size = [12, 7, 9], center = [0, 2.5, 0]) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', map: flake, size: 0.06, transparent: true, opacity: 0.9, depthWrite: false }));
  m.position.set(...center); m.frustumCulled = false; scene.add(m);
  m.userData.tick = (t) => { for (let i = 0; i < n; i++) { const f = (rnd(i + 5) + t * (0.09 + rnd(i) * 0.07)) % 1; p[i * 3] = (rnd(i + 31) - 0.5) * size[0] + Math.sin(t * 0.9 + i) * 0.18; p[i * 3 + 1] = (0.5 - f) * size[1]; p[i * 3 + 2] = (rnd(i + 77) - 0.5) * size[2]; } g.attributes.position.needsUpdate = true; };
  return m;
}
// fumaça / vapor: bolinhas que sobem e crescem
export function puffs(n = 22, color = '#6d6a78', op = 0.55) {
  const g = G(); for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshToonMaterial({ color, transparent: true, opacity: op, depthWrite: false })); g.add(b); }
  g.userData.set = (t, from, h = 1.6, spread = 0.35, k = 1, speed = 0.55, sz = 1) => { g.visible = k > 0.01; g.children.forEach((b, i) => { const u = (t * speed + i / n) % 1; b.position.set(from[0] + (rnd(i) - 0.5) * spread * (0.4 + u * 2) + Math.sin(t * 2 + i) * 0.05, from[1] + u * h, from[2] + (rnd(i + 9) - 0.5) * spread * (0.4 + u)); b.scale.setScalar((0.5 + u * 1.7) * sz); b.material.opacity = op * k * Math.min(1, u * 6) * (1 - u); }); };
  g.visible = false; return g;
}
// setas de ar quente subindo
export function heatArrows(n = 7, color = '#ff8a3a') {
  const g = G(), m = glow(color, 1.7); for (let i = 0; i < n; i++) { const a = G(); a.add(at(cone(0.055, 0.1, m, 4), 0, 0.1, 0)); a.add(cyl(0.017, 0.017, 0.13, m, 8)); g.add(a); }
  g.userData.set = (t, x, y0, y1, w, z) => { g.children.forEach((a, i) => { const u = (t * 0.7 + i / n) % 1; a.position.set(x + (i % 3 - 1) * w, lerp(y0, y1, u), z); a.scale.setScalar(Math.max(0.01, Math.min(1, u * 5, (1 - u) * 5))); }); };
  return g;
}
export function fire(s = 1) {
  const g = G(), flames = [];
  for (let i = 0; i < 3; i++) { const l = cyl(0.06, 0.06, 0.6, toon('#6b4024'), 12); l.rotation.z = Math.PI / 2; l.rotation.y = (i - 1) * 0.5; l.position.set(0, 0.06 + (i === 1 ? 0.09 : 0), (i - 1) * 0.07); g.add(l); }
  const cols = [['#ff4a12', 1.25], ['#ff8a1c', 1.4], ['#ffd24a', 1.5]];
  for (let i = 0; i < 15; i++) { const L = i % 3; const prof = [[0, 0], [0.09, 0.05], [0.115, 0.14], [0.08, 0.28], [0.03, 0.42], [0, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)); const f = new THREE.Mesh(new THREE.LatheGeometry(prof, 14), glow(...cols[L])); f.userData.b = [(rnd(i) - 0.5) * 0.44 * (1 - L * 0.25), 0.1, (rnd(i + 4) - 0.5) * 0.1 + L * 0.06, 1.05 - L * 0.26 - Math.abs(rnd(i) - 0.5) * 0.6]; g.add(f); flames.push(f); }
  const light = new THREE.PointLight('#ff9a4a', 5, 4, 1.8); light.position.set(0, 0.45, 0.45); g.add(light);
  g.userData.k = 1;
  g.userData.tick = (t) => { const k = g.userData.k; flames.forEach((f, i) => { const [x, y, z, h] = f.userData.b; f.visible = k > 0.02; f.position.set(x + Math.sin(t * 7 + i * 2) * 0.015, y, z); f.scale.set(k * (0.9 + 0.12 * Math.sin(t * 11 + i)), Math.max(0.01, k * h * (1 + 0.25 * Math.sin(t * 13 + i * 1.9))), k); f.rotation.z = Math.sin(t * 6 + i) * 0.12; }); light.intensity = k * (2.4 + Math.sin(t * 17) * 0.4); };
  g.scale.setScalar(s); return g;
}
function bulbs(curve, n, cols = ['#ff4d4d', '#ffd23a', '#46e07a', '#4aa8ff'], r = 0.035) {
  const g = G(); g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.008, 5), toon('#1f4a33')));
  const ms = cols.map((c) => glow(c, 1.6)), base = ms.map((m) => m.color.clone());
  for (let i = 0; i < n; i++) { const b = ball(r, ms[i % ms.length], 10); b.castShadow = false; b.position.copy(curve.getPoint(i / (n - 1))); b.position.y -= 0.03; g.add(b); }
  g.userData.tick = (t) => ms.forEach((m, i) => m.color.copy(base[i]).multiplyScalar(0.55 + 0.45 * Math.abs(Math.sin(t * 2.6 + i * 1.5))));
  return g;
}
const sag = (a, b, d = 0.18, n = 3) => { const pts = []; for (let i = 0; i <= n * 6; i++) { const u = i / (n * 6); pts.push(v3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.abs(Math.sin(u * n * Math.PI)) * d, lerp(a[2], b[2], u))); } return new THREE.CatmullRomCurve3(pts); };

// ---------------- gorro, Papai Noel ----------------
export function santaHat(hr = 0.205, s = 1) {
  const g = G(), red = toon('#d8262f'), w = toon('#eef1f8');
  const brim = torus(hr * 0.86, hr * 0.17, w); brim.rotation.x = Math.PI / 2; g.add(brim);
  const seg = [[0.84, 0.62, 0.3, 0, 0], [0.62, 0.36, 0.34, 0.12, -0.25], [0.36, 0.15, 0.36, 0.42, -0.75]]; let y = 0.12 * hr, x = 0;
  for (const [a, b, h, dx, rz] of seg) { const c = cyl(b * hr, a * hr, h * hr * 1.15, red, 28); c.position.set(x + dx * hr * 0.5, y + h * hr * 0.5, 0); c.rotation.z = rz; g.add(c); const j = ball(b * hr, red, 18); j.position.set(x + dx * hr * 0.95, y + h * hr * 0.98, 0); g.add(j); x += dx * hr; y += h * hr * (1 - Math.abs(rz) * 0.35); }
  const pom = ball(hr * 0.2, w, 16); pom.position.set(x + hr * 0.12, y - hr * 0.02, 0); g.add(pom);
  g.scale.setScalar(s); return g;
}
export function makeSanta() {
  const P = makePerson({ skin: '#eab48c', shirt: '#d0222c', pants: '#c01f29', shoe: '#23202b', sole: '#15131b', hoodie: false, bald: true, puffs: '#eef1f8', puffShade: '#d3d9e8', mustache: true, headR: 0.22, wrist: '#ffffff' });
  const w = toon('#eef1f8'), w2 = toon('#dbe1ef'), red = toon('#d0222c'), blk = toon('#1c1a24'), gold = toon('#f4bb35'); const hr = 0.22;
  const hat = santaHat(hr); hat.position.set(0, hr * 0.62, -0.01); hat.rotation.x = -0.16; P.head.add(hat);
  // barba em volta do queixo (a boca fica livre)
  for (let i = 0; i < 26; i++) { const a = -1.35 + (i % 13) / 12 * 2.7, row = i < 13 ? 0 : 1; const b = ball(hr * (0.27 - row * 0.02 + rnd(i) * 0.05), i % 3 ? w : w2, 14); b.position.set(Math.sin(a) * hr * (0.9 - row * 0.22), -hr * (0.36 + Math.cos(a) * 0.42 + row * 0.3), Math.cos(a) * hr * (0.74 - row * 0.1)); P.head.add(b); }
  const tip = ball(hr * 0.36, w, 18); tip.position.set(0, -hr * 1.28, hr * 0.5); tip.scale.set(1, 1.1, 0.7); P.head.add(tip);
  // barriga de 60 cm, cinto e gola de pelúcia
  const B = G(); B.position.set(0, 0.13, 0.03); P.spine.add(B);
  const bel = ball(0.3, red, 36); bel.scale.set(1, 0.9, 0.93); B.add(bel);
  const belt = torus(0.296, 0.032, blk, 48); belt.rotation.x = Math.PI / 2; belt.scale.set(1, 0.93, 1.5); belt.position.y = -0.045; B.add(belt);
  const bk = box(0.13, 0.11, 0.03, gold, 0.015); bk.position.set(0, -0.045, 0.3); B.add(bk); const bi = box(0.075, 0.055, 0.035, blk, 0.008); bi.position.copy(bk.position); B.add(bi);
  for (let i = 0; i < 3; i++) { const b = ball(0.024, w, 10); const a = 0.35 + i * 0.32; b.position.set(0, Math.sin(a) * 0.27, Math.cos(a) * 0.29); B.add(b); }
  const hem = torus(0.215, 0.045, w); hem.rotation.x = Math.PI / 2; hem.position.set(0, -0.14, 0.02); P.spine.add(hem);
  for (const J of [P.L, P.R]) { const c = torus(0.045, 0.024, w, 20); c.rotation.x = Math.PI / 2; c.position.y = -0.2; J.el.add(c); J.hand.material = toon('#1f7a4a'); }
  for (const J of [P.LL, P.LR]) { const c = torus(0.062, 0.028, w, 20); c.rotation.x = Math.PI / 2; c.position.y = -0.2; J.kn.add(c); const bt = cyl(0.074, 0.074, 0.13, blk, 18); bt.position.y = -0.27; J.kn.add(bt); }
  P.tum = (sx = 1, jig = 0) => B.scale.set(sx * (1 + jig * 0.05), (1 / Math.sqrt(sx)) * (1 - jig * 0.05), (1 / Math.sqrt(sx)) * (1 + jig * 0.05));
  P.invis = () => {}; // sem efeito de vidro
  for (const m of [P.root]) m.traverse((o) => { if (o.material === P.glass) o.visible = false; });
  return P;
}
export function sack(s = 1) {
  const g = G(), m = toon('#8a5a33'); const b = ball(0.34, m, 24); b.scale.set(1, 1.1, 0.9); b.position.y = 0.36; g.add(b); const n = cyl(0.17, 0.12, 0.14, m, 16); n.position.y = 0.78; g.add(n); const r = torus(0.125, 0.022, toon('#f4bb35')); r.rotation.x = Math.PI / 2; r.position.y = 0.72; g.add(r);
  const gf = gift('#1f9e8f', '#ffd23a', 0.2); gf.position.set(0.02, 0.82, 0); gf.rotation.z = 0.3; g.add(gf); g.scale.setScalar(s); return g;
}
export function gift(c = '#d8262f', r = '#ffd23a', s = 0.35, h = 1) {
  const g = G(); const b = box(1, h, 1, toon(c), 0.04); b.position.y = h / 2; g.add(b); const rm = toon(r);
  const a = box(0.16, h + 0.02, 1.02, rm, 0.01); a.position.y = h / 2; g.add(a); const d = box(1.02, h + 0.02, 0.16, rm, 0.01); d.position.y = h / 2; g.add(d);
  for (const x of [-1, 1]) { const l = torus(0.15, 0.05, rm, 20); l.position.set(x * 0.15, h + 0.12, 0); l.rotation.set(0, 0.3 * x, x * 0.4); l.scale.set(1.2, 0.8, 1); g.add(l); } g.scale.setScalar(s); return g;
}

// ---------------- animais ----------------
export function reindeer(redNose = true) {
  const g = G(), m = toon('#94603a'), l = toon('#c99a6b'), d = toon('#4a2e1e'), an = toon('#d8b98a');
  const b = ball(0.3, m, 24); b.scale.set(0.8, 0.85, 1.4); b.position.y = 0.85; g.add(b);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const lg = cyl(0.05, 0.04, 0.62, m, 12); lg.position.set(x * 0.13, 0.36, z * 0.26); g.add(lg); const h = cyl(0.05, 0.055, 0.08, d, 12); h.position.set(x * 0.13, 0.04, z * 0.26); g.add(h); }
  const nk = cyl(0.09, 0.14, 0.45, m, 16); nk.position.set(0, 1.16, 0.38); nk.rotation.x = 0.45; g.add(nk);
  const H = G(); H.position.set(0, 1.42, 0.52); g.add(H); const hd = ball(0.17, m, 20); hd.scale.set(0.9, 0.95, 1.05); H.add(hd); const mz = ball(0.11, l, 18); mz.position.set(0, -0.06, 0.17); mz.scale.set(1, 0.85, 1.05); H.add(mz);
  const ns = ball(0.05, redNose ? glow('#ff3a3a', 1.5) : d, 14); ns.position.set(0, -0.01, 0.29); H.add(ns);
  for (const x of [-1, 1]) { const e = ball(0.032, toon('#1c1a24'), 12); e.position.set(x * 0.085, 0.05, 0.145); H.add(e); const w = ball(0.01, glow('#fff', 1), 8); w.position.set(x * 0.08, 0.064, 0.172); H.add(w); const er = ball(0.06, m, 12); er.scale.set(1.5, 0.6, 0.5); er.position.set(x * 0.2, 0.06, -0.02); er.rotation.z = x * 0.3; H.add(er);
    const rod = (p, q, r = 0.018) => { const a = v3(...p), c = v3(...q); const s = cyl(r * 0.8, r, a.distanceTo(c), an, 8); s.position.copy(a).lerp(c, 0.5); s.quaternion.setFromUnitVectors(v3(0, 1, 0), c.sub(a).normalize()); H.add(s); };
    rod([x * 0.07, 0.14, -0.02], [x * 0.2, 0.36, -0.06]); rod([x * 0.2, 0.36, -0.06], [x * 0.2, 0.56, -0.02]); rod([x * 0.2, 0.36, -0.06], [x * 0.34, 0.47, -0.04]); rod([x * 0.13, 0.25, -0.04], [x * 0.1, 0.4, 0.04]); }
  const col = torus(0.125, 0.025, toon('#d8262f'), 24); col.position.set(0, 1.16, 0.38); col.rotation.x = Math.PI / 2 + 0.45; g.add(col);
  g.userData.head = H; return g;
}
export function sleigh() {
  const g = G(), r = toon('#c41f2a'), go = toon('#f4bb35'); const b = box(0.9, 0.42, 1.5, r, 0.12); b.position.y = 0.48; g.add(b); const bk = box(0.92, 0.6, 0.2, r, 0.1); bk.position.set(0, 0.8, -0.68); g.add(bk);
  const tr = box(0.96, 0.07, 1.56, go, 0.03); tr.position.y = 0.7; g.add(tr);
  for (const x of [-1, 1]) { const c = new THREE.CatmullRomCurve3([v3(x * 0.4, 0.06, -0.9), v3(x * 0.4, 0.06, 0.6), v3(x * 0.4, 0.2, 0.98), v3(x * 0.4, 0.5, 0.95)]); const s = new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.035, 8), go); s.castShadow = true; g.add(s); for (const z of [-0.5, 0.4]) { const p = cyl(0.025, 0.025, 0.25, go, 8); p.position.set(x * 0.4, 0.18, z); g.add(p); } }
  const sk = sack(1.05); sk.position.set(0, 0.55, -0.2); g.add(sk); return g;
}
export function cat() {
  const g = G(), o = toon('#f08a2c'), w = toon('#fff0dc'), dk = toon('#c9651a'), ink = toon('#1c1a24');
  const body = G(); g.add(body); const b = ball(0.16, o, 24); b.scale.set(0.95, 0.95, 1.5); b.position.y = 0.27; body.add(b); const ch = ball(0.1, w, 18); ch.position.set(0, 0.25, 0.17); body.add(ch);
  for (let i = 0; i < 3; i++) { const s = torus(0.142, 0.014, dk, 28); s.scale.set(0.98, 0.98, 1); s.position.set(0, 0.275, -0.14 + i * 0.09); body.add(s); }
  const legs = []; for (const x of [-1, 1]) for (const z of [-1, 1]) { const L = G(); L.position.set(x * 0.085, 0.2, z * 0.14); const l = cyl(0.038, 0.034, 0.18, o, 12); l.position.y = -0.09; L.add(l); const p = ball(0.045, w, 12); p.scale.set(1, 0.6, 1.25); p.position.set(0, -0.175, 0.015); L.add(p); body.add(L); legs.push(L); }
  const H = G(); H.position.set(0, 0.44, 0.24); g.add(H); const hd = ball(0.145, o, 28); hd.scale.set(1.08, 0.94, 0.95); H.add(hd); const mz = ball(0.06, w, 16); mz.scale.set(1.35, 0.8, 0.8); mz.position.set(0, -0.045, 0.115); H.add(mz); const n = ball(0.017, toon('#ff7a8a'), 10); n.scale.set(1.3, 0.8, 1); n.position.set(0, -0.018, 0.163); H.add(n);
  const eyes = []; for (const x of [-1, 1]) { const e = ball(0.036, toon('#c8f060'), 16); e.scale.set(1, 1.1, 0.5); e.position.set(x * 0.062, 0.03, 0.118); H.add(e); const p = ball(0.018, ink, 12); p.scale.set(0.6, 1.4, 0.5); p.position.set(x * 0.062, 0.03, 0.134); H.add(p); eyes.push(e, p); const er = cone(0.055, 0.1, o, 4); er.position.set(x * 0.09, 0.15, 0); er.rotation.z = -x * 0.25; H.add(er); const ei = cone(0.032, 0.06, toon('#ffb0a0'), 4); ei.position.set(x * 0.088, 0.143, 0.022); ei.rotation.z = -x * 0.25; H.add(ei);
    for (let k = -1; k <= 1; k++) { const wh = cyl(0.0025, 0.0025, 0.15, w, 5); wh.rotation.z = Math.PI / 2 + k * 0.18 * x; wh.position.set(x * 0.14, -0.04 + k * 0.018, 0.12); H.add(wh); } }
  const T = G(); T.position.set(0, 0.32, -0.22); g.add(T); const tail = []; for (let i = 0; i < 9; i++) { const s = ball(0.034 - i * 0.001, i > 6 ? w : o, 12); T.add(s); tail.push(s); }
  g.userData.set = (t, walk = 0, squash = 1) => { legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 9 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5 * walk; }); body.scale.set(squash, 1 + (1 - squash) * 0.35, 1 + (1 - squash) * 0.3); H.scale.set(lerp(1, squash, 0.35), 1, 1); tail.forEach((s, i) => { const a = i / 9; s.position.set(Math.sin(t * 2.4 + a * 2) * 0.1 * a, a * 0.3, -Math.sin(a * 2.2) * 0.14); }); H.rotation.z = Math.sin(t * 1.8) * 0.06 * (1 - walk); };
  g.userData.set(0); g.userData.head = H; return g;
}

// ---------------- 1. telhado ----------------
function house(i, w = 1.8, h = 1.4, d = 1.6) {
  const g = G(); const b = box(w, h, d, toon(['#5a6fb0', '#8a5f86', '#5f8a93', '#9a7058'][i % 4]), 0); b.position.y = h / 2; g.add(b);
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, d * 1.15, 3), toon(SNOW)); rf.rotation.set(Math.PI / 2, Math.PI, 0, 'XYZ'); rf.scale.set(w * 0.68, 1, 0.72); rf.position.y = h + 0.3; g.add(rf);
  for (const x of [-0.25, 0.25]) { const wd = box(w * 0.2, h * 0.3, 0.04, glow('#ffc761', 1.15), 0); wd.position.set(x * w, h * 0.55, d / 2 + 0.01); g.add(wd); } return g;
}
function pine(s = 1) { const g = G(); const m = toon('#1f6b4f'); for (let i = 0; i < 3; i++) { const c = cone(0.6 - i * 0.14, 0.75, m, 14); c.position.y = 0.55 + i * 0.42; g.add(c); const sn = cone(0.4 - i * 0.1, 0.36, toon(SNOW), 14); sn.position.y = 0.76 + i * 0.42; g.add(sn); } g.scale.setScalar(s); return g; }
export const RIM = 0.9; // altura da boca da chaminé do telhado
export function chimney(h = RIM, inner = 0.34, wall = 0.13) {
  const g = G(), o = inner + wall * 2;
  for (const s of [-1, 1]) { const a = brick(wall, h, o); a.position.set(s * (inner + wall) / 2, h / 2, 0); g.add(a); const b = brick(inner, h, wall); b.position.set(0, h / 2, s * (inner + wall) / 2); g.add(b); }
  const cw = wall + 0.09, co = o + 0.14; for (const s of [-1, 1]) { const a = box(cw, 0.1, co, toon('#8d8794'), 0.02); a.position.set(s * (inner + cw) / 2, h - 0.03, 0); g.add(a); const b = box(inner, 0.1, cw, toon('#8d8794'), 0.02); b.position.set(0, h - 0.03, s * (inner + cw) / 2); g.add(b);
    const c = box(cw * 0.95, 0.07, co, toon(SNOW), 0.03); c.position.set(s * (inner + cw) / 2, h + 0.04, 0); g.add(c); const d = box(inner + 0.05, 0.07, cw * 0.95, toon(SNOW), 0.03); d.position.set(0, h + 0.04, s * (inner + cw) / 2); g.add(d); }
  const ins = box(inner, 0.02, inner, new THREE.MeshBasicMaterial({ color: '#0a0810' }), 0); ins.position.y = 0.2; g.add(ins); return g;
}
export function roof() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#10184a'); s.fog = new THREE.Fog('#1a2560', 12, 42);
  lights(s, { sky: '#a9bcff', ground: '#3b3566', hemi: 1.25, key: '#dfe6ff', keyI: 1.7, keyPos: [-4, 8, 6], rim: '#7fb4ff', rimI: 1.6, shadowSize: 5 });
  const warm = new THREE.PointLight('#ffb060', 1.6, 7, 1.6); warm.position.set(1.4, 1.6, 2.4); s.add(warm);
  const sk = sign(90, 50, textTex([], { w: 1024, h: 570, draw: (g) => { const gr = g.createLinearGradient(0, 0, 0, 570); gr.addColorStop(0, '#080d33'); gr.addColorStop(0.6, '#1d2a78'); gr.addColorStop(1, '#5a4c9a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 570); g.fillStyle = '#fff'; for (let i = 0; i < 260; i++) { g.globalAlpha = 0.3 + rnd(i) * 0.7; const r = 0.6 + rnd(i + 2) * 1.1; g.beginPath(); g.arc(rnd(i + 3) * 1024, rnd(i + 7) * 430, r, 0, 7); g.fill(); } g.globalAlpha = 1; } }), { basic: true }); sk.material.fog = false; at(sk, 0, 11, -38, s);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(2.7, 48), glow('#fff0c4', 0.98)); moon.material.fog = false; at(moon, -4.2, 11.5, -36, s);
  // telhado: laje nevada com beiral de telhas e pingentes de gelo
  at(box(8, 0.3, 4.6, toon(SNOW), 0.14), 0, -0.15, -0.4, s); at(box(7.9, 0.3, 4.5, toon('#8f3f36'), 0.04), 0, -0.42, -0.4, s);
  for (let i = 0; i < 12; i++) { const m = ball(0.35 + rnd(i) * 0.3, toon(SNOW), 18); m.scale.y = 0.28; at(m, (rnd(i + 3) - 0.5) * 7, 0, -1.6 - rnd(i + 8) * 1.0, s); m.castShadow = false; }
  for (let i = 0; i < 34; i++) { const c = cone(0.035, 0.18 + rnd(i) * 0.25, toon('#cfe6ff'), 7); c.rotation.x = Math.PI; at(c, -3.9 + i * 0.236, -0.62, 1.86, s); }
  const wall = brick(7.4, 5, 4.2, '#d8c0b0'); at(wall, 0, -3.05, -0.4, s);
  at(box(120, 0.2, 90, toon('#c4d2f2'), 0), 0, -5.4, -20, s);
  for (let i = 0; i < 16; i++) { const h = house(i, 2.4, 1.9, 2.2); at(h, (i % 8 - 3.5) * 4.1 + rnd(i) * 1.6, -5.3, -9 - Math.floor(i / 8) * 7 - rnd(i + 3) * 3, s); h.rotation.y = (rnd(i + 6) - 0.5) * 0.6; }
  for (let i = 0; i < 22; i++) at(pine(1.3 + rnd(i) * 0.9), (rnd(i + 1) - 0.5) * 34, -5.3, -7 - rnd(i + 2) * 16, s);
  const ch = chimney(); s.add(ch);
  const sl = sleigh(); at(sl, 2.35, 0, -1.5, s); sl.rotation.y = 0.5; const rd = reindeer(); at(rd, 1.75, 0, -0.75, s); rd.rotation.y = -0.35; rd.scale.setScalar(0.85);
  const gl = bulbs(sag([-3.9, -0.28, 1.95], [3.9, -0.28, 1.95], 0.14, 9), 46); s.add(gl);
  snow(s, 520, [11, 7, 9], [0, 2.6, 0]);
  return { scene: s, ch, sl, rd, warm };
}

// ---------------- 2. chaminé em corte ----------------
export const TOP = 3.0;
export function cutaway() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#141c55'); s.fog = new THREE.Fog('#141c55', 12, 30);
  lights(s, { sky: '#c9d4ff', ground: '#6a4a50', hemi: 1.35, key: '#fff0dc', keyI: 1.7, keyPos: [2.5, 7, 7], rimI: 1.0, shadowSize: 5 });
  const I = 0.36, D = 0.5;
  for (const x of [-1, 1]) { at(brick(0.32, TOP - 0.75, D, '#ffffff', 0.42), x * (I / 2 + 0.16), 0.75 + (TOP - 0.75) / 2, 0, s); at(box(4, TOP - 0.45, D - 0.1, toon('#e7d3b4'), 0), x * (I / 2 + 0.32 + 2), (TOP - 0.45) / 2, -0.05, s);
    at(box(4.1, 0.16, D + 0.3, toon(SNOW), 0.06), x * (I / 2 + 0.36 + 2.05), TOP - 0.4, 0, s); at(box(0.4, 0.09, D + 0.14, toon('#8d8794'), 0.02), x * (I / 2 + 0.2), TOP, 0, s); at(brick(0.34, 0.75, D, '#ffffff', 0.42), x * 0.68, 0.375, 0, s);
    at(brick(0.42, 0.16, D, '#ffffff', 0.42), x * (I / 2 + 0.21), 0.8, 0, s); }
  at(brick(I + 1.4, TOP, 0.08, '#8a6a68', 0.42), 0, TOP / 2, -D / 2 - 0.02, s);
  at(box(9, 0.2, 3, toon('#7a4a2b'), 0), 0, -0.1, 0.4, s);
  const f = fire(0.72); at(f, 0, 0, 0.02, s);
  const heat = heatArrows(9); s.add(heat); const smoke = puffs(30, '#7b7684', 0.6); s.add(smoke);
  // setas de aperto e faíscas de atrito
  const press = G(), pm = glow('#ff4d5e', 1.7); for (const x of [-1, 1]) { const a = G(); const c = cone(0.085, 0.15, pm, 20); c.rotation.z = x * Math.PI / 2; c.position.x = -x * 0.1; a.add(c); const b = cyl(0.03, 0.03, 0.18, pm, 10); b.rotation.z = Math.PI / 2; b.position.x = x * 0.06; a.add(b); a.userData.x = x; press.add(a); } s.add(press);
  press.userData.set = (t, y, w, z) => press.children.forEach((a) => a.position.set(a.userData.x * (w + Math.abs(Math.sin(t * 5)) * 0.07), y, z));
  for (let i = 0; i < 60; i++) { const b = ball(0.03 + rnd(i) * 0.03, glow('#ffffff', 0.6 + rnd(i + 1) * 0.4), 6); b.castShadow = false; at(b, (rnd(i + 5) - 0.5) * 16, TOP + rnd(i + 9) * 7, -8, s); }
  snow(s, 160, [6, 3, 0.8], [0, TOP + 1.4, 0.7]);
  return { scene: s, fire: f, heat, smoke, press };
}

// ---------------- 3. sala com lareira ----------------
export function xmasTree(h = 2.3) {
  const g = G(), m = [toon('#1c7a4c'), toon('#23905a')]; const tk = cyl(0.09, 0.11, 0.3, toon('#6b4024'), 12); tk.position.y = 0.15; g.add(tk);
  for (let i = 0; i < 5; i++) { const c = cone(0.74 - i * 0.125, 0.66, m[i % 2], 22); c.position.y = 0.52 + i * 0.36; g.add(c); }
  const cols = ['#ff4d4d', '#ffd23a', '#4aa8ff', '#ff8ad0'], ms = cols.map((c) => glow(c, 1.35)), bs = ms.map((x) => x.color.clone());
  for (let i = 0; i < 46; i++) { const u = i / 46, a = i * 2.4, y = 0.36 + u * 1.75, r = 0.72 * (1 - u * 0.86); const b = ball(i % 3 ? 0.032 : 0.06, i % 3 ? ms[i % 4] : toon(cols[i % 4]), 12); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(b); }
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.075 : 0.17, a = Math.PI / 2 + i * Math.PI / 5; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const st = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelSize: 0.01, bevelThickness: 0.01 }), glow('#ffd84a', 1.4)); st.position.set(0, 2.42, -0.02); g.add(st);
  g.userData.tick = (t) => ms.forEach((x, i) => x.color.copy(bs[i]).multiplyScalar(0.5 + 0.5 * Math.abs(Math.sin(t * 2.2 + i * 1.3)))); g.scale.setScalar(h / 2.3); return g;
}
export function living() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#3a2233');
  lights(s, { sky: '#ffdcb8', ground: '#5a3040', hemi: 1.25, key: '#fff0dd', keyI: 1.25, keyPos: [3, 6, 6], rim: '#ff9a6a', rimI: 0.8, shadowSize: 5 });
  const ft = textTex([], { w: 512, h: 512, draw: (g) => { for (let i = 0; i < 6; i++) { g.fillStyle = `hsl(24,42%,${30 + rnd(i) * 7}%)`; g.fillRect(0, i * 86, 512, 84); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i * 86 + 83, 512, 3); g.fillRect(rnd(i + 5) * 512, i * 86, 3, 84); } } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(5, 5);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toon('#ffffff', { map: ft })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; s.add(fl);
  const wt = textTex([], { w: 512, h: 512, draw: (g) => { g.fillStyle = '#2f6b62'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#35776d'; for (let i = 0; i < 8; i += 2) g.fillRect(i * 64, 0, 64, 512); } }); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(6, 1);
  const wl = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), toon('#ffffff', { map: wt })); wl.receiveShadow = true; at(wl, 0, 3, -1.8, s); at(box(14, 0.22, 0.08, toon('#e7d3b4'), 0.01), 0, 0.11, -1.74, s);
  // lareira
  for (const x of [-1, 1]) at(brick(0.36, 0.95, 0.55), x * 0.72, 0.475, -1.5, s); at(brick(1.8, 0.3, 0.55), 0, 1.1, -1.5, s); at(brick(1.35, 4.6, 0.4, '#cdbdbb'), 0, 3.6, -1.58, s);
  at(box(1.08, 0.95, 0.03, toon('#1d1518'), 0), 0, 0.475, -1.69, s); at(box(2.15, 0.1, 0.72, toon('#7a4a2b'), 0.03), 0, 1.3, -1.45, s); at(box(1.9, 0.07, 0.95, toon('#6d6570'), 0.02), 0, 0.035, -1.35, s);
  const f = fire(0.85); at(f, 0, 0.05, -1.48, s);
  s.add(bulbs(sag([-1.05, 1.27, -1.06], [1.05, 1.27, -1.06], 0.1, 4), 21));
  ['#d8262f', '#1f8f4f', '#f5b82e'].forEach((c, i) => { const k = G(); const a = box(0.13, 0.26, 0.07, toon(c), 0.03); k.add(a); const b = box(0.2, 0.11, 0.075, toon(c), 0.04); b.position.set(0.04, -0.15, 0); k.add(b); const w = box(0.15, 0.07, 0.085, toon('#eef1f8'), 0.02); w.position.y = 0.13; k.add(w); at(k, [-0.72, 0.42, 0.78][i], 1.0, -1.17, s); });
  const wr = torus(0.27, 0.075, toon('#1f8f4f'), 30); at(wr, 0, 2.05, -1.33, s); for (let i = 0; i < 8; i++) at(ball(0.035, toon('#e03038'), 10), Math.cos(i * 0.785) * 0.27, 2.05 + Math.sin(i * 0.785) * 0.27, -1.25, s); const bow = box(0.2, 0.09, 0.05, toon('#d8262f'), 0.03); at(bow, 0, 1.8, -1.25, s);
  // janela com neve
  const wn = sign(1.0, 1.25, textTex([], { w: 400, h: 500, draw: (g) => { const gr = g.createLinearGradient(0, 0, 0, 500); gr.addColorStop(0, '#0d1650'); gr.addColorStop(1, '#4a5cb8'); g.fillStyle = gr; g.fillRect(0, 0, 400, 500); g.fillStyle = '#e6edff'; for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(rnd(i) * 400, rnd(i + 4) * 500, 2 + rnd(i + 8) * 4, 0, 7); g.fill(); } g.beginPath(); g.ellipse(200, 500, 260, 70, 0, 0, 7); g.fill(); g.fillStyle = '#e7d3b4'; g.fillRect(190, 0, 20, 500); g.fillRect(0, 240, 400, 20); } }), { basic: true }); at(box(1.16, 1.42, 0.06, toon('#e7d3b4'), 0.02), 1.75, 1.85, -1.78, s); at(wn, 1.75, 1.85, -1.74, s);
  const tr = xmasTree(2.35); at(tr, -1.55, 0, -1.0, s);
  [['#d8262f', '#ffd23a', 0.36, 1.05, -0.35, 0.3], ['#1f9e8f', '#ffffff', 0.28, 0.8, -0.1, -0.4], ['#f5b82e', '#d8262f', 0.3, 1.0, -0.35, 0.1]].forEach(([a, b, z, h, dz, ry], i) => { const g = gift(a, b, z, h); at(g, [-1.95, -1.45, -1.0][i], 0, dz + (i === 2 ? -0.1 : 0), s); g.rotation.y = ry; });
  const rug = cyl(1.25, 1.25, 0.025, toon('#b52a35'), 48); at(rug, 0, 0.012, 0.4, s); const r2 = cyl(1.05, 1.05, 0.03, toon('#efe0c4'), 48); at(r2, 0, 0.013, 0.4, s); const r3 = cyl(0.95, 0.95, 0.034, toon('#b52a35'), 48); at(r3, 0, 0.014, 0.4, s);
  dust(s, 120, [5, 3, 4], '#ffd9a0', [0, 1.6, 0]);
  const steam = puffs(26, '#e8ecf5', 0.6); s.add(steam);
  return { scene: s, fire: f, steam, tree: tr };
}

// ---------------- 4. casa brasileira (sem chaminé) ----------------
function palm(h = 3) { const g = G(); const m = toon('#8a6238'); for (let i = 0; i < 9; i++) { const c = cyl(0.075, 0.1, h / 9 * 1.05, m, 12); c.position.set(Math.sin(i * 0.16) * 0.22, (i + 0.5) * h / 9, 0); g.add(c); } const lm = toon('#23905a', { side: THREE.DoubleSide }); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; for (let k = 0; k < 6; k++) { const l = box(0.3, 0.02, 0.2 - k * 0.025, lm, 0.005); const r = 0.14 + k * 0.23; l.position.set(0.22 + Math.cos(a) * r, h + 0.1 + Math.sin(k * 0.55) * 0.2 - k * k * 0.035, Math.sin(a) * r); l.rotation.set(0, -a, 0.3 - k * 0.24, 'YXZ'); g.add(l); } } for (let i = 0; i < 3; i++) { const c = ball(0.09, toon('#5a8a3a'), 12); c.position.set(0.22 + Math.cos(i * 2) * 0.13, h - 0.05, Math.sin(i * 2) * 0.13); g.add(c); } return g; }
export function brHouse(col = '#f2a65a', door = true) {
  const g = G(), W = 3.3, H = 2.3, D = 2.2; const w = toon(col);
  // parede da frente com vão da porta
  if (door) { at(box(1.2, H, 0.14, w, 0), -1.05, H / 2, D / 2, g); at(box(1.2, H, 0.14, w, 0), 1.05, H / 2, D / 2, g); at(box(0.9, H - 1.95, 0.14, w, 0), 0, 1.95 + (H - 1.95) / 2, D / 2, g); at(box(W, H, 0.1, w, 0), 0, H / 2, -D / 2, g); for (const x of [-1, 1]) at(box(0.1, H, D, w, 0), x * (W / 2 - 0.05), H / 2, 0, g); at(box(1.6, 1.98, 0.05, glow('#f0a850', 0.8), 0), 0, 1, 0.3, g); }
  else at(box(W, H, D, w, 0), 0, H / 2, 0, g);
  const tm = toon('#c9552f'), tm2 = toon('#a94324');
  for (const z of [1, -1]) { const P = G(); P.position.set(0, H + 0.02, z * (D / 2 + 0.3)); P.rotation.x = z * 0.5; g.add(P); const L = 1.62; for (let i = 0; i < 20; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, L, 10), i % 2 ? tm : tm2); c.rotation.x = Math.PI / 2; c.position.set(-1.86 + i * 0.196, 0, -z * L / 2); c.castShadow = c.receiveShadow = true; P.add(c); } }
  const gb = new THREE.Mesh(new THREE.BoxGeometry(W, 0.5, 1.3), w); gb.position.y = H + 0.15; g.add(gb); const rg = cyl(0.11, 0.11, 4.0, tm2, 12); rg.rotation.z = Math.PI / 2; rg.position.set(0, H + 0.8, 0); g.add(rg);
  const fr = toon('#fff3dc'); for (const x of [-1.05, 1.05]) { at(box(0.78, 0.88, 0.08, fr, 0.01), x, 1.3, D / 2 + 0.06, g); at(box(0.62, 0.72, 0.09, glow('#ffc761', 0.9), 0), x, 1.3, D / 2 + 0.07, g); at(box(0.05, 0.72, 0.1, fr, 0), x, 1.3, D / 2 + 0.075, g); at(box(0.62, 0.05, 0.1, fr, 0), x, 1.3, D / 2 + 0.075, g); }
  const hinge = G(); at(hinge, -0.44, 0, D / 2 + 0.03, g); const dr = box(0.88, 1.94, 0.08, toon('#1f6f8f'), 0.02); dr.position.set(0.44, 0.97, 0); hinge.add(dr); for (const y of [0.55, 1.4]) { const p = box(0.58, 0.6, 0.03, toon('#2a86a8'), 0.02); p.position.set(0.44, y, 0.045); hinge.add(p); } const kn = ball(0.045, toon('#f4bb35'), 14); kn.position.set(0.78, 0.98, 0.08); hinge.add(kn); const wr = torus(0.16, 0.05, toon('#1f8f4f'), 26); wr.position.set(0.44, 1.5, 0.09); hinge.add(wr); const bw = box(0.12, 0.06, 0.05, toon('#d8262f'), 0.02); bw.position.set(0.44, 1.35, 0.13); hinge.add(bw);
  g.add(bulbs(sag([-1.85, H - 0.02, D / 2 + 0.42], [1.85, H - 0.02, D / 2 + 0.42], 0.13, 6), 31));
  g.userData.door = (k) => { hinge.rotation.y = -k * 1.7; }; return g;
}
export function brasil() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#16205e'); s.fog = new THREE.Fog('#2a2f78', 14, 40);
  lights(s, { sky: '#b9c4ff', ground: '#5a4a58', hemi: 1.3, key: '#e6e4ff', keyI: 1.5, keyPos: [3, 8, 7], rim: '#8fb8ff', rimI: 1.0, shadowSize: 7 });
  const sk = sign(90, 50, textTex([], { w: 1024, h: 570, draw: (g) => { const gr = g.createLinearGradient(0, 0, 0, 570); gr.addColorStop(0, '#0a1040'); gr.addColorStop(0.65, '#2c2f86'); gr.addColorStop(1, '#b0608a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 570); g.fillStyle = '#fff'; for (let i = 0; i < 220; i++) { g.globalAlpha = 0.3 + rnd(i) * 0.7; g.beginPath(); g.arc(rnd(i + 3) * 1024, rnd(i + 7) * 400, 0.6 + rnd(i + 2), 0, 7); g.fill(); } g.globalAlpha = 1; } }), { basic: true }); sk.material.fog = false; at(sk, 0, 14, -34, s);
  at(box(60, 0.2, 60, toon('#3f7a4a'), 0), 0, -0.1, -10, s); at(box(60, 0.03, 3.4, toon('#6a6678'), 0), 0, 0.01, 4.6, s); at(box(1.3, 0.04, 2.2, toon('#b8ab9c'), 0), 0, 0.015, 1.9, s);
  const h = brHouse(); s.add(h); const l = new THREE.PointLight('#ffb35c', 1.6, 5, 1.6); l.position.set(0.9, 2.0, 3.0); s.add(l);
  [['#6fc0b0', -4.7, -0.3], ['#e98a9a', 4.7, -0.3], ['#f0d070', -9.3, -0.8], ['#8fa8e8', 9.3, -0.8]].forEach(([c, x, z]) => at(brHouse(c, false), x, 0, z, s)); for (let i = 0; i < 5; i++) at(brHouse(['#e9b08a', '#8ac0a0', '#d08ab0', '#f0d8a0', '#8ab0d0'][i], false), (i - 2) * 4.8 + 1, 0, -7.5, s);
  at(palm(3.4), 2.35, 0, 1.7, s); at(palm(3.9), -2.4, 0, -1.9, s); at(palm(3.6), 6.9, 0, 0.8, s); at(palm(3.7), -7, 0, 0.8, s);
  dust(s, 60, [6, 2, 3], '#d8ff8a', [0, 1.1, 2.2]);
  return { scene: s, house: h };
}
export function goldKey(s = 1) { const g = G(), m = toon('#ffc93a', { emissive: new THREE.Color('#a86a00'), emissiveIntensity: 0.5 }); const r = torus(0.09, 0.028, m, 28); r.position.y = 0.17; g.add(r); const b = cyl(0.024, 0.024, 0.34, m, 12); b.position.y = -0.08; g.add(b); for (const y of [-0.22, -0.14]) { const t = box(0.09, 0.035, 0.03, m, 0.005); t.position.set(0.05, y, 0); g.add(t); } g.scale.setScalar(s); return g; }

// ---------------- 5. objetos do estúdio ----------------
export function book() {
  const g = G(); const cv = box(1.86, 0.05, 1.22, toon('#8a2230'), 0.02); g.add(cv); const pg = box(1.74, 0.06, 1.12, toon('#e6d3a8'), 0.02); pg.position.y = 0.04; g.add(pg);
  const tx = textTex([], { w: 1400, h: 900, draw: (c) => { c.fillStyle = '#f1e0b8'; c.fillRect(0, 0, 1400, 900); const e = c.createLinearGradient(600, 0, 800, 0); e.addColorStop(0, 'rgba(90,50,20,0)'); e.addColorStop(0.5, 'rgba(90,50,20,.5)'); e.addColorStop(1, 'rgba(90,50,20,0)'); c.fillStyle = e; c.fillRect(600, 0, 200, 900); c.textAlign = 'center'; c.fillStyle = '#5a2a1a'; c.font = 'italic 700 62px Georgia, "DejaVu Serif", serif'; c.fillText('Uma visita', 350, 190); c.fillText('de São Nicolau', 350, 275); c.font = '900 190px "Roboto Condensed"'; c.fillStyle = '#b3202c'; c.fillText('1823', 350, 560); c.strokeStyle = '#b3202c'; c.lineWidth = 6; c.strokeRect(70, 70, 560, 760);
    // página da direita: chaminé e trenó em silhueta
    c.fillStyle = '#5a2a1a'; c.fillRect(980, 460, 170, 300); c.fillRect(955, 430, 220, 46); c.beginPath(); c.moveTo(760, 790); c.lineTo(1050, 610); c.lineTo(1340, 790); c.fill(); c.fillStyle = '#b3202c'; c.beginPath(); c.arc(1065, 335, 70, 0, 7); c.fill(); c.beginPath(); c.moveTo(1015, 215); c.lineTo(1115, 215); c.lineTo(1100, 120); c.fill(); c.fillStyle = '#fff8e8'; c.fillRect(1005, 210, 120, 26); c.beginPath(); c.arc(1100, 118, 18, 0, 7); c.fill(); c.beginPath(); c.arc(1065, 275, 40, 0, Math.PI); c.fill(); c.strokeStyle = '#d99a20'; c.lineWidth = 9; c.setLineDash([4, 24]); c.lineCap = 'round'; c.beginPath(); c.moveTo(820, 180); c.quadraticCurveTo(900, 420, 1010, 300); c.stroke(); c.setLineDash([]); } });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.09), toon('#ffffff', { map: tx })); p.rotation.x = -Math.PI / 2; p.position.y = 0.075; g.add(p); return g;
}
// ombros: esterno + clavículas + ombros. solta=true → clavícula "flutuando" (gato); false → presa (gente)
export function shoulders(loose, color) {
  const g = G(), bone = toon('#f6eeda'), jt = toon('#d9cba8'), hi = glow(color, 1.35);
  const st = box(0.16, 0.62, 0.1, bone, 0.05); st.position.y = -0.22; g.add(st);
  for (let i = 0; i < 3; i++) for (const x of [-1, 1]) { const c = new THREE.CatmullRomCurve3([v3(x * 0.07, -0.12 - i * 0.16, 0), v3(x * 0.4, -0.1 - i * 0.17, -0.02), v3(x * 0.5, -0.26 - i * 0.17, -0.2)]); const r = new THREE.Mesh(new THREE.TubeGeometry(c, 24, 0.034, 8), bone); r.castShadow = true; g.add(r); }
  const parts = [-1, 1].map((x) => { const S = G(); const sc = ball(0.17, bone, 22); sc.scale.set(0.7, 1.25, 0.45); sc.position.y = -0.1; S.add(sc); const b = ball(0.1, jt, 18); b.position.set(x * 0.1, 0.04, 0.04); S.add(b); const arm = cyl(0.05, 0.045, 0.6, bone, 14); arm.position.set(x * 0.13, -0.3, 0.05); S.add(arm); g.add(S);
    const C = G(); const L = loose ? 0.2 : 0.5; const c = cyl(0.036, 0.036, L, hi, 12); c.rotation.z = Math.PI / 2; C.add(c); for (const e of [-1, 1]) { const k = ball(0.052, hi, 14); k.position.x = e * L / 2; C.add(k); } g.add(C); return { S, C, x }; });
  g.userData.set = (t, sq = 0) => parts.forEach(({ S, C, x }) => { const X = loose ? lerp(0.66, 0.4, sq) : 0.66; S.position.set(x * X, 0.1, 0); C.position.set(x * (loose ? lerp(0.35, 0.24, sq) : 0.35), 0.14 + (loose ? Math.sin(t * 5 + x) * 0.03 : 0), 0.06); C.rotation.z = loose ? Math.sin(t * 4 + x) * 0.25 : -x * -0.08; });
  g.userData.set(0); return g;
}
export function plate(kind) {
  const g = G(); g.add(cyl(0.36, 0.28, 0.05, toon('#eef1f8'), 36)); const rm = torus(0.35, 0.016, toon('#d8262f')); rm.rotation.x = Math.PI / 2; rm.position.y = 0.025; g.add(rm);
  if (kind === 'biscoito') [[-0.13, 0.05, 0.05], [0.13, 0.05, 0.08], [0, 0.05, -0.13], [0.01, 0.1, 0.02]].forEach(([x, y, z], i) => { const c = cyl(0.13, 0.135, 0.045, toon('#d9984a'), 22); c.position.set(x, y, z); c.rotation.set(0.1 * (i % 2), 0, 0.08); g.add(c); for (let k = 0; k < 6; k++) { const p = ball(0.02, toon('#4a2818'), 8); p.position.set(x + Math.cos(k * 1.05 + i) * 0.075 * (k ? 1 : 0), y + 0.026, z + Math.sin(k * 1.05 + i) * 0.075 * (k ? 1 : 0)); g.add(p); } });
  else for (let i = 0; i < 4; i++) { const c = box(0.3, 0.09, 0.17, toon('#c97a30'), 0.04); c.position.set(i === 3 ? 0 : (i - 1) * 0.02, i === 3 ? 0.15 : 0.06, i === 3 ? 0 : (i - 1) * 0.18); c.rotation.y = 0.15 * (i - 1); g.add(c); const top = box(0.26, 0.02, 0.13, toon('#efc98a'), 0.01); top.position.copy(c.position); top.position.y += 0.047; top.rotation.y = c.rotation.y; g.add(top); for (let k = 0; k < 9; k++) { const p = ball(0.009, toon(k % 2 ? '#8a4a1c' : '#ffffff'), 6); p.position.set(c.position.x + (rnd(k + i) - 0.5) * 0.22, c.position.y + 0.06, c.position.z + (rnd(k + i + 5) - 0.5) * 0.1); g.add(p); } }
  return g;
}
export function bucket() { const g = G(); const m = toon('#3a86d8', { side: THREE.DoubleSide }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.24, 24, 1, true), m); b.castShadow = true; g.add(b); const bt = cyl(0.11, 0.11, 0.01, m, 24); bt.position.y = -0.12; g.add(bt); const r = torus(0.15, 0.012, toon('#cfe0f5'), 28); r.rotation.x = Math.PI / 2; r.position.y = 0.12; g.add(r); return g; }
