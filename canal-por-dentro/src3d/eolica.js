// Cenários e objetos do EP. 20 (energia eólica): turbina, campo (dia/noite/tempestade), gerador por dentro, postes, casa, ventilador, medidor, lâmpada e corte da pá.
import { THREE, toon, glow, box, cyl, ball, at, lights, rnd, lerp, clamp } from './world.js';
import { face } from './remedio.js';
const G = () => new THREE.Group(), PI = Math.PI;
export const many = (f, n) => { const g = G(); for (let i = 0; i < n; i++) g.add(f(i)); return g; };
const torus = (R, r, m, seg = 40, arc = PI * 2) => { const c = new THREE.Mesh(new THREE.TorusGeometry(R, r, 12, seg, arc), m); c.castShadow = true; return c; };
export const H = 14, L = 7; // altura do cubo e comprimento da pá

// ---------- pá e turbina ----------
export function pa(cor = '#f4f6fb') {
  const p = [[-0.26, 0], [-0.3, 0.5], [-0.38, 1.2], [-0.26, 4.2], [-0.14, 6.7], [0.02, L], [0.2, 6.75], [0.42, 4.2], [0.95, 1.4], [0.66, 0.6], [0.26, 0]], s = new THREE.Shape(); s.moveTo(...p[0]); s.splineThru(p.slice(1).map(([x, y]) => new THREE.Vector2(x, y)));
  const g = G(), m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 24 }), toon(cor)); m.position.z = -0.05; m.castShadow = m.receiveShadow = true; g.add(m);
  for (const [y, w, x] of [[6.2, 0.5, 0.03], [5.5, 0.62, 0.05]]) at(box(w, 0.34, 0.25, toon('#ef5a4c'), 0.02), x, y, 0, g); // faixas vermelhas de segurança
  return g;
}
export function turbina() {
  const g = G(), w = toon('#eef1f8'), c = toon('#d5dbe8'); at(cyl(0.34, 0.62, H, w, 32), 0, H / 2, 0, g); at(cyl(0.85, 0.95, 0.3, toon('#aab2c4'), 32), 0, 0.15, 0, g); at(box(0.5, 1.1, 0.1, toon('#3a86d8'), 0.04), 0, 0.85, 0.6, g);
  const nac = box(1.25, 1.15, 2.8, w, 0.25); at(nac, 0, H, -0.7, g); at(box(1.29, 0.14, 2.5, toon('#0f766e'), 0.03), 0, H - 0.1, -0.75, g);
  const rotor = G(); at(rotor, 0, H, 1.05, g); const hub = ball(0.52, c, 28); hub.scale.z = 1.25; rotor.add(hub);
  const pas = [0, 1, 2].map((i) => { const a = G(); a.rotation.z = i * PI * 2 / 3; const b = pa(); b.position.y = 0.3; a.add(b); rotor.add(a); a.b = b; return a; });
  g.userData = { rotor, pas, nac, set: (th, pitch = 0) => { rotor.rotation.z = th; pas.forEach((a) => (a.b.rotation.y = 0.18 + pitch)); } }; g.userData.set(0); return g;
}

// ---------- campo ----------
const ceuTex = (cs, extra) => { const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 512); cs.forEach(([p, k]) => l.addColorStop(p, k)); g.fillStyle = l; g.fillRect(0, 0, 64, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const MODOS = {
  dia: { t: ceuTex([[0, '#1767c9'], [0.36, '#3f9cf0'], [0.5, '#bfe8ff'], [1, '#bfe8ff']]), fog: '#bfe4fb', hemi: 1.15, sun: 1.75, sc: '#fff0d2', nuvem: '#ffffff' },
  noite: { t: ceuTex([[0, '#0a1040'], [0.38, '#1c2a78'], [0.5, '#5a4aa8'], [1, '#3a3a88']]), fog: '#453f96', hemi: 0.75, sun: 0.75, sc: '#a9bcff', nuvem: '#6a6ac0' },
  tempo: { t: ceuTex([[0, '#1a2038'], [0.38, '#3a4460'], [0.5, '#6c7a92'], [1, '#5a6680']]), fog: '#65728a', hemi: 0.85, sun: 0.8, sc: '#cfdcf4', nuvem: '#59637c' },
};
export function campo() {
  const s = new THREE.Scene(); s.fog = new THREE.Fog('#bfe4fb', 60, 210); const Li = lights(s, { hemi: 1.2, ground: '#6a8a50', keyI: 1.8, keyPos: [6, 10, 9], rimI: 0.9, shadowSize: 9 });
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(230, 32, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, toneMapped: false })); s.add(ceu);
  const ch = new THREE.Mesh(new THREE.CircleGeometry(230, 48), toon('#6cc04a')); ch.rotation.x = -PI / 2; ch.receiveShadow = true; s.add(ch);
  for (let i = 0; i < 22; i++) { const r = 9 + rnd(i) * 14, b = ball(r, toon(['#58b044', '#7ccb52', '#4aa04a'][i % 3]), 28); b.castShadow = false; b.scale.y = 0.32; at(b, (rnd(i + 5) - 0.5) * 150, -r * 0.08, -28 - rnd(i + 9) * 70, s); }
  const trilha = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 90), toon('#e3c58a')); trilha.rotation.x = -PI / 2; trilha.position.set(0, 0.012, 46); trilha.receiveShadow = true; s.add(trilha);
  const mato = many((i) => { const b = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 5), toon(i % 2 ? '#4f9f3c' : '#86d45a')); b.position.set((rnd(i) - 0.5) * 34, 0.14, 40 + rnd(i + 3) * 26); return b; }, 260); s.add(mato);
  const nm = toon('#ffffff', { fog: false }), nuvens = many((i) => { const c = G(); for (let j = 0; j < 6; j++) { const b = ball(2 + rnd(i * 6 + j) * 2.4, nm, 16); b.castShadow = false; b.scale.y = 0.6; b.position.set((j - 2.5) * 2.3, rnd(i + j * 3) * 1.4, rnd(i + j) * 2); c.add(b); } return c; }, 15); s.add(nuvens);
  const sol = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshBasicMaterial({ color: '#fff2a8', fog: false, toneMapped: false })); sol.position.set(48, 78, -170); sol.lookAt(0, 10, 0); s.add(sol);
  const est = many((i) => { const b = ball(0.35, new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), 6), a = PI + rnd(i) * PI, e = 0.15 + rnd(i + 4) * 1.1; b.position.set(Math.cos(a) * 200 * Math.cos(e), Math.sin(e) * 200, Math.sin(a) * 200 * Math.cos(e)); b.castShadow = false; return b; }, 90); s.add(est);
  const T = turbina(); s.add(T); const longe = [[-26, -34], [24, -40], [-44, -62], [46, -66], [6, -80]].map(([x, z]) => { const t = turbina(); t.position.set(x, 0, z); s.add(t); return t; });
  let modo = '';
  // foco: onde a sombra é calculada; giro/pitch: turbina principal
  const set = (t, o = {}) => { const m = o.modo ?? 'dia', M = MODOS[m]; if (m !== modo) { modo = m; ceu.material.map = M.t; ceu.material.needsUpdate = true; s.fog.color.set(M.fog); Li.hemi.intensity = M.hemi; Li.sun.intensity = M.sun; Li.sun.color.set(M.sc); nm.color.set(M.nuvem); sol.visible = m === 'dia'; est.visible = m === 'noite'; }
    const f = o.foco ?? [0, 0, 60]; Li.sun.target.position.set(...f); Li.sun.position.set(f[0] + 7, f[1] + 12, f[2] + 10); Li.hemi.intensity = M.hemi + (o.raio ?? 0) * 2.5;
    T.userData.set(o.giro ?? 0, o.pitch ?? 0); longe.forEach((q, i) => q.userData.set((o.longe ?? 0) * t * 1.3 + i, o.pitch ?? 0)); const v = o.vento ?? 0.4;
    nuvens.children.forEach((c, i) => c.position.set(((rnd(i) * 190 + t * v * 9) % 190) - 95, 26 + rnd(i + 4) * 30, -50 - rnd(i + 8) * 70)); mato.children.forEach((b, i) => (b.rotation.z = -v * 0.35 + Math.sin(t * 9 + i) * 0.13 * v)); };
  set(0); return { scene: s, T, set, sol };
}
// riscos de vento: caixinhas finas que passam (eixo x de cada grupo)
export const riscos = (n = 30) => many((i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.022, 0.022), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, depthWrite: false })); return m; }, n);
export const chuva = (n = 220) => many(() => new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.42, 0.014), new THREE.MeshBasicMaterial({ color: '#cfe4ff', transparent: true, opacity: 0.55 })), n);

// ---------- gerador por dentro ----------
export function gerador() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#122a4a'); lights(s, { sky: '#dfeaff', ground: '#30406a', hemi: 0.95, key: '#fff0dc', keyI: 1.5, keyPos: [2, 6, 7], rim: '#47f0d0', rimI: 1.4, shadowSize: 6 });
  const par = box(12, 8, 0.2, toon('#21507a'), 0); at(par, 0, 3, -2.4, s); for (let i = 0; i < 7; i++) at(box(0.22, 8, 0.3, toon('#2f6a98'), 0.04), -4.5 + i * 1.5, 3, -2.25, s); at(box(12, 0.2, 9, toon('#3a5a7c'), 0), 0, -0.1, 1, s); for (let i = 0; i < 12; i++) at(box(12, 0.02, 0.06, toon('#2a4666'), 0), 0, 0.01, -2 + i * 0.6, s);
  const E = G(); at(E, 0, 1.95, -0.9, s); const anel = torus(1.66, 0.17, toon('#8d99b4'), 64); E.add(anel); at(box(1.9, 0.42, 0.6, toon('#66738f'), 0.06), 0, -1.85, 0, E);
  const cm = toon('#e8823a', { emissive: new THREE.Color('#ff7a1a'), emissiveIntensity: 0.1 }), bob = []; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, b = G(); b.position.set(Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0.05); b.rotation.z = a; at(box(0.36, 0.2, 0.3, toon('#5a4a50'), 0.03), 0, 0, 0, b); for (let j = 0; j < 5; j++) { const q = torus(0.165, 0.034, cm, 20); q.rotation.y = PI / 2; q.scale.z = 1; q.position.x = -0.15 + j * 0.075; b.add(q); } E.add(b); bob.push(b); }
  const R = G(); R.position.z = 0.05; E.add(R); const d = cyl(0.62, 0.62, 0.3, toon('#46526e'), 40); d.rotation.x = PI / 2; R.add(d); const ims = []; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, sh = new THREE.Shape(); sh.absarc(0, 0, 1.12, -0.42, 0.42, false); sh.absarc(0, 0, 0.6, 0.42, -0.42, true); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.24, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 16 }), toon(i % 2 ? '#3a7be8' : '#ef4048')); m.position.z = -0.12; m.rotation.z = a; m.castShadow = true; R.add(m); ims.push(m); }
  const cb = cyl(0.42, 0.42, 0.16, toon('#ffd23a'), 40); cb.rotation.x = PI / 2; cb.position.z = 0.24; E.add(cb); const F = face(1.05); F.position.set(0, 0, 0.34); E.add(F);
  const curva = new THREE.CatmullRomCurve3([[1.4, -1.35, 0.1], [1.75, -1.6, 0.5], [1.55, -1.82, 1.2], [1.0, -1.82, 1.9], [1.1, -1.82, 3.4]].map(([x, y, z]) => new THREE.Vector3(x, y + 1.95, z - 0.9))); const cabo = new THREE.Mesh(new THREE.TubeGeometry(curva, 50, 0.075, 10), toon('#1b2136')); cabo.castShadow = true; s.add(cabo);
  return { scene: s, E, curva, set: (t, o = {}) => { R.rotation.z = o.giro ?? 0; cm.emissiveIntensity = 0.08 + 0.75 * (o.luz ?? 0) * (0.7 + 0.3 * Math.sin(t * 24)); F.userData.set({ mouth: 0.3 + 0.5 * (o.luz ?? 0), brow: 0.6, look: o.look ?? [0, 0], ...o.cara }); } };
}

// ---------- postes, casa e aparelhos ----------
export function casa(cor = '#f2894a') {
  const g = G(); at(box(2.7, 1.9, 2.0, toon(cor), 0.03), 0, 0.95, 0, g); const t = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 3.1, 3), toon('#b8452e')); t.rotation.set(0, 0, PI / 2); t.scale.set(0.85, 1, 1.35); const tg = G(); tg.add(t); t.rotation.x = PI / 2; at(tg, 0, 2.28, 0, g); t.castShadow = true;
  const lum = new THREE.MeshBasicMaterial({ color: '#26305a', toneMapped: false }), fr = toon('#fff3dc'); for (const x of [-0.8, 0.8]) { at(box(0.74, 0.8, 0.06, fr, 0.02), x, 1.08, 1.02, g); at(box(0.58, 0.64, 0.08, lum, 0), x, 1.08, 1.03, g); at(box(0.05, 0.64, 0.1, fr, 0), x, 1.08, 1.03, g); at(box(0.58, 0.05, 0.1, fr, 0), x, 1.08, 1.03, g); }
  at(box(0.6, 1.3, 0.08, toon('#1f6f8f'), 0.02), 0, 0.65, 1.02, g); at(ball(0.04, toon('#ffd23a'), 10), 0.2, 0.65, 1.08, g); const lp = new THREE.PointLight('#ffc45a', 0, 7, 1.2); at(lp, 0, 1.3, 2.0, g);
  const off = new THREE.Color('#26305a'), on = new THREE.Color('#ffd56a').multiplyScalar(1.15); g.userData.set = (k) => { lum.color.copy(off).lerp(on, clamp(k)); lp.intensity = 2.5 * k; }; g.userData.set(0); return g;
}
export function postes(n = 7, dx = 5) { const g = G(), m = toon('#8a5a3a'), wm = toon('#1b2136'), cs = []; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * dx; at(cyl(0.09, 0.12, 4.4, m, 12), x, 2.2, 0, g); at(box(0.12, 0.12, 1.5, m, 0.02), x, 4.05, 0, g); for (const z of [-0.6, 0.6]) at(cyl(0.05, 0.05, 0.16, toon('#7fe0d0'), 10), x, 4.18, z, g); }
  for (const z of [-0.6, 0.6]) { const p = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < 8; j++) { const u = j / 8; p.push(new THREE.Vector3((i + u - (n - 1) / 2) * dx, 4.26 - Math.sin(u * PI) * 0.45, z)); } p.push(new THREE.Vector3((n - 1) / 2 * dx, 4.26, z)); const c = new THREE.CatmullRomCurve3(p); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 160, 0.028, 6), wm)); cs.push(c); } g.userData.curvas = cs; return g; }
export function ventilador() {
  const g = G(), m = toon('#2fb5a4'), c = toon('#e8edf6'); at(cyl(0.5, 0.58, 0.12, m, 36), 0, 0.06, 0, g); at(cyl(0.07, 0.07, 1.1, c, 14), 0, 0.6, 0, g); const K = G(); at(K, 0, 1.75, 0, g); const mo = cyl(0.24, 0.2, 0.45, m, 28); mo.rotation.x = PI / 2; mo.position.z = -0.25; K.add(mo); for (const r of [0.92, 0.66, 0.4]) { const q = torus(r, r > 0.9 ? 0.045 : 0.014, r > 0.9 ? m : c, 56); q.position.z = r > 0.9 ? 0.05 : 0.22; K.add(q); } for (let i = 0; i < 12; i++) { const b = box(0.018, 0.86, 0.018, c, 0), a = i / 12 * PI * 2; b.position.set(-Math.sin(a) * 0.47, Math.cos(a) * 0.47, 0.2); b.rotation.z = a; K.add(b); }
  const R = G(); K.add(R); for (let i = 0; i < 4; i++) { const b = ball(0.36, toon('#ffd23a'), 20), a = i / 4 * PI * 2; b.scale.set(0.62, 1.05, 0.12); b.position.set(-Math.sin(a) * 0.45, Math.cos(a) * 0.45, 0); b.rotation.set(0, 0.45, a); R.add(b); } at(ball(0.13, toon('#ef5a4c'), 18), 0, 0, 0.22, K); g.userData.set = (th) => (R.rotation.z = th); return g;
}
export function medidor() {
  const g = G(), c = document.createElement('canvas'); c.width = 640; c.height = 760; const x = c.getContext('2d'), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; at(box(1.5, 1.8, 0.35, toon('#5a6680'), 0.12), 0, 0, 0, g); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 1.57), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); f.position.z = 0.18; g.add(f);
  g.userData.set = (v, k = 0) => { x.fillStyle = '#fff6e0'; x.fillRect(0, 0, 640, 760); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#14162e'; x.font = '900 72px "Roboto Condensed"'; x.fillText('CONTA DE LUZ', 320, 80); x.beginPath(); x.roundRect(50, 145, 540, 170, 24); x.fill(); x.fillStyle = k > 0.5 ? '#ff5a4a' : '#8aff5a'; x.font = '900 132px "Roboto Condensed"'; x.fillText('R$ ' + Math.floor(v), 320, 236);
    x.lineWidth = 46; for (let i = 0; i < 3; i++) { x.strokeStyle = ['#38c76b', '#ffc23a', '#ef4048'][i]; x.beginPath(); x.arc(320, 640, 220, PI + i * PI / 3, PI + (i + 1) * PI / 3); x.stroke(); } x.save(); x.translate(320, 640); x.rotate(-PI / 2 + k * PI); x.fillStyle = '#14162e'; x.beginPath(); x.moveTo(-20, 20); x.lineTo(0, -230); x.lineTo(20, 20); x.fill(); x.beginPath(); x.arc(0, 0, 36, 0, 7); x.fill(); x.restore(); tx.needsUpdate = true; }; g.userData.set(12); return g;
}
export function lampada() { const g = G(), vm = new THREE.MeshToonMaterial({ color: '#dfeaf2', transparent: true, opacity: 0.9 }), b = ball(0.36, vm, 32); b.position.y = 0.28; g.add(b); const p = cyl(0.2, 0.17, 0.2, vm, 24); p.position.y = -0.06; g.add(p); for (let i = 0; i < 3; i++) { const q = torus(0.165, 0.03, toon('#8a94aa'), 24); q.rotation.x = PI / 2; q.position.y = -0.2 - i * 0.07; g.add(q); } const F = face(1.05); F.position.set(0, 0.28, 0.34); g.add(F); const off = new THREE.Color('#aebccb'), on = new THREE.Color('#ffd23a'); g.userData.set = (k, e = {}) => { vm.color.copy(off).lerp(on, k); vm.emissive = new THREE.Color('#ffb81a').multiplyScalar(k * 0.9); F.userData.set({ sad: 1 - k, mouth: k * 0.7, brow: 0.6, ...e }); }; g.userData.set(0); return g; }
// corte da pá (perfil de asa) com o ar passando
export function perfil() {
  const g = G(), s = new THREE.Shape(); s.moveTo(-1.15, 0); s.bezierCurveTo(-1.1, 0.62, -0.1, 0.62, 1.35, -0.16); s.bezierCurveTo(0.2, 0.06, -1.0, -0.42, -1.15, 0); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 40 }), toon('#f4f6fb')); m.position.z = -1.5; m.castShadow = m.receiveShadow = true; g.add(m); const cor = new THREE.Mesh(new THREE.ShapeGeometry(s, 40), toon('#ef5a4c')); cor.position.z = 0.04; g.add(cor);
  const ar = many(() => { const q = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.045, 0.045), glow('#bff4ff', 1.15)); return q; }, 72); g.add(ar); const seta = G(), am = toon('#38e07b', { emissive: new THREE.Color('#1fa855'), emissiveIntensity: 0.4 }); at(cyl(0.1, 0.1, 0.7, am, 18), 0, 0.35, 0, seta); const co = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.42, 24), am); co.position.y = 0.88; seta.add(co); at(seta, -0.15, 0.62, 0.2, g);
  const y = (l, x) => { const e = Math.exp(-((x + 0.25) ** 2) / 1.0); return l > 0 ? 0.12 + l * 0.27 + e * (0.52 - l * 0.09) - 0.1 * clamp(x) : -0.12 + l * 0.27 - e * 0.12 - 0.15 * clamp(x); };
  g.userData.set = (t, k = 1) => { ar.children.forEach((q, i) => { const l = [1, 2, 3, -1, -2, -3][i % 6], v = l > 0 ? 1.25 : 0.85, u = ((i / 72 * 5.3) + t * v) % 1, x = lerp(-3, 3, u); q.position.set(x, y(l, x), 0.12); q.rotation.z = Math.atan2(y(l, x + 0.05) - y(l, x - 0.05), 0.1); q.scale.x = Math.sin(u * PI) + 0.05; }); seta.scale.setScalar(Math.max(0.01, k * (1 + 0.08 * Math.sin(t * 9)))); }; g.userData.set(0); return g;
}
