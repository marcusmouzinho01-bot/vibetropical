// Foto de perfil em 3D: o Professor Pino cercado pelos personagens que marcaram o canal. t = 1 (turma) ou 2 (só o Pino, de perto).
import { THREE, makePerson, frame, cam, toon, lights, ball, box, cyl, at } from './world.js';
import { dog } from './pet.js'; import { stink } from './privada.js'; import { tox } from './ressaca.js'; import { liver } from './remedio.js';
let s, P, C, D; const PI = Math.PI;
export async function init() {
  s = new THREE.Scene(); s.background = new THREE.Color('#0f8f84'); lights(s, { hemi: 1.25, keyI: 2.1, keyPos: [-3, 6, 7], rim: '#ffffff', rimI: 1.8 });
  const flat = (c) => new THREE.MeshBasicMaterial({ color: c });
  for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, g = new THREE.Shape(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 6, Math.sin(a) * 6); g.lineTo(Math.cos(a + PI / 18) * 6, Math.sin(a + PI / 18) * 6); const m = new THREE.Mesh(new THREE.ShapeGeometry(g), flat('#17b3a4')); m.position.set(0, 1.66, -1.5); s.add(m); }
  const d = D = new THREE.Mesh(new THREE.CircleGeometry(0.62, 80), flat('#ffbe2e')); d.position.set(0, 1.66, -1.4); s.add(d);
  P = makePerson({ skin: '#c98a5c', shirt: '#f5b82e', coat: '#f4efe6', pants: '#2f3550', shoe: '#5a3a28', sole: '#3a2418', hoodie: false, bald: true, puffs: '#f4f6fb', headR: 0.225, tie: '#ef5a4c' }); s.add(P.root); rosto();
  C = { pum: stink('#9be04a'), tox: tox(), dog: dog(), fig: liver() }; if (C.fig.userData.hat) C.fig.userData.hat.visible = false; for (const k in C) s.add(C[k]);
}
// rosto ampliado, em relevo: óculos, olhos, bigode e sorriso grandes, para ler bem em miniatura
function rosto() {
  const h = P.head, ink = toon('#1d1a2b'), W = new THREE.MeshBasicMaterial({ color: '#ffffff' }), tq = toon('#0c7f73'), wh = toon('#f6f8fc'), skin = toon('#b8794c');
  h.traverse((o) => { if (o.material?.map) o.visible = false; });
  const add = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); h.add(o); return o; };
  for (const q of [-1, 1]) {
    const e = ball(0.074, W, 32); e.scale.z = 0.35; e.castShadow = false; add(e, q * 0.084, 0.042, 0.19, 0, q * 0.12);
    const p = ball(0.036, ink, 24); p.scale.z = 0.3; add(p, q * 0.078, 0.042, 0.217, 0, q * 0.12); const b = ball(0.012, W, 12); add(b, q * 0.078 + 0.013, 0.058, 0.228);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.077, 0.0145, 16, 56), tq), q * 0.086, 0.042, 0.206, 0, q * 0.12);
    const t = cyl(0.009, 0.009, 0.17, tq, 10); add(t, q * 0.178, 0.05, 0.12, PI / 2, 0, 0); t.rotation.set(PI / 2, 0, q * -0.35);
    for (let i = 0; i < 7; i++) { const u = i / 6, c = ball(0.017 + 0.006 * Math.sin(u * PI), wh, 14); add(c, q * (0.04 + u * 0.095), 0.142 + Math.sin(u * PI * 0.75) * 0.018, 0.168 - u * 0.035); }
    for (let i = 0; i < 9; i++) { const u = i / 8, c = ball(0.03 * (1 - u * 0.62), wh, 16); add(c, q * (0.018 + u * 0.115), -0.062 - u * 0.03 + Math.pow(u, 4) * 0.03, 0.217 - u * u * 0.058); }
  }
  add(new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.01, 10, 20, PI), tq), 0, 0.045, 0.216);
  const n = ball(0.032, skin, 22); n.scale.set(0.95, 1.05, 0.95); add(n, 0, -0.022, 0.228);
  const boca = (w, a) => { const g = new THREE.Shape(); g.moveTo(-w, 0); g.quadraticCurveTo(0, -0.012, w, 0); g.bezierCurveTo(w * 0.85, -a * 1.25, -w * 0.85, -a * 1.25, -w, 0); return g; }, ch = (g, c, z, y = 0) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(g, 24), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(0, y, z); return m; };
  const M = new THREE.Group(); M.add(ch(boca(0.082, 0.08), '#1d1a2b', 0, 0.004), ch(boca(0.072, 0.066), '#7a1f2a', 0.002, 0)); const l = ball(0.03, new THREE.MeshBasicMaterial({ color: '#ff7680' }), 20); l.scale.set(1.15, 0.55, 0.1); at(l, 0, -0.049, 0.004, M); const d = box(0.105, 0.017, 0.004, W, 0.002); at(d, 0, -0.012, 0.005, M);
  add(M, 0, -0.098, 0.206, 0.32);
}
const put = (o, x, y, z, k, ry = 0, rz = 0) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, rz); o.scale.setScalar(k); };
export function renderAt(t) {
  for (const k in C) C[k].visible = false; const turma = t < 1.5;
  D.scale.setScalar(turma ? 1 : 0.8); D.position.y = turma ? 1.66 : 1.69;
  P.root.position.set(0, 0, 0); P.root.rotation.y = turma ? 0 : 0;
  P.pose({ armL: turma ? { fwd: 0.2, out: 0.25, bend: 0.3 } : { fwd: 0.2, out: 0.25, bend: 0.3 }, armR: { fwd: 0.2, out: 0.25, bend: 0.3 } });
  P.expr({ mouth: 'open', mouthOpen: 0.55, mouthW: 1.05, brow: 0.7, look: [0, 0] });
  if (turma) {
    put(C.tox, -0.3, 1.93, -0.3, 0.6, 0.25); C.tox.userData.set?.({ mouth: 0.6, angry: 0.7, look: [0.5, -0.2] });
    put(C.pum, 0.3, 1.95, -0.3, 0.32, -0.25); C.pum.userData.set?.(0, { mouth: 0.5, brow: 0.6, look: [-0.5, -0.2] });
    put(C.dog, 0.31, 0.99, 0.1, 0.6, -0.35);
    put(C.fig, -0.31, 1.42, 0.2, 0.135, 0.25); C.fig.userData.set?.(0, { mouth: 0, look: [0.3, 0.2] });
  }
  cam(0, { p: [0, turma ? 1.66 : 1.69, turma ? 4.1 : 3.0], l: [0, turma ? 1.66 : 1.69, 0], fov: 26 }, { p: [0, 1, 4], l: [0, 1, 0] }, { t: 0, shake: 0 });
  frame(s, 1, { bloom: 0.15, vig: 0.1, ca: 0, leak: 0, sat: 1.15 });
}
