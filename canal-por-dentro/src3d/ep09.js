// EP. 09 (3D) — "Como é por dentro do iPhone 17 Pro Max" — com o Professor Pino e o Téo.
import { THREE, makePerson, frame, cam, drawCaption, capCanvas, camera, clamp, lerp, prog, ease, easeOut, back, rnd, v3, toon, glow, ball, box, at, textTex, sign, W, H } from './world.js';
import { glowText } from './gym.js';
import { phone, lab, chipLab, vaporLab, prismLab, tapticLab, cmRuler, tvBox, bolt, PH, PW, PD } from './phone.js';

let S, CAPS = [], WORDS = [];
const TEMPO = 1.0, END = 58.4;

// ---------- auxiliares ----------
const pulse = (t, a, d = 0.25) => Math.max(0, 1 - Math.abs(t - a) / d);
const flashAt = (t, a, d = 0.18, m = 0.7) => (t >= a && t < a + d ? (1 - (t - a) / d) * m : 0);
const autoBlink = (t, seed = 0) => { const p = (t + seed * 1.7) % 3.1; return p < 0.12 ? 1 - Math.abs(p - 0.06) / 0.06 : 0; };
function talk(t) { const w = WORDS.find((x) => t >= x.s && t < x.e + 0.04); if (!w) return 0; const u = (t - w.s) / Math.max(0.08, w.e - w.s); return 0.35 + 0.65 * Math.abs(Math.sin(u * Math.PI * Math.max(1, Math.round((w.e - w.s) / 0.16)))); }
function sparkles(n = 70, colors = ['#ffd08a', '#ffffff']) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const b = ball(0.012 + rnd(i) * 0.014, glow(colors[i % colors.length], 2.4), 6); b.userData.d = [rnd(i + 1) - 0.5, rnd(i + 2), rnd(i + 3) - 0.5, rnd(i + 4)]; g.add(b); }
  g.userData.set = (k, c, spread = 1) => { g.visible = k > 0 && k < 1; g.children.forEach((b) => { const d = b.userData.d; const r = easeOut(k) * spread * (0.6 + d[3]); b.position.set(c[0] + d[0] * r * 1.6, c[1] + (d[1] - 0.3) * r * 1.8 + k * 0.3, c[2] + d[2] * r * 1.6); b.scale.setScalar(Math.max(0.01, 1 - k)); }); };
  return g;
}
const pop = (o, t, a, d = 0.25, s = 1) => { const k = back(prog(t, a, a + d)); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k) * s); return k; };
const BILL = []; const face2cam = (o) => { BILL.push(o); };

// ---------- montagem ----------
export async function init() {
  CAPS = await (await fetch('/ep09/legendas.json')).json();
  WORDS = (await (await fetch('/ep09/palavras-brutas.json')).json()).map((w) => ({ s: w.s / TEMPO, e: w.e / TEMPO }));
  S = { lab: lab(), chip: chipLab(), vap: vaporLab(), pr: prismLab(), tap: tapticLab() };
  S.teo = makePerson({ skin: '#c98a5a', shirt: '#2d6cdf', pants: '#1f2f50', hair: '#2b1a12', sole: '#e05a47' });
  S.pino = makePerson({ skin: '#c98a5c', shirt: '#f5b82e', coat: '#fbf7ee', pants: '#2f3550', shoe: '#5a3a28', sole: '#3a2418', hoodie: false, bald: true, puffs: '#eceef3', glasses: '#0f766e', mustache: true, pencil: true, headR: 0.225, tie: '#ef5a4c' });
  S.ph = phone(); S.lab.scene.add(S.ph); S.P = S.ph.userData.P;
  S.spark = sparkles(80);
  S.tv = tvBox(); S.lab.scene.add(S.tv);
  S.bolt = bolt(0.5); S.lab.scene.add(S.bolt);
  S.rul = cmRuler(); S.lab.scene.add(S.rul);
  S.qm = glowText('?', '#ffe14a', 0.7, 0.7, 900); S.lab.scene.add(S.qm);
  S.qm2 = glowText('?', '#ff8a3c', 0.5, 0.5, 900); S.lab.scene.add(S.qm2);
  S.vib = [0, 1, 2, 3].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.012, 6, 48, Math.PI * 0.6), glow('#ffffff', 2)); S.lab.scene.add(r); return r; });
}

// ---------- personagens ----------
function place(P, scene, x, y, z, ry = 0, s = 1) { scene.add(P.root); P.root.position.set(x, y, z); P.root.rotation.set(0, ry, 0); P.root.scale.setScalar(s); P.invis(0); return P; }
const teoIn = (sc, x, y, z, ry, s) => place(S.teo, sc, x, y, z, ry, s);
const pinoIn = (sc, x, y, z, ry, s) => place(S.pino, sc, x, y, z, ry, s);
function pinoTalk(t, e = {}) { const m = talk(t); S.pino.expr({ mouth: m > 0 ? 'open' : 'smile', mouthOpen: m * 0.75, mouthW: 0.9, brow: 0.3, blink: autoBlink(t, 2), ...e }); }
const pointPose = (k = 1, ex = {}) => ({ armR: { fwd: 1.3 * k, out: 0.5, bend: 0.25 }, armL: { fwd: 0.2, out: 0.15, bend: 0.6 }, turn: 0.25, ...ex });
const pointL = (ex = {}) => ({ armL: { fwd: 1.3, out: 0.5, bend: 0.25 }, armR: { fwd: 0.2, out: 0.15, bend: 0.6 }, turn: -0.25, ...ex });
const PHY = 0.16 + PH / 2 + 0.04; // centro do celular em pé no pódio
function phoneAt(x = 0, y = PHY, z = 0, ry = 0, rx = 0, s = 1) { S.ph.position.set(x, y, z); S.ph.rotation.set(rx, ry, 0); S.ph.scale.setScalar(s); }

// ---------- planos ----------
const SHOTS = [];
function shot(start, f, cap = 'top') { SHOTS.push({ start, f, cap }); }

// ===== GANCHO
shot(0, (t, k) => { // H1: celular girando no pódio → raio X revela água
  const L = S.lab; phoneAt(0, PHY, 0, t * 1.6 + 0.4);
  const x = easeOut(prog(t, 0.5, 1.1)); S.ph.userData.xray(x); S.P.drop.visible = x > 0.1; S.P.drop.scale.setScalar(x * (1 + Math.sin(t * 6) * 0.08)); S.P.drop.position.z = 0.0;
  cam(k, { p: [0.1, 1.3, 3.6], l: [0, 1.05, 0], fov: 42, roll: -0.05 }, { p: [0.05, 1.15, 2.6], l: [0, 1.0, 0], roll: 0.03 }, { t, ease: easeOut });
  return { scene: L.scene, bloom: 0.6, flash: flashAt(t, 0.55, 0.15, 0.5), tag: ['ÁGUA?!', '#5fd0ff', 0.6] };
});
shot(2.24, (t, k) => { // H2: mais de 10 mil reais — dinheiro chovendo, Téo chocado
  const L = S.lab, T = teoIn(L.scene, 0.62, 0, 0.55, -0.45); phoneAt(-0.1, PHY, 0, 0.25);
  T.pose({ armR: { fwd: 0.5, out: 0.9, bend: 0.6 }, armL: { fwd: 0.5, out: 0.9, bend: 0.6 }, lean: -0.08 }); T.expr({ mouth: 'scream', brow: 0.9, eyeOpen: 1.25 });
  L.cash.userData.set(t, 1);
  cam(k, { p: [0.15, 1.5, 3.9], l: [0.1, 1.35, 0], fov: 44, roll: 0.06 }, { p: [0.15, 1.5, 3.5], l: [0.1, 1.4, 0], roll: -0.02 }, { t, shake: pulse(t, 2.3, 0.3) * 0.02 });
  return { scene: L.scene, bloom: 0.5, flash: flashAt(t, 2.26, 0.12, 0.4), count: [`R$ ${(Math.round(lerp(0, 10000, easeOut(prog(t, 2.3, 3.3))) / 100) * 100).toLocaleString('pt-BR')}+`, '#38e07b', 2.3] };
});
shot(3.68, (t, k) => { // H3: e é de propósito — close no raio X com a gota pulsando
  const L = S.lab; phoneAt(0, PHY, 0, -0.35 + Math.sin(t) * 0.05); S.ph.userData.xray(1); S.P.drop.visible = true; S.P.drop.scale.setScalar(1.15 + Math.sin(t * 7) * 0.1);
  cam(k, { p: [0.4, 1.55, 1.7], l: [0, 1.45, 0], fov: 40, roll: 0.08 }, { p: [0.25, 1.5, 1.35], l: [0, 1.45, 0], roll: 0.02 }, { t });
  return { scene: L.scene, bloom: 0.7, tag: ['DE PROPÓSITO!', '#38e07b', 4.05], flash: flashAt(t, 4.05, 0.1, 0.3) };
});

// ===== Professor Pino
shot(5.04, (t, k) => { // P1: Pino surge ao lado do celular gigante
  const L = S.lab, P = pinoIn(L.scene, -0.75, 0, 0.45, 0.35); phoneAt(0.35, PHY, 0, -0.3);
  const ap = back(prog(t, 5.04, 5.3)); P.root.scale.setScalar(Math.max(0.01, ap));
  const w = Math.sin(t * 10); P.pose({ armR: { fwd: 0.3, bend: 0.9, out: 2.4 + w * 0.25 }, armL: { fwd: 0.2, out: 0.15, bend: 0.5 } }); pinoTalk(t, { brow: 0.5 });
  S.spark.userData.set(prog(t, 5.04, 5.9), [-0.75, 1.2, 0.45], 1.2); L.scene.add(S.spark);
  cam(k, { p: [-0.1, 1.45, 4.3], l: [-0.15, 1.2, 0.2], fov: 42, roll: 0.04 }, { p: [-0.15, 1.45, 3.9], l: [-0.15, 1.25, 0.2] }, { t });
  return { scene: L.scene, bloom: 0.5, flash: flashAt(t, 5.04, 0.15, 0.6) };
});
shot(6.40, (t, k) => { // P2: bora abrir — vista explodida
  const L = S.lab; phoneAt(0, PHY + 0.05, 0, lerp(-0.2, -0.75, ease(k)));
  const e = ease(prog(t, 6.55, 7.6)); S.ph.userData.explode(e);
  cam(k, { p: [0.6, 1.4, 3.0], l: [0, 1.1, 0], fov: 44 }, { p: [1.2, 1.6, 3.0], l: [-0.1, 1.1, 0], roll: -0.04 }, { t });
  return { scene: L.scene, bloom: 0.55, flash: flashAt(t, 6.55, 0.12, 0.5), tag: ['IPHONE 17 PRO MAX', '#ff8a3c', 7.0] };
});

// ===== TELA
shot(8.58, (t, k) => { // D1: a tela acende até 3000 nits
  const L = S.lab; phoneAt(0, PHY, 0, -0.15); S.ph.userData.explode(0.35);
  const b = easeOut(prog(t, 9.0, 10.5)); S.ph.userData.bright(lerp(0.35, 2.0, b));
  cam(k, { p: [0.15, 1.2, 3.3], l: [0, 1.15, 0], fov: 42 }, { p: [0.1, 1.2, 2.9], l: [0, 1.2, 0], roll: 0.02 }, { t });
  return { scene: L.scene, bloom: 0.45 + b * 0.35, flash: flashAt(t, 10.5, 0.15, 0.3), count: [`${(Math.round(3000 * b / 50) * 50).toLocaleString('pt-BR')} NITS`, '#ffe14a', 9.0] };
});
shot(10.76, (t, k) => { // D2: mais que muita televisão
  const L = S.lab, P = pinoIn(L.scene, -0.15, 0, 0.9, 0.1, 0.85); phoneAt(0.45, PHY, -0.2, -0.3); S.ph.userData.bright(1.9);
  S.tv.visible = true; S.tv.position.set(-0.55, 1.6, -0.5); S.tv.rotation.y = 0.3; S.tv.scale.setScalar(0.75);
  P.pose(pointPose(1, { turn: 0.4 })); pinoTalk(t);
  cam(k, { p: [0, 1.4, 4.2], l: [0, 1.25, 0], fov: 44, roll: -0.03 }, { p: [0, 1.4, 3.8], l: [0, 1.3, 0] }, { t });
  return { scene: L.scene, bloom: 0.5 };
});

// ===== CHIP
shot(12.42, (t, k) => { // C1: o cérebro — câmera mergulha na placa
  const L = S.lab; phoneAt(0, PHY, 0, -0.55); S.ph.userData.explode(1); S.P.vapor.visible = S.P.screen.visible = false; S.ph.updateMatrixWorld(true);
  S.P.chipGlow.material.opacity = 0.5 * pulse(t, 13.4, 0.6) + 0.2 * clamp(prog(t, 13.2, 13.5));
  const cp = S.P.chip.getWorldPosition(new THREE.Vector3());
  cam(k, { p: [1.0, 1.6, 2.6], l: [0, 1.25, 0], fov: 44 }, { p: [cp.x + 0.5, cp.y + 0.1, cp.z + 0.9], l: [cp.x, cp.y, cp.z], fov: 40, roll: 0.05 }, { t, ease: ease });
  return { scene: L.scene, bloom: 0.6, flash: flashAt(t, 13.3, 0.12, 0.4) };
});
shot(14.10, (t, k) => { // C2: chip A19 PRO em close
  const L = S.lab; phoneAt(0, PHY, 0, 0); S.ph.userData.explode(1); S.P.vapor.visible = S.P.screen.visible = false; S.ph.updateMatrixWorld(true);
  S.P.chipGlow.material.opacity = 0.25 + Math.sin(t * 6) * 0.1;
  const cp = S.P.chip.getWorldPosition(new THREE.Vector3());
  cam(k, { p: [cp.x - 0.15, cp.y - 0.08, cp.z + 0.55], l: [cp.x, cp.y, cp.z], fov: 40, roll: -0.08 }, { p: [cp.x + 0.05, cp.y - 0.02, cp.z + 0.45], l: [cp.x, cp.y, cp.z], roll: 0.03 }, { t });
  return { scene: L.scene, bloom: 0.6, tag: ['A19 PRO • 3 nm', '#ff8a3c', 14.4] };
});
shot(15.62, (t, k) => { // C3: bilhões de transistores (onda de luz no chip)
  const C = S.chip; C.die.visible = true; C.hair.visible = false; C.wave(t, 1);
  cam(k, { p: [0, 1.6, 3.8], l: [0, 1.35, 0], fov: 44, roll: 0.05 }, { p: [0.1, 1.4, 2.6], l: [0, 1.25, 0.2], roll: -0.03 }, { t });
  return { scene: C.scene, bloom: 0.7, flash: flashAt(t, 15.62, 0.12, 0.5), count: ['BILHÕES', '#7ad8ff', 15.8] };
});
shot(17.56, (t, k) => { // C4: um fio de cabelo em corte com mais de mil transistores
  const C = S.chip; C.die.visible = false; C.wave(t, 0); C.hair.visible = true;
  const f = easeOut(prog(t, 17.7, 19.6)); C.fill(f);
  cam(k, { p: [0, 1.4, 4.4], l: [0, 1.35, 0.2], fov: 42, roll: -0.04 }, { p: [0, 1.4, 4.0], l: [0, 1.35, 0.2], roll: 0.02 }, { t });
  return { scene: C.scene, bloom: 0.6, tag: ['FIO DE CABELO', '#c98a5a', 19.0], count: [`+${Math.round(1000 * f).toLocaleString('pt-BR')} TRANSISTORES`, '#7ad8ff', 17.7] };
});

// ===== ÁGUA: câmara de vapor
shot(20.30, (t, k) => { // V1: e a água? — raio X mostra a câmara de vapor
  const L = S.lab; phoneAt(0, PHY, 0, -0.2 + Math.sin(t) * 0.05); S.ph.userData.xray(1); S.ph.userData.explode(0.5); S.P.screen.visible = false; S.P.battery.position.set(0, -0.36, -0.9);
  S.P.water.material.opacity = 0.6 + Math.sin(t * 5) * 0.15; S.P.vpM.emissive.set('#0a3a6a');
  cam(k, { p: [-0.5, 1.6, 2.6], l: [0, 1.4, 0], fov: 42, roll: -0.05 }, { p: [-0.3, 1.55, 2.2], l: [0, 1.4, 0] }, { t });
  return { scene: L.scene, bloom: 0.7, flash: flashAt(t, 20.3, 0.12, 0.4), tag: ['A ÁGUA FICA AQUI', '#5fd0ff', 20.6] };
});
shot(21.78, (t, k) => { // V2: câmara de vapor soldada a laser
  const V = S.vap; V.cycle(t, 0, 1); V.label.visible = t < 23.0; V.weld(prog(t, 23.1, 24.7), t);
  cam(k, { p: [0, 3.0, 2.6], l: [0, 1.3, 0], fov: 44 }, { p: [0.3, 2.8, 2.3], l: [0, 1.3, 0], roll: 0.04 }, { t, shake: t > 23.1 ? 0.006 : 0.004 });
  return { scene: V.scene, bloom: 0.65, tag: t < 23.08 ? ['CÂMARA DE VAPOR', '#5fd0ff', 22.3] : ['SOLDA A LASER', '#ff5a8a', 23.1] };
});
shot(24.84, (t, k) => { // V3: o ciclo — esquenta, vira vapor, espalha, volta a ser água
  const V = S.vap; V.weld(1, t); V.laser.visible = false; const h = clamp(prog(t, 24.9, 25.6)); V.cycle(t, h, 1);
  cam(k, { p: [0.7, 2.7, 2.2], l: [0, 1.3, 0], fov: 42, roll: -0.04 }, { p: [-0.5, 2.7, 2.3], l: [0, 1.3, 0], roll: 0.04 }, { t });
  const tg = t < 26.06 ? ['CHIP ESQUENTA', '#ff6a3c', 25.1] : t < 27.98 ? ['ÁGUA → VAPOR', '#eaf6ff', 26.06] : ['VAPOR → ÁGUA', '#5fd0ff', 27.98];
  return { scene: V.scene, bloom: 0.6, tag: tg };
});
shot(29.08, (t, k) => { // V4: um radiador sem motor — Pino com joinha
  const L = S.lab, P = pinoIn(L.scene, -0.55, 0, 0.6, 0.3); phoneAt(0.35, PHY, -0.1, -0.5); S.ph.userData.explode(0.6); S.ph.userData.xray(0.6);
  S.P.water.material.opacity = 0.55; S.P.vpM.emissive.set('#0a3a6a');
  P.pose({ armR: { fwd: 1.2, bend: 1.6, out: 0.2, yaw: -0.5 }, armL: { fwd: 0.2, out: 0.15, bend: 0.6 }, tilt: 0.08 }); pinoTalk(t, { brow: 0.6, browTilt: 0.3 });
  cam(k, { p: [0, 1.45, 3.6], l: [-0.05, 1.3, 0.2], fov: 42, roll: 0.03 }, { p: [0, 1.5, 3.2], l: [-0.05, 1.35, 0.2] }, { t });
  return { scene: L.scene, bloom: 0.6, tag: ['SEM MOTOR!', '#38e07b', 30.2] };
});

// ===== BATERIA
shot(31.40, (t, k) => { // B1: a bateria sai da pilha de peças
  const L = S.lab; phoneAt(0, PHY, 0, -0.5); S.ph.userData.explode(1);
  const o = easeOut(prog(t, 31.5, 32.2)); S.P.battery.position.set(lerp(0, 0.15, o), -0.36, lerp(0.25, 0.9, o)); S.P.battery.rotation.y = 0.5 * o;
  cam(k, { p: [0.6, 1.3, 3.2], l: [0, 0.9, 0.3], fov: 44 }, { p: [0.45, 1.35, 2.8], l: [0, 1.0, 0.3], roll: -0.03 }, { t });
  return { scene: L.scene, bloom: 0.5, flash: flashAt(t, 32.1, 0.1, 0.3), count: [`≈ ${(Math.round(5000 * easeOut(prog(t, 32.1, 33.4)) / 50) * 50).toLocaleString('pt-BR')} mAh`, '#38e07b', 32.1] };
});
shot(34.00, (t, k) => { // B2: parafusos saem, choque solta a cola e a bateria levanta
  const L = S.lab; phoneAt(0, PHY, 0, 0, 0); S.ph.userData.explode(1); S.P.battery.position.set(0, -0.36, 0.6); S.P.screen.visible = S.P.vapor.visible = S.P.board.visible = false;
  S.P.screws.forEach((s, i) => { const u = clamp(prog(t, 34.2 + i * 0.12, 34.9 + i * 0.12)); s.rotation.z = -u * 18; s.position.z = u * 0.25; s.visible = u < 0.98; });
  const z = clamp(prog(t, 35.3, 35.9)); S.bolt.visible = z > 0 && z < 1; S.bolt.position.set(0.28, 0.85, 0.75); S.bolt.scale.setScalar(0.16 * (1 + Math.sin(t * 40) * 0.1)); face2cam(S.bolt);
  S.P.glue.forEach((g) => { g.material.color.set('#e8f6ff').lerp(new THREE.Color('#ffe14a'), z).multiplyScalar(1 + z * 2); g.visible = t < 36.0; });
  const lift = easeOut(prog(t, 35.9, 36.6)); S.P.batBody.position.z = lift * 0.2;
  cam(k, { p: [0.1, 1.0, 2.9], l: [0, 0.7, 0.6], fov: 42, roll: 0.04 }, { p: [0.05, 0.95, 2.6], l: [0, 0.7, 0.6] }, { t, shake: z > 0 && z < 1 ? 0.012 : 0.004 });
  return { scene: L.scene, bloom: 0.55 + z * 0.4, flash: flashAt(t, 35.3, 0.15, 0.6), tag: ['12 V → A COLA SOLTA', '#ffe14a', 35.35] };
});

// ===== CÂMERAS
shot(36.72, (t, k) => { // K1: três câmeras de 48 MP acendendo
  const L = S.lab; phoneAt(0, PHY, 0, Math.PI + 0.25);
  S.P.lenses.forEach((Ln, i) => { const on = pulse(t, 37.5 + i * 0.3, 0.25); Ln.userData.glass.material.emissive.set('#0c1440').lerp(new THREE.Color('#ffffff'), on); });
  cam(k, { p: [0.45, 1.8, 1.55], l: [0.12, 1.6, 0], fov: 40, roll: 0.05 }, { p: [0.35, 1.75, 1.25], l: [0.12, 1.6, 0], roll: -0.02 }, { t });
  return { scene: L.scene, bloom: 0.6, flash: flashAt(t, 37.5, 0.08, 0.3) + flashAt(t, 37.8, 0.08, 0.3) + flashAt(t, 38.1, 0.08, 0.3), tag: ['48 MP × 3', '#ff8a3c', 38.3] };
});
shot(40.06, (t, k) => { // K2: a luz bate 4 vezes dentro do prisma
  const R = S.pr; R.shine(prog(t, 40.6, 43.4));
  cam(k, { p: [0.0, 1.65, 3.6], l: [0.0, 1.6, -0.3], fov: 44, roll: -0.03 }, { p: [0.05, 1.6, 3.3], l: [0.05, 1.58, -0.3], roll: 0.02 }, { t });
  return { scene: R.scene, bloom: 0.75, tag: ['TETRAPRISMA', '#8fe3ff', 40.3] };
});
shot(43.80, (t, k) => { // K3: zoom 1× → 4× → 8× no Téo lá longe
  const L = S.lab, T = teoIn(L.scene, 0, 0, -4.6, 0); phoneAt(0, -20, 0);
  const w = Math.sin(t * 9); T.pose({ armR: { fwd: 0.3, bend: 0.9, out: 2.4 + w * 0.25 }, armL: { fwd: 0.2, out: 0.15, bend: 0.5 } }); T.expr({ mouth: 'grin', brow: 0.5 });
  const z = t < 44.5 ? 1 : t < 45.1 ? lerp(1, 4, easeOut(prog(t, 44.5, 44.75))) : lerp(4, 8, easeOut(prog(t, 45.1, 45.35)));
  camera.position.set(0, 1.55, 4.2); camera.lookAt(0, 1.45, -4.6); camera.fov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(46) / 2) / z) * 180 / Math.PI; camera.updateProjectionMatrix();
  return { scene: L.scene, bloom: 0.45, zoom: z };
});

// ===== VIBRAÇÃO
shot(47.08, (t, k) => { // T1: o celular vibrando deitado
  const L = S.lab; const sh = Math.sin(t * 60) * 0.012 * (Math.sin(t * 6) > 0 ? 1 : 0.2);
  phoneAt(sh, 0.16 + 0.05, 0, 0.3, -Math.PI / 2);
  S.vib.forEach((r, i) => { r.visible = true; const u = (t * 2.5 + i / 4) % 1; r.position.set(i < 2 ? -0.45 : 0.45, 0.24, 0); r.rotation.set(-Math.PI / 2, 0, (i < 2 ? Math.PI * 0.7 : -Math.PI * 0.3)); r.scale.setScalar(0.4 + u * 0.9); r.material.color.set('#ffffff').multiplyScalar(2 * (1 - u)); });
  cam(k, { p: [0.3, 2.3, 2.0], l: [0, 0.25, 0], fov: 44, roll: 0.05 }, { p: [0.2, 2.1, 1.8], l: [0, 0.25, 0] }, { t, shake: 0.008 });
  return { scene: L.scene, bloom: 0.5 };
});
shot(48.30, (t, k) => { // T2: o motor por dentro — peso balançando entre ímãs
  const Tp = S.tap; Tp.shake(t, 1);
  cam(k, { p: [0.2, 1.9, 3.4], l: [0, 1.4, -0.3], fov: 44, roll: -0.04 }, { p: [-0.1, 1.75, 3.0], l: [0, 1.4, -0.3], roll: 0.03 }, { t, shake: 0.006 });
  return { scene: Tp.scene, bloom: 0.6, tag: ['ÍMÃS', '#7ad8ff', 50.0] };
});

// ===== ESPESSURA
shot(50.94, (t, k) => { // F1: tudo cabe em menos de 1 cm (vista de lado com régua)
  const L = S.lab; phoneAt(0, PHY, 0, Math.PI / 2 + Math.sin(t * 0.8) * 0.04);
  const r = easeOut(prog(t, 51.7, 52.3)); S.rul.visible = r > 0; S.rul.position.set(0.0, lerp(1.95, 1.6, r), PW / 2 + 0.012); S.rul.rotation.set(0, 0, 0); S.rul.scale.setScalar(1);
  cam(k, { p: [0.35, 1.65, 1.9], l: [0, 1.5, PW / 2], fov: 36, roll: 0.03 }, { p: [0.0, 1.62, 1.05], l: [0, 1.58, PW / 2], fov: 26, roll: -0.02 }, { t });
  return { scene: L.scene, bloom: 0.5, tag: ['8,75 MM', '#ffe14a', 52.5], flash: flashAt(t, 52.5, 0.12, 0.3) };
});

// ===== CTA
shot(53.88, (t, k) => { // E1: qual aparelho eu abro agora? — Pino e Téo
  const L = S.lab, P = pinoIn(L.scene, -0.62, 0, 0.6, 0.25), T = teoIn(L.scene, 0.68, 0, 0.5, -0.3); phoneAt(0.02, PHY, -0.25, Math.sin(t * 0.8) * 0.3);
  const w = Math.sin(t * 10);
  if (t < 55.26) P.pose({ armR: { fwd: 1.0, out: 0.4, bend: 1.4 }, armL: { fwd: 0.2, out: 0.15, bend: 0.6 }, tilt: Math.sin(t * 2) * 0.05 });
  else P.pose({ armR: { fwd: 0.3, bend: 0.9, out: 2.4 + w * 0.25 }, armL: { fwd: 0.2, out: 0.15, bend: 0.5 } });
  pinoTalk(t, { brow: 0.6, browTilt: 0.3 });
  T.pose({ armL: { fwd: 0.3, bend: 0.9, out: 2.4 - w * 0.25 }, armR: { fwd: 0.2, out: 0.2, bend: 0.5 } }); T.expr({ mouth: 'grin', brow: 0.5 });
  pop(S.qm, t, 54.0, 0.25, 0.7); S.qm.position.set(-0.35, 2.2, 0.5); face2cam(S.qm); S.qm.rotation.z = Math.sin(t * 4) * 0.15;
  pop(S.qm2, t, 54.3, 0.25, 0.7); S.qm2.position.set(0.4, 2.3, 0.3); face2cam(S.qm2);
  cam(prog(t, 53.88, END), { p: [0, 1.45, 3.6], l: [0, 1.35, 0.3], fov: 44 }, { p: [0, 2.0, 5.0], l: [0, 1.6, -1.0], fov: 44 }, { t, ease: easeOut });
  return { scene: L.scene, bloom: 0.5, fade: prog(t, 57.9, END) };
});
shot(500, (t, k) => { // capa
  const L = S.lab, P = pinoIn(L.scene, -0.48, 0, 0.85, 0.55); phoneAt(0.3, PHY - 0.05, 0, -0.65); S.ph.userData.explode(0.75); S.ph.userData.xray(0.5);
  S.P.water.material.opacity = 0.7; S.P.vpM.emissive.set('#0a3a6a'); S.P.drop.visible = true; S.P.drop.position.set(-0.05, 0.42, 0.5); S.P.drop.scale.setScalar(1.3);
  S.P.chipGlow.material.opacity = 0.4;
  P.pose({ armR: { fwd: 1.2, out: 0.9, bend: 0.2 }, armL: { fwd: 0.2, out: 0.2, bend: 0.6 } }); P.expr({ mouth: 'open', brow: 0.6, look: [0.6, 0.1] });
  cam(0, { p: [0.1, 1.3, 3.6], l: [0.05, 1.65, 0.3], fov: 50 }, { p: [0.1, 1.3, 3.6], l: [0.05, 1.65, 0.3] }, { t });
  return { scene: L.scene, bloom: 0.6 };
});

for (let i = 0; i < SHOTS.length; i++) SHOTS[i].s = SHOTS[i].start, SHOTS[i].e = SHOTS[i + 1]?.start ?? 999;

// ---------- etiqueta e visor do zoom ----------
const ng = capCanvas.getContext('2d');
function drawTag([text, color, t0], t) {
  if (t < t0) return; const a = back(prog(t, t0, t0 + 0.22)); ng.save(); ng.font = '900 70px "Roboto Condensed"'; const w = ng.measureText(text).width + 90;
  ng.translate(W / 2, 1450); ng.scale(a, a); ng.fillStyle = 'rgba(10,14,40,0.88)'; ng.beginPath(); ng.roundRect(-w / 2, -52, w, 104, 52); ng.fill();
  ng.strokeStyle = color; ng.lineWidth = 8; ng.stroke(); ng.fillStyle = color; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillText(text, 0, 4); ng.restore();
}
function drawZoom(z) {
  ng.save(); ng.strokeStyle = 'rgba(255,255,255,0.9)'; ng.lineWidth = 8; const m = 90, L = 90, y0 = 520, y1 = 1600;
  for (const [x, y, dx, dy] of [[m, y0, 1, 1], [W - m, y0, -1, 1], [m, y1, 1, -1], [W - m, y1, -1, -1]]) { ng.beginPath(); ng.moveTo(x, y + dy * L); ng.lineTo(x, y); ng.lineTo(x + dx * L, y); ng.stroke(); }
  ng.strokeStyle = '#ffe14a'; ng.lineWidth = 5; ng.strokeRect(W / 2 - 70, 1010 - 70, 140, 140);
  const lv = [1, 4, 8]; ng.font = '900 46px "Roboto Condensed"'; ng.textAlign = 'center'; ng.textBaseline = 'middle';
  ng.fillStyle = 'rgba(10,14,40,0.7)'; ng.beginPath(); ng.roundRect(W / 2 - 220, 1665, 440, 96, 48); ng.fill();
  lv.forEach((v, i) => { const x = W / 2 - 140 + i * 140, on = Math.abs(z - v) < 0.6; ng.fillStyle = on ? '#ffe14a' : 'rgba(255,255,255,0.75)'; if (on) { ng.beginPath(); ng.arc(x, 1713, 40, 0, 7); ng.fillStyle = 'rgba(255,225,74,0.25)'; ng.fill(); ng.fillStyle = '#ffe14a'; } ng.fillText(v + '×', x, 1715); });
  ng.fillStyle = '#ff4d5e'; ng.beginPath(); ng.arc(140, 480, 14, 0, 7); ng.fill(); ng.fillStyle = '#fff'; ng.textAlign = 'left'; ng.font = '800 40px "Roboto Condensed"'; ng.fillText('REC', 168, 482);
  ng.restore();
}
function drawCount([text, color, t0], t) {
  if (t < t0) return; const a = back(prog(t, t0, t0 + 0.25)); ng.save(); ng.font = '900 118px "Roboto Condensed"'; const w = ng.measureText(text).width + 110;
  ng.translate(W / 2, 560); ng.scale(a, a); ng.fillStyle = 'rgba(8,10,28,0.9)'; ng.beginPath(); ng.roundRect(-w / 2, -80, w, 160, 80); ng.fill();
  ng.strokeStyle = color; ng.lineWidth = 10; ng.stroke(); ng.fillStyle = color; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillText(text, 0, 6); ng.restore();
}
// ---------- quadro ----------
export function renderAt(t) {
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) ?? SHOTS[SHOTS.length - 1];
  const k = prog(t, sh.s, sh.e);
  for (const P of [S.teo, S.pino]) { P.root.parent?.remove(P.root); P.root.rotation.set(0, 0, 0); P.root.scale.setScalar(1); }
  for (const o of [S.spark]) { o.parent?.remove(o); o.visible = false; }
  for (const o of [S.tv, S.bolt, S.rul, S.qm, S.qm2, ...S.vib]) o.visible = false;
  S.lab.cash.userData.set(t, 0);
  const U = S.ph.userData, P = S.P; U.explode(0); U.xray(0); U.bright(1); P.drop.visible = false; P.drop.position.set(-0.05, 0.42, 0.06); P.drop.scale.setScalar(1);
  P.water.material.opacity = 0; P.vpM.emissive.set('#000000'); P.chipGlow.material.opacity = 0; P.battery.position.set(0, -0.36, 0); P.battery.rotation.set(0, 0, 0); P.batBody.position.z = 0;
  P.screws.forEach((s) => { s.rotation.z = 0; s.position.z = 0; s.visible = true; }); P.glue.forEach((g) => { g.visible = true; g.material.color.set('#e8f6ff'); });
  P.lenses.forEach((l) => l.userData.glass.material.emissive.set('#0c1440'));
  S.chip.hair.visible = false; P.vapor.visible = P.screen.visible = P.board.visible = true;
  BILL.length = 0; const fx = sh.f(t, k) ?? {};
  for (const o of BILL) o.quaternion.copy(camera.quaternion);
  frame(fx.scene, t, fx);
  const cap = CAPS.find((c) => t >= c.s && t < c.e);
  if (location.search.includes('nocap')) return;
  drawCaption(cap, t, fx.cap ?? sh.cap);
  if (fx.zoom) drawZoom(fx.zoom);
  if (fx.tag) drawTag(fx.tag, t);
  if (fx.count) drawCount(fx.count, t);
}
