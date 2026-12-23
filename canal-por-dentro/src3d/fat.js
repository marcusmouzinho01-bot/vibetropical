// Cenários do EP. 08 (gordura): tecido adiposo, vaso sanguíneo, mitocôndria, praia e objetos de química.
import { THREE, toon, glow, box, cyl, ball, at, textTex, sign, lights, dust, rnd, lerp, clamp, easeOut, back, prog } from './world.js';

// ---------------- moléculas ----------------
const atomM = { C: () => toon('#2b2f3a'), O: () => toon('#ff4b4b'), H: () => toon('#d6dbea') };
function bond(a, b, parent) {
  const d = new THREE.Vector3().subVectors(b, a); const m = cyl(0.025, 0.025, d.length(), toon('#d9dde8'), 8);
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); parent.add(m);
}
export function molecule(kind = 'CO2', s = 1) {
  const g = new THREE.Group(); const P = [];
  if (kind === 'CO2') P.push(['C', 0, 0], ['O', -0.2, 0], ['O', 0.2, 0]);
  else if (kind === 'H2O') P.push(['O', 0, 0], ['H', -0.13, -0.1], ['H', 0.13, -0.1]);
  else P.push(['O', -0.08, 0], ['O', 0.08, 0]); // O2
  const r = { C: 0.1, O: 0.095, H: 0.065 };
  P.forEach(([e, x, y], i) => { const b = ball(r[e], atomM[e](), 16); b.position.set(x, y, 0); g.add(b); if (i) bond(new THREE.Vector3(P[0][1], P[0][2], 0), b.position, g); });
  g.scale.setScalar(s); g.userData.kind = kind; return g;
}
// nuvem de moléculas que voam a partir de um ponto (respiração, saída da mitocôndria)
export function moleculeStream(kinds = ['CO2'], n = 24, s = 0.6) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const m = molecule(kinds[i % kinds.length], s); m.userData.d = [rnd(i + 1), rnd(i + 2) - 0.5, rnd(i + 3) - 0.5, rnd(i + 4)]; g.add(m); }
  // set(t, origem, direção, alcance, ritmo)
  g.userData.set = (t, o, dir, reach = 1.4, rate = 1, on = 1) => {
    g.visible = on > 0;
    g.children.forEach((m, i) => {
      const d = m.userData.d; const u = ((t * rate * 0.5 + d[0]) % 1);
      const spread = 0.25 + u * 0.6;
      m.position.set(o[0] + dir[0] * u * reach + d[1] * spread, o[1] + dir[1] * u * reach + d[2] * spread * 0.6 + u * 0.15, o[2] + dir[2] * u * reach + d[2] * spread);
      m.rotation.set(t * (1 + d[3]), t * 1.3 + i, 0);
      const fade = Math.min(1, u * 6) * Math.min(1, (1 - u) * 4) * on; m.scale.setScalar(Math.max(0.001, fade) * s);
    });
  };
  return g;
}

// triglicerídeo: "E" de glicerol + 3 cadeias de ácido graxo em zigue-zague
export function triglyceride(s = 1) {
  const g = new THREE.Group();
  const gly = box(0.16, 0.9, 0.16, toon('#f4f1e6'), 0.06); g.add(gly);
  const chains = [];
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Group(); c.position.set(0.08, 0.32 - i * 0.32, 0); g.add(c); chains.push(c);
    const pts = []; for (let k = 0; k <= 9; k++) pts.push(new THREE.Vector3(k * 0.17, (k % 2) * 0.09 - 0.045, 0));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.01), 60, 0.035, 8), toon('#ffc21a')); tube.castShadow = true; c.add(tube);
    pts.forEach((p, k) => { if (k % 2 === 0) { const b = ball(0.055, toon('#ffb000'), 10); b.position.copy(p); c.add(b); } });
    const head = ball(0.07, toon('#ff4b4b'), 12); head.position.set(-0.01, 0, 0); c.add(head);
  }
  // corte: as cadeias se soltam e se afastam
  g.userData.cut = (k, t = 0) => chains.forEach((c, i) => { const kk = clamp(k * 3 - i * 0.6); c.position.set(0.08 + kk * (0.5 + i * 0.12), 0.32 - i * 0.32 + kk * (i - 1) * 0.25, kk * 0.3 * (i - 1)); c.rotation.z = kk * (i - 1) * 0.4 + Math.sin(t * 3 + i) * 0.05 * kk; });
  g.userData.chains = chains; g.scale.setScalar(s); return g;
}
// enzima lipase: bolha verde com "tesoura"
export function enzyme(s = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 2), toon('#38e07b')); body.scale.set(1, 0.9, 0.9); body.castShadow = true; g.add(body);
  const eyeW = toon('#ffffff'), eyeK = toon('#141625');
  for (const x of [-0.11, 0.11]) { const e = ball(0.06, eyeW, 12); e.position.set(x, 0.08, 0.27); g.add(e); const p = ball(0.03, eyeK, 10); p.position.set(x, 0.08, 0.32); g.add(p); }
  const blades = [];
  for (const sgn of [1, -1]) { const b = box(0.36, 0.05, 0.03, toon('#c9ccd6'), 0.01); b.geometry.translate(0.18, 0, 0); b.position.set(0.25, -0.05, 0.1); g.add(b); blades.push([b, sgn]); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.015, 8, 40), glow('#7dffb0', 2.2)); g.add(ring);
  g.userData.snip = (t) => { const a = Math.abs(Math.sin(t * 9)) * 0.45; blades.forEach(([b, sgn]) => { b.rotation.z = sgn * a; }); ring.rotation.set(t * 1.2, t * 0.8, 0); };
  g.scale.setScalar(s); return g;
}

// ---------------- objetos ----------------
export function waterBottle(s = 1) {
  const g = new THREE.Group();
  const bodyM = new THREE.MeshToonMaterial({ color: '#7fd4ff', transparent: true, opacity: 0.75 });
  const b = cyl(0.06, 0.06, 0.24, bodyM, 20); b.position.y = 0.12; g.add(b);
  const water = cyl(0.052, 0.052, 0.16, toon('#2f9dff'), 20); water.position.y = 0.09; g.add(water);
  const cap = cyl(0.03, 0.03, 0.05, toon('#1f8f86'), 12); cap.position.y = 0.27; g.add(cap);
  g.userData.level = (k) => { water.scale.y = Math.max(0.02, k); water.position.y = 0.01 + 0.08 * k; };
  g.scale.setScalar(s); return g;
}
export function fatBlock(label = '10 KG', sub = 'DE GORDURA', color = '#ffc93a', w = 0.9, h = 0.7) {
  const g = new THREE.Group();
  const t = textTex([{ t: label, size: 190, y: 120, color: '#2a1800' }, { t: sub, size: 70, y: 235, color: '#2a1800' }], { w: 512, h: 300, bg: color });
  const mats = [toon(color), toon(color), toon(color), toon(color), toon('#ffffff', { map: t }), toon(color)];
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.5), mats); m.castShadow = true; m.position.y = h / 2; g.add(m);
  return g;
}
// gota (xixi / suor) e nuvem (vapor) com rótulo
export function dropIcon(color = '#7fd4ff', label = 'SUOR', cloud = false) {
  const g = new THREE.Group();
  if (cloud) { [[0, 0, 0.22], [-0.2, -0.05, 0.16], [0.2, -0.05, 0.17], [0.08, 0.1, 0.15]].forEach(([x, y, r]) => { const b = ball(r, toon(color), 18); b.position.set(x, y, 0); g.add(b); }); }
  else { const d = ball(0.2, toon(color), 20); d.scale.set(1, 1.1, 1); g.add(d); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.25, 20), toon(color)); tip.position.y = 0.25; g.add(tip); const hl = ball(0.05, glow('#ffffff', 1.6), 8); hl.position.set(-0.07, 0.05, 0.17); g.add(hl); }
  const lab = sign(0.9, 0.24, textTex([{ t: label, size: 140, color: '#ffffff' }], { w: 512, h: 140 }), { basic: true }); lab.position.set(0, -0.42, 0.02); g.add(lab);
  return g;
}
// estrelinhas de tontura girando
export function dizzyStars(n = 5) {
  const g = new THREE.Group();
  const shape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.035 : 0.08, a = i / 10 * Math.PI * 2 + Math.PI / 2; i ? shape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : shape.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false });
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, glow('#ffe14a', 2)); g.add(m); }
  g.userData.set = (t, c, r = 0.32) => g.children.forEach((m, i) => { const a = t * 4 + i / n * Math.PI * 2; m.position.set(c[0] + Math.cos(a) * r, c[1] + Math.sin(a * 2) * 0.04, c[2] + Math.sin(a) * r); m.rotation.y = t * 5; });
  return g;
}
// pontos de gordura saindo do corpo inteiro (presos no boneco)
export function bodyDots(P) {
  const spots = [[P.spine, [0, 0.15, 0.17]], [P.spine, [0.12, 0.3, 0.13]], [P.spine, [-0.12, 0.3, 0.13]], [P.spine, [0.15, 0.05, 0.1]], [P.spine, [-0.15, 0.05, 0.1]], [P.spine, [0, 0.3, -0.15]],
    [P.L.sh, [0, -0.12, 0.06]], [P.R.sh, [0, -0.12, 0.06]], [P.L.el, [0, -0.1, 0.05]], [P.R.el, [0, -0.1, 0.05]], [P.LL.hp, [0, -0.2, 0.08]], [P.LR.hp, [0, -0.2, 0.08]], [P.LL.kn, [0, -0.15, 0.06]], [P.LR.kn, [0, -0.15, 0.06]], [P.head, [0.12, -0.05, 0.15]], [P.head, [-0.12, -0.05, 0.15]], [P.hips, [0, 0, -0.14]]];
  const dots = spots.map(([j, o], i) => { const g = new THREE.Group(); const b = ball(0.035, glow('#ffb020', 2.6), 10); g.add(b); g.position.set(...o); j.add(g); g.userData.o = o; g.userData.r = rnd(i + 9); g.visible = false; return g; });
  return { set(k, t) { dots.forEach((d, i) => { const kk = clamp(k * 1.6 - d.userData.r * 0.6); d.visible = k > 0; const b = d.children[0]; b.position.set(0, kk * 0.5, kk * 0.25); b.scale.setScalar(Math.max(0.001, (0.6 + 0.4 * Math.sin(t * 8 + i)) * (1 - kk * 0.7))); }); } };
}
export function pad() {
  const p = new THREE.Group(); const disc = cyl(0.55, 0.62, 0.1, toon('#20294f'), 32); p.add(disc);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.025, 8, 40), glow('#47f0d0', 2.5)); r.rotation.x = Math.PI / 2; r.position.y = -0.03; p.add(r); return p;
}

// ---------------- tecido adiposo ----------------
export function fatLab() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#2a1206'); s.fog = new THREE.Fog('#2a1206', 6, 18);
  lights(s, { sky: '#fff0c8', ground: '#3a1606', hemi: 1.3, keyI: 2.1, keyPos: [2, 7, 6], rim: '#ff9a3c', rimI: 2.0, shadowSize: 7 });
  const cellM = new THREE.MeshToonMaterial({ color: '#ffcf3f', emissive: new THREE.Color('#5a3500'), transparent: true, opacity: 0.93 });
  const memM = new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0.25, side: THREE.BackSide, depthWrite: false });
  const nucM = toon('#8a4cff');
  const cells = [];
  const SC = 0.55; const tissue = new THREE.Group(); tissue.position.set(0, 1.3 * (1 - SC), 0); tissue.scale.setScalar(SC); s.add(tissue);
  const mk = (x, y, z, r, i) => {
    const g = new THREE.Group(); g.position.set(x, y, z);
    const c = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 24), cellM); c.castShadow = true; c.receiveShadow = true; g.add(c);
    const m = new THREE.Mesh(new THREE.SphereGeometry(r * 1.05, 28, 18), memM); g.add(m);
    const hl = ball(r * 0.16, glow('#fff8d8', 1.6), 10); hl.position.set(-r * 0.4, r * 0.45, r * 0.62); g.add(hl);
    const n = ball(r * 0.18, nucM, 12); n.scale.set(1, 0.55, 1); const a = rnd(i + 3) * Math.PI * 2; n.position.set(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.5, r * 0.35); g.add(n);
    g.userData = { r, base: [x, y, z], ph: rnd(i) * 6 }; tissue.add(g); cells.push(g); return g;
  };
  const hero = mk(0, 1.3, 0, 0.85, 0);
  let i = 1;
  for (let gx = -4; gx <= 4; gx++) for (let gy = -2; gy <= 3; gy++) for (let gz = -3; gz <= 0; gz++) {
    if (gx === 0 && gy === 0 && gz === 0) continue; if (Math.abs(gx) <= 1 && gy === 0 && gz === 0) continue;
    const r = 0.55 + rnd(i) * 0.25; const x = gx * 1.5 + (gy % 2) * 0.7 + (rnd(i + 1) - 0.5) * 0.3, y = 1.3 + gy * 1.35 + (rnd(i + 2) - 0.5) * 0.3, z = gz * 1.5 - (gz === 0 ? 0.3 : 0);
    if (gz === 0 && Math.abs(x) < 1.6 && Math.abs(y - 1.3) < 1.2) continue;
    mk(x, y, z, r, i++);
  }
  // capilares (tubos vermelhos)
  const capM = toon('#d22b3b');
  const caps = [];
  for (let k = 0; k < 4; k++) { const pts = []; for (let j = 0; j <= 10; j++) pts.push(new THREE.Vector3(-8 + j * 1.6, 0.2 + k * 1.2 + Math.sin(j * 1.3 + k) * 0.5, 0.9 - k * 1.1 + Math.cos(j + k) * 0.4)); const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.12, 12), capM); tube.castShadow = true; tissue.add(tube); caps.push(tube); }
  // fragmentos (ácidos graxos) saindo da célula herói
  const frags = new THREE.Group(); tissue.add(frags);
  for (let j = 0; j < 14; j++) { const f = new THREE.Group(); const pts = []; for (let q = 0; q <= 5; q++) pts.push(new THREE.Vector3(q * 0.08, (q % 2) * 0.05, 0)); f.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.02, 6), glow('#ffb000', 1.8))); f.userData.d = [rnd(j + 40), rnd(j + 41) - 0.5, rnd(j + 42) - 0.5]; frags.add(f); }
  // anéis de sinal
  const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 64), glow('#5fe8ff', 2.4)); tissue.add(r); return r; });
  const p = pad(); s.add(p);
  dust(s, 220, [12, 6, 8], '#ffe0a0', [0, 1.8, -1]);
  return {
    scene: s, cells, hero, frags, rings, pad: p,
    // k=1 cheia, k<1 murcha (achatada e enrugada)
    shrink(k, t = 0) { cells.forEach((c) => { const w = Math.sin(t * 2 + c.userData.ph) * 0.02; const sx = lerp(0.42, 1, k); c.scale.set(sx * (1 + w), sx * lerp(0.6, 1, k) * (1 - w), sx * (1 + w)); }); },
    wobble(t, amp = 1) { const w = Math.sin(t * 9) * 0.06 * amp; hero.scale.set(1 + w, 1 - w, 1 + w * 0.5); },
    glowHero(k) { cellM.emissive.set('#5a3500').lerp(new THREE.Color('#ff9a00'), k); },
    signal(t, t0, on = 1) { rings.forEach((r, j) => { const u = ((t - t0) * 0.9 + j / 3) % 1; r.visible = on > 0 && t > t0; r.scale.setScalar(0.5 + u * 5); r.material.color.set('#5fe8ff').multiplyScalar(2.4 * (1 - u)); r.position.set(0, 1.3, 0.2); }); },
    release(k, t) { frags.visible = k > 0; frags.children.forEach((f, j) => { const d = f.userData.d; const u = clamp(k * 1.4 - d[0] * 0.4); f.position.set(0.6 + u * (2 + d[0] * 2), 1.3 + d[1] * 0.8 - u * 1.0, 0.4 + d[2] * 0.8 + u * 0.4); f.rotation.set(t * 2 + j, t, 0); f.scale.setScalar(u > 0 ? 1 : 0.001); }); },
  };
}

// ---------------- vaso sanguíneo ----------------
function vesselTex() {
  return textTex([], { w: 512, h: 512, draw: (g) => { g.fillStyle = '#8a1424'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${200 + rnd(i) * 55 | 0},60,80,${0.15 + rnd(i + 1) * 0.2})`; g.beginPath(); g.ellipse(rnd(i + 2) * 512, rnd(i + 3) * 512, 30 + rnd(i + 4) * 60, 10 + rnd(i + 5) * 20, rnd(i + 6) * 3, 0, 7); g.fill(); } } });
}
export function vessel() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#1a0206'); s.fog = new THREE.Fog('#2a0408', 3, 22);
  s.add(new THREE.HemisphereLight('#ffb0b8', '#300008', 1.6));
  const key = new THREE.PointLight('#ffd0c0', 10, 12, 1.5); s.add(key);
  const vt = vesselTex(); vt.wrapS = vt.wrapT = THREE.RepeatWrapping; vt.repeat.set(4, 12);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 60, 48, 1, true), toon('#ffffff', { map: vt, side: THREE.BackSide })); tube.rotation.x = Math.PI / 2; tube.position.z = -25; s.add(tube);
  const rbcM = toon('#e02a3c'), rbcIn = toon('#b51a2c');
  const rbcs = [];
  for (let i = 0; i < 60; i++) {
    const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.1, 12, 28), rbcM); g.add(t); const d = cyl(0.2, 0.2, 0.06, rbcIn, 20); d.rotation.x = Math.PI / 2; g.add(d);
    g.userData.d = [rnd(i) * 1.6, rnd(i + 1) * Math.PI * 2, rnd(i + 2) * 50, rnd(i + 3)]; s.add(g); rbcs.push(g);
  }
  // carga: fragmentos de gordura amarelos
  const cargo = [];
  for (let i = 0; i < 18; i++) { const f = new THREE.Group(); const pts = []; for (let q = 0; q <= 6; q++) pts.push(new THREE.Vector3(q * 0.1, (q % 2) * 0.06, 0)); f.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.03, 8), glow('#ffb000', 2))); f.userData.d = [rnd(i + 70) * 1.2, rnd(i + 71) * Math.PI * 2, rnd(i + 72) * 50]; s.add(f); cargo.push(f); }
  return {
    scene: s, key,
    flow(t, camZ) {
      key.position.set(0, 0.6, camZ - 2);
      rbcs.forEach((g, i) => { const d = g.userData.d; const z = camZ - ((d[2] + t * 6) % 30) + 4; g.position.set(Math.cos(d[1] + t * 0.3) * d[0], Math.sin(d[1] + t * 0.3) * d[0], z); g.rotation.set(t * (0.5 + d[3]), t * 0.7 + i, 0); });
      cargo.forEach((f, i) => { const d = f.userData.d; const z = camZ - ((d[2] + t * 5) % 26) + 3; f.position.set(Math.cos(d[1]) * d[0], Math.sin(d[1]) * d[0], z); f.rotation.set(t * 2 + i, t * 1.5, 0); });
    },
  };
}

// ---------------- mitocôndria ----------------
export function mitoLab() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#12061e'); s.fog = new THREE.Fog('#12061e', 7, 20);
  lights(s, { sky: '#ffd8f0', ground: '#200a30', hemi: 1.3, keyI: 2.0, keyPos: [3, 7, 6], rim: '#5fe8ff', rimI: 2.0, shadowSize: 6 });
  const g = new THREE.Group(); g.position.set(0, 1.55, -0.6); g.scale.setScalar(0.5); s.add(g);
  const bodyG = new THREE.Group(); bodyG.rotation.z = Math.PI / 2; g.add(bodyG);
  const outerM = new THREE.MeshToonMaterial({ color: '#ff7a59', transparent: true, opacity: 0.55, depthWrite: false });
  const outer = new THREE.Mesh(new THREE.CapsuleGeometry(0.9, 2.2, 12, 32), outerM); outer.rotation.z = Math.PI / 2; bodyG.add(outer);
  const innerM = toon('#ffb38a');
  const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.78, 2.0, 12, 32), new THREE.MeshToonMaterial({ color: '#5a1a3a', side: THREE.BackSide })); inner.rotation.z = Math.PI / 2; bodyG.add(inner);
  // cristas: dobras onduladas
  for (let i = 0; i < 9; i++) { const geo = new THREE.BoxGeometry(0.08, 1.25, 0.9, 1, 16, 1); const pos = geo.attributes.position; for (let v = 0; v < pos.count; v++) { const y = pos.getY(v); pos.setX(v, pos.getX(v) + Math.sin(y * 7 + i) * 0.06); } geo.computeVertexNormals(); const m = new THREE.Mesh(geo, innerM); m.position.set(-1.3 + i * 0.32, (i % 2 ? 0.18 : -0.18), 0); bodyG.add(m); }
  // chama central
  const flame = new THREE.Group(); flame.position.set(0, -0.3, 1.0); g.add(flame);
  const fl = [['#fff3b0', 0.16, 0.5], ['#ffb020', 0.26, 0.75], ['#ff5a1a', 0.34, 0.95]].map(([c, r, h]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.35), transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false })); m.position.y = h / 2 - 0.2; flame.add(m); return m; });
  const fireL = new THREE.PointLight('#ff9a3c', 0, 4, 1.6); fireL.position.set(0, 1.5, 0.2); s.add(fireL);
  const p = pad(); s.add(p);
  dust(s, 200, [10, 5, 7], '#ffc0e0', [0, 2, -1]);
  return {
    scene: s, mito: g, flame, pad: p,
    burn(k, t) { flame.visible = k > 0.01; flame.scale.setScalar(Math.max(0.001, k) * 0.6 * (1 + Math.sin(t * 23) * 0.08)); fl.forEach((m, i) => { m.scale.set(1 + Math.sin(t * 17 + i) * 0.1, 1 + Math.sin(t * 13 + i * 2) * 0.15, 1); }); fireL.intensity = k * (3 + Math.sin(t * 20) * 1); },
  };
}

// ---------------- praia ----------------
export function beach() {
  const s = new THREE.Scene();
  s.background = textTex([], { w: 64, h: 512, draw: (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#2d7fe0'); gr.addColorStop(0.55, '#8fd3ff'); gr.addColorStop(0.8, '#ffd9a0'); gr.addColorStop(1, '#ffb070'); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); } });
  s.fog = new THREE.Fog('#ffd9a8', 18, 60);
  lights(s, { sky: '#ffffff', ground: '#e0b070', hemi: 1.5, key: '#fff0d0', keyI: 2.6, keyPos: [5, 9, 6], rim: '#ffd0a0', rimI: 1.2, shadowSize: 8 });
  const st = textTex([], { w: 512, h: 512, draw: (g) => { g.fillStyle = '#f2d39a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.fillStyle = rnd(i) > 0.5 ? 'rgba(255,240,200,0.5)' : 'rgba(190,150,90,0.35)'; g.fillRect(rnd(i + 1) * 512, rnd(i + 2) * 512, 3, 3); } } });
  st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(8, 8);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), toon('#ffffff', { map: st })); sand.rotation.x = -Math.PI / 2; sand.receiveShadow = true; s.add(sand);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(80, 30, 40, 10), new THREE.MeshToonMaterial({ color: '#1fb3c9' })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.03, -19); s.add(sea);
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(80, 0.5), new THREE.MeshBasicMaterial({ color: '#ffffff' })); foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.04, -4.1); s.add(foam);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), glow('#ffe9a0', 2)); sun.position.set(6, 9, -40); s.add(sun);
  // coqueiro
  const palm = new THREE.Group(); palm.position.set(-2.6, 0, -2.2); s.add(palm);
  for (let i = 0; i < 8; i++) { const seg = cyl(0.13 - i * 0.008, 0.15 - i * 0.008, 0.5, toon(i % 2 ? '#8a5a32' : '#9c6a3c'), 10); seg.position.set(i * 0.06, 0.25 + i * 0.48, 0); seg.rotation.z = -0.08; palm.add(seg); }
  for (let i = 0; i < 7; i++) { const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.9, 4), toon('#2fa84f')); leaf.scale.set(1, 1, 0.25); leaf.geometry.translate(0, 0.95, 0); leaf.position.set(0.5, 3.9, 0); leaf.rotation.set(0, i / 7 * Math.PI * 2, 1.9); palm.add(leaf); }
  // guarda-sol e toalha
  const pole = cyl(0.03, 0.03, 2.2, toon('#f4f4f4'), 8); at(pole, 2.4, 1.1, -1.8, s);
  const umb = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.5, 12, 1, true), new THREE.MeshToonMaterial({ color: '#ef5a4c', side: THREE.DoubleSide })); at(umb, 2.4, 2.25, -1.8, s);
  const towel = box(0.9, 0.02, 1.8, toon('#f5b82e'), 0.01); at(towel, 1.9, 0.01, -1.2, s); towel.rotation.y = 0.3;
  const banner = sign(2.2, 0.42, textTex([{ t: '»  @professorpino  «', size: 110, color: '#ffffff' }], { w: 1024, h: 196, bg: '#2140a8' })); at(banner, -0.3, 2.9, -6, s);
  const verao = sign(1.6, 0.6, textTex([{ t: 'VERÃO', size: 220, color: '#ef5a4c' }], { w: 1024, h: 384, bg: '#fff6d8' })); at(verao, 0.9, 1.6, -5.6, s);
  const vpost = cyl(0.04, 0.04, 1.3, toon('#8a5a32'), 8); at(vpost, 0.9, 0.65, -5.65, s);
  dust(s, 80, [10, 4, 8], '#ffffff', [0, 2, -2]);
  return { scene: s, sea };
}
