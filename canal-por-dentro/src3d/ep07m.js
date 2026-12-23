// EP. 07 (3D) — "Como o músculo cresce na academia e com suplementos" — com o Professor Pino.
import { THREE, makePerson, frame, cam, drawCaption, capCanvas, camera, clamp, lerp, prog, ease, easeOut, back, rnd, v3, toon, glow, ball, box, at, textTex, sign, W, H } from './world.js';
import { gym, muscleLab, bedroom, studio, dumbbell, tub, milkCarton, progressBar, bigSign, glowText, iconRow } from './gym.js';

let S, CAPS = [], WORDS = [];
const TEAL = '#2ee6c4', TEMPO = 1.05;

// ---------- auxiliares ----------
const pulse = (t, a, d = 0.25) => Math.max(0, 1 - Math.abs(t - a) / d);
const flashAt = (t, a, d = 0.18, m = 0.7) => (t >= a && t < a + d ? (1 - (t - a) / d) * m : 0);
const blinkAt = (t, list) => list.reduce((m, a) => Math.max(m, pulse(t, a, 0.07)), 0);
const autoBlink = (t, seed = 0) => { const p = (t + seed * 1.7) % 3.1; return p < 0.12 ? 1 - Math.abs(p - 0.06) / 0.06 : 0; };
// fala: abre a boca nas palavras da narração
function talk(t) { const w = WORDS.find((x) => t >= x.s && t < x.e + 0.04); if (!w) return 0; const u = (t - w.s) / Math.max(0.08, w.e - w.s); return 0.35 + 0.65 * Math.abs(Math.sin(u * Math.PI * Math.max(1, Math.round((w.e - w.s) / 0.16)))); }
function sparkles(n = 70, colors = ['#9ffcee', '#ffffff']) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const b = ball(0.012 + rnd(i) * 0.014, glow(colors[i % colors.length], 2.4), 6); b.userData.d = [rnd(i + 1) - 0.5, rnd(i + 2), rnd(i + 3) - 0.5, rnd(i + 4)]; g.add(b); }
  g.userData.set = (k, c, spread = 1) => { g.visible = k > 0 && k < 1; g.children.forEach((b) => { const d = b.userData.d; const r = easeOut(k) * spread * (0.6 + d[3]); b.position.set(c[0] + d[0] * r * 1.6, c[1] + (d[1] - 0.3) * r * 1.8 + k * 0.3, c[2] + d[2] * r * 1.6); b.scale.setScalar(Math.max(0.01, 1 - k)); }); };
  return g;
}
const pop = (o, t, a, d = 0.25, s = 1) => { const k = back(prog(t, a, a + d)); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k) * s); return k; };
const BILL = []; const face2cam = (o) => { BILL.push(o); };

// ---------- montagem ----------
export async function init() {
  CAPS = await (await fetch('/ep07m/legendas.json')).json();
  WORDS = (await (await fetch('/ep07m/palavras-brutas.json')).json()).map((w) => ({ s: w.s / TEMPO, e: w.e / TEMPO }));
  S = { gym: gym(), lab: muscleLab(), bed: bedroom(), st: studio() };
  S.teo = makePerson({ skin: '#c98a5a', shirt: '#f5b82e', pants: '#1f8f86', hair: '#2b1a12', sole: '#e05a47', hoodie: false, sleeves: 'tank', shorts: true, band: '#e05a47', wrist: '#e05a47' });
  S.pino = makePerson({ skin: '#c98a5c', shirt: '#f5b82e', coat: '#fbf7ee', pants: '#2f3550', shoe: '#5a3a28', sole: '#3a2418', hoodie: false, bald: true, puffs: '#eceef3', glasses: '#0f766e', mustache: true, pencil: true, headR: 0.225, tie: '#ef5a4c' });
  // halteres nas mãos do Téo
  S.dbR = dumbbell('#e0453a', 1); S.dbR.position.y = -0.27; S.teo.R.el.add(S.dbR);
  S.dbL = dumbbell('#e0453a', 1); S.dbL.position.y = -0.27; S.teo.L.el.add(S.dbL);
  S.dbBig = dumbbell('#202330', 1.5); S.dbBig.position.y = -0.27; S.teo.R.el.add(S.dbBig);
  // efeitos compartilhados
  S.spark = sparkles(80); S.spark2 = sparkles(60, ['#ffb347', '#ffe08a', '#ffffff']);
  S.bigTub = tub('WHEY', 'PROTEÍNA DO LEITE', '#1b1d26', '#f6b730', 2.4);
  S.creaBig = tub('CREATINA', '3 A 5 G POR DIA', '#f2f2f2', '#2f7ff0', 1.6);
  S.milk = milkCarton(2.2); S.st.scene.add(S.milk);
  S.wheySt = tub('WHEY', 'PROTEÍNA DO LEITE', '#1b1d26', '#f6b730', 2.2); S.st.scene.add(S.wheySt);
  S.eq = glowText('=', '#ffffff', 0.7, 0.7, 800); S.st.scene.add(S.eq);
  // barras de progresso
  S.barG = progressBar('OBRA DO MÚSCULO', '#38e07b'); S.gym.scene.add(S.barG);
  S.barB = progressBar('OBRA DO MÚSCULO', '#38e07b'); S.bed.scene.add(S.barB);
  S.barS = progressBar('OBRA DO MÚSCULO', '#38e07b'); S.st.scene.add(S.barS);
  S.forca = progressBar('FORÇA', '#f6b730', 1.3); S.gym.scene.add(S.forca);
  S.tam = progressBar('TAMANHO', '#47c6ff', 1.3); S.gym.scene.add(S.tam);
  for (const o of [S.forca, S.tam]) o.traverse((m) => { m.castShadow = false; });
  // placas
  S.lblLes = bigSign('MICROLESÕES', '#ffb347', 1.6, 0.42); S.lab.scene.add(S.lblLes);
  S.lblSat = bigSign('CÉLULA-SATÉLITE', '#58e6c4', 1.9, 0.42); S.lab.scene.add(S.lblSat);
  S.lblNuc = bigSign('NÚCLEOS NOVOS', '#a46bff', 1.7, 0.42); S.lab.scene.add(S.lblNuc);
  S.lblFab = bigSign('+ PROTEÍNA', '#ff9a3c', 1.3, 0.42); S.lab.scene.add(S.lblFab);
  S.lblGrossa = bigSign('MAIS GROSSA', '#38e07b', 1.5, 0.42); S.lab.scene.add(S.lblGrossa);
  S.lblSim = bigSign('FIBRAS MAIS GROSSAS', '#38e07b', 2.3, 0.42); S.lab.scene.add(S.lblSim);
  S.lblNao = bigSign('FIBRAS NOVAS? NÃO', '#ff5a5a', 2.2, 0.42); S.lab.scene.add(S.lblNao);
  S.ghost = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 16, 32), new THREE.MeshBasicMaterial({ color: '#ff5a5a', transparent: true, opacity: 0.35, depthWrite: false })); S.ghost.rotation.z = Math.PI / 2; S.lab.scene.add(S.ghost);
  S.bigX = glowText('X', '#ff4d5e', 1.2, 1.2, 900); S.lab.scene.add(S.bigX);
  S.lblGH = bigSign('HORMÔNIO', '#7dffb0', 1.5, 0.52, 'DO CRESCIMENTO'); S.bed.scene.add(S.lblGH);
  S.lbl48 = bigSign('ATÉ 48 H', '#f6b730', 1.4, 0.5); S.st.scene.add(S.lbl48);
  S.lblSem = bigSign('SEMANAS 1 A 4', '#f6b730', 1.6, 0.42); S.gym.scene.add(S.lblSem);
  S.lblMito = bigSign('MITO?', '#ff5a5a', 1.1, 0.46); S.gym.scene.add(S.lblMito);
  S.reps = ['10', '11', '12'].map((n) => { const m = bigSign(n, '#ffffff', 0.62, 0.42, 'REPETIÇÕES', 200); S.gym.scene.add(m); return m; });
  S.plus2 = glowText('+2', '#38e07b', 0.7, 0.45, 300); S.gym.scene.add(S.plus2);
  S.qm = glowText('?', '#f6b730', 1, 1, 900); S.gym.scene.add(S.qm);
  // anéis de sinal (lab) e relógio de 48 h (estúdio)
  S.rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 48), glow('#ff6b6b', 2.4)); r.rotation.y = Math.PI / 2; S.lab.scene.add(r); return r; });
  S.clock48 = new THREE.Group(); at(S.clock48, 0, 2.3, -1.5, S.st.scene);
  for (let i = 0; i < 48; i++) { const a = Math.PI / 2 - i / 48 * Math.PI * 2; const seg = box(0.09, 0.2, 0.06, glow('#f6b730', 1.8), 0.02); seg.position.set(Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0); seg.rotation.z = a - Math.PI / 2; S.clock48.add(seg); }
  S.icons = iconRow(); S.st.scene.add(S.icons);
  for (const sc of [S.gym.scene, S.lab.scene, S.bed.scene, S.st.scene]) { /* efeitos entram por cena no plano */ }
}

// ---------- personagens ----------
function place(P, scene, x, y, z, ry = 0, s = 1) { scene.add(P.root); P.root.position.set(x, y, z); P.root.rotation.set(0, ry, 0); P.root.scale.setScalar(s); P.invis(0); return P; }
const teoIn = (sc, x, y, z, ry, s) => place(S.teo, sc, x, y, z, ry, s);
const pinoIn = (sc, x, y, z, ry, s) => place(S.pino, sc, x, y, z, ry, s);
const curl = (t, speed = 1.2, off = 0) => (1 - Math.cos((t * speed + off) * Math.PI * 2)) / 2;
function pinoTalk(t, e = {}) { const m = talk(t); S.pino.expr({ mouth: m > 0 ? 'open' : 'smile', mouthOpen: m * 0.75, mouthW: 0.9, brow: 0.3, blink: autoBlink(t, 2), ...e }); }
const pointPose = (k = 1, ex = {}) => ({ armR: { fwd: 1.3 * k, out: 0.5, bend: 0.25 }, armL: { fwd: 0.2, out: 0.15, bend: 0.6 }, turn: 0.25, ...ex });

// ---------- planos ----------
const SHOTS = [];
function shot(start, f, cap = 'top') { SHOTS.push({ start, f, cap }); }

// ===== A — o plano do Téo (academia)
shot(0, (t, k) => { // A1: Téo se exibindo
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.4, 0.15);
  const fl = easeOut(prog(t, 0.3, 0.8));
  T.pose({ armR: { fwd: 1.57 * fl, out: 1.45 * fl, bend: 2.0 * fl }, armL: { fwd: 1.57 * fl, out: 1.45 * fl, bend: 2.0 * fl }, nod: -0.05, bob: Math.sin(t * 2) * 0.006 });
  T.muscle(0.85 + pulse(t, 1.0, 0.3) * 0.15); T.expr({ mouth: 'grin', brow: 0.5, browTilt: 0.3, blink: blinkAt(t, [1.4]) });
  cam(k, { p: [0.4, 1.25, 3.8], l: [0, 1.35, 0.4], fov: 36, roll: -0.04 }, { p: [0.25, 1.4, 2.7], l: [0, 1.45, 0.4], roll: 0.02 }, { t, ease: easeOut });
  return { scene: G.scene, bloom: 0.4 };
});
shot(1.77, (t, k) => { // A2: pega o halter — contra-plongée
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.4, -0.2); S.dbR.visible = true;
  const c = curl(t, 1.3); T.pose({ armR: { fwd: 0.15, bend: 0.2 + c * 2.2, out: 0.1 }, armL: { fwd: 0.05, out: 0.2 }, lean: -0.04 });
  T.expr({ mouth: 'smirk', brow: 0.3, browTilt: 0.5, look: [0.4, 0.1] });
  cam(k, { p: [-0.9, 0.45, 2.1], l: [0, 1.35, 0.4], fov: 42, roll: 0.08 }, { p: [-0.7, 0.5, 1.8], l: [0, 1.4, 0.4], roll: 0.05 }, { t });
  return { scene: G.scene };
});
shot(3.29, (t, k) => { // A3: calendário voando — todo dia
  const St = S.st, T = teoIn(St.scene, 0.7, 0, -0.4, -0.35); S.dbR.visible = true;
  const c = curl(t, 2.2); T.pose({ armR: { fwd: 0.15, bend: 0.2 + c * 2.2 }, armL: { fwd: 0.05, out: 0.2 } }); T.expr({ mouth: 'grin', brow: 0.4, browTilt: 0.5 });
  const d = (t - 3.29) * 6; St.cal.group.visible = true; St.cal.group.position.set(-0.55, 2.35, -0.8); St.cal.set(Math.floor(d), d % 1);
  cam(k, { p: [0.0, 1.6, 3.6], l: [0, 1.6, -0.6], fov: 40 }, { p: [0.1, 1.65, 3.1], l: [0, 1.65, -0.6], roll: -0.03 }, { t });
  return { scene: St.scene, flash: flashAt(t, 3.29, 0.12, 0.3) };
});
shot(4.48, (t, k) => { // A4: abraçado no pote gigante
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.6, 0.5); G.scene.add(S.bigTub); S.bigTub.visible = true;
  const tilt = easeOut(prog(t, 4.9, 5.5)); T.root.rotation.y = 0.4;
  S.bigTub.scale.setScalar(1.25); S.bigTub.position.set(0.28, lerp(1.25, 1.62, tilt), 0.95); S.bigTub.rotation.set(0, 0.4, lerp(0.3, 2.0, tilt));
  T.pose({ armR: { fwd: lerp(1.2, 2.0, tilt), out: 0.15, bend: 1.0 }, armL: { fwd: lerp(1.2, 2.0, tilt), out: 0.15, bend: 1.0 }, lean: -0.12 * tilt, nod: -0.35 * tilt });
  T.expr({ mouth: tilt > 0.5 ? 'o' : 'grin', brow: 0.6, blink: tilt > 0.5 ? 0.6 : 0 });
  S.spark2.userData.set(prog(t, 5.2, 6.3), [0.3, 1.6, 0.9], 0.8); G.scene.add(S.spark2);
  cam(k, { p: [-1.3, 1.45, 3.1], l: [0.1, 1.45, 0.6], fov: 40 }, { p: [-1.1, 1.5, 2.7], l: [0.1, 1.5, 0.6], roll: 0.03 }, { t });
  return { scene: G.scene };
});
shot(6.38, (t, k) => { // A5: MOLEZA (close, piscadinha, joinha)
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.6, 0);
  T.pose({ armR: { fwd: 1.2, bend: 1.6, out: 0.2, yaw: -0.5 }, armL: { fwd: 0.1, out: 0.2 }, tilt: 0.12 });
  T.expr({ mouth: 'grin', brow: 0.5, browTilt: 0.2, eyeOpen: 1, blink: t > 6.5 ? 0 : 0, look: [0, 0] });
  S.teo.face.draw({ mouth: 'grin', brow: 0.5, blink: 0, eyeOpen: 1 });
  cam(k, { p: [0, 1.62, 2.15], l: [0, 1.58, 0.6], fov: 34, roll: 0.06 }, { p: [0, 1.64, 1.95], l: [0, 1.6, 0.6], roll: 0.03 }, { t, shake: 0.008 });
  return { scene: G.scene, flash: flashAt(t, 6.38, 0.1, 0.35), bloom: 0.5 };
});
shot(6.84, (t, k) => { // A6: foi o que ele pensou (dessaturado, devagar)
  const G = S.gym, T = teoIn(G.scene, 0.3, 0, 0.6, -0.4); G.scene.add(S.bigTub); S.bigTub.visible = true;
  S.bigTub.position.set(-0.45, 0, 0.6); S.bigTub.rotation.set(0, 0.3, 0);
  T.pose({ armR: { fwd: 0.2, out: 1.4, bend: 2.3 }, armL: { fwd: 0.3, out: 0.6, bend: 0.4 }, nod: -0.06 }); T.muscle(0.85);
  T.expr({ mouth: 'smile', brow: 0.4, look: [-0.3, -0.2] });
  cam(k, { p: [-1.8, 2.6, 4.2], l: [0, 1.0, 0.4], fov: 40, roll: -0.08 }, { p: [-1.6, 2.4, 3.8], l: [0, 1.0, 0.4], roll: -0.1 }, { t });
  return { scene: G.scene, sat: lerp(1.08, 0.45, prog(t, 7.0, 7.4)), vig: 0.6 };
});

// ===== B — entra o Professor Pino
shot(7.98, (t, k) => { // B1: Pino aparece
  const G = S.gym, P = pinoIn(G.scene, -0.45, 0, 0.9, 0.25), T = teoIn(G.scene, 0.7, 0, 0.1, -0.5);
  const a = back(prog(t, 8.0, 8.35)); P.root.scale.setScalar(Math.max(0.01, a));
  const wave = Math.sin(t * 11);
  P.pose({ armR: { fwd: 0.3, bend: 0.9, out: 2.4 + wave * 0.25 }, armL: { fwd: 0.2, out: 0.15, bend: 0.5 }, tilt: 0.05 });
  pinoTalk(t, { brow: 0.6 });
  T.pose({ armR: { fwd: 0.1, out: 0.2 }, armL: { fwd: 0.1, out: 0.2 }, turn: -0.5 }); T.expr({ mouth: 'o', brow: 0.6, look: [-0.8, 0] });
  S.spark.userData.set(prog(t, 7.98, 8.9), [-0.45, 1.1, 0.9], 1.3); G.scene.add(S.spark);
  cam(k, { p: [-0.2, 1.45, 3.4], l: [-0.1, 1.4, 0.6], fov: 38 }, { p: [-0.35, 1.55, 2.7], l: [-0.3, 1.5, 0.7] }, { t });
  return { scene: G.scene, flash: flashAt(t, 8.0, 0.15, 0.5), bloom: 0.5 };
});
shot(9.56, (t, k) => { // B2: "bora entrar no braço" — mergulho no bíceps
  const G = S.gym, P = pinoIn(G.scene, -0.55, 0, 0.9, 0.7), T = teoIn(G.scene, 0.35, 0, 0.3, -0.6);
  P.pose(pointPose(1, { armR: { fwd: 1.3, out: 0.2, bend: 0.2, yaw: 0.4 } })); pinoTalk(t, { look: [0.7, 0.2] });
  T.pose({ armL: { fwd: 0.2, out: 1.4, bend: 2.3 }, armR: { fwd: 0.1, out: 0.2 } }); T.muscle(0.9); T.expr({ mouth: 'smile', brow: 0.3, look: [0.4, 0] });
  const z = ease(prog(t, 10.2, 11.14));
  // ponto do bíceps esquerdo do Téo em coordenadas do mundo
  const bp = new THREE.Vector3(); S.teo.L.bic.getWorldPosition(bp);
  cam(0, { p: [lerp(-0.2, bp.x + 0.05, z), lerp(1.4, bp.y, z), lerp(3.0, bp.z + 0.12, z)], l: [lerp(0, bp.x, z), lerp(1.35, bp.y, z), lerp(0.4, bp.z, z)], fov: lerp(40, 30, z) }, { p: [0, 0, 0], l: [0, 0, 1] }, { t });
  return { scene: G.scene, blur: z * 18, flash: flashAt(t, 10.95, 0.2, 0.8) * 0 + clamp((t - 10.9) / 0.24) * 0.9 };
});

// ===== C — dentro do músculo
shot(11.14, (t, k) => { // C1: levanta peso (esforço)
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.4, 0.3); S.dbR.visible = true;
  const c = easeOut(prog(t, 11.2, 11.9)); T.pose({ armR: { fwd: 0.2, bend: 0.2 + c * 2.1 }, armL: { fwd: 0.05, out: 0.2 }, lean: -0.05 });
  T.expr({ mouth: 'grin', brow: -0.2, browTilt: 0.8, eyeOpen: 0.45, look: [0, 0] });
  cam(k, { p: [-1.35, 1.45, 2.3], l: [-0.05, 1.3, 0.4], fov: 38 }, { p: [-1.15, 1.42, 2.0], l: [-0.05, 1.32, 0.4], roll: 0.04 }, { t, shake: 0.006 + c * 0.004 });
  return { scene: G.scene, flash: flashAt(t, 11.14, 0.2, 0.9) };
});
shot(12.23, (t, k) => { // C2: o feixe de fibras
  const L = S.lab; L.lesions(0, t);
  cam(k, { p: [-6.5, 2.8, 5.2], l: [-1.5, 1.1, -1.8], fov: 44, roll: -0.05 }, { p: [-4.0, 2.3, 4.4], l: [0, 1.1, -1.8], roll: 0 }, { t });
  return { scene: L.scene, bloom: 0.5, flash: flashAt(t, 12.23, 0.25, 0.6) };
});
shot(13.28, (t, k) => { // C3: microlesões
  const L = S.lab, a = prog(t, 13.5, 14.4); L.lesions(a, t); L.spark(prog(t, 13.6, 14.6), 0);
    cam(k, { p: [0.6, 1.6, 2.4], l: [0, 1.3, -1.2], fov: 40 }, { p: [0.35, 1.55, 1.9], l: [0, 1.3, -1.2], roll: 0.05 }, { t, shake: 0.004 + a * 0.012 });
  return { scene: L.scene, bloom: 0.6, flash: flashAt(t, 13.6, 0.12, 0.4), tag: ['MICROLESÕES', '#ffb347', 13.9] };
});
shot(14.8, (t, k) => { // C4: Pino no disco — "parece ruim, mas é o sinal"
  const L = S.lab, P = pinoIn(L.scene, -0.75, 0.1 + Math.sin(t * 2) * 0.04, 0.6, 0.45);
  L.pad.position.set(-0.75, 0.05 + Math.sin(t * 2) * 0.04, 0.6); L.lesions(1, t);
  const sig = prog(t, 15.5, 16.0);
  P.pose(sig > 0 ? { armR: { fwd: 2.6, out: 0.15, bend: 0.3 }, armL: { fwd: 0.2, out: 0.2, bend: 0.6 }, turn: 0.2 } : { armR: { fwd: 0.4, out: 0.9, bend: 1.2 }, armL: { fwd: 0.4, out: 0.9, bend: 1.2 }, tilt: 0.12 });
  pinoTalk(t, { brow: sig > 0 ? 0.6 : 0.1, browTilt: sig > 0 ? 0 : -0.5 });
  S.rings.forEach((r, i) => { const u = ((t - 15.5) * 0.8 + i / 3) % 1; r.visible = t > 15.5; r.position.set(0, 1.3, -1.2); r.scale.setScalar(0.5 + u * 2.6); r.material.color.set('#ff6b6b').multiplyScalar(2.4 * (1 - u)); });
  cam(k, { p: [0.5, 1.5, 4.3], l: [-0.3, 1.2, -0.3], fov: 42 }, { p: [0.35, 1.45, 3.8], l: [-0.35, 1.2, -0.3], roll: -0.03 }, { t });
  return { scene: L.scene, bloom: 0.55 };
});
shot(16.76, (t, k) => { // C5: alarme — o corpo precisa ficar mais forte
  const L = S.lab; L.lesions(1, t);
  S.rings.forEach((r, i) => { const u = ((t - 16.76) * 1.1 + i / 3) % 1; r.visible = true; r.position.set(0, 1.3, -1.2); r.scale.setScalar(0.5 + u * 3.2); r.material.color.set('#ff6b6b').multiplyScalar(2.4 * (1 - u)); });
  cam(k, { p: [5, 1.5, 2.8], l: [0, 1.3, -1.2], fov: 42, roll: 0.06 }, { p: [6.5, 2.8, 4.8], l: [0, 1.3, -1.2], roll: 0.02 }, { t });
  const al = 0.5 + 0.5 * Math.sin(t * 9);
  return { scene: L.scene, tint: al * 0.18, tintColor: '#ff3b3b', bloom: 0.55 };
});
shot(18.91, (t, k) => { // C6: chegam as células-satélite
  const L = S.lab; L.lesions(lerp(1, 0.6, k), t); L.newNuclei(0); L.satellites(prog(t, 18.95, 21.12) * 0.55);
    cam(k, { p: [-1.5, 2.6, 4.3], l: [-0.6, 2.0, -0.3], fov: 42 }, { p: [-1.0, 2.3, 3.6], l: [-0.5, 1.8, -0.5], roll: -0.04 }, { t });
  return { scene: L.scene, bloom: 0.55, tag: ['CÉLULAS-SATÉLITE', '#58e6c4', 19.75] };
});
shot(21.12, (t, k) => { // C7: fundem e doam núcleos
  const L = S.lab; L.lesions(lerp(0.6, 0.15, k), t); const m = prog(t, 21.12, 23.0); L.satellites(0.55 + m * 0.45); L.newNuclei(prog(t, 22.2, 23.2));
    cam(k, { p: [0.4, 2.1, 3.0], l: [0, 1.4, -1.2], fov: 40 }, { p: [-0.3, 1.95, 2.6], l: [-0.2, 1.4, -1.2], roll: 0.04 }, { t });
  return { scene: L.scene, bloom: 0.6, flash: flashAt(t, 22.4, 0.12, 0.25), tag: ['NÚCLEOS NOVOS', '#b48bff', 22.45] };
});
shot(23.22, (t, k) => { // C8: a fábrica produz proteína — Pino aponta
  const L = S.lab, P = pinoIn(L.scene, 0.95, 0.1 + Math.sin(t * 2) * 0.04, 0.7, -0.6); L.pad.position.set(0.95, 0.05 + Math.sin(t * 2) * 0.04, 0.7);
  L.lesions(0, t); L.newNuclei(1); L.satellites(1);
  P.pose(pointPose(1, { armR: { fwd: 1.4, out: 0.3, bend: 0.2, yaw: -0.3 }, turn: -0.2 })); pinoTalk(t, { look: [-0.6, -0.2] });
  L.scene.add(S.spark2); S.spark2.userData.set(((t - 23.22) * 0.7) % 1, [-0.4, 1.7, -0.7], 1.6);
    cam(k, { p: [1.6, 1.55, 4.4], l: [0.25, 1.25, -0.5], fov: 42 }, { p: [1.4, 1.55, 3.9], l: [0.25, 1.3, -0.5], roll: 0.03 }, { t });
  return { scene: L.scene, bloom: 0.55, warm: 0.08, tag: ['MAIS PROTEÍNA', '#ff9a3c', 25.1] };
});
shot(26.02, (t, k) => { // C9: filamentos — actina
  const L = S.lab; L.filamentsK(prog(t, 26.1, 28.0), t);
  pop(L.sLabels.act, t, 27.5, 0.25, 1); L.sLabels.myo.visible = false;
  cam(k, { p: [40 + 3.0, 2.4, 5.6], l: [40, 1.2, 0], fov: 42, roll: -0.05 }, { p: [40 + 2.2, 2.0, 5.0], l: [40, 1.2, 0], roll: 0 }, { t });
  return { scene: L.scene, bloom: 0.5, flash: flashAt(t, 26.02, 0.2, 0.6) };
});
shot(28.15, (t, k) => { // C10: e miosina (close nas cabeças)
  const L = S.lab; L.filamentsK(1, t); L.sLabels.act.visible = true; L.sLabels.act.scale.setScalar(1); pop(L.sLabels.myo, t, 28.2, 0.25, 1);
  cam(k, { p: [40 - 1.4, 0.4, 3.6], l: [40 - 0.3, 0.9, 0], fov: 38 }, { p: [40 - 1.2, 0.45, 3.2], l: [40 - 0.3, 0.9, 0], roll: 0.05 }, { t });
  return { scene: L.scene, bloom: 0.5 };
});
shot(28.8, (t, k) => { // C11: fica mais grossa
  const L = S.lab, g = easeOut(prog(t, 29.0, 30.0)); L.thick(1 + g * 0.4); L.newNuclei(1);
    cam(k, { p: [1.8, 1.5, 3.0], l: [0, 1.25, -1.2], fov: 40 }, { p: [1.6, 1.6, 3.6], l: [0, 1.25, -1.2], roll: -0.03 }, { t });
  return { scene: L.scene, bloom: 0.55, flash: flashAt(t, 29.0, 0.12, 0.25), tag: ['FIBRA MAIS GROSSA', '#38e07b', 29.6] };
});
shot(30.11, (t, k) => { // C12: corte transversal — todas engrossam
  const L = S.lab, g = easeOut(prog(t, 30.3, 31.8)); L.front(true); L.all(1 + g * 0.22); L.thick(1 + g * 0.22 + 0.18 * (1 - g));
    cam(k, { p: [18, 1.8, -0.4], l: [8, 1.1, -1.2], fov: 40, roll: 0.04 }, { p: [16.8, 1.6, -0.8], l: [8, 1.1, -1.2], roll: 0 }, { t });
  return { scene: L.scene, bloom: 0.45, tag: ['AS FIBRAS ENGROSSAM', '#38e07b', 31.66] };
});
shot(32.49, (t, k) => { // C13: fibras novas? não
  const L = S.lab; L.front(true); L.all(1.22); L.thick(1.22);
  const gk = easeOut(prog(t, 32.6, 33.2)), no = prog(t, 33.6, 33.7);
  S.ghost.visible = gk > 0 && no < 1; S.ghost.position.set(0, 1.3 + 1.02, -1.2 + 1.1); S.ghost.scale.set(gk * 0.8, 1, gk * 0.8);
  pop(S.bigX, t, 33.6); S.bigX.position.set(9.0, 2.32, -0.1); face2cam(S.bigX);
  cam(k, { p: [16.8, 1.6, -0.8], l: [8, 1.1, -1.2], fov: 40 }, { p: [16.2, 1.55, -0.8], l: [8, 1.2, -1.2], roll: -0.03 }, { t, shake: 0.004 + pulse(t, 33.65, 0.2) * 0.02 });
  return { scene: L.scene, bloom: 0.45, tag: t < 33.65 ? ['AS FIBRAS ENGROSSAM', '#38e07b', 0] : ['FIBRAS NOVAS? NÃO!', '#ff5a5a', 33.65] };
});

// ===== D — a obra acontece no descanso
shot(34.49, (t, k) => { // D1: na academia a barra não sobe
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.3, 0.1); S.dbR.visible = true;
  const c = curl(t, 1.6); T.pose({ armR: { fwd: 0.15, bend: 0.2 + c * 2.2 }, armL: { fwd: 0.05, out: 0.2 } }); T.expr({ mouth: 'grin', brow: -0.1, browTilt: 0.7, eyeOpen: 0.6 });
  S.barG.visible = true; S.barG.scale.setScalar(0.6); S.barG.position.set(0, 2.08, 0.3); face2cam(S.barG); S.barG.userData.set(0.04 + 0.02 * Math.sin(t * 20), '#ff5a4c');
  cam(k, { p: [0.4, 1.7, 3.6], l: [0, 1.68, 0.3], fov: 42 }, { p: [0.3, 1.75, 3.2], l: [0, 1.76, 0.3], roll: 0.03 }, { t });
  return { scene: G.scene };
});
shot(35.94, (t, k) => { // D2: "no treino" — tremida, barra vermelha
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.3, 0.1); S.dbR.visible = true;
  const c = curl(t, 2.0); T.pose({ armR: { fwd: 0.15, bend: 0.2 + c * 2.2 }, armL: { fwd: 0.05, out: 0.2 } }); T.expr({ mouth: 'grin', brow: -0.2, browTilt: 0.8, eyeOpen: 0.4 });
  S.barG.visible = true; S.barG.scale.setScalar(0.6); S.barG.position.set(0, 2.08, 0.3); face2cam(S.barG); S.barG.userData.set(0.03, '#ff5a4c');
  cam(k, { p: [-0.6, 1.9, 3.0], l: [0, 1.85, 0.3], fov: 40, roll: -0.06 }, { p: [-0.5, 1.92, 2.7], l: [0, 1.88, 0.3], roll: -0.08 }, { t, shake: 0.012 });
  return { scene: G.scene, tint: 0.12, tintColor: '#ff3b3b' };
});
function sleepTeo(t) {
  const B = S.bed, T = teoIn(B.scene, 0, 0.66, 0.38, 0); T.root.rotation.set(-Math.PI / 2, 0, 0);
  T.pose({ armL: { fwd: 0.1, out: 0.25, bend: 0.3 }, armR: { fwd: 0.1, out: 0.25, bend: 0.3 }, nod: 0.1, bob: Math.sin(t * 1.6) * 0.008 }); T.root.position.y = 0.66;
  T.expr({ blink: 1, mouth: 'o', mouthW: 0.6 });
  B.zzz.forEach((z, i) => { const u = ((t * 0.5 + i / 3) % 1); z.visible = true; z.position.set(0.25 + u * 0.5, 1.0 + u * 0.9, -1.2 + u * 0.1); z.scale.setScalar(0.4 + u * 0.6); z.material.opacity = Math.sin(u * Math.PI); face2cam(z); });
  return T;
}
shot(36.82, (t, k) => { // D3: no descanso — barra sobe
  const B = S.bed; sleepTeo(t);
  S.barB.visible = true; S.barB.position.set(0, 2.0, -0.6); face2cam(S.barB); S.barB.userData.set(lerp(0.05, 0.45, prog(t, 37.0, 38.3)), '#38e07b');
  B.clock.material.map = B.clockT[0];
  cam(k, { p: [1.6, 2.4, 2.4], l: [0, 1.0, -0.7], fov: 42, roll: 0.05 }, { p: [1.3, 2.2, 2.0], l: [0, 1.1, -0.7], roll: 0.02 }, { t });
  return { scene: B.scene, flash: flashAt(t, 36.82, 0.2, 0.5), bloom: 0.5 };
});
shot(38.38, (t, k) => { // D4: até 48 h — Pino e o relógio
  const St = S.st, P = pinoIn(St.scene, 1.3, 0, -0.2, -0.5);
  P.pose(pointPose(1, { armR: { fwd: 1.6, out: 0.2, bend: 0.2, yaw: -0.4 }, turn: -0.3 })); pinoTalk(t, { look: [-0.6, -0.4] });
  const fill = prog(t, 38.5, 40.7); S.clock48.visible = true; S.clock48.position.set(-0.3, 2.35, -1.5);
  S.clock48.children.forEach((c, i) => { const on = i / 48 < fill; c.material.color.set(on ? '#f6b730' : '#2a3466').multiplyScalar(on ? 2 : 1); });
  pop(S.lbl48, t, 39.96); S.lbl48.position.set(-0.3, 2.35, -1.4);
  cam(k, { p: [0.4, 1.9, 3.6], l: [0.1, 1.9, -1.0], fov: 42 }, { p: [0.3, 2.0, 3.1], l: [0.0, 2.0, -1.0], roll: -0.03 }, { t });
  return { scene: St.scene, bloom: 0.5 };
});
shot(41.03, (t, k) => { // D5: sono profundo
  const B = S.bed; sleepTeo(t); B.clock.material.map = B.clockT[1]; S.barB.visible = false;
  cam(k, { p: [-1.6, 3.2, 1.0], l: [0, 0.7, -0.7], fov: 40, roll: -0.08 }, { p: [-1.1, 2.6, 0.6], l: [0, 0.75, -0.7], roll: -0.04 }, { t });
  return { scene: B.scene, tint: 0.18, tintColor: '#4060ff', bloom: 0.5 };
});
shot(42.48, (t, k) => { // D6: hormônio do crescimento
  const B = S.bed, T = sleepTeo(t); B.clock.material.map = B.clockT[2];
  const head = new THREE.Vector3(); T.head.getWorldPosition(head); const arm = new THREE.Vector3(); T.L.bic.getWorldPosition(arm);
  B.gh.visible = true; B.gh.children.forEach((b, i) => { const u = (t * 0.45 + b.userData.o) % 1; const tgt = i % 2 ? arm : new THREE.Vector3(arm.x - 0.5, arm.y, arm.z + 0.25); b.position.lerpVectors(head, tgt, u); b.position.y += Math.sin(u * Math.PI) * 0.35 + b.userData.r[0] * 0.15; b.position.x += b.userData.r[1] * 0.2; b.visible = t > 42.6; });
    S.barB.visible = true; S.barB.position.set(0, 2.1, -0.9); face2cam(S.barB); S.barB.userData.set(lerp(0.45, 0.9, prog(t, 42.6, 44.8)), '#38e07b');
  cam(k, { p: [0.9, 2.2, 1.8], l: [0, 1.0, -0.8], fov: 44 }, { p: [0.7, 2.4, 2.2], l: [0, 1.2, -0.8], roll: 0.03 }, { t });
  return { scene: B.scene, bloom: 0.6, tag: ['HORMÔNIO DO CRESCIMENTO', '#7dffb0', 43.55] };
});
shot(44.88, (t, k) => { // D7: treinando todo dia — serra
  const St = S.st, T = teoIn(St.scene, 1.15, 0, -0.7, -0.35); S.dbR.visible = true;
  const c = curl(t, 2.4); T.pose({ armR: { fwd: 0.15, bend: 0.2 + c * 2.2 }, armL: { fwd: 0.05, out: 0.2 } }); T.expr({ mouth: 'grin', brow: 0.2, browTilt: 0.6 });
  const d = (t - 44.88) * 2.6; St.cal.group.visible = true; St.cal.group.position.set(-0.5, 2.6, -0.9); St.cal.set(Math.floor(d), d % 1);
  const saw = 0.15 + (d % 1) * 0.45 * (d % 1 < 0.75 ? 1 : 0); S.barS.visible = true; S.barS.scale.setScalar(1); S.barS.position.set(-0.35, 1.25, -0.2); S.barS.userData.set(saw, '#f6b730');
  cam(k, { p: [0.15, 1.8, 4.9], l: [0.1, 1.8, -0.6], fov: 46 }, { p: [0.15, 1.82, 4.5], l: [0.1, 1.85, -0.6], roll: 0.03 }, { t });
  return { scene: St.scene };
});
shot(46.7, (t, k) => { // D8: não deixava terminar — cai a barra
  const St = S.st, T = teoIn(St.scene, 0.25, 0, -0.6, -0.2); S.dbR.visible = true;
  const drop = easeOut(prog(t, 47.7, 48.2));
  T.pose({ armR: { fwd: 0.15, bend: 0.4 }, armL: { fwd: 0.3, bend: 2.2, out: 0.3 }, tilt: 0.1 * drop }); T.expr({ mouth: drop > 0.5 ? 'frown' : 'flat', brow: 0.5, browTilt: -0.6, look: [-0.4, -0.6] });
  S.barS.visible = true; S.barS.position.set(0.15, 2.3, -0.3); S.barS.scale.setScalar(0.85); S.barS.userData.set(lerp(0.6, 0.12, drop), drop > 0.3 ? '#ff5a4c' : '#f6b730');
  cam(k, { p: [-0.3, 1.7, 4.4], l: [0.05, 1.65, -0.5], fov: 46, roll: -0.05 }, { p: [-0.2, 1.72, 4.0], l: [0.05, 1.7, -0.5], roll: -0.07 }, { t, shake: 0.004 + pulse(t, 47.75, 0.25) * 0.02 });
  return { scene: St.scene, flash: flashAt(t, 47.7, 0.12, 0.3) };
});
shot(48.99, (t, k) => { // D9: AGORA PIORA
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.6, 0);
  T.pose({ armR: { fwd: 0.1, out: 0.2 }, armL: { fwd: 0.1, out: 0.2 }, nod: 0.05 }); T.expr({ mouth: 'frown', brow: 0.7, browTilt: -0.8, look: [0, 0], eyeScale: 0.85 });
  cam(k, { p: [0.0, 1.75, 2.4], l: [0, 1.68, 0.6], fov: 34, roll: 0.1 }, { p: [0.0, 1.72, 1.5], l: [0, 1.68, 0.6], roll: 0.14 }, { t, ease: easeOut, shake: 0.01 });
  return { scene: G.scene, tint: 0.35, tintColor: '#ff2f3f', vig: 0.75, flash: flashAt(t, 48.99, 0.15, 0.6) };
});

// ===== E — whey
shot(50.04, (t, k) => { // E1: o pote de whey?
  const G = S.gym; G.scene.add(S.bigTub); S.bigTub.visible = true; S.bigTub.position.set(0, 0, 0.6);
  const a = back(prog(t, 50.04, 50.45)); S.bigTub.scale.setScalar(2.4 * Math.max(0.01, a)); S.bigTub.rotation.set(0, (t - 50.04) * 1.6 - 1, 0);
  cam(k, { p: [0, 1.5, 4.8], l: [0, 0.85, 0.6], fov: 40, roll: -0.06 }, { p: [0, 1.4, 4.2], l: [0, 0.85, 0.6], roll: 0.03 }, { t });
  return { scene: G.scene, flash: flashAt(t, 50.04, 0.15, 0.5), bloom: 0.5 };
});
shot(51.3, (t, k) => { // E2: whey = proteína do leite
  const St = S.st, P = pinoIn(St.scene, 1.25, 0, 0.1, -0.6);
  P.pose(pointPose(1, { armR: { fwd: 1.25, out: 0.2, bend: 0.25, yaw: -0.5 } })); pinoTalk(t, { look: [-0.7, -0.1] });
  S.wheySt.visible = true; S.wheySt.position.set(-1.0, 0, -0.8); S.wheySt.rotation.y = 0.2;
  pop(S.milk, t, 51.9, 0.3, 2.2); S.milk.position.set(0.55, 0, -0.8); S.milk.rotation.y = -0.3;
  pop(S.eq, t, 52.1, 0.25, 1); S.eq.position.set(-0.22, 0.75, -0.4);
  cam(k, { p: [0.15, 1.45, 5.9], l: [0.1, 0.95, -0.4], fov: 46 }, { p: [0.18, 1.42, 5.5], l: [0.1, 1.0, -0.4], roll: 0.02 }, { t });
  return { scene: St.scene };
});
shot(52.86, (t, k) => { // E3: a ciência achou um teto — gráfico desenhando
  const St = S.st, P = pinoIn(St.scene, 0.95, 0, -0.35, -0.6); St.chart.group.visible = true;
  P.pose(pointPose(1, { armR: { fwd: 1.5, out: 0.25, bend: 0.2, yaw: -0.5 } })); pinoTalk(t, { look: [-0.7, -0.3] });
  St.chart.set(prog(t, 52.9, 54.6) * 1.0, t, null);
  cam(k, { p: [0.2, 1.65, 4.8], l: [0.15, 1.5, -1.2], fov: 44 }, { p: [0.15, 1.65, 4.3], l: [0.1, 1.55, -1.2] }, { t });
  return { scene: St.scene };
});
shot(54.53, (t, k) => { // E4a: 1,6 g por quilo — o ponto corre até o teto
  const St = S.st; St.chart.group.visible = true; St.chart.set(1, t, lerp(0, 1.6, easeOut(prog(t, 54.6, 56.3))));
  cam(k, { p: [-0.2, 1.8, 2.9], l: [-0.1, 1.75, -1.5], fov: 40, roll: 0.03 }, { p: [-0.3, 1.85, 2.4], l: [-0.2, 1.8, -1.5], roll: 0 }, { t });
  return { scene: St.scene, flash: flashAt(t, 56.2, 0.1, 0.25) };
});
shot(56.76, (t, k) => { // E4b: close no TETO
  const St = S.st; St.chart.group.visible = true; St.chart.set(1, t, 1.6);
  cam(k, { p: [-0.12, 2.25, 1.1], l: [-0.07, 2.2, -1.5], fov: 36, roll: -0.04 }, { p: [-0.1, 2.27, 0.85], l: [-0.07, 2.22, -1.5], roll: -0.02 }, { t });
  return { scene: St.scene, bloom: 0.55 };
});
shot(58.27, (t, k) => { // E5: passou disso, quase não ajuda
  const St = S.st, T = teoIn(St.scene, 1.2, 0, -0.45, -0.6); St.chart.group.visible = true; St.chart.set(1, t, lerp(1.6, 3.1, easeOut(prog(t, 58.4, 59.9))));
  St.scene.add(S.bigTub); S.bigTub.visible = true; S.bigTub.scale.setScalar(1.0); S.bigTub.position.set(1.05, 1.15, -0.05); S.bigTub.rotation.set(0, 0, 1.2);
  T.pose({ armR: { fwd: 1.3, out: 0.3, bend: 1.0 }, armL: { fwd: 1.2, out: 0.1, bend: 1.3 }, nod: -0.2, turn: 0.2 }); T.expr({ mouth: 'o', brow: 0.6, browTilt: -0.4, look: [-0.8, -0.3] });
  cam(k, { p: [0.35, 1.6, 4.9], l: [0.3, 1.5, -1.0], fov: 46 }, { p: [0.45, 1.6, 4.5], l: [0.35, 1.5, -1.0], roll: 0.03 }, { t });
  return { scene: St.scene };
});

// ===== F — creatina
const NOTE = 'Antes de usar suplemento, fale com um nutricionista.';
shot(60.74, (t, k) => { // F1: descobre a creatina
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.5, 0.2); G.scene.add(S.creaBig); S.creaBig.visible = true;
  const up = easeOut(prog(t, 61.4, 62.0)); S.creaBig.position.set(0.25, lerp(0.95, 1.95, up), 0.75); S.creaBig.rotation.set(0, Math.sin(t * 2) * 0.2 - 0.3, 0);
  T.pose({ armR: { fwd: lerp(1.2, 2.7, up), out: 0.2, bend: 0.3 }, armL: { fwd: lerp(1.2, 2.7, up), out: 0.05, bend: 0.3 }, nod: -0.25 * up }); T.expr({ mouth: 'grin', brow: 0.7, look: [0, -0.8 * up] });
  S.spark.userData.set(prog(t, 61.6, 62.7), [0.25, 2.1, 0.8], 1.0); G.scene.add(S.spark);
  cam(k, { p: [0.6, 0.9, 3.2], l: [0.1, 1.6, 0.5], fov: 42, roll: 0.05 }, { p: [0.5, 0.95, 2.8], l: [0.1, 1.75, 0.5], roll: 0.02 }, { t });
  return { scene: G.scene, leak: 0.6, bloom: 0.55, note: NOTE };
});
shot(62.78, (t, k) => { // F2: bateria recarregando (ATP)
  const St = S.st; St.bat.group.visible = true; St.bat.group.position.set(0, 1.6, -1.2); St.bat.group.rotation.y = Math.sin(t) * 0.25; St.bat.set(lerp(0.18, 1, prog(t, 62.9, 64.9)), t);
  cam(k, { p: [1.6, 1.4, 3.0], l: [0, 1.7, -1.2], fov: 42, roll: -0.04 }, { p: [0.6, 1.5, 2.6], l: [0, 1.75, -1.2], roll: 0 }, { t });
  return { scene: St.scene, bloom: 0.6, note: NOTE };
});
shot(65.26, (t, k) => { // F3: repetições a mais
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.4, 0.15); S.dbR.visible = true;
  const c = curl(t, 2.0); T.pose({ armR: { fwd: 0.15, bend: 0.2 + c * 2.2 }, armL: { fwd: 0.05, out: 0.2 } }); T.expr({ mouth: 'grin', brow: 0.3, browTilt: 0.5, eyeOpen: 0.8 });
  const n = t < 66.4 ? 0 : t < 67.0 ? 1 : 2; S.reps.forEach((r, i) => { r.visible = i === n; r.position.set(-0.3, 1.98, 0.5); r.scale.setScalar(1 + pulse(t, [65.26, 66.4, 67.0][i], 0.15) * 0.25); face2cam(r); });
  pop(S.plus2, t, 67.05); S.plus2.position.set(0.2, 2.15, 0.55); face2cam(S.plus2);
  cam(k, { p: [-0.3, 1.6, 3.2], l: [-0.2, 1.65, 0.4], fov: 40 }, { p: [-0.25, 1.65, 2.8], l: [-0.2, 1.7, 0.4], roll: -0.03 }, { t });
  return { scene: G.scene, note: NOTE };
});
shot(67.64, (t, k) => { // F4: um dos mais estudados — pilha de estudos + Pino
  const St = S.st, P = pinoIn(St.scene, 0.8, 0, -0.3, -0.6); St.papers.group.visible = true; St.papers.group.position.set(-0.5, 0, -1.0); St.papers.set(prog(t, 67.7, 69.6));
  P.pose(pointPose(1, { armR: { fwd: 1.0, out: 0.3, bend: 0.3, yaw: -0.4 }, turn: -0.3 })); pinoTalk(t, { look: [-0.7, 0.3], brow: 0.5 });
  cam(k, { p: [0.3, 1.5, 4.0], l: [0.15, 1.0, -0.7], fov: 44 }, { p: [0.2, 1.6, 3.6], l: [0.15, 1.1, -0.7], roll: 0.03 }, { t });
  return { scene: St.scene, note: NOTE };
});

// ===== G — nenhum suplemento treina por você
shot(70.32, (t, k) => { // G1: Téo só com os potes — o bíceps não cresce
  const G = S.gym, T = teoIn(G.scene, 0.1, 0, 0.4, 0.25); G.scene.add(S.bigTub); S.bigTub.visible = true; S.bigTub.scale.setScalar(1.6); S.bigTub.position.set(0.75, 0, 1.0); S.bigTub.rotation.set(0, -0.3, 0);
  G.scene.add(S.creaBig); S.creaBig.visible = true; S.creaBig.scale.setScalar(1.2); S.creaBig.position.set(1.15, 0, 1.25); S.creaBig.rotation.set(0, 0.2, 0);
  const fl = easeOut(prog(t, 70.4, 70.8)); T.pose({ armR: { fwd: 1.57 * fl, out: 1.45 * fl, bend: 2.0 * fl }, armL: { fwd: 0.1, out: 0.2 }, turn: 0.35, nod: 0.12 });
  T.muscle(0.85); T.expr({ mouth: t > 71.0 ? 'frown' : 'smile', brow: 0.5, browTilt: -0.5, look: [0.9, 0.2] });
  cam(k, { p: [1.0, 1.35, 3.6], l: [0.35, 1.0, 0.6], fov: 42 }, { p: [0.9, 1.4, 3.3], l: [0.35, 1.05, 0.6], roll: -0.03 }, { t });
  return { scene: G.scene, sat: 0.8, note: NOTE };
});
shot(71.52, (t, k) => { // G2: Pino balança o dedo
  const G = S.gym, P = pinoIn(G.scene, 0, 0, 0.8, 0);
  const w = Math.sin(t * 12) * 0.35; P.pose({ armR: { fwd: 1.6, out: 0.15 + w, bend: 1.6 }, armL: { fwd: 0.5, out: 0.6, bend: 1.8 }, tilt: -0.06 });
  pinoTalk(t, { brow: 0.4, browTilt: 0.5 });
  cam(k, { p: [0.15, 1.75, 2.3], l: [0, 1.7, 0.8], fov: 34, roll: 0.04 }, { p: [0.1, 1.75, 1.9], l: [0, 1.72, 0.8], roll: 0.02 }, { t });
  return { scene: G.scene, note: NOTE, flash: flashAt(t, 71.52, 0.1, 0.25) };
});

// ===== H — o cérebro aprende
shot(72.67, (t, k) => { // H1: o mais curioso — semanas 1 a 4
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.4, 0.2); S.dbBig.visible = true;
  const c = curl(t, 0.9); T.pose({ armR: { fwd: 0.15, bend: 0.2 + c * 2.1 }, armL: { fwd: 0.05, out: 0.2 } }); T.expr({ mouth: 'grin', brow: 0.2, browTilt: 0.6 });
    cam(k, { p: [1.6, 1.2, 2.8], l: [0, 1.4, 0.4], fov: 40, roll: 0.05 }, { p: [1.2, 1.3, 2.6], l: [0, 1.45, 0.4], roll: 0.03 }, { t });
  return { scene: G.scene, leak: 0.5, tag: ['SEMANAS 1 A 4', '#f6b730', 74.2] };
});
shot(74.7, (t, k) => { // H2: mais forte, sem crescer — duas barras
  const G = S.gym, T = teoIn(G.scene, 0.92, 0, -0.1, -0.3); S.dbBig.visible = true;
  const c = curl(t, 1.5); T.pose({ armR: { fwd: 0.15, bend: 0.2 + c * 2.2 }, armL: { fwd: 0.05, out: 0.2 } }); T.muscle(1); T.expr({ mouth: 'grin', brow: 0.5, look: [-0.5, -0.5] });
  S.forca.visible = true; S.forca.position.set(-0.15, 2.1, 0.5); S.forca.scale.setScalar(0.7); face2cam(S.forca); S.forca.userData.set(lerp(0.3, 0.9, prog(t, 75.3, 76.3)), '#f6b730');
  S.tam.visible = true; S.tam.position.set(-0.15, 1.7, 0.5); S.tam.scale.setScalar(0.7); face2cam(S.tam); S.tam.userData.set(0.3 + (t > 76.2 ? 0 : 0), '#47c6ff');
  cam(k, { p: [0.22, 1.65, 5.0], l: [0.22, 1.55, 0.2], fov: 44 }, { p: [0.22, 1.68, 4.7], l: [0.2, 1.6, 0.2], roll: -0.03 }, { t });
  return { scene: G.scene };
});
shot(77.66, (t, k) => { // H3: era o cérebro
  const St = S.st; St.neuro.group.visible = true; St.neuro.set(1, t, 4);
  cam(k, { p: [1.2, 3.4, 2.4], l: [0, 3.0, -1.2], fov: 40, roll: 0.05 }, { p: [0.6, 3.2, 1.8], l: [0, 3.05, -1.2], roll: 0 }, { t });
  return { scene: St.scene, bloom: 0.6, flash: flashAt(t, 77.66, 0.15, 0.4) };
});
shot(79.01, (t, k) => { // H4: ativar mais fibras ao mesmo tempo
  const St = S.st; St.neuro.group.visible = true; St.neuro.set(1, t, Math.round(lerp(4, 18, prog(t, 79.1, 80.4))));
  cam(k, { p: [0.0, 2.2, 3.0], l: [0, 1.5, -1.2], fov: 44 }, { p: [0.0, 1.0, 2.2], l: [0, 0.75, -1.2], roll: 0.03 }, { t });
  return { scene: St.scene, bloom: 0.7 };
});

// ===== I — fechamento
shot(81.14, (t, k) => { // I1: treino, comida e sono — o resultado
  const St = S.st, T = teoIn(St.scene, 0, 0, -0.2, 0);
  const fl = easeOut(prog(t, 81.2, 81.7)); T.pose({ armR: { fwd: 1.57 * fl, out: 1.45 * fl, bend: 2.0 * fl }, armL: { fwd: 1.57 * fl, out: 1.45 * fl, bend: 2.0 * fl } });
  T.muscle(lerp(1, 1.6, easeOut(prog(t, 82.2, 82.9)))); T.expr({ mouth: 'grin', brow: 0.5, browTilt: 0.2 });
  S.icons.visible = true; S.icons.position.set(0, 2.28, 0.4); S.icons.scale.setScalar(0.62); S.icons.userData.set(t, [81.14, 81.79, 82.11]);
  cam(k, { p: [0, 1.5, 3.5], l: [0, 1.6, -0.2], fov: 44 }, { p: [0, 1.55, 3.1], l: [0, 1.65, -0.2], roll: 0.02 }, { t });
  return { scene: St.scene, flash: flashAt(t, 82.2, 0.12, 0.3), leak: 0.5 };
});
shot(83.28, (t, k) => { // I2: e aí? qual mito da academia
  const G = S.gym, P = pinoIn(G.scene, 0, 0, 0.8, 0);
  P.pose({ armR: { fwd: 1.4, out: 0.2, bend: 2.3, yaw: 0.3 }, armL: { fwd: 0.7, out: 0.3, bend: 1.7 }, tilt: 0.1, nod: -0.04 });
  pinoTalk(t, { brow: 0.6, browTilt: -0.2, browArch: 1, look: [0.5, -0.5] });
  pop(S.qm, t, 83.9); S.qm.position.set(0.55, 2.35, 0.8); S.qm.scale.multiplyScalar(1 + 0.04 * Math.sin(t * 5)); face2cam(S.qm);
  cam(k, { p: [0.2, 1.65, 2.7], l: [0.05, 1.75, 0.8], fov: 36 }, { p: [0.15, 1.7, 2.3], l: [0.05, 1.8, 0.8], roll: -0.03 }, { t });
  return { scene: G.scene, leak: 0.4 };
});
shot(84.78, (t, k) => { // I3: eu desmonto agora? — MITO?
  const G = S.gym, P = pinoIn(G.scene, 0, 0, 0.8, 0.15);
  P.pose({ armR: { fwd: 0.6, out: 0.9, bend: 1.1 }, armL: { fwd: 0.6, out: 0.9, bend: 1.1 }, tilt: -0.06 });
  pinoTalk(t, { brow: 0.7, browTilt: 0.4 });
  pop(S.lblMito, t, 84.85); S.lblMito.position.set(0.0, 1.12, 1.0); S.lblMito.scale.multiplyScalar(0.8); S.lblMito.rotation.z = Math.sin(t * 6) * 0.06; face2cam(S.lblMito);
  cam(k, { p: [-0.5, 1.4, 3.0], l: [0, 1.75, 0.8], fov: 40, roll: 0.06 }, { p: [-0.4, 1.45, 2.7], l: [0, 1.8, 0.8], roll: 0.04 }, { t, shake: 0.006 });
  return { scene: G.scene, flash: flashAt(t, 84.85, 0.1, 0.3) };
});
shot(85.98, (t, k) => { // I4: segue o canal — Pino e Téo acenando, grua até o letreiro
  const G = S.gym, P = pinoIn(G.scene, -0.45, 0, 0.6, 0.15), T = teoIn(G.scene, 0.5, 0, 0.4, -0.15);
  const w = Math.sin(t * 10);
  P.pose({ armR: { fwd: 0.3, bend: 0.9, out: 2.4 + w * 0.25 }, armL: { fwd: 0.2, out: 0.15, bend: 0.5 } }); pinoTalk(t, { brow: 0.5 });
  T.pose({ armL: { fwd: 0.3, bend: 0.9, out: 2.4 - w * 0.25 }, armR: { fwd: 1.57, out: 1.45, bend: 2.0 } }); T.muscle(1.5); T.expr({ mouth: 'grin', brow: 0.5 });
  cam(prog(t, 85.98, 89.6), { p: [0, 1.4, 3.2], l: [0, 1.4, 0.5], fov: 42 }, { p: [0, 2.0, 4.6], l: [0, 2.3, -2.0], fov: 44 }, { t, ease: easeOut });
  return { scene: G.scene, leak: 0.45, fade: prog(t, 89.0, 89.6) };
});

shot(500, (t, k) => { // capa
  const G = S.gym, P = pinoIn(G.scene, -0.45, 0, 0.75, 0.7), T = teoIn(G.scene, 0.42, 0, 0.45, -0.3);
  P.pose({ armR: { fwd: 1.2, out: 0.9, bend: 0.2 }, armL: { fwd: 0.2, out: 0.2, bend: 0.6 } }); P.expr({ mouth: 'open', brow: 0.6, look: [0.6, 0.1] });
  T.pose({ armR: { fwd: 1.57, out: 1.45, bend: 2.0 }, armL: { fwd: 1.57, out: 1.45, bend: 2.0 } }); T.muscle(1.7); T.expr({ mouth: 'grin', brow: 0.5 });
  G.scene.add(S.bigTub); S.bigTub.visible = true; S.bigTub.scale.setScalar(1.5); S.bigTub.position.set(1.05, 0, 1.15); S.bigTub.rotation.set(0, -0.5, 0);
  cam(0, { p: [0.15, 1.35, 3.7], l: [0.15, 1.75, 0.5], fov: 50 }, { p: [0.15, 1.35, 3.7], l: [0.15, 1.75, 0.5] }, { t });
  return { scene: G.scene, leak: 0.3, bloom: 0.5 };
});

for (let i = 0; i < SHOTS.length; i++) SHOTS[i].s = SHOTS[i].start, SHOTS[i].e = SHOTS[i + 1]?.start ?? 999;

// ---------- nota de rodapé (aviso) ----------
const ng = capCanvas.getContext('2d');
function drawNote(text, t) {
  if (!text) return; ng.save(); ng.font = '700 40px "Roboto Condensed"'; const w = ng.measureText(text).width + 60;
  ng.globalAlpha = 0.92; ng.fillStyle = 'rgba(10,14,40,0.85)'; ng.beginPath(); ng.roundRect((W - w) / 2, 1690, w, 64, 32); ng.fill();
  ng.strokeStyle = '#47f0d0'; ng.lineWidth = 3; ng.stroke(); ng.fillStyle = '#ffffff'; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillText(text, W / 2, 1723); ng.restore();
}

function drawTag([text, color, t0], t) {
  if (t < t0) return; const a = back(prog(t, t0, t0 + 0.22)); ng.save(); ng.font = '900 70px "Roboto Condensed"'; const w = ng.measureText(text).width + 90;
  ng.translate(W / 2, 1450); ng.scale(a, a); ng.fillStyle = 'rgba(10,14,40,0.88)'; ng.beginPath(); ng.roundRect(-w / 2, -52, w, 104, 52); ng.fill();
  ng.strokeStyle = color; ng.lineWidth = 8; ng.stroke(); ng.fillStyle = color; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillText(text, 0, 4); ng.restore();
}
// ---------- quadro ----------
export function renderAt(t) {
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) ?? SHOTS[SHOTS.length - 1];
  const k = prog(t, sh.s, sh.e);
  // reset de estados compartilhados
  for (const P of [S.teo, S.pino]) { P.root.parent?.remove(P.root); P.root.rotation.set(0, 0, 0); P.root.scale.setScalar(1); P.muscle(1); }
  S.dbR.visible = S.dbL.visible = S.dbBig.visible = false;
  for (const o of [S.spark, S.spark2, S.bigTub, S.creaBig]) { o.parent?.remove(o); o.visible = false; }
  S.bigTub.scale.setScalar(2.4); S.bigTub.rotation.set(0, 0, 0);
  for (const o of [S.barG, S.barB, S.barS, S.forca, S.tam, S.lblLes, S.lblSat, S.lblNuc, S.lblFab, S.lblGrossa, S.lblSim, S.lblNao, S.ghost, S.bigX, S.lblGH, S.lbl48, S.lblSem, S.lblMito, S.plus2, S.qm, S.milk, S.wheySt, S.eq, S.clock48, S.icons, ...S.reps, ...S.rings, ...S.bed.zzz]) o.visible = false;
  S.bed.gh.visible = false;
  const St = S.st; for (const g of [St.chart.group, St.bat.group, St.neuro.group, St.cal.group, St.papers.group]) g.visible = false;
  const L = S.lab; L.pad.position.set(0, -50, 0); L.front(false); L.lesions(0, t); L.spark(0); L.satellites(0); L.newNuclei(1); L.thick(1); L.all(1); L.thick(1); L.filamentsK(1, t);
  L.sLabels.act.visible = L.sLabels.myo.visible = true; L.sLabels.act.scale.setScalar(1); L.sLabels.myo.scale.setScalar(1);
  BILL.length = 0; const fx = sh.f(t, k) ?? {};
  for (const o of BILL) o.quaternion.copy(camera.quaternion);
  frame(fx.scene, t, fx);
  const cap = CAPS.find((c) => t >= c.s && t < c.e);
  if (location.search.includes('nocap')) return;
  drawCaption(cap, t, fx.cap ?? sh.cap);
  drawNote(fx.note, t); if (fx.tag) drawTag(fx.tag, t);
}
