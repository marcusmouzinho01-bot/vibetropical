// Personagem e cenários do EP. 12 (cães e fogos): Paçoca (vira-lata caramelo), fogos, laje, sala, ouvido, cérebro e coração.
import { THREE, toon, glow, box, cyl, ball, at, textTex, sign, lights, dust, rnd, lerp, clamp, v3 } from './world.js';
const G = () => new THREE.Group(), PI = Math.PI;
const torus = (R, r, m, seg = 40, arc = PI * 2) => { const c = new THREE.Mesh(new THREE.TorusGeometry(R, r, 12, seg, arc), m); c.castShadow = true; return c; };
const cap = (r, l, m) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 16), m); c.castShadow = c.receiveShadow = true; return c; };

// ---------------- Paçoca ----------------
export function dog() {
  const g = G(), o = toon('#dc9445'), dk = toon('#b06a28'), w = toon('#f7e3c4'), ink = toon('#221814'), wh = toon('#ffffff'), pink = toon('#f0808a');
  const rig = G(); g.add(rig); const body = G(); body.position.y = 0.36; rig.add(body);
  const b = ball(0.16, o, 28); b.scale.set(0.92, 0.95, 1.62); body.add(b); const ch = ball(0.135, w, 22); ch.scale.set(0.85, 1.05, 0.9); ch.position.set(0, -0.015, 0.15); body.add(ch);
  const legs = []; for (const z of [0.15, -0.16]) for (const x of [-1, 1]) { const L = G(); L.position.set(x * 0.085, -0.06, z); const l = cap(0.042, 0.17, o); l.position.y = -0.12; L.add(l); const p = ball(0.054, w, 14); p.scale.set(1, 0.62, 1.3); p.position.set(0, -0.267, 0.022); L.add(p); body.add(L); legs.push(L); }
  const T = G(); T.position.set(0, 0.07, -0.24); body.add(T); const tail = []; for (let i = 0; i < 9; i++) { const s = ball(0.037 - i * 0.0018, i > 6 ? w : o, 12); T.add(s); tail.push(s); }
  const N = G(); N.position.set(0, 0.09, 0.2); body.add(N); const nk = cap(0.075, 0.1, o); nk.position.set(0, 0.07, 0.03); nk.rotation.x = 0.35; N.add(nk);
  const col = torus(0.092, 0.018, toon('#e0303a'), 30); col.rotation.x = PI / 2 + 0.35; col.position.set(0, 0.075, 0.035); N.add(col);
  const tag = G(); const td = cyl(0.034, 0.034, 0.01, toon('#ffd23a'), 20); td.rotation.x = PI / 2; tag.add(td); tag.position.set(0, 0.02, 0.135); N.add(tag);
  const H = G(); H.position.set(0, 0.24, 0.08); N.add(H); const hd = ball(0.16, o, 32); hd.scale.set(1.04, 0.96, 0.96); H.add(hd);
  const top = ball(0.1, dk, 20); top.scale.set(0.7, 0.35, 1.0); top.position.set(0, 0.125, -0.02); H.add(top);
  const mz = ball(0.088, w, 24); mz.scale.set(1.05, 0.78, 1.15); mz.position.set(0, -0.052, 0.14); H.add(mz); const ns = ball(0.034, ink, 16); ns.scale.set(1.25, 0.85, 0.8); ns.position.set(0, -0.01, 0.235); H.add(ns); const nh = ball(0.008, wh, 8); nh.position.set(0.012, 0.008, 0.258); H.add(nh);
  const jaw = G(); jaw.position.set(0, -0.09, 0.11); H.add(jaw); const jm = ball(0.066, ink, 18); jm.scale.set(0.95, 0.5, 1.05); jm.position.set(0, 0, 0.04); jaw.add(jm); const jw = ball(0.068, w, 18); jw.scale.set(0.98, 0.42, 1.04); jw.position.set(0, -0.018, 0.036); jaw.add(jw); const tg = box(0.055, 0.016, 0.1, pink, 0.008); tg.position.set(0, 0.008, 0.075); tg.rotation.x = 0.35; jaw.add(tg);
  const eyes = [], brows = [], ears = []; for (const x of [-1, 1]) {
    const E = G(); E.position.set(x * 0.066, 0.042, 0.128); H.add(E); const e = ball(0.042, wh, 20); e.scale.set(0.95, 1.12, 0.55); E.add(e); const p = ball(0.027, ink, 16); p.scale.set(1, 1.1, 0.5); p.position.z = 0.014; E.add(p); const h = ball(0.0085, glow('#ffffff', 1.1), 8); h.position.set(0.009, 0.012, 0.03); E.add(h); const h2 = ball(0.004, glow('#ffffff', 1.1), 8); h2.position.set(-0.009, -0.01, 0.03); E.add(h2); const cl = torus(0.03, 0.0075, ink, 16, PI); cl.position.set(x * 0.066, 0.03, 0.158); cl.visible = false; H.add(cl); eyes.push({ E, p, h, h2, cl });
    const br = cap(0.0085, 0.036, dk); br.position.set(x * 0.066, 0.115, 0.13); H.add(br); brows.push(br);
    const A = G(); A.position.set(x * 0.125, 0.095, -0.01); H.add(A); const ea = ball(0.075, dk, 20); ea.scale.set(0.42, 1.35, 0.85); ea.position.y = -0.075; A.add(ea); const ei = ball(0.05, pink, 32); ei.scale.set(0.3, 1.3, 0.8); ei.position.set(-x * 0.027, -0.075, 0.004); A.add(ei); ears.push(A);
  }
  // e: walk, wag, fear (0..1), mouth (0..1), sit (0..1), lie (0..1), look [x,y], blink, nod, turn, tilt, ears (extra)
  g.userData.set = (t, e = {}) => {
    const f = e.fear ?? 0, walk = e.walk ?? 0, sit = e.sit ?? 0, lie = e.lie ?? 0, sp = e.speed ?? 11, tr = f * (e.tremble ?? 1), sh = (k) => Math.sin(t * 61 + k * 2.1) * 0.006 * tr;
    rig.position.set(sh(0), 0, sh(1)); body.position.y = 0.36 - sit * 0.055 - lie * 0.22 + Math.abs(Math.sin(t * sp)) * 0.035 * walk; body.rotation.set(-0.52 * sit + f * 0.06, 0, sh(3) * 1.6);
    legs.forEach((l, i) => { const fr = i < 2, ph = i === 0 || i === 3 ? 0 : PI; l.rotation.x = Math.sin(t * sp + ph) * 0.75 * walk + (fr ? 0.5 * sit - 1.35 * lie : -1.0 * sit + 1.2 * lie); l.position.y = -0.06 + (fr ? 0 : 0.05 * sit) + sh(i + 4); l.position.x = (i % 2 ? 1 : -1) * (0.085 + (fr ? 0 : 0.03 * sit)); });
    tail.forEach((s, i) => { const a = i / 8, wag = (e.wag ?? 0) * Math.sin(t * 15) * 0.17 * a; s.position.set(wag, lerp(a * 0.2 + a * a * 0.05, -a * 0.2, f), lerp(-Math.sin(a * 2.1) * 0.11, -0.02 + a * 0.17, f)); });
    N.rotation.set(0.5 * sit + f * 0.3 * (1 - lie), 0, 0); H.rotation.set((e.nod ?? 0) + f * -0.05 + 0.0 * sit, (e.turn ?? 0) + sh(8) * 2, e.tilt ?? 0);
    ears.forEach((a, i) => { const x = i ? 1 : -1; a.rotation.set(lerp(0, 0.55, f) + (e.ears ?? 0) * -0.3, 0, x * (0.28 + (e.ears ?? 0) * 1.5 - f * 0.12) + Math.sin(t * sp * 2) * 0.12 * walk * x); });
    const bl = 1 - clamp(e.blink ?? 0), es = e.eye ?? 1 + f * 0.16; eyes.forEach(({ E, p, h, h2, cl }) => { cl.visible = bl < 0.25; E.visible = !cl.visible; E.scale.set(es, Math.max(0.08, es * bl), 1); const lx = (e.look?.[0] ?? 0) * 0.013, ly = (e.look?.[1] ?? 0) * 0.014, ps = 1 - f * 0.3; p.position.set(lx, ly, 0.014); p.scale.set(ps, 1.1 * ps, 0.5); h.position.set(lx + 0.009 * ps, ly + 0.012 * ps, 0.03); h2.position.set(lx - 0.009 * ps, ly - 0.01 * ps, 0.03); });
    brows.forEach((b2, i) => { const x = i ? 1 : -1; b2.rotation.z = PI / 2 + x * lerp(0.15, -0.55, f) * 1; b2.position.y = 0.112 + f * 0.012 + (e.brow ?? 0) * 0.015; });
    const m = e.mouth ?? 0; jaw.rotation.x = m * 0.5; jaw.position.y = -0.082 - m * 0.022; jm.visible = tg.visible = m > 0.15; tag.rotation.z = Math.sin(t * 9) * 0.3 * walk;
  };
  g.userData.head = H; g.userData.tag = tag; g.userData.set(0); return g;
}

// ---------------- fogos ----------------
export function fireworks(n = 9, P = 90) {
  const g = G(), M = new THREE.Matrix4(), geo = new THREE.SphereGeometry(1, 6, 5), cs = ['#ffd23a', '#ff4a6a', '#47f0d0', '#8a7bff', '#ff8a3a', '#7dff7a', '#ff7ae0'];
  const bs = []; for (let i = 0; i < n; i++) { const m = new THREE.InstancedMesh(geo, glow(cs[i % 7], 1.9), P + 14); m.frustumCulled = false; g.add(m); bs.push(m); }
  // list: [t0, x, y, z, raio]
  g.userData.set = (t, list) => { bs.forEach((m, i) => { const L = list[i]; if (!L) { m.visible = false; return; } const [t0, x, y, z, R] = L, u = t - t0; m.visible = u > -0.6 && u < 1.9; if (!m.visible) return;
    for (let k = 0; k < P + 14; k++) { let s = 0, px = x, py = y, pz = z; if (k >= P) { const q = (k - P) / 14, a = u + 0.6 - q * 0.22; if (u < 0 && a > 0) { s = 0.035 * (1 - q) * R; py = lerp(y - 3.2 * Math.max(1, R * 0.5), y, 1 - (1 - clamp(a / 0.6)) ** 2); px += Math.sin(a * 20) * 0.02; } } else if (u >= 0) { const c = 1 - 2 * (k + 0.5) / P, r = Math.sqrt(1 - c * c), a = k * 2.39996, d = R * (1 - Math.exp(-u * 3.4)) * (k % 3 === 0 ? 0.62 : 1); px += Math.cos(a) * r * d; py += c * d - 0.38 * u * u * R * 0.5; pz += Math.sin(a) * r * d; s = 0.034 * R * Math.max(0, 1 - u / 1.85) * (u > 0.9 ? 0.5 + 0.5 * Math.sin(t * 40 + k * 3) : 1); }
      M.makeScale(Math.max(s, 1e-4), Math.max(s, 1e-4), Math.max(s, 1e-4)); M.setPosition(px, py, pz); m.setMatrixAt(k, M); } m.instanceMatrix.needsUpdate = true; }); };
  g.userData.lum = (t, list) => list.reduce((a, [t0]) => a + (t >= t0 ? Math.exp(-(t - t0) * 4) : 0), 0);
  return g;
}
const stars = (s, n = 260, R = 50) => { const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rnd(i) * 6.283, y = rnd(i + 9), q = Math.sqrt(1 - y * y); p.set([Math.cos(a) * q * R, y * R, Math.sin(a) * q * R], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); s.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#dfe8ff', size: 0.25, fog: false }))); };

// ---------------- laje no Ano Novo ----------------
export function laje() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#10164a');
  const L = lights(s, { sky: '#a9b6ff', ground: '#4a3560', hemi: 1.25, key: '#ffe8cf', keyI: 1.7, keyPos: [3, 7, 6], rim: '#7fb4ff', rimI: 1.5, shadowSize: 5 }); stars(s);
  const ft = textTex([], { w: 512, h: 512, draw: (g) => { g.fillStyle = '#a5583f'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 16; i++) { g.fillStyle = `hsl(${12 + rnd(i) * 6},45%,${42 + rnd(i + 3) * 8}%)`; g.fillRect((i % 4) * 128 + 4, Math.floor(i / 4) * 128 + 4, 120, 120); } } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(4, 4);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), toon('#ffffff', { map: ft })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; at(fl, 0, 0, 0.6, s);
  at(box(9, 0.62, 0.16, toon('#e8d9c4'), 0.02), 0, 0.31, -1.7, s); at(box(9.1, 0.07, 0.26, toon('#c96a4a'), 0.02), 0, 0.65, -1.7, s);
  for (let i = 0; i < 46; i++) { const z = -5 - rnd(i) * 13, x = (rnd(i + 4) - 0.5) * 26, h = 0.8 + rnd(i + 8) * 2.4, b = box(1.5, h, 1.2, toon(['#3c4690', '#5a3f86', '#35598c', '#6b4678'][i % 4]), 0); at(b, x, h / 2 - 1.4, z, s); for (let k = 0; k < 4; k++) if (rnd(i * 4 + k) > 0.35) at(box(0.2, 0.22, 0.03, glow('#ffc761', 1.1), 0), x + (k % 2 ? 0.35 : -0.35), h - 1.8 - Math.floor(k / 2) * 0.5, z + 0.61, s); }
  const cu = new THREE.QuadraticBezierCurve3(v3(-3.4, 2.75, -1.2), v3(0, 2.0, -1.2), v3(3.4, 2.75, -1.2)); s.add(new THREE.Mesh(new THREE.TubeGeometry(cu, 40, 0.01, 5), toon('#20202c'))); for (let i = 1; i < 20; i++) { const p = cu.getPoint(i / 20); at(ball(0.045, glow(['#ffd23a', '#ff6b6b', '#47f0d0', '#ffffff'][i % 4], 1.4), 12), p.x, p.y - 0.05, p.z, s); }
  const fw = fireworks(9); s.add(fw); const fl2 = new THREE.PointLight('#ffb0d0', 0, 30, 0.6); fl2.position.set(0, 5, -3); s.add(fl2);
  return { scene: s, fw, flash: fl2, L };
}

// ---------------- sala ----------------
export function sala() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#2a2748');
  const L = lights(s, { sky: '#c9ccff', ground: '#4a3550', hemi: 1.1, key: '#ffe6c8', keyI: 1.5, keyPos: [3, 6, 6], rim: '#8fa8ff', rimI: 1.0, shadowSize: 5 });
  const ft = textTex([], { w: 512, h: 512, draw: (g) => { for (let i = 0; i < 6; i++) { g.fillStyle = `hsl(26,42%,${36 + rnd(i) * 7}%)`; g.fillRect(0, i * 86, 512, 84); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, i * 86 + 83, 512, 3); g.fillRect(rnd(i + 5) * 512, i * 86, 3, 84); } } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(5, 5);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toon('#ffffff', { map: ft })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; s.add(fl);
  const wl = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), toon('#4f7fa3')); wl.receiveShadow = true; at(wl, 0, 3, -1.8, s); at(box(14, 0.2, 0.08, toon('#f0e2c8'), 0.01), 0, 0.1, -1.74, s);
  // janela com céu, persiana e cortina
  const W = G(); at(W, 0.15, 1.95, -1.74, s); W.add(box(1.7, 1.5, 0.08, toon('#f0e2c8'), 0.02)); const sk = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 1.32), new THREE.MeshBasicMaterial({ color: '#111a55' })); sk.position.z = 0.045; W.add(sk);
  const fw = fireworks(5, 60); W.add(fw); const mull = box(0.05, 1.34, 0.05, toon('#f0e2c8'), 0); mull.position.z = 0.09; W.add(mull);
  const cl = [new THREE.Plane(), new THREE.Plane(), new THREE.Plane(), new THREE.Plane()]; const cx = 0.15, cy = 1.95; cl[0].set(v3(1, 0, 0), -(cx - 0.76)); cl[1].set(v3(-1, 0, 0), cx + 0.76); cl[2].set(v3(0, 1, 0), -(cy - 0.66)); cl[3].set(v3(0, -1, 0), cy + 0.66); fw.children.forEach((m) => (m.material.clippingPlanes = cl));
  const cur = []; for (const x of [-1, 1]) { const c = G(); for (let i = 0; i < 6; i++) { const f = cyl(0.085, 0.085, 1.75, toon(i % 2 ? '#e0674f' : '#ef7f62'), 12); f.position.x = i * 0.15; f.scale.z = 0.6; c.add(f); } W.add(c); cur.push([c, x]); } const rod = cyl(0.025, 0.025, 2.5, toon('#7a4a2b'), 10); rod.rotation.z = PI / 2; rod.position.set(0, 0.92, 0.16); W.add(rod);
  const curtain = (k) => cur.forEach(([c, x]) => { c.scale.x = x * lerp(0.42, 1.12, k); c.position.set(x * lerp(0.86, 0.04, k), 0.02, 0.17); });
  // sofá, mesa, tapete, abajur, quadro
  const sf = G(), sm = toon('#2aa198'), s2 = toon('#238a82'); sf.add(at(box(1.5, 0.3, 0.7, sm, 0.08), 0, 0.3, 0)); sf.add(at(box(1.5, 0.62, 0.22, s2, 0.08), 0, 0.6, -0.3)); for (const x of [-1, 1]) { sf.add(at(box(0.2, 0.5, 0.72, s2, 0.08), x * 0.78, 0.38, 0)); sf.add(at(box(0.62, 0.14, 0.52, toon('#36b8ae'), 0.06), x * 0.33, 0.5, 0.04)); } at(sf, -1.55, 0, -1.05, s); sf.rotation.y = 0.25;
  const rug = cyl(1.35, 1.35, 0.02, toon('#f0c26a'), 48); at(rug, 0, 0.011, 0.55, s); at(cyl(1.15, 1.15, 0.024, toon('#fff0d2'), 48), 0, 0.012, 0.55, s);
  const lp = G(); lp.add(at(cyl(0.02, 0.02, 1.3, toon('#3a2a20'), 8), 0, 0.65, 0)); lp.add(at(cyl(0.12, 0.2, 0.26, glow('#ffd894', 1.05), 20), 0, 1.4, 0)); at(lp, 1.75, 0, -1.3, s); const pl = new THREE.PointLight('#ffc27a', 3, 4, 1.6); at(pl, 1.7, 1.4, -0.9, s);
  const fl2 = new THREE.PointLight('#ff9ac0', 0, 14, 0.8); fl2.position.set(0.2, 2.1, -0.9); s.add(fl2); dust(s, 90, [5, 3, 4], '#ffe0b0', [0, 1.6, 0]);
  return { scene: s, fw, curtain, flash: fl2, L, sofa: sf };
}
export function table() { const g = G(), m = toon('#9a5f34'), d = toon('#7a4727'); g.add(at(box(1.35, 0.08, 0.8, m, 0.03), 0, 0.86, 0)); for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(at(box(0.08, 0.84, 0.08, d, 0.02), x * 0.58, 0.42, z * 0.32)); return g; }
export function den() { // toquinha de cobertor
  const g = G(), a = toon('#6a5acd', { side: THREE.DoubleSide }), star = glow('#ffe27a', 1.1); const sh = new THREE.Mesh(new THREE.SphereGeometry(0.78, 40, 22, 0, PI * 2, 0, PI / 2), a); sh.scale.set(1.05, 1.15, 0.85); sh.castShadow = sh.receiveShadow = true; g.add(sh);
  // boca: disco escuro + aro
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.47, 36, 0, PI), new THREE.MeshBasicMaterial({ color: '#2a1d48' })); m.scale.set(1, 1.42, 1); m.position.set(0, 0.0, 0.665); g.add(m); const r = torus(0.47, 0.055, toon('#8f80ee'), 40, PI); r.scale.set(1, 1.42, 1); r.position.set(0, 0, 0.66); g.add(r);
  for (let i = 0; i < 16; i++) { const an = rnd(i) * 6.28, el = 0.35 + rnd(i + 4) * 0.9, q = v3(Math.cos(an) * Math.cos(el) * 0.82, Math.sin(el) * 0.9, Math.sin(an) * Math.cos(el) * 0.67); if (q.z > 0.3 && Math.abs(q.x) < 0.6) continue; at(ball(0.022, star, 8), q.x, q.y, q.z, g); }
  const pad = cyl(0.55, 0.58, 0.1, toon('#ffd9a0'), 36); pad.scale.z = 0.62; pad.position.set(0, 0.05, 0.85); g.add(pad); return g; }
export function radio() { const g = G(); g.add(at(box(0.5, 0.3, 0.16, toon('#e0484e'), 0.05), 0, 0.15, 0)); for (const x of [-1, 1]) { const c = cyl(0.09, 0.09, 0.03, toon('#2a2230'), 24); c.rotation.x = PI / 2; at(c, x * 0.14, 0.14, 0.085, g); const d = cyl(0.045, 0.045, 0.035, toon('#ffd23a'), 20); d.rotation.x = PI / 2; at(d, x * 0.14, 0.14, 0.09, g); } g.add(at(box(0.14, 0.05, 0.02, glow('#7dffd0', 1.1), 0.01), 0, 0.26, 0.082)); const h = torus(0.17, 0.016, toon('#d9d9e2'), 24, PI); at(h, 0, 0.29, 0, g); return g; }
export function notes(n = 7) { const g = G(), cs = ['#ffd23a', '#47f0d0', '#ff8ad0', '#ffffff']; for (let i = 0; i < n; i++) { const q = G(), m = glow(cs[i % 4], 1.15); const a = ball(0.045, m, 12); a.scale.set(1.2, 0.85, 0.7); q.add(a); q.add(at(box(0.016, 0.2, 0.016, m, 0), 0.045, 0.1, 0)); q.add(at(box(0.08, 0.04, 0.016, m, 0), 0.08, 0.18, 0)); g.add(q); }
  g.userData.set = (t, x, y, z, k = 1) => g.children.forEach((q, i) => { const u = (t * 0.45 + i / n) % 1; q.position.set(x + (rnd(i) - 0.5) * 0.7 + Math.sin(t * 3 + i) * 0.08, y + u * 1.1, z + (rnd(i + 3) - 0.5) * 0.3); q.rotation.z = Math.sin(t * 4 + i) * 0.3; q.scale.setScalar(Math.max(0.01, k * Math.sin(u * PI))); }); return g; }

// ---------------- dentro do ouvido ----------------
export function ouvido() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#5a1a34'); s.fog = new THREE.Fog('#6a2040', 5, 17);
  lights(s, { sky: '#ffd0d0', ground: '#8a3050', hemi: 1.35, key: '#fff0e0', keyI: 1.3, keyPos: [1, 2.5, 6], rim: '#ff8ab0', rimI: 0.8, shadowSize: 4 });
  const pr = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pr.push(new THREE.Vector2(1.75 - u * 0.25 + 0.09 * Math.sin(i * 1.05), u * 14)); } const tb = new THREE.Mesh(new THREE.LatheGeometry(pr, 56), toon('#ee8d94', { side: THREE.BackSide })); tb.geometry.rotateX(-PI / 2); tb.position.set(0, 1.45, 6); tb.receiveShadow = true; s.add(tb);
  const hm = toon('#c98a4a'); for (let i = 0; i < 90; i++) { const a = rnd(i) * 6.283, z = 4 - rnd(i + 5) * 10, h = cap(0.012, 0.32 + rnd(i + 2) * 0.25, hm); const r = 1.55; h.position.set(Math.cos(a) * r, 1.45 + Math.sin(a) * r, z); h.rotation.set(0.6, 0, a + PI / 2); s.add(h); }
  const dr = G(); at(dr, 0, 1.45, -6.2, s); const mem = new THREE.Mesh(new THREE.SphereGeometry(1.6, 40, 20, 0, PI * 2, 0, 0.9), toon('#ffd2c4', { side: THREE.DoubleSide })); mem.geometry.rotateX(PI / 2); mem.geometry.translate(0, 0, -1.0); dr.add(mem); dr.add(torus(1.28, 0.16, toon('#c8506a'), 48));
  const wv = []; for (let i = 0; i < 9; i++) { const m = torus(1, 0.045, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, toneMapped: false, depthWrite: false }), 56); m.castShadow = false; s.add(m); wv.push(m); }
  const waves = (t, k = 1, sp = 5, col = '#8affea', amp = 1) => wv.forEach((m, i) => { const u = (t * sp / 11 + i / 9) % 1; m.visible = k > 0.01; m.position.set(0, 1.45, lerp(4.8, -6, u)); m.scale.setScalar(0.95 + 0.25 * amp * Math.sin(u * 30 + t * 9)); m.scale.z = 1; m.material.color.set(col).multiplyScalar(1.5); m.material.opacity = k * Math.min(1, u * 5, (1 - u) * 5) * 0.75; });
  return { scene: s, drum: dr, waves };
}
// ---------------- cérebro com a amígdala em alarme ----------------
export function brain() {
  const g = G(), m = toon('#f2a0ac'), d = toon('#e2808f'); const cap2 = (x) => { const h = G(); for (let i = 0; i < 46; i++) { const c = 1 - 2 * (i + 0.5) / 46, r = Math.sqrt(1 - c * c), a = i * 2.39996; const p = v3(Math.abs(Math.cos(a) * r) * 0.5, c * 0.5, Math.sin(a) * r * 0.72); const b = torus(0.1 + rnd(i) * 0.04, 0.062, i % 2 ? m : d, 18, PI * 1.5); b.position.set(x * (p.x + 0.04), p.y, p.z); b.lookAt(p.clone().multiplyScalar(3).multiply(v3(x, 1, 1))); b.rotateZ(rnd(i + 3) * 6); h.add(b); } const core = ball(0.5, d, 28); core.scale.set(0.92, 0.95, 1.4); core.position.x = x * 0.08; h.add(core); return h; };
  g.add(cap2(-1), cap2(1)); const am = new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false, depthTest: false, transparent: true }), A = G(); for (const x of [-1, 1]) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 16), am); a.scale.set(0.8, 1.25, 0.8); a.position.set(x * 0.24, -0.16, 0.3); a.renderOrder = 8; A.add(a); } g.add(A);
  const wm = []; for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 48), new THREE.MeshBasicMaterial({ color: '#ff5a4a', transparent: true, toneMapped: false, depthWrite: false })); r.renderOrder = 9; g.add(r); wm.push(r); }
  g.userData.set = (t, k = 1) => { const p = 0.5 + 0.5 * Math.sin(t * 16); am.color.set('#ff2a2a').multiplyScalar(0.9 + p * 1.3 * k); A.children.forEach((a) => a.scale.set(0.8, 1.25, 0.8).multiplyScalar(1 + 0.25 * p * k)); wm.forEach((r, i) => { const u = (t * 1.5 + i / 4) % 1; r.scale.setScalar(0.3 + u * 1.1); r.material.opacity = k * (1 - u) * 0.9; r.position.z = 0.75; }); }; return g;
}
export function heart() { const sh = new THREE.Shape(); sh.moveTo(0, -0.5); sh.bezierCurveTo(-0.85, 0.05, -0.5, 0.75, 0, 0.32); sh.bezierCurveTo(0.5, 0.75, 0.85, 0.05, 0, -0.5); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.12, bevelSegments: 6, curveSegments: 20 }), toon('#ff3b4e', { emissive: new THREE.Color('#a0101c'), emissiveIntensity: 0.6 })); m.geometry.translate(0, 0, -0.09); m.castShadow = true; return m; }
export function hearts(n = 14, col = '#ff5a78') { const g = G(); for (let i = 0; i < n; i++) { const h = heart(); h.material = glow(col, 1.05); h.castShadow = false; g.add(h); } g.userData.set = (t, x, y, z, w = 1.2, k = 1) => g.children.forEach((h, i) => { const u = (t * 0.4 + rnd(i)) % 1; h.position.set(x + (rnd(i + 2) - 0.5) * w + Math.sin(t * 2 + i) * 0.06, y + u * 1.4, z + (rnd(i + 7) - 0.5) * 0.4); h.rotation.set(0, Math.sin(t * 2 + i) * 0.5, 0); h.scale.setScalar(Math.max(0.001, k * Math.sin(u * PI) * (0.08 + rnd(i) * 0.08))); }); return g; }
