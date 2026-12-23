// Cenários e objetos do EP. 07 (3D): saguão do cinema, sala, olho em corte, floresta com a rã-de-vidro.
import { THREE, toon, glow, box, cyl, ball, at, textTex, sign, lights, dust, makePerson, rnd, lerp, clamp, v3 } from './world.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const C = { navy: '#1d2a6b', wall: '#27357e', wall2: '#1f2a66', red: '#d8343c', gold: '#f6b730', cream: '#fff3dc', teal: '#1fb5a0' };
export const PALETTE = C;

const SKINS = ['#e8b48a', '#c98a5a', '#8d5a3b', '#f0c9a2', '#a86b43', '#d9955f'];
const SHIRTS = ['#e05a47', '#3f7fd8', '#4bb07a', '#f2f2f2', '#9b59d0', '#f08a3c', '#2f9c95', '#e6c34a', '#ef7fb0'];
const HAIRS = ['#2b1a12', '#3b2418', '#6b4226', '#14100e', '#a8743a', '#1f1f2b'];
export function npc(i, o = {}) {
  return makePerson({ skin: SKINS[Math.floor(rnd(i * 3.1) * SKINS.length)], shirt: SHIRTS[Math.floor(rnd(i * 5.7) * SHIRTS.length)],
    pants: ['#2c3e66', '#3a3a48', '#5a4a3a', '#24496b'][Math.floor(rnd(i * 2.3) * 4)], hair: HAIRS[Math.floor(rnd(i * 7.9) * HAIRS.length)],
    hoodie: false, sleeves: 'short', shoe: '#ececec', sole: '#555', headR: 0.165 + rnd(i) * 0.02, ...o });
}

function carpetTex() {
  return textTex([], { w: 512, h: 512, draw: (g) => {
    g.fillStyle = '#8e1f3a'; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = '#b8344f'; g.lineWidth = 10;
    for (let i = -512; i < 1024; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 512, 512); g.stroke(); g.beginPath(); g.moveTo(i + 512, 0); g.lineTo(i, 512); g.stroke(); }
    g.fillStyle = '#f6b730'; for (let x = 0; x <= 512; x += 128) for (let y = 0; y <= 512; y += 128) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  } });
}
function posterTex(title, sub, bg, fg, art) {
  return textTex([{ t: title, size: 92, y: 560, color: fg }, { t: sub, size: 52, y: 660, color: '#fff', weight: 700 }], { w: 512, h: 768, draw: (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.fillRect(0, 0, 512, 768);
    art?.(g); g.strokeStyle = '#fff'; g.lineWidth = 14; g.strokeRect(14, 14, 484, 740);
  } });
}

// ---------------- saguão do cinema ----------------
export function lobby() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#141a3d'); s.fog = new THREE.Fog('#141a3d', 16, 34);
  const L = lights(s, { sky: '#ffe9cf', ground: '#4a2440', hemi: 1.5, keyI: 2.2, keyPos: [3, 9, 7], rim: '#7fb2ff', rimI: 1.4, shadowSize: 9 });
  const ct = carpetTex(); ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(10, 10);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon('#ffffff', { map: ct })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  // parede do fundo e lateral
  const wall = box(30, 9, 0.4, toon(C.wall), 0); at(wall, 0, 4.5, -7, s);
  const wainscot = box(30, 1.2, 0.5, toon('#4a1730'), 0); at(wainscot, 0, 0.6, -6.9, s);
  const trim = box(30, 0.12, 0.55, toon(C.gold), 0); at(trim, 0, 1.25, -6.9, s);
  const side = box(0.4, 9, 30, toon(C.wall2), 0); at(side, -9, 4.5, 0, s);
  const side2 = box(0.4, 9, 30, toon(C.wall2), 0); at(side2, 10, 4.5, 0, s);
  // letreiro "CINE PINO" com lâmpadas
  const marquee = sign(6, 1.3, textTex([{ t: 'CINE PINO', size: 190, color: '#ffd76a', glow: true }], { w: 1024, h: 256 }), { basic: true, toneMapped: false, color: 0xffffff });
  marquee.material.color.setScalar(1.6); at(marquee, 0, 6.6, -6.75, s);
  const bulbs = new THREE.Group(); s.add(bulbs);
  for (let i = 0; i < 26; i++) { const b = ball(0.06, glow('#ffd27a', 3), 8); const a = i / 26; const x = -3.2 + 6.4 * (i < 13 ? i / 12 : (i - 13) / 12), y = i < 13 ? 7.35 : 5.85; at(b, x, y, -6.7, bulbs); }
  // pôsteres (filmes inventados)
  const posters = [
    ['PLANETA', 'PIPOCA', ['#ff7a3c', '#6b1a5a'], '#ffe066', (g) => { g.fillStyle = '#ffe9a8'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(100 + rnd(i) * 300, 120 + rnd(i + 5) * 330, 26 + rnd(i + 9) * 20, 0, 7); g.fill(); } }],
    ['O OLHO', 'QUE TUDO VÊ', ['#1b6ecf', '#0b1a44'], '#7ff5ff', (g) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(256, 280, 170, 110, 0, 0, 7); g.fill(); g.fillStyle = '#1fb5a0'; g.beginPath(); g.arc(256, 280, 70, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(256, 280, 34, 0, 7); g.fill(); }],
    ['A RÃ', 'DE VIDRO', ['#38d39f', '#0c3b3a'], '#eaffd0', (g) => { g.fillStyle = 'rgba(200,255,200,.6)'; g.beginPath(); g.ellipse(256, 300, 150, 110, 0, 0, 7); g.fill(); g.fillStyle = '#f6c54a'; for (const x of [190, 322]) { g.beginPath(); g.arc(x, 200, 44, 0, 7); g.fill(); } }],
  ];
  posters.forEach(([a, b, bg, fg, art], i) => {
    const frame = box(1.75, 2.55, 0.12, toon(C.gold), 0.03); at(frame, -5.6 + i * 2.25 + (i > 0 ? 0.6 : 0) + (i > 1 ? 6.4 : 0) - (i > 1 ? 0 : 0), 3.1, -6.72, s);
    const pst = sign(1.6, 2.4, posterTex(a, b, bg, fg, art)); pst.position.set(frame.position.x, 3.1, -6.64); s.add(pst);
  });
  // banner do perfil
  const banner = sign(4.4, 0.8, textTex([{ t: '»  @professorpino  «', size: 120, color: '#ffffff' }], { w: 1024, h: 186, bg: '#2140a8' }));
  at(banner, 0.2, 4.55, -6.7, s);
  // bilheteria
  const booth = new THREE.Group(); at(booth, -3.6, 0, -3.6, s);
  at(box(2.6, 1.15, 1.4, toon(C.red), 0.05), 0, 0.575, 0, booth);
  at(box(2.7, 0.12, 1.5, toon(C.gold), 0.03), 0, 1.2, 0, booth);
  at(box(2.6, 1.3, 0.12, toon('#7a1c2b'), 0.03), 0, 2.85, -0.64, booth);
  for (const x of [-1.25, 1.25]) at(box(0.12, 2.3, 1.4, toon('#b72a33'), 0.03), x, 2.35, 0, booth);
  at(box(2.7, 0.35, 1.55, toon(C.red), 0.05), 0, 3.6, 0, booth);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.9), new THREE.MeshToonMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.22 })); at(glass, 0, 2.2, 0.66, booth);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20, 0, Math.PI), toon('#111')); at(hole, 0, 1.27, 0.67, booth);
  const bsign = sign(2.4, 0.42, textTex([{ t: 'BILHETERIA', size: 150, color: '#fff' }], { w: 1024, h: 180, bg: '#c42a33' })); at(bsign, 0, 3.6, 0.79, booth);
  const price = sign(0.9, 0.55, textTex([{ t: 'INGRESSO', size: 70, y: 70, color: '#1d2a6b' }, { t: 'R$ 30', size: 120, y: 180, color: '#d8343c' }], { w: 512, h: 260, bg: '#fff3dc' })); at(price, 1.75, 2.6, 0.72, booth);
  at(box(1.0, 0.65, 0.06, toon(C.gold), 0.02), 1.75, 2.6, 0.68, booth);
  const clerk = npc(42, { shirt: '#d8343c' }); clerk.pose({ armL: { fwd: 0.5, bend: 1.2 }, armR: { fwd: 0.4, bend: 1.3 } }); at(clerk.root, 0, 0.05, -0.2, booth);
  const cap = cyl(0.17, 0.17, 0.08, toon('#d8343c')); at(cap, 0, 0.21, -0.02, clerk.head);
  // catraca
  const turn = new THREE.Group(); at(turn, 1.2, 0, -1.2, s);
  at(cyl(0.22, 0.26, 1.0, toon('#c9ced8')), 0, 0.5, 0, turn);
  at(cyl(0.24, 0.24, 0.12, toon('#e9edf3')), 0, 1.04, 0, turn);
  const light = ball(0.05, glow('#43ff7a', 2.5), 10); at(light, 0, 1.12, 0.18, turn);
  const arms = new THREE.Group(); at(arms, 0, 0.92, 0.22, turn); arms.rotation.x = -0.45;
  for (let i = 0; i < 3; i++) { const a = new THREE.Group(); a.rotation.z = i * Math.PI * 2 / 3; const bar = cyl(0.035, 0.035, 0.62, toon('#e9edf3'), 10); bar.position.y = 0.31; a.add(bar); arms.add(a); }
  for (const z of [-0.9, 0.9]) { const rail = box(0.08, 0.08, 1.6, toon('#c9ced8'), 0.02); at(rail, z > 0 ? 0.9 : -0.9, 1.0, 0, turn); rail.rotation.y = Math.PI / 2; }
  // bomboniere com pipoqueira
  const snack = new THREE.Group(); at(snack, 4.4, 0, -4.2, s);
  at(box(3.4, 1.15, 1.2, toon('#f2efe6'), 0.05), 0, 0.575, 0, snack);
  at(box(3.5, 0.1, 1.3, toon(C.red), 0.03), 0, 1.2, 0, snack);
  const stripes = new THREE.Group(); at(stripes, 0, 0.58, 0.61, snack);
  for (let i = 0; i < 8; i++) at(box(0.21, 1.1, 0.02, toon(C.red), 0), -1.47 + i * 0.42, 0, 0, stripes);
  const machine = new THREE.Group(); at(machine, -0.7, 1.25, 0, snack);
  at(box(1.0, 0.12, 0.8, toon(C.red), 0.03), 0, 0.06, 0, machine);
  at(box(1.0, 0.25, 0.8, toon(C.red), 0.05), 0, 1.25, 0, machine);
  const mglass = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.05, 0.76), new THREE.MeshToonMaterial({ color: '#fff7d6', transparent: true, opacity: 0.18, depthWrite: false })); at(mglass, 0, 0.66, 0, machine);
  const kernG = new THREE.IcosahedronGeometry(0.045, 0), kernM = toon('#fff1c4');
  const kern = new THREE.InstancedMesh(kernG, kernM, 160); const mtx = new THREE.Matrix4();
  for (let i = 0; i < 160; i++) { mtx.makeRotationFromEuler(new THREE.Euler(rnd(i) * 6, rnd(i + 3) * 6, 0)); mtx.setPosition((rnd(i + 1) - 0.5) * 0.85, 0.15 + Math.pow(rnd(i + 2), 1.6) * 0.45, (rnd(i + 7) - 0.5) * 0.65); kern.setMatrixAt(i, mtx); }
  at(kern, 0, 0, 0, machine);
  const msign = sign(1.0, 0.24, textTex([{ t: 'PIPOCA', size: 150, color: '#ffe066' }], { w: 1024, h: 240, bg: '#c42a33' })); at(msign, 0, 1.25, 0.41, machine);
  const bucket = popcornBucket(); at(bucket, 0.6, 1.25, 0.15, snack);
  // porta da sala
  const door = new THREE.Group(); at(door, 7.2, 0, -6.75, s);
  at(box(2.4, 3.2, 0.2, toon('#7a1c2b'), 0.04), 0, 1.6, 0, door);
  for (const x of [-0.58, 0.58]) at(box(1.08, 2.95, 0.1, toon('#b72a33'), 0.03), x, 1.5, 0.12, door);
  const sala = sign(1.6, 0.4, textTex([{ t: 'SALA 1', size: 150, color: '#fff', glow: true }], { w: 1024, h: 256, bg: '#1d2a6b' })); at(sala, 0, 3.55, 0.12, door);
  // luminárias pendentes
  for (const [x, z] of [[-4, -2], [0, -3], [4, -2], [-1, 1], [3, 1.5]]) {
    const lamp = new THREE.Group(); at(lamp, x, 6.2, z, s);
    at(cyl(0.01, 0.01, 2.5, toon('#222'), 6), 0, 1.25, 0, lamp);
    at(cyl(0.12, 0.42, 0.3, toon(C.gold), 20), 0, 0, 0, lamp);
    at(ball(0.13, glow('#ffe1a0', 3.2), 12), 0, -0.12, 0, lamp);
  }
  const pl = new THREE.PointLight('#ffcf8a', 8, 12, 1.6); at(pl, 0, 5, -1, s);
  // fila de pessoas
  const queue = [];
  for (let i = 0; i < 4; i++) { const p = npc(i + 3); at(p.root, -6.0 + (i % 2) * 0.25, 0, -2.4 + i * 1.0, s); p.root.rotation.y = Math.PI + 0.1 * (rnd(i) - 0.5); p.pose({ armL: { fwd: 0.05 }, armR: { fwd: -0.05 } }); queue.push(p); }
  const dst = dust(s, 300, [14, 5, 10], '#ffe9c0', [0, 2.6, -2]);
  return { scene: s, L, booth, clerk, turn, arms, snack, bucket, machine, queue, door, banner, glass, dust: dst };
}

export function popcornBucket() {
  const g = new THREE.Group();
  const tex = textTex([], { w: 512, h: 256, draw: (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#d8343c'; c.fillRect(i * 64, 0, 64, 256); } c.fillStyle = '#f6b730'; c.beginPath(); c.arc(256 - 128, 128, 44, 0, 7); c.fill(); } });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.42, 24, 1, true), toon('#fff', { map: tex, side: THREE.DoubleSide })); cup.castShadow = true; cup.position.y = 0.21; g.add(cup);
  const base = new THREE.Mesh(new THREE.CircleGeometry(0.14, 20), toon('#d8343c')); base.rotation.x = -Math.PI / 2; base.position.y = 0.002; g.add(base);
  const kM = toon('#fff1c4'), kM2 = toon('#ffe29a');
  for (let i = 0; i < 26; i++) { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05 + rnd(i) * 0.02, 0), i % 3 ? kM : kM2); const a = rnd(i + 4) * 6.28, r = Math.sqrt(rnd(i + 9)) * 0.17; k.position.set(Math.cos(a) * r, 0.43 + rnd(i + 2) * 0.08 * (1 - r * 3), Math.sin(a) * r); k.rotation.set(i, i * 2, 0); k.castShadow = true; g.add(k); }
  return g;
}

// pipocas soltas (para derrubar / voar)
export function kernels(n = 60) {
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 0), toon('#fff1c4'), n); m.castShadow = true;
  const seeds = Array.from({ length: n }, (_, i) => ({ vx: (rnd(i) - 0.35) * 2.6, vy: 1.0 + rnd(i + 1) * 2.0, vz: (rnd(i + 2) - 0.5) * 1.0, spin: rnd(i + 3) * 10 }));
  const mtx = new THREE.Matrix4(), e = new THREE.Euler();
  m.userData.set = (t, origin = [0, 0, 0], floorY = 0) => {
    seeds.forEach((sd, i) => {
      let x = sd.vx * t, z = sd.vz * t, y = sd.vy * t - 4.9 * t * t;
      if (origin[1] + y < floorY + 0.04) { y = floorY + 0.04 - origin[1]; }
      e.set(sd.spin * t, sd.spin * t * 0.7, 0); mtx.makeRotationFromEuler(e); mtx.setPosition(origin[0] + x, origin[1] + y, origin[2] + z); m.setMatrixAt(i, mtx);
    });
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}

// ---------------- sala de cinema ----------------
export function hall() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#090c1f'); s.fog = new THREE.Fog('#090c1f', 10, 26);
  const hemi = new THREE.HemisphereLight('#4a62c9', '#1a0f24', 0.9); s.add(hemi);
  const scr = new THREE.DirectionalLight('#cfe2ff', 2.2); scr.position.set(0, 4, -10); scr.castShadow = true; scr.shadow.mapSize.set(2048, 2048);
  Object.assign(scr.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.5, far: 40 }); scr.shadow.bias = -0.0004; scr.shadow.radius = 5; s.add(scr); s.add(scr.target);
  const back = new THREE.DirectionalLight('#ff9a6a', 0.6); back.position.set(3, 6, 8); s.add(back);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon('#2a1630')); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  // tela
  const screenTex = textTex([], { w: 1024, h: 512, draw: (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#9ad8ff'); gr.addColorStop(1, '#ffe7b0'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(760, 140, 70, 0, 7); g.fill();
    g.fillStyle = '#5fbf6a'; g.beginPath(); g.moveTo(0, 512); g.quadraticCurveTo(300, 260, 620, 420); g.quadraticCurveTo(820, 300, 1024, 380); g.lineTo(1024, 512); g.fill();
  } });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.2), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false, color: new THREE.Color(0.95, 0.95, 0.95) })); at(screen, 0, 4.3, -9.5, s);
  at(box(12, 6.2, 0.2, toon('#120a1c'), 0), 0, 4.3, -9.7, s);
  for (const x of [-7.5, 7.5]) { const cur = box(3, 8, 0.3, toon('#7a1c2b'), 0.05); at(cur, x, 4, -9.4, s); }
  // fileiras em degraus
  const seatM = toon('#c42a33'), seatM2 = toon('#8f1d27'), stepM = toon('#3a1d3a');
  const rows = 7, perSide = 6;
  const seatG = new RoundedBoxGeometry(0.62, 0.16, 0.56, 2, 0.05), backG = new RoundedBoxGeometry(0.62, 0.8, 0.14, 2, 0.06), armG = new RoundedBoxGeometry(0.08, 0.32, 0.5, 2, 0.03);
  const N = rows * perSide * 2;
  const iSeat = new THREE.InstancedMesh(seatG, seatM, N), iBack = new THREE.InstancedMesh(backG, seatM, N), iArm = new THREE.InstancedMesh(armG, seatM2, N);
  [iSeat, iBack, iArm].forEach((m) => { m.castShadow = true; m.receiveShadow = true; s.add(m); });
  const m4 = new THREE.Matrix4(); let n = 0; const seatPos = [];
  for (let r = 0; r < rows; r++) {
    const z = -4.5 + r * 1.15, y = r * 0.28;
    const step = box(16, y + 0.01, 1.15, stepM, 0); step.geometry.translate(0, 0, 0); at(step, 0, (y + 0.01) / 2, z, s);
    const lt = ball(0.04, glow('#ffb14a', 3), 6); at(lt, -0.75, y + 0.03, z + 0.55, s); const lt2 = ball(0.04, glow('#ffb14a', 3), 6); at(lt2, 0.75, y + 0.03, z + 0.55, s);
    for (let side = -1; side <= 1; side += 2) for (let c = 0; c < perSide; c++) {
      const x = side * (1.25 + c * 0.7);
      m4.makeTranslation(x, y + 0.45, z); iSeat.setMatrixAt(n, m4);
      m4.makeTranslation(x, y + 0.82, z + 0.3); iBack.setMatrixAt(n, m4);
      m4.makeTranslation(x + 0.34, y + 0.55, z); iArm.setMatrixAt(n, m4);
      seatPos.push([x, y, z]); n++;
    }
  }
  // plateia
  const people = [];
  seatPos.forEach(([x, y, z], i) => {
    if (rnd(i * 1.37 + 0.5) < 0.6 || people.length >= 30) return;
    const p = npc(100 + i); p.root.position.set(x, y - 0.42, z); p.root.rotation.y = Math.PI;
    p.pose({ legL: { lift: 1.45, knee: 1.5 }, legR: { lift: 1.45, knee: 1.5 }, armL: { fwd: 0.4, bend: 0.9, out: 0.2 }, armR: { fwd: 0.4, bend: 0.9, out: 0.2 }, lean: -0.08 });
    p.expr({ mouth: 'smile', look: [0, -0.2] });
    p.home = [x, y - 0.42, z]; s.add(p.root); people.push(p);
  });
  const dst = dust(s, 220, [10, 4, 10], '#bcd6ff', [0, 3, -3]);
  // feixe do projetor
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 16, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#cfe2ff', transparent: true, opacity: 0.035, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  beam.rotation.x = -Math.PI / 2 - 0.12; at(beam, 0, 5.6, 0, s);
  return { scene: s, people, screen, seatPos };
}

// ---------------- olho em corte ----------------
export function eyeLab() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#0f1640');
  s.add(new THREE.HemisphereLight('#c8dcff', '#2a1d4a', 1.6));
  const key = new THREE.DirectionalLight('#ffffff', 1.3); key.position.set(2, 4, 6); s.add(key);
  const rim = new THREE.DirectionalLight('#7fe9ff', 1.2); rim.position.set(-4, 2, -3); s.add(rim);
  // fundo com grade sutil
  const bg = sign(40, 24, textTex([], { w: 1024, h: 614, draw: (g) => { const gr = g.createRadialGradient(512, 307, 30, 512, 307, 600); gr.addColorStop(0, '#2a3a8f'); gr.addColorStop(1, '#0b1033'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 614); g.strokeStyle = 'rgba(120,170,255,.12)'; g.lineWidth = 2; for (let x = 0; x < 1024; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 614); g.stroke(); } for (let y = 0; y < 614; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); } } }), { basic: true });
  at(bg, 0, 0, -6, s);
  const clip = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
  const eye = new THREE.Group(); s.add(eye);
  const sclera = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), toon('#d9d3e6', { side: THREE.DoubleSide, clippingPlanes: clip }));
  const vitreous = new THREE.Mesh(new THREE.SphereGeometry(0.94, 48, 32), new THREE.MeshBasicMaterial({ color: '#1b2766', side: THREE.BackSide, clippingPlanes: clip, transparent: true, opacity: 0.55 })); eye.add(vitreous); eye.add(sclera);
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 10, 80), toon('#e8dccf')); eye.add(rimRing);
  // retina (camada interna, metade de trás)
  const retinaM = toon('#ff6f7d', { side: THREE.DoubleSide, clippingPlanes: clip, transparent: true });
  // a retina cobre o hemisfério +x (fundo do olho; a luz vem de -x)
  const retina = new THREE.Mesh(new THREE.SphereGeometry(0.955, 64, 48, Math.PI * 0.62, Math.PI * 0.76, Math.PI * 0.12, Math.PI * 0.76), retinaM); eye.add(retina);
  const retinaGlass = glassShell(0.955, retina.geometry); eye.add(retinaGlass);
  // córnea, íris, lente
  const cornea = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 30, 0, Math.PI * 2, 0, 0.9), new THREE.MeshToonMaterial({ color: '#bfefff', transparent: true, opacity: 0.35, side: THREE.DoubleSide, clippingPlanes: clip }));
  cornea.rotation.z = Math.PI / 2; cornea.position.x = -0.72; eye.add(cornea);
  const iris = new THREE.Mesh(new THREE.RingGeometry(0.13, 0.4, 40), toon('#3e8fb0', { side: THREE.DoubleSide, clippingPlanes: clip })); iris.rotation.y = Math.PI / 2; iris.position.x = -0.83; eye.add(iris);
  const lensM = new THREE.MeshToonMaterial({ color: '#b8e6ff', transparent: true, opacity: 0.85, clippingPlanes: clip });
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.3, 40, 30), lensM); lens.scale.set(0.42, 1, 1); lens.position.x = -0.68; eye.add(lens);
  const lensGlass = glassShell(0.3); lensGlass.scale.copy(lens.scale); lensGlass.position.copy(lens.position); eye.add(lensGlass);
  // nervo óptico e cérebro
  const nerveCurve = new THREE.CatmullRomCurve3([v3(0.95, 0, -0.05), v3(1.35, 0.25, -0.15), v3(1.45, 0.95, -0.3), v3(1.15, 1.75, -0.45)]);
  const nerve = new THREE.Mesh(new THREE.TubeGeometry(nerveCurve, 40, 0.11, 14), toon('#f3d27a')); eye.add(nerve);
  const brain = brainMesh(); at(brain, 0.95, 2.35, -0.55, eye); brain.scale.setScalar(0.9);
  // raios de luz
  const rays = [-0.22, 0, 0.22].map((y, i) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 10), glow('#ffe58a', 2.2)); r.userData.y0 = y; eye.add(r); return r; });
  const raysOut = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 10), glow('#ffe58a', 2.2)); eye.add(r); return r; });
  const spot = ball(0.09, glow('#ffe58a', 6), 16); eye.add(spot); spot.visible = false;
  const pulse = ball(0.07, glow('#9ffcff', 6), 16); eye.add(pulse); pulse.visible = false;
  const bulb = ball(0.12, glow('#fff2a8', 5), 18); at(bulb, -3.2, 0, 0, eye);
  // rótulos
  const label = (txt, col = '#ffffff') => { const m = sign(1.4, 0.32, textTex([{ t: txt, size: 130, color: col }], { w: 1024, h: 230, bg: 'rgba(10,14,40,0.82)' }), { basic: true }); m.renderOrder = 5; m.material.depthTest = false; s.add(m); return m; };
  const labels = { retina: label('RETINA', '#ff8a96'), lente: label('LENTE', '#9fe4ff'), cerebro: label('CÉREBRO', '#ffb3d0'), nada: label('NADA!', '#ff5a5a') };
  Object.values(labels).forEach((l) => (l.visible = false));
  s.add(new THREE.AmbientLight('#ffffff', 0.15));
  return { scene: s, eye, sclera, retina, retinaM, retinaGlass, lens, lensM, lensGlass, nerve, nerveCurve, brain, rays, raysOut, spot, pulse, bulb, labels, iris };
}
function glassShell(r, geo) {
  const m = new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uK; varying vec3 vN; varying vec3 vV; void main(){ float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.); gl_FragColor=vec4(vec3(.62,1.,.95)*(.5+f*1.5),(f*.8+.05)*uK); }` });
  return new THREE.Mesh(geo ?? new THREE.SphereGeometry(r, 40, 30), m);
}
export function brainMesh() {
  const g = new THREE.IcosahedronGeometry(0.55, 5); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = v3(p.getX(i), p.getY(i), p.getZ(i)); const n = v.clone().normalize(); const w = Math.sin(n.x * 18 + Math.sin(n.y * 9) * 2) * Math.sin(n.y * 16 + n.z * 7) * Math.sin(n.z * 14 + n.x * 5);
    v.multiplyScalar(1 + 0.05 * w); v.y *= 0.78; v.z *= 0.9; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, toon('#ff9fbd')); m.castShadow = true; return m;
}

// ---------------- floresta à noite + rã-de-vidro ----------------
export function forest() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#06231f'); s.fog = new THREE.FogExp2('#0a2e2a', 0.07);
  s.add(new THREE.HemisphereLight('#6fe0c8', '#0a1a14', 1.3));
  const moon = new THREE.DirectionalLight('#d9f4ff', 2.1); moon.position.set(-3, 6, 4); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 20 }); moon.shadow.radius = 4; moon.shadow.bias = -0.0005; s.add(moon);
  const rim = new THREE.DirectionalLight('#7dffb0', 1.6); rim.position.set(3, 2, -4); s.add(rim);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#f4ffe8').multiplyScalar(1.8), toneMapped: false, fog: false })); at(disc, -4, 5.5, -14, s);
  // folhas
  const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.bezierCurveTo(0.9, 0.5, 1.1, 2.2, 0, 3.2); leafShape.bezierCurveTo(-1.1, 2.2, -0.9, 0.5, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.03, bevelSegments: 2, curveSegments: 24 });
  const leaf = (col, x, y, z, rx, ry, rz, sc = 1) => { const m = new THREE.Mesh(leafGeo, toon(col)); m.castShadow = true; m.receiveShadow = true; m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.setScalar(sc); s.add(m); return m; };
  const big = leaf('#17603a', 0, -0.4, 0.4, -1.35, 0, 0.15, 1.15);
  const vein = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 3.4, 8), toon('#2f8f55')); vein.rotation.x = Math.PI / 2; vein.position.set(0.1, -0.3, -1.0); vein.rotation.z = 0.15; s.add(vein);
  const cols = ['#1d7a46', '#26935a', '#145c39', '#2a8f4f'];
  for (let i = 0; i < 26; i++) leaf(cols[i % 4], (rnd(i) - 0.5) * 12, -1 + rnd(i + 1) * 5, -3 - rnd(i + 2) * 8, -0.4 - rnd(i + 3) * 1.2, rnd(i + 4) * 6, (rnd(i + 5) - 0.5) * 2, 0.8 + rnd(i + 6) * 1.4);
  for (let i = 0; i < 8; i++) { const v = cyl(0.05, 0.08, 12, toon('#3d2a1c'), 8); at(v, (rnd(i + 40) - 0.5) * 14, 3, -5 - rnd(i + 41) * 8, s); }
  // vaga-lumes
  const ff = new THREE.Group(); s.add(ff);
  for (let i = 0; i < 40; i++) { const b = ball(0.025, glow('#d8ff6a', 5), 6); b.userData.p = [(rnd(i) - 0.5) * 8, rnd(i + 1) * 3.5, -1 - rnd(i + 2) * 6]; ff.add(b); }
  ff.userData.tick = (t) => ff.children.forEach((b, i) => { const p = b.userData.p; b.position.set(p[0] + Math.sin(t * 0.7 + i) * 0.3, p[1] + Math.sin(t * 0.9 + i * 2) * 0.2, p[2]); b.scale.setScalar(0.6 + 0.6 * Math.max(0, Math.sin(t * 2.3 + i * 1.7))); });
  // gotas de chuva leve
  const rain = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.004, 0.004, 0.18, 4), new THREE.MeshBasicMaterial({ color: '#bfeee0', transparent: true, opacity: 0.35 }), 220);
  const m4 = new THREE.Matrix4(); s.add(rain);
  rain.userData.tick = (t) => { for (let i = 0; i < 220; i++) { const y = 5 - ((t * 5 + rnd(i) * 6) % 6); m4.makeTranslation((rnd(i + 1) - 0.5) * 8, y, (rnd(i + 2) - 0.5) * 6 - 1); rain.setMatrixAt(i, m4); } rain.instanceMatrix.needsUpdate = true; };
  const frog = glassFrog(); at(frog.root, 0.05, -0.32, -0.6, s);
  return { scene: s, frog, big };
}

export function glassFrog() {
  const root = new THREE.Group();
  const skinM = new THREE.MeshToonMaterial({ color: '#c8ff8a', transparent: true, opacity: 0.55, depthWrite: false });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 40, 30), skinM); body.scale.set(0.82, 0.5, 1.1); body.position.y = 0.32; root.add(body);
  const headM = skinM;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 30), headM); head.scale.set(1.1, 0.62, 0.9); head.position.set(0, 0.38, 0.5); root.add(head);
  // olhos dourados (sempre visíveis)
  const eyes = [];
  const irisTex = textTex([], { w: 256, h: 256, draw: (g) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, '#fff4b0'); gr.addColorStop(0.6, '#f2b630'); gr.addColorStop(1, '#a8661a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(120,70,10,.5)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(128, 128, 40 + (i * 37) % 80, i, i + 0.4); g.stroke(); } g.fillStyle = '#120c06'; g.beginPath(); g.ellipse(128, 128, 62, 26, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(150, 104, 14, 0, 7); g.fill(); } });
  for (const sx of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(sx * 0.25, 0.6, 0.6); root.add(eg);
    const ball_ = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 24), toon('#f2b630')); eg.add(ball_);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 12), toon('#120c06')); pup.scale.set(1.5, 0.55, 0.5); pup.position.set(sx * 0.02, 0.01, 0.118); eg.add(pup);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), toon('#ffffff')); hl.position.set(sx * 0.02 + 0.035, 0.05, 0.12); eg.add(hl);
    const ringE = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.016, 8, 30), toon('#9ad864')); ringE.position.z = 0.02; eg.add(ringE);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.168, 32, 16, 0, Math.PI * 2, 0, 0.01), new THREE.MeshToonMaterial({ color: '#9ad864', transparent: true, opacity: 0.9 })); eg.add(lid);
    eyes.push({ g: eg, ball: ball_, lid });
  }
  // órgãos internos
  for (const src of [body, head]) { const rim = new THREE.Mesh(src.geometry, new THREE.ShaderMaterial({ uniforms: {}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.5); gl_FragColor=vec4(vec3(.8,1.,.6)*f*1.2,f*.9); }` }));
    rim.scale.copy(src.scale); rim.position.copy(src.position); root.add(rim); }
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), toon('#e8313f')); heart.position.set(0, 0.26, 0.22); root.add(heart);
  const liver = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 18), toon('#7a2230')); liver.scale.set(1.2, 0.55, 0.8); liver.position.set(0.02, 0.24, -0.02); root.add(liver);
  const gut = new THREE.Mesh(new THREE.TorusKnotGeometry(0.1, 0.03, 60, 8, 2, 3), toon('#f2efe0')); gut.position.set(0, 0.24, -0.3); gut.scale.set(1, 0.6, 1); root.add(gut);
  // vasos e glóbulos vermelhos
  const vessels = [];
  const vesselPaths = [
    [v3(0, 0.26, 0.22), v3(0.25, 0.3, 0.3), v3(0.4, 0.15, 0.5), v3(0.45, 0.05, 0.7)], [v3(0, 0.26, 0.22), v3(-0.25, 0.3, 0.3), v3(-0.4, 0.15, 0.5), v3(-0.45, 0.05, 0.7)],
    [v3(0, 0.26, 0.22), v3(0.3, 0.32, -0.1), v3(0.42, 0.16, -0.45), v3(0.5, 0.05, -0.6)], [v3(0, 0.26, 0.22), v3(-0.3, 0.32, -0.1), v3(-0.42, 0.16, -0.45), v3(-0.5, 0.05, -0.6)],
    [v3(0, 0.26, 0.22), v3(0.1, 0.45, 0.45), v3(0, 0.45, 0.75)],
  ].map((pts) => new THREE.CatmullRomCurve3(pts));
  const vesM = new THREE.MeshToonMaterial({ color: '#e0414c', transparent: true, opacity: 0.9 });
  vesselPaths.forEach((c) => { const m = new THREE.Mesh(new THREE.TubeGeometry(c, 30, 0.018, 8), vesM); root.add(m); vessels.push(m); });
  const NC = 90;
  const cells = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 0.014, 14), glow('#ff1530', 0.9), NC);
  root.add(cells);
  // pernas
  const legM = skinM;
  const leg = (sx, front) => { const g = new THREE.Group(); g.position.set(sx * 0.33, 0.22, front ? 0.35 : -0.35); root.add(g);
    const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.28, 4, 10), legM); a.rotation.z = sx * 1.0; a.rotation.x = front ? 0.6 : -0.6; a.position.set(sx * 0.12, -0.06, front ? 0.08 : -0.08); g.add(a);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.26, 4, 10), legM); b.rotation.z = -sx * 0.4; b.position.set(sx * 0.27, -0.16, front ? 0.18 : -0.2); g.add(b);
    for (let k = 0; k < 4; k++) { const toe = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), toon('#d9ff9a')); toe.position.set(sx * (0.3 + k * 0.05), -0.31, (front ? 0.26 : -0.3) + (k - 1.5) * 0.06); g.add(toe); }
    return g; };
  [leg(1, true), leg(-1, true), leg(1, false), leg(-1, false)];
  const frog = {
    root, body, head, skinM, eyes, heart, liver, cells, vessels, vesM,
    // k: 0 = acordada (sangue espalhado), 1 = dormindo (sangue no fígado)
    set(t, k) {
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      for (let i = 0; i < NC; i++) {
        const c = vesselPaths[i % vesselPaths.length]; const u = ((t * 0.25 + rnd(i) * 1.0) % 1);
        const p = c.getPointAt(u);
        const th = rnd(i + 3) * 6.283, ph = Math.acos(2 * rnd(i + 4) - 1); const sc = liver.scale;
        const target = v3(0.02 + Math.sin(ph) * Math.cos(th) * 0.2 * sc.x * 1.05, 0.24 + Math.cos(ph) * 0.2 * sc.y * 1.05, -0.02 + Math.sin(ph) * Math.sin(th) * 0.2 * sc.z * 1.05);
        const ki = clamp((k * 1.3 - rnd(i + 9) * 0.3));
        p.lerp(target, ki);
        e.set(t * 2 + i, i, 0); q.setFromEuler(e); m4.compose(p, q, v3(1, 1, 1).multiplyScalar(lerp(1, 0.8, ki))); cells.setMatrixAt(i, m4);
      }
      cells.instanceMatrix.needsUpdate = true;
      skinM.opacity = lerp(0.55, 0.22, k); vesM.opacity = lerp(0.9, 0.12, k);
      liver.material.color.set('#7a2230').lerp(new THREE.Color('#e0303f'), k); liver.scale.set(1.2 + 0.15 * k, 0.55 + 0.12 * k, 0.8 + 0.1 * k);
      heart.scale.setScalar(1 + 0.12 * Math.max(0, Math.sin(t * 7)) * (1 - k * 0.6));
    },
    blink(b) { eyes.forEach((e) => { e.lid.geometry.dispose(); e.lid.geometry = new THREE.SphereGeometry(0.168, 32, 16, 0, Math.PI * 2, 0, Math.max(0.01, b * Math.PI * 0.55)); e.lid.rotation.x = -0.2; }); },
  };
  return frog;
}
