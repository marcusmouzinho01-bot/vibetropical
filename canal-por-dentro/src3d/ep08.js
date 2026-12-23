// EP. 08 (3D) — "Para onde vai a gordura quando você emagrece?" — com o Professor Pino e o Téo.
import { THREE, makePerson, frame, cam, drawCaption, capCanvas, camera, clamp, lerp, prog, ease, easeOut, back, rnd, v3, toon, glow, ball, box, at, textTex, sign, walkPose, W, H } from './world.js';
import { gym, studio, progressBar, bigSign, glowText, iconRow } from './gym.js';
import { fatLab, vessel, mitoLab, beach, molecule, moleculeStream, triglyceride, enzyme, waterBottle, fatBlock, dropIcon, dizzyStars, bodyDots } from './fat.js';

let S, CAPS = [], WORDS = [];
const TEMPO = 1.05;

// ---------- auxiliares ----------
const pulse = (t, a, d = 0.25) => Math.max(0, 1 - Math.abs(t - a) / d);
const flashAt = (t, a, d = 0.18, m = 0.7) => (t >= a && t < a + d ? (1 - (t - a) / d) * m : 0);
const autoBlink = (t, seed = 0) => { const p = (t + seed * 1.7) % 3.1; return p < 0.12 ? 1 - Math.abs(p - 0.06) / 0.06 : 0; };
function talk(t) { const w = WORDS.find((x) => t >= x.s && t < x.e + 0.04); if (!w) return 0; const u = (t - w.s) / Math.max(0.08, w.e - w.s); return 0.35 + 0.65 * Math.abs(Math.sin(u * Math.PI * Math.max(1, Math.round((w.e - w.s) / 0.16)))); }
function sparkles(n = 70, colors = ['#9ffcee', '#ffffff']) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const b = ball(0.012 + rnd(i) * 0.014, glow(colors[i % colors.length], 2.4), 6); b.userData.d = [rnd(i + 1) - 0.5, rnd(i + 2), rnd(i + 3) - 0.5, rnd(i + 4)]; g.add(b); }
  g.userData.set = (k, c, spread = 1) => { g.visible = k > 0 && k < 1; g.children.forEach((b) => { const d = b.userData.d; const r = easeOut(k) * spread * (0.6 + d[3]); b.position.set(c[0] + d[0] * r * 1.6, c[1] + (d[1] - 0.3) * r * 1.8 + k * 0.3, c[2] + d[2] * r * 1.6); b.scale.setScalar(Math.max(0.01, 1 - k)); }); };
  return g;
}
const pop = (o, t, a, d = 0.25, s = 1) => { const k = back(prog(t, a, a + d)); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k) * s); return k; };
const BILL = []; const face2cam = (o) => { BILL.push(o); };
const _v = new THREE.Vector3();
const headPt = (P, x = 0, y = 0, z = 0) => { P.root.updateMatrixWorld(true); return P.head.localToWorld(_v.set(x, y, z)).toArray(); };
const NOTE = 'Para mudar a dieta, converse com um profissional de saúde.';

// ---------- montagem ----------
export async function init() {
  CAPS = await (await fetch('/ep08/legendas.json')).json();
  WORDS = (await (await fetch('/ep08/palavras-brutas.json')).json()).map((w) => ({ s: w.s / TEMPO, e: w.e / TEMPO }));
  S = { gym: gym(), st: studio(), fat: fatLab(), ves: vessel(), mito: mitoLab(), beach: beach() };
  S.teo = makePerson({ skin: '#c98a5a', shirt: '#f5b82e', pants: '#1f8f86', hair: '#2b1a12', sole: '#e05a47', hoodie: false, sleeves: 'tank', shorts: true, band: '#e05a47', wrist: '#e05a47' });
  S.pino = makePerson({ skin: '#c98a5c', shirt: '#f5b82e', coat: '#fbf7ee', pants: '#2f3550', shoe: '#5a3a28', sole: '#3a2418', hoodie: false, bald: true, puffs: '#eceef3', glasses: '#0f766e', mustache: true, pencil: true, headR: 0.225, tie: '#ef5a4c' });
  // suor (gotas presas na cabeça do Téo)
  S.sweat = new THREE.Group(); S.teo.head.add(S.sweat);
  for (let i = 0; i < 7; i++) { const d = ball(0.016, toon('#9fe0ff'), 10); d.userData.d = [rnd(i + 5) > 0.5 ? 1 : -1, rnd(i + 6), rnd(i + 7)]; S.sweat.add(d); }
  S.bottle = waterBottle(1); S.bottle.position.set(0, -0.3, 0.02); S.teo.R.el.add(S.bottle);
  S.dots = bodyDots(S.teo);
  S.spark = sparkles(80, ['#ffe08a', '#ffffff']);
  S.stars = dizzyStars(6);
  // química
  S.tg = triglyceride(1.1); S.fat.scene.add(S.tg);
  S.enz = enzyme(1); S.fat.scene.add(S.enz);
  S.o2 = moleculeStream(['O2'], 14, 0.9); S.mito.scene.add(S.o2);
  S.out = moleculeStream(['CO2', 'H2O'], 26, 0.9); S.mito.scene.add(S.out);
  S.fuel = moleculeStream(['O2'], 1, 0.01); // (não usado — o combustível vem do fatLab)
  S.breath = moleculeStream(['CO2'], 26, 0.22);
  S.cloud = moleculeStream(['CO2'], 30, 0.7); S.st.scene.add(S.cloud);
  // estúdio: blocos e ícones
  S.blk10 = fatBlock('10 KG', 'DE GORDURA', '#ffc93a', 1.1, 0.85); S.st.scene.add(S.blk10);
  S.blk16 = fatBlock('1,6 KG', 'ÁGUA', '#7fd4ff', 0.7, 0.55); S.st.scene.add(S.blk16);
  S.lbl84 = bigSign('8,4 KG', '#dfe6ff', 1.5, 0.56, 'PELA RESPIRAÇÃO'); S.st.scene.add(S.lbl84);
  S.xixi = dropIcon('#ffd84a', 'XIXI'); S.suor = dropIcon('#7fd4ff', 'SUOR'); S.vapor = dropIcon('#eef3ff', 'VAPOR', true);
  for (const o of [S.xixi, S.suor, S.vapor]) S.st.scene.add(o);
  S.barCome = progressBar('COMIDA', '#ff9a3c', 1.3); S.st.scene.add(S.barCome);
  S.barGasto = progressBar('GASTO', '#38e07b', 1.3); S.st.scene.add(S.barGasto);
  S.barEn = progressBar('GASTO DE ENERGIA', '#38e07b', 1.6); S.st.scene.add(S.barEn);
  S.icons = iconRow(); S.st.scene.add(S.icons);
  // academia
  S.k1000 = bigSign('× 1000', '#f6b730', 1.3, 0.5, 'ABDOMINAIS'); S.gym.scene.add(S.k1000);
  S.target = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 8, 48), glow('#ff4d5e', 2.4)); S.gym.scene.add(S.target);
  S.bigX = glowText('X', '#ff4d5e', 0.9, 0.9, 900); S.gym.scene.add(S.bigX);
  S.qm = glowText('?', '#f6b730', 0.8, 0.8, 900); S.gym.scene.add(S.qm);
  S.mitoSign = bigSign('MITO?', '#ff5a5a', 1.1, 0.46); S.beach.scene.add(S.mitoSign);
}

// ---------- personagens ----------
function place(P, scene, x, y, z, ry = 0, s = 1) { scene.add(P.root); P.root.position.set(x, y, z); P.root.rotation.set(0, ry, 0); P.root.scale.setScalar(s); P.invis(0); return P; }
const teoIn = (sc, x, y, z, ry, s) => { const T = place(S.teo, sc, x, y, z, ry, s); T.belly(1); return T; };
const pinoIn = (sc, x, y, z, ry, s) => place(S.pino, sc, x, y, z, ry, s);
function pinoTalk(t, e = {}) { const m = talk(t); S.pino.expr({ mouth: m > 0 ? 'open' : 'smile', mouthOpen: m * 0.75, mouthW: 0.9, brow: 0.3, blink: autoBlink(t, 2), ...e }); }
const pointPose = (k = 1, ex = {}) => ({ armR: { fwd: 1.3 * k, out: 0.5, bend: 0.25 }, armL: { fwd: 0.2, out: 0.15, bend: 0.6 }, turn: 0.25, ...ex });
// abdominal em pé: mãos atrás da cabeça, tronco e joelho alternando
const crunch = (t, sp = 1.6) => { const c = (1 - Math.cos(t * sp * Math.PI * 2)) / 2, side = Math.floor(t * sp) % 2 ? 1 : -1;
  return { armR: { fwd: 2.5, out: 0.9, bend: 2.4 }, armL: { fwd: 2.5, out: 0.9, bend: 2.4 }, lean: 0.35 * c, side: -side * 0.15 * c, legL: side > 0 ? { lift: 1.3 * c, knee: 1.6 * c } : {}, legR: side < 0 ? { lift: 1.3 * c, knee: 1.6 * c } : {}, nod: 0.15 * c }; };
function sweatOn(t, k = 1) { S.sweat.visible = k > 0; S.sweat.children.forEach((d) => { const u = (t * (0.9 + d.userData.d[2] * 0.6) + d.userData.d[1]) % 1; d.position.set(d.userData.d[0] * (0.17 + d.userData.d[2] * 0.04), 0.12 - u * 0.35, 0.12); d.scale.set(0.8, 1.3, 0.8).multiplyScalar(k * Math.min(1, (1 - u) * 3)); }); }

// ---------- planos ----------
const SHOTS = [];
function shot(start, f, cap = 'top') { SHOTS.push({ start, f, cap }); }

// ===== A — o plano do Téo
shot(0, (t, k) => { // A1: Téo no espelho, olhando a barriga
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.3, 0.25);
  T.pose({ armR: { fwd: 0.5, bend: 1.3, out: 0.1 }, armL: { fwd: 0.3, out: 0.25, bend: 0.5 }, nod: 0.35, bob: Math.sin(t * 2) * 0.005 });
  T.belly(1, Math.sin(t * 14) * pulse(t, 0.6, 0.4)); T.expr({ mouth: 'flat', brow: 0.2, browTilt: -0.2, look: [0, -0.6] });
  cam(k, { p: [0.5, 1.5, 3.0], l: [0, 1.25, 0.3], fov: 40, roll: 0.03 }, { p: [0.4, 1.45, 2.5], l: [0, 1.25, 0.3] }, { t, ease: easeOut });
  return { scene: G.scene };
});
shot(1.09, (t, k) => { // A2: close na barriga balançando
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.3, 0.1);
  T.pose({ armR: { fwd: 0.55, bend: 1.2, out: 0.05 }, armL: { fwd: 0.55, bend: 1.2, out: 0.05 }, nod: 0.25 }); T.belly(1.05, Math.sin(t * 16) * (0.6 + pulse(t, 1.7, 0.3)));
  T.expr({ mouth: 'frown', brow: 0.4, browTilt: -0.4, look: [0, -0.5] });
  cam(k, { p: [0.15, 1.15, 2.3], l: [0, 1.2, 0.3], fov: 40, roll: -0.05 }, { p: [0.1, 1.15, 2.0], l: [0, 1.2, 0.3], roll: -0.02 }, { t, shake: 0.004 });
  return { scene: G.scene, flash: flashAt(t, 1.68, 0.1, 0.25) };
});
shot(2.19, (t, k) => { // A3: sonhando com o verão na praia
  const B = S.beach, T = teoIn(B.scene, 0, 0, 0, 0.2);
  const fl = easeOut(prog(t, 2.3, 2.7)); T.pose({ armR: { fwd: 1.57 * fl, out: 1.45 * fl, bend: 2.0 * fl }, armL: { fwd: 1.57 * fl, out: 1.45 * fl, bend: 2.0 * fl }, bob: Math.sin(t * 3) * 0.01 });
  T.expr({ mouth: 'grin', brow: 0.5, browTilt: 0.3 });
  cam(k, { p: [0.5, 1.0, 3.6], l: [0, 1.25, 0], fov: 42, roll: 0.04 }, { p: [0.3, 1.1, 3.0], l: [0, 1.3, 0] }, { t });
  return { scene: B.scene, leak: 0.6, warm: 0.15, bloom: 0.5, flash: flashAt(t, 2.19, 0.15, 0.5) };
});
shot(3.31, (t, k) => { // A4: o plano — mil abdominais
  const G = S.gym, T = teoIn(G.scene, 0.35, 0, 0.3, -0.25);
  T.pose(crunch(t, 1.7)); T.expr({ mouth: 'grin', brow: 0.5, browTilt: 0.4 });
  pop(S.k1000, t, 3.75, 0.25, 0.6); S.k1000.position.set(-0.38, 1.72, 0.6); face2cam(S.k1000);
  cam(k, { p: [0.1, 1.4, 3.6], l: [0, 1.4, 0.3], fov: 42 }, { p: [0.15, 1.45, 3.2], l: [0, 1.45, 0.3], roll: -0.03 }, { t });
  return { scene: G.scene, flash: flashAt(t, 3.75, 0.12, 0.3) };
});
shot(5.47, (t, k) => { // A5: suando muito
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.4, 0.15);
  T.pose({ armR: { fwd: 2.2, out: 0.5, bend: 2.0 }, armL: { fwd: 0.2, out: 0.3, bend: 0.4 }, nod: -0.1, bob: Math.sin(t * 9) * 0.01 }); sweatOn(t, 1);
  T.expr({ mouth: 'open', mouthOpen: 0.5, brow: 0.6, browTilt: 0.2, blink: 0.3 });
  cam(k, { p: [0.3, 1.6, 1.9], l: [0, 1.55, 0.4], fov: 36, roll: 0.05 }, { p: [0.2, 1.62, 1.65], l: [0, 1.57, 0.4] }, { t, shake: 0.005 });
  return { scene: G.scene };
});
shot(6.48, (t, k) => { // A6: MOLEZA (close)
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.6, 0);
  T.pose({ armR: { fwd: 1.2, bend: 1.6, out: 0.2, yaw: -0.5 }, armL: { fwd: 0.1, out: 0.2 }, tilt: 0.12 });
  T.expr({ mouth: 'grin', brow: 0.5, browTilt: 0.2 });
  cam(k, { p: [0, 1.62, 2.15], l: [0, 1.58, 0.6], fov: 34, roll: 0.06 }, { p: [0, 1.64, 1.95], l: [0, 1.6, 0.6], roll: 0.03 }, { t, shake: 0.008 });
  return { scene: G.scene, flash: flashAt(t, 6.48, 0.1, 0.35), bloom: 0.5 };
});
shot(7.49, (t, k) => { // A7: foi o que ele pensou (dessaturado, câmera afastando)
  const G = S.gym, T = teoIn(G.scene, 0.2, 0, 0.3, -0.3);
  T.pose(crunch(7.49 + (t - 7.49) * 0.3, 1.7)); T.expr({ mouth: 'grin', brow: 0.5 });
  cam(k, { p: [0.4, 1.6, 3.2], l: [0, 1.3, 0.3], fov: 40 }, { p: [0.6, 1.9, 4.4], l: [0, 1.3, 0.3], roll: -0.04 }, { t });
  return { scene: G.scene, sat: 0.35, vig: 0.6 };
});

// ===== B — Professor Pino
shot(8.32, (t, k) => { // B1: Pino aparece
  const G = S.gym, P = pinoIn(G.scene, -0.2, 0, 0.6, 0.15);
  const ap = back(prog(t, 8.32, 8.6)); P.root.scale.setScalar(Math.max(0.01, ap));
  const w = Math.sin(t * 10); P.pose({ armR: { fwd: 0.3, bend: 0.9, out: 2.4 + w * 0.25 }, armL: { fwd: 0.2, out: 0.15, bend: 0.5 } }); pinoTalk(t, { brow: 0.5 });
  S.spark.userData.set(prog(t, 8.32, 9.2), [-0.2, 1.2, 0.6], 1.2); G.scene.add(S.spark);
  cam(k, { p: [0.1, 1.45, 3.6], l: [-0.2, 1.3, 0.6], fov: 40, roll: 0.04 }, { p: [0.0, 1.5, 3.1], l: [-0.2, 1.35, 0.6] }, { t });
  return { scene: G.scene, bloom: 0.5, flash: flashAt(t, 8.32, 0.15, 0.6) };
});
shot(9.96, (t, k) => { // B2: Pino aponta a barriga do Téo — e a câmera mergulha
  const G = S.gym, P = pinoIn(G.scene, -0.5, 0, 0.6, 0.6), T = teoIn(G.scene, 0.42, 0, 0.3, -0.3);
  P.pose(pointPose(1, { turn: 0.4 })); pinoTalk(t);
  T.pose({ armR: { fwd: 0.2, out: 0.3, bend: 0.3 }, armL: { fwd: 0.2, out: 0.3, bend: 0.3 } }); T.expr({ mouth: 'o', brow: 0.6, look: [-0.6, -0.2] }); T.belly(1, Math.sin(t * 12) * 0.4);
  const dive = ease(prog(t, 11.0, 12.15));
  const bp = [0.44, 1.0, 0.45];
  cam(k, { p: [0.0, 1.4, 3.9], l: [-0.05, 1.2, 0.4], fov: 42 }, { p: [0.0, 1.4, 3.5], l: [-0.05, 1.2, 0.4] }, { t });
  if (dive > 0) { camera.position.lerp(_v.set(bp[0], bp[1], bp[2] + 0.12), dive); camera.lookAt(bp[0], bp[1], bp[2] - 0.5); camera.fov = lerp(42, 70, dive); camera.updateProjectionMatrix(); }
  return { scene: G.scene, blur: dive * 0.8, flash: flashAt(t, 11.95, 0.2, 0.9) };
});

// ===== C — células de gordura
shot(12.15, (t, k) => { // C1: o tecido de gordura — Pino flutuando
  const F = S.fat, P = pinoIn(F.scene, 0.42, 0.35 + Math.sin(t * 2) * 0.03, 1.7, -0.4, 0.45); F.pad.position.set(0.42, 0.3 + Math.sin(t * 2) * 0.03, 1.7); F.pad.scale.setScalar(0.45);
  P.pose(pointPose(1, { turn: -0.2 })); pinoTalk(t);
  F.shrink(1, t); F.wobble(t, 0.4);
  cam(k, { p: [0.3, 2.0, 5.2], l: [0.1, 1.15, 0.4], fov: 44, roll: -0.04 }, { p: [0.15, 1.7, 4.4], l: [0.1, 1.15, 0.4] }, { t });
  return { scene: F.scene, flash: flashAt(t, 12.15, 0.25, 0.8), bloom: 0.5, tag: ['CÉLULAS DE GORDURA', '#ffc93a', 13.5] };
});
shot(14.74, (t, k) => { // C2: bexigas cheias de óleo (close na célula herói balançando)
  const F = S.fat; F.shrink(1, t); F.wobble(t, 1.2);
  cam(k, { p: [0.6, 1.6, 3.4], l: [0, 1.3, 0], fov: 40, roll: 0.05 }, { p: [0.35, 1.5, 2.9], l: [0, 1.3, 0] }, { t });
  return { scene: F.scene, bloom: 0.6, tag: ['= BEXIGA DE ÓLEO', '#ffc93a', 15.5] };
});
shot(16.93, (t, k) => { // C3: gasta mais do que come (estúdio, Téo correndo)
  const St = S.st, T = teoIn(St.scene, 0.8, 0, -0.5, -0.4);
  T.pose(walkPose(t * 2.4, 1.3)); T.expr({ mouth: 'open', mouthOpen: 0.4, brow: 0.5 });
  S.barCome.visible = true; S.barCome.position.set(-0.25, 2.0, -0.3); S.barCome.scale.setScalar(0.75); face2cam(S.barCome); S.barCome.userData.set(lerp(0, 0.45, easeOut(prog(t, 17.0, 17.7))));
  S.barGasto.visible = true; S.barGasto.position.set(-0.25, 1.55, -0.3); S.barGasto.scale.setScalar(0.75); face2cam(S.barGasto); S.barGasto.userData.set(lerp(0, 0.8, easeOut(prog(t, 18.1, 18.9))));
  cam(k, { p: [0.2, 1.6, 4.4], l: [0.15, 1.45, -0.4], fov: 44 }, { p: [0.2, 1.62, 4.0], l: [0.15, 1.5, -0.4], roll: 0.02 }, { t });
  return { scene: St.scene };
});
shot(19.52, (t, k) => { // C4: o sinal — abrir o estoque
  const F = S.fat; F.shrink(1, t); F.wobble(t, 0.5 + pulse(t, 21.9, 0.4)); F.signal(t, 20.1); F.glowHero(clamp(prog(t, 21.6, 22.2)));
  cam(k, { p: [-0.4, 1.9, 4.2], l: [0, 1.3, 0], fov: 42 }, { p: [-0.2, 1.6, 3.3], l: [0, 1.3, 0], roll: -0.04 }, { t });
  return { scene: F.scene, bloom: 0.6, flash: flashAt(t, 21.75, 0.15, 0.4), tag: ['ABRIR O ESTOQUE', '#5fe8ff', 21.75] };
});

// ===== D — a viagem da gordura
shot(22.32, (t, k) => { // D1: a enzima corta a gordura
  const F = S.fat; F.shrink(1, t); F.glowHero(0.6); F.scene.fog.near = 3.4; F.scene.fog.far = 6.0;
  S.tg.visible = true; S.tg.position.set(-0.5, 1.35, 1.6); S.tg.scale.setScalar(0.62); S.tg.rotation.set(0, 0.25, Math.sin(t) * 0.05); S.tg.userData.cut(prog(t, 23.25, 24.3), t);
  S.enz.visible = true; const ex = lerp(1.2, -0.25, easeOut(prog(t, 22.4, 23.2))); S.enz.position.set(ex, 1.55 + Math.sin(t * 3) * 0.04, 1.95); S.enz.rotation.y = -0.4; S.enz.userData.snip(t);
  S.enz.scale.setScalar(0.5);
  cam(k, { p: [0.15, 1.5, 5.2], l: [0.05, 1.35, 1.5], fov: 40 }, { p: [0.1, 1.45, 4.8], l: [0.05, 1.35, 1.5], roll: 0.04 }, { t, shake: pulse(t, 23.3, 0.2) * 0.01 });
  return { scene: F.scene, bloom: 0.5, tag: ['ENZIMA (LIPASE)', '#38e07b', 22.5] };
});
shot(24.78, (t, k) => { // D2: viajando pelo sangue
  const V = S.ves, z = -(t - 24.78) * 5; V.flow(t, z);
  cam(0, { p: [0.3 * Math.sin(t), -0.2 + 0.2 * Math.cos(t * 0.8), z], l: [0, 0, z - 6], fov: 60, roll: Math.sin(t * 0.7) * 0.1 }, { p: [0, 0, z], l: [0, 0, z - 6] }, { t });
  return { scene: V.scene, bloom: 0.55, flash: flashAt(t, 24.78, 0.2, 0.6), tag: ['PELO SANGUE', '#ff6b6b', 25.7] };
});
shot(27.24, (t, k) => { // D3: as mitocôndrias — Pino apresenta
  const M = S.mito, P = pinoIn(M.scene, 0.45, 0.05 + Math.sin(t * 2) * 0.03, 1.3, -0.4, 0.45); M.pad.position.set(0.45, 0.0 + Math.sin(t * 2) * 0.03, 1.3); M.pad.scale.setScalar(0.45);
  P.pose(pointPose(1, { turn: -0.3 })); pinoTalk(t); M.burn(0, t);
  M.mito.rotation.set(0, Math.sin(t * 0.5) * 0.2, 0.05);
  cam(k, { p: [-0.2, 1.9, 5.0], l: [0.1, 1.3, 0.2], fov: 44, roll: 0.04 }, { p: [-0.1, 1.7, 4.3], l: [0.1, 1.3, 0.2] }, { t });
  return { scene: M.scene, flash: flashAt(t, 27.24, 0.2, 0.6), tag: ['MITOCÔNDRIA', '#ff8a5c', 28.3] };
});
shot(29.83, (t, k) => { // D4: gordura + oxigênio = fogo
  const M = S.mito; M.mito.rotation.set(0, 0, 0.05);
  const ig = clamp(prog(t, 30.5, 30.9)); M.burn(0.2 + ig * 0.8, t);
  S.o2.userData.set(t, [-1.3, 2.1, 0.6], [1.3, -0.7, -0.2], 1.0, 0.9, 1); S.o2.visible = true;
  cam(k, { p: [0.3, 1.7, 3.9], l: [0, 1.5, -0.4], fov: 42 }, { p: [0.15, 1.6, 3.4], l: [0, 1.5, -0.4], roll: -0.04 }, { t, shake: ig * 0.006 });
  return { scene: M.scene, bloom: 0.6, flash: flashAt(t, 30.5, 0.12, 0.4), tag: ['+ OXIGÊNIO', '#ff6b6b', 30.55] };
});
shot(31.41, (t, k) => { // D5: sobra gás carbônico e água
  const M = S.mito; M.burn(1, t);
  S.out.userData.set(t, [0, 1.5, 0.0], [0.5, 1.0, 1.2], 1.0, 0.7, clamp(prog(t, 31.5, 32.2))); S.out.visible = true;
  cam(k, { p: [-0.2, 1.6, 4.0], l: [0.1, 1.8, -0.2], fov: 44 }, { p: [0.0, 1.7, 3.6], l: [0.15, 1.9, -0.2], roll: 0.03 }, { t });
  return { scene: M.scene, bloom: 0.6, tag: t < 33.35 ? ['GÁS CARBÔNICO (CO2)', '#cfd8ff', 32.5] : ['+ ÁGUA (H2O)', '#7fd4ff', 33.35] };
});

// ===== E — o susto: a gordura sai pela respiração
shot(34.13, (t, k) => { // E1: agora vem o susto
  const St = S.st, T = teoIn(St.scene, 0, 0, -0.4, 0);
  T.pose({ armR: { fwd: 0.4, out: 0.6, bend: 1.0 }, armL: { fwd: 0.4, out: 0.6, bend: 1.0 }, lean: -0.1 * pulse(t, 34.9, 0.3) });
  T.expr({ mouth: t > 34.9 ? 'scream' : 'o', brow: 0.9, eyeOpen: 1.2 });
  cam(k, { p: [0, 1.6, 2.4], l: [0, 1.55, -0.4], fov: 38, roll: -0.08 }, { p: [0, 1.6, 1.8], l: [0, 1.58, -0.4], roll: 0.06 }, { t, shake: pulse(t, 34.9, 0.4) * 0.03 });
  return { scene: St.scene, flash: flashAt(t, 34.9, 0.15, 0.7) };
});
shot(35.58, (t, k) => { // E2: 10 kg de gordura cai no estúdio
  const St = S.st, P = pinoIn(St.scene, 0.82, 0, -0.1, -0.5, 0.9);
  P.pose(pointPose(1, { turn: -0.3 })); pinoTalk(t);
  const d = easeOut(prog(t, 36.05, 36.4)); S.blk10.visible = true; S.blk10.position.set(-0.12, lerp(3.5, 0, d), -0.7); S.blk10.rotation.set(0, 0.2, 0); S.blk10.scale.set(1 + pulse(t, 36.42, 0.12) * 0.12, 1 - pulse(t, 36.42, 0.12) * 0.15, 1);
  cam(k, { p: [0.2, 1.3, 4.3], l: [0.15, 0.95, -0.5], fov: 44 }, { p: [0.2, 1.35, 3.9], l: [0.15, 1.0, -0.5], roll: 0.03 }, { t, shake: pulse(t, 36.42, 0.25) * 0.03 });
  return { scene: St.scene };
});
shot(37.87, (t, k) => { // E3: uns 8 saem pela respiração — o bloco vira nuvem de CO2
  const St = S.st; const m = easeOut(prog(t, 38.0, 39.6));
  S.blk10.visible = m < 0.98; S.blk10.position.set(-0.25, 0, -0.6); S.blk10.scale.set(1 - m * 0.95, 1 - m * 0.95, 1 - m * 0.95);
  S.blk16.visible = m > 0.3; S.blk16.position.set(0.55, 0, -0.4); S.blk16.scale.setScalar(easeOut(prog(t, 38.3, 38.8)));
  S.cloud.userData.set(t, [-0.25, 0.6, -0.6], [0, 1.0, 0.1], 1.6, 0.8, clamp(m * 2)); S.cloud.visible = true;
  pop(S.lbl84, t, 39.45, 0.25, 0.8); S.lbl84.position.set(-0.05, 2.2, -0.2); face2cam(S.lbl84);
  cam(k, { p: [0.1, 1.3, 4.6], l: [0.05, 1.2, -0.5], fov: 46 }, { p: [0.1, 1.45, 4.3], l: [0.05, 1.4, -0.5], roll: -0.03 }, { t });
  return { scene: St.scene, bloom: 0.5, flash: flashAt(t, 39.45, 0.12, 0.35) };
});
shot(40.61, (t, k) => { // E4: você literalmente expira a gordura (perfil do Téo soltando CO2)
  const St = S.st, T = teoIn(St.scene, -0.2, 0, -0.5, Math.PI / 2);
  const ex = clamp(prog(t, 41.8, 42.2)); T.pose({ armR: { fwd: 0.1, out: 0.2 }, armL: { fwd: 0.1, out: 0.2 }, lean: -0.05 + ex * 0.08, nod: 0.05 }); T.belly(1 - ex * 0.06);
  T.expr({ mouth: ex > 0 ? 'o' : 'smile', mouthOpen: 0.4, brow: 0.3, blink: ex > 0 ? 0.6 : 0 });
  St.scene.add(S.breath); S.breath.userData.set(t, headPt(T, 0, -0.07, 0.24), [1, 0.15, 0], 1.8, 1.1, ex);
  cam(k, { p: [0.0, 1.5, 3.2], l: [0.0, 1.45, -0.5], fov: 42 }, { p: [0.05, 1.52, 2.8], l: [0.05, 1.48, -0.5], roll: 0.03 }, { t });
  return { scene: St.scene, bloom: 0.5, tag: ['VOCÊ EXPIRA A GORDURA', '#dfe6ff', 42.0] };
});
shot(43.51, (t, k) => { // E5: o resto sai como água — xixi, suor e vapor
  const St = S.st;
  S.blk16.visible = true; S.blk16.position.set(0, 0, -0.9); S.blk16.scale.setScalar(Math.max(0.01, 1 - easeOut(prog(t, 44.4, 45.0))));
  pop(S.xixi, t, 45.03); S.xixi.position.set(-0.52, 1.6, -0.6); S.xixi.scale.multiplyScalar(0.7); face2cam(S.xixi);
  pop(S.suor, t, 45.81); S.suor.position.set(0, 1.95, -0.6); S.suor.scale.multiplyScalar(0.7); face2cam(S.suor);
  pop(S.vapor, t, 46.3); S.vapor.position.set(0.52, 1.6, -0.6); S.vapor.scale.multiplyScalar(0.7); face2cam(S.vapor);
  for (const [o, a] of [[S.xixi, 45.03], [S.suor, 45.81], [S.vapor, 46.3]]) if (t > a + 0.25) o.position.y += Math.sin(t * 3 + a) * 0.04;
  cam(k, { p: [0, 1.4, 4.0], l: [0, 1.35, -0.6], fov: 44 }, { p: [0, 1.5, 3.6], l: [0, 1.5, -0.6], roll: 0.02 }, { t });
  return { scene: St.scene };
});

// ===== F — então é só respirar rápido?
shot(47.54, (t, k) => { // F1: Téo ofegante
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.4, 0.1);
  const h = Math.sin(t * 22); T.pose({ armR: { fwd: 0.2, out: 0.4, bend: 0.4 }, armL: { fwd: 0.2, out: 0.4, bend: 0.4 }, lean: 0.05 + h * 0.03, nod: h * 0.04 }); T.belly(1 + h * 0.08);
  T.expr({ mouth: h > 0 ? 'open' : 'o', mouthOpen: 0.6, brow: 0.6, eyeOpen: 1.15 });
  G.scene.add(S.breath); S.breath.userData.set(t, headPt(T, 0, -0.07, 0.24), [0.9, 0.3, 0.4], 0.9, 3.0, 1);
  pop(S.qm, t, 48.4); S.qm.position.set(0.55, 2.05, 0.5); face2cam(S.qm);
  cam(k, { p: [0.3, 1.55, 2.2], l: [0, 1.5, 0.4], fov: 38, roll: 0.05 }, { p: [0.2, 1.57, 1.9], l: [0, 1.52, 0.4] }, { t, shake: 0.006 });
  return { scene: G.scene };
});
shot(49.37, (t, k) => { // F2: NÃO! — fica tonto
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.4, 0);
  const wob = Math.sin(t * 5) * 0.15 * clamp(prog(t, 49.7, 50.3)); T.pose({ armR: { fwd: 0.4, out: 0.9, bend: 0.3 }, armL: { fwd: 0.4, out: 0.9, bend: 0.3 }, side: wob, tilt: -wob * 1.4, bob: -Math.abs(wob) * 0.1 });
  T.expr({ mouth: 'flat', brow: 0.2, blink: 0.5, browTilt: -0.3 });
  G.scene.add(S.stars); S.stars.visible = t > 50.0; S.stars.userData.set(t, headPt(T, 0, 0.28, 0), 0.3);
  pop(S.bigX, t, 49.4, 0.2, 0.9); S.bigX.position.set(-0.55, 2.0, 0.6); face2cam(S.bigX); if (t > 50.0) S.bigX.visible = false;
  cam(k, { p: [0, 1.5, 2.6], l: [0, 1.5, 0.4], fov: 40, roll: Math.sin(t * 3) * 0.08 }, { p: [0, 1.55, 2.2], l: [0, 1.55, 0.4], roll: Math.sin(t * 3) * 0.08 }, { t });
  return { scene: G.scene, flash: flashAt(t, 49.4, 0.12, 0.5), tint: pulse(t, 49.45, 0.25) * 0.5, tintColor: '#ff3040', blur: t > 50.3 ? 0.2 + Math.sin(t * 4) * 0.1 : 0 };
});
shot(51.52, (t, k) => { // F3: quem manda é o gasto de energia
  const St = S.st, P = pinoIn(St.scene, 0.85, 0, -0.2, -0.45, 0.9);
  P.pose(pointPose(1, { turn: -0.35 })); pinoTalk(t);
  S.barEn.visible = true; S.barEn.position.set(0.05, 1.95, -0.4); S.barEn.scale.setScalar(0.55); face2cam(S.barEn); S.barEn.userData.set(easeOut(prog(t, 52.2, 53.4)) * 0.9);
  cam(k, { p: [0.2, 1.5, 4.0], l: [0.2, 1.5, -0.4], fov: 44 }, { p: [0.25, 1.55, 3.6], l: [0.2, 1.55, -0.4], roll: -0.02 }, { t });
  return { scene: St.scene, bloom: 0.45 };
});

// ===== G — agora piora
shot(53.83, (t, k) => { // G1: E AGORA PIORA
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.6, 0);
  T.pose({ armR: { fwd: 0.2, out: 0.3 }, armL: { fwd: 0.2, out: 0.3 }, nod: -0.05 }); T.expr({ mouth: 'frown', brow: 0.8, browTilt: 0.8, eyeOpen: 1.1 });
  cam(k, { p: [0, 1.55, 1.6], l: [0, 1.58, 0.6], fov: 36, roll: 0.1 }, { p: [0, 1.58, 1.95], l: [0, 1.6, 0.6], roll: 0.04 }, { t, shake: pulse(t, 53.9, 0.3) * 0.02 });
  return { scene: G.scene, tint: 0.25, tintColor: '#ff3040', flash: flashAt(t, 53.85, 0.12, 0.6), vig: 0.8 };
});
shot(54.78, (t, k) => { // G2: o suor é só água — e volta quando ele bebe
  const G = S.gym, T = teoIn(G.scene, 0.1, 0, 0.4, 0.2); sweatOn(t, t < 56.9 ? 1 : 0.3);
  const dr = easeOut(prog(t, 56.9, 57.4)); S.bottle.visible = true; S.bottle.userData.level(1 - prog(t, 57.3, 58.0) * 0.7);
  T.pose({ armR: { fwd: lerp(0.4, 2.35, dr), out: 0.25, bend: lerp(1.2, 1.9, dr) }, armL: { fwd: 0.2, out: 0.3, bend: 0.4 }, nod: -0.35 * dr, lean: -0.05 * dr });
  T.expr({ mouth: dr > 0.5 ? 'o' : 'open', mouthOpen: 0.4, brow: 0.5, blink: dr > 0.5 ? 0.8 : 0 });
  cam(k, { p: [0.6, 1.5, 2.4], l: [0, 1.45, 0.4], fov: 38 }, { p: [0.45, 1.52, 2.1], l: [0, 1.48, 0.4], roll: -0.03 }, { t });
  return { scene: G.scene, tag: ['SUOR = ÁGUA', '#7fd4ff', 55.75] };
});
shot(58.06, (t, k) => { // G3: e as mil abdominais? — alvo na barriga, X
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.3, -0.15);
  T.pose(crunch(t, 1.8)); T.expr({ mouth: 'grin', brow: 0.5, browTilt: 0.5 });
  T.root.updateMatrixWorld(true); const bw = T.spine.localToWorld(_v.set(0, 0.14, 0.26)).toArray();
  S.target.visible = t > 58.7; S.target.position.set(...bw); face2cam(S.target); S.target.scale.setScalar(1 + Math.sin(t * 8) * 0.08);
  pop(S.bigX, t, 59.5, 0.2, 1.0); S.bigX.position.set(bw[0], bw[1], bw[2] + 0.1); face2cam(S.bigX);
  cam(k, { p: [0.2, 1.3, 2.8], l: [0, 1.15, 0.3], fov: 40 }, { p: [0.15, 1.25, 2.4], l: [0, 1.12, 0.3], roll: 0.03 }, { t, shake: pulse(t, 59.5, 0.25) * 0.02 });
  return { scene: G.scene, flash: flashAt(t, 59.5, 0.1, 0.4) };
});
shot(61.09, (t, k) => { // G4: tira do corpo inteiro (pontos saindo de tudo)
  const St = S.st, T = teoIn(St.scene, 0, 0, -0.4, 0);
  T.pose({ armR: { fwd: 0.1, out: 0.9, bend: 0.2 }, armL: { fwd: 0.1, out: 0.9, bend: 0.2 }, legL: { out: 0.12 }, legR: { out: -0.12 } }); T.expr({ mouth: 'o', brow: 0.7, look: [0, -0.3] });
  S.dots.set(((t - 61.6) * 0.6) % 1 + (t > 61.6 ? 0.001 : -1), t);
  cam(k, { p: [0, 1.3, 3.8], l: [0, 1.15, -0.4], fov: 44 }, { p: [0, 1.25, 3.4], l: [0, 1.12, -0.4], roll: -0.02 }, { t });
  return { scene: St.scene, bloom: 0.6, tag: ['DO CORPO INTEIRO', '#ffb020', 62.4] };
});

// ===== H — as células não somem, só murcham
shot(64.11, (t, k) => { // H1: as células quase não somem (contador fixo)
  const F = S.fat, P = pinoIn(F.scene, -0.42, 0.05 + Math.sin(t * 2) * 0.03, 1.7, 0.4, 0.45); F.pad.position.set(-0.42, 0.0 + Math.sin(t * 2) * 0.03, 1.7); F.pad.scale.setScalar(0.45);
  P.pose({ armL: { fwd: 1.3, out: 0.5, bend: 0.25 }, armR: { fwd: 0.2, out: 0.15, bend: 0.6 }, turn: -0.25 }); pinoTalk(t);
  F.shrink(1, t); F.glowHero(0);
  cam(k, { p: [-0.2, 2.0, 5.2], l: [-0.1, 1.15, 0.4], fov: 44 }, { p: [-0.1, 1.7, 4.4], l: [-0.1, 1.15, 0.4], roll: 0.03 }, { t });
  return { scene: F.scene, flash: flashAt(t, 64.11, 0.2, 0.5), tag: ['QUASE NÃO SOMEM', '#ffc93a', 66.5] };
});
shot(67.91, (t, k) => { // H2: elas murcham como bexiga vazia
  const F = S.fat; F.glowHero(0); F.shrink(1 - easeOut(prog(t, 68.0, 69.6)), t);
  cam(k, { p: [0.8, 1.7, 3.6], l: [0, 1.3, 0], fov: 42, roll: -0.04 }, { p: [0.5, 1.5, 2.9], l: [0, 1.3, 0] }, { t });
  return { scene: F.scene, bloom: 0.5, tag: ['MURCHAM', '#ffc93a', 68.0] };
});
shot(70.19, (t, k) => { // H3: e enchem de novo se o hábito voltar
  const F = S.fat; F.shrink(easeOut(prog(t, 70.7, 71.6)), t);
  cam(k, { p: [0.5, 1.5, 2.9], l: [0, 1.3, 0], fov: 42 }, { p: [0.8, 1.9, 4.0], l: [0, 1.3, 0], roll: 0.04 }, { t, shake: pulse(t, 71.0, 0.4) * 0.01 });
  return { scene: F.scene, bloom: 0.55, tint: 0.18 * clamp(prog(t, 70.7, 71.3)), tintColor: '#ff3040', tag: ['O HÁBITO MANDA', '#ff6b6b', 72.25] };
});

// ===== I — o plano novo
shot(72.91, (t, k) => { // I1: plano novo — joinha
  const G = S.gym, T = teoIn(G.scene, 0, 0, 0.5, 0.15);
  T.pose({ armR: { fwd: 1.2, bend: 1.6, out: 0.2, yaw: -0.5 }, armL: { fwd: 0.1, out: 0.2 }, tilt: 0.08 }); T.expr({ mouth: 'grin', brow: 0.5, browTilt: 0.3 });
  cam(k, { p: [0.3, 1.5, 2.6], l: [0, 1.45, 0.5], fov: 38 }, { p: [0.2, 1.52, 2.25], l: [0, 1.48, 0.5], roll: -0.03 }, { t });
  return { scene: G.scene, leak: 0.35, note: NOTE };
});
shot(74.76, (t, k) => { // I2: comer, mexer, dormir
  const St = S.st, T = teoIn(St.scene, 0, 0, -0.2, 0);
  T.pose(walkPose(t * 1.6, 0.6)); T.expr({ mouth: 'smile', brow: 0.4 });
  S.icons.visible = true; S.icons.position.set(0, 2.15, 0.4); S.icons.scale.setScalar(0.45); S.icons.userData.set(t, [75.47, 74.76, 76.95]);
  cam(k, { p: [0, 1.5, 3.5], l: [0, 1.6, -0.2], fov: 44 }, { p: [0, 1.55, 3.1], l: [0, 1.65, -0.2], roll: 0.02 }, { t });
  return { scene: St.scene, note: NOTE };
});
shot(78.17, (t, k) => { // I3: não é tanquinho em uma semana (calendário + barriga diminuindo devagar)
  const St = S.st, T = teoIn(St.scene, 0.6, 0, -0.6, -0.35);
  T.pose({ armR: { fwd: 0.5, bend: 1.3 }, armL: { fwd: 0.2, out: 0.25, bend: 0.5 }, nod: 0.25 }); T.belly(1 - prog(t, 78.2, 79.8) * 0.15); T.expr({ mouth: 'smirk', brow: 0.3, look: [0, -0.5] });
  const d = (t - 78.17) * 4.4; St.cal.group.visible = true; St.cal.group.position.set(-0.2, 2.2, -0.9); St.cal.group.scale.setScalar(0.7); St.cal.set(Math.floor(d), d % 1);
  cam(k, { p: [0.15, 1.7, 4.4], l: [0.1, 1.6, -0.6], fov: 44 }, { p: [0.15, 1.72, 4.0], l: [0.1, 1.65, -0.6], roll: -0.02 }, { t });
  return { scene: St.scene, note: NOTE };
});
shot(79.87, (t, k) => { // I4: mas cada respiração conta (praia, pôr do sol)
  const B = S.beach, T = teoIn(B.scene, 0.1, 0, 0.2, Math.PI / 2 - 0.4); T.belly(0.8);
  const br = (1 - Math.cos((t - 79.87) * 2.2)) / 2; T.pose({ armR: { fwd: 0.1, out: 0.25 }, armL: { fwd: 0.1, out: 0.25 }, lean: -0.05 * br }); T.expr({ mouth: br > 0.5 ? 'o' : 'smile', brow: 0.3, blink: br > 0.5 ? 0.7 : 0 });
  B.scene.add(S.breath); S.breath.userData.set(t, headPt(T, 0, -0.07, 0.24), [1, 0.2, -0.2], 1.6, 1.0, br > 0.4 ? 1 : 0.3);
  cam(k, { p: [0.1, 1.4, 3.6], l: [0.05, 1.35, 0], fov: 42 }, { p: [0.12, 1.42, 3.3], l: [0.08, 1.4, 0], roll: 0.03 }, { t });
  return { scene: B.scene, leak: 0.6, warm: 0.2, bloom: 0.5 };
});

// ===== J — CTA
shot(81.69, (t, k) => { // J1: qual mito eu desmonto agora?
  const B = S.beach, P = pinoIn(B.scene, 0, 0, 0.6, 0);
  P.pose({ armR: { fwd: 0.9, out: 0.15, bend: 0.7 }, armL: { fwd: 0.9, out: 0.15, bend: 0.7 }, tilt: Math.sin(t * 2) * 0.05 }); pinoTalk(t, { brow: 0.6, browTilt: 0.3 });
  pop(S.mitoSign, t, 81.75); S.mitoSign.position.set(0.0, 1.05, 1.05); S.mitoSign.scale.multiplyScalar(0.8); S.mitoSign.rotation.z = Math.sin(t * 6) * 0.06; face2cam(S.mitoSign);
  cam(k, { p: [0, 1.45, 3.7], l: [0, 1.45, 0.6], fov: 40, roll: 0.04 }, { p: [0, 1.47, 3.3], l: [0, 1.47, 0.6], roll: -0.02 }, { t });
  return { scene: B.scene, leak: 0.4, flash: flashAt(t, 81.75, 0.1, 0.3) };
});
shot(84.08, (t, k) => { // J2: segue o canal — Pino e Téo acenando, grua
  const B = S.beach, P = pinoIn(B.scene, -0.45, 0, 0.6, 0.15), T = teoIn(B.scene, 0.5, 0, 0.4, -0.15); T.belly(0.8);
  const w = Math.sin(t * 10);
  P.pose({ armR: { fwd: 0.3, bend: 0.9, out: 2.4 + w * 0.25 }, armL: { fwd: 0.2, out: 0.15, bend: 0.5 } }); pinoTalk(t, { brow: 0.5 });
  T.pose({ armL: { fwd: 0.3, bend: 0.9, out: 2.4 - w * 0.25 }, armR: { fwd: 1.57, out: 1.45, bend: 2.0 } }); T.expr({ mouth: 'grin', brow: 0.5 });
  cam(prog(t, 84.08, 87.6), { p: [0, 1.4, 3.2], l: [0, 1.4, 0.5], fov: 42 }, { p: [0, 2.2, 5.2], l: [0, 2.0, -2.0], fov: 44 }, { t, ease: easeOut });
  return { scene: B.scene, leak: 0.45, warm: 0.12, fade: prog(t, 87.0, 87.6) };
});
shot(500, (t, k) => { // capa
  const G = S.gym, P = pinoIn(G.scene, -0.3, 0, 0.75, 0.6), T = teoIn(G.scene, 0.45, 0, 0.45, -0.3);
  P.pose({ armR: { fwd: 1.2, out: 0.9, bend: 0.2 }, armL: { fwd: 0.2, out: 0.2, bend: 0.6 } }); P.expr({ mouth: 'open', brow: 0.6, look: [0.6, 0.1] });
  T.pose({ armR: { fwd: 0.55, bend: 1.2, out: 0.05 }, armL: { fwd: 0.55, bend: 1.2, out: 0.05 }, nod: 0.25 }); T.belly(1.05); T.expr({ mouth: 'o', brow: 0.7, look: [0, -0.5] });
  G.scene.add(S.breath); S.breath.userData.set(3.2, headPt(T, 0.05, -0.07, 0.24), [0.9, 0.35, 0.3], 1.0, 1, 1);
  cam(0, { p: [0.15, 1.35, 3.7], l: [0.15, 1.75, 0.5], fov: 50 }, { p: [0.15, 1.35, 3.7], l: [0.15, 1.75, 0.5] }, { t });
  return { scene: G.scene, leak: 0.3, bloom: 0.5 };
});

for (let i = 0; i < SHOTS.length; i++) SHOTS[i].s = SHOTS[i].start, SHOTS[i].e = SHOTS[i + 1]?.start ?? 999;

// ---------- nota de rodapé e etiqueta ----------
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
  for (const P of [S.teo, S.pino]) { P.root.parent?.remove(P.root); P.root.rotation.set(0, 0, 0); P.root.scale.setScalar(1); P.muscle(1); P.belly(0); }
  S.sweat.visible = false; S.bottle.visible = false; S.dots.set(-1, t);
  for (const o of [S.spark, S.stars, S.breath]) { o.parent?.remove(o); o.visible = false; }
  for (const o of [S.tg, S.enz, S.o2, S.out, S.cloud, S.blk10, S.blk16, S.lbl84, S.xixi, S.suor, S.vapor, S.barCome, S.barGasto, S.barEn, S.icons, S.k1000, S.target, S.bigX, S.qm, S.mitoSign]) o.visible = false;
  for (const g of [S.st.cal.group, S.st.chart.group, S.st.bat.group, S.st.neuro.group, S.st.papers.group]) g.visible = false;
  const F = S.fat; F.scene.fog.near = 6; F.scene.fog.far = 18; F.pad.position.set(0, -50, 0); F.glowHero(0); F.signal(t, 999, 0); F.release(0, t); F.shrink(1, t); F.hero.scale.setScalar(1);
  S.mito.pad.position.set(0, -50, 0); S.mito.burn(0, t);
  BILL.length = 0; const fx = sh.f(t, k) ?? {};
  for (const o of BILL) o.quaternion.copy(camera.quaternion);
  frame(fx.scene, t, fx);
  const cap = CAPS.find((c) => t >= c.s && t < c.e);
  if (location.search.includes('nocap')) return;
  drawCaption(cap, t, fx.cap ?? sh.cap);
  drawNote(fx.note, t); if (fx.tag) drawTag(fx.tag, t);
}
