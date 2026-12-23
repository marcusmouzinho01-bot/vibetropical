// EP. 07 (3D) — "E se você ficasse invisível?" — planos sincronizados com a narração (ep07/legendas.json).
import { THREE, makePerson, walkPose, frame, cam, drawCaption, camera, clamp, lerp, prog, ease, easeOut, back, rnd, v3, toon, glow, ball, at, textTex, sign, dust } from './world.js';
import { lobby, hall, eyeLab, forest, kernels, popcornBucket, brainMesh } from './sets.js';

let S, CAPS = [];
const TEAL = '#2ee6c4';

// ---------- auxiliares ----------
const pulse = (t, a, d = 0.25) => Math.max(0, 1 - Math.abs(t - a) / d);
const flashAt = (t, a, d = 0.18, m = 0.7) => (t >= a && t < a + d ? (1 - (t - a) / d) * m : 0);
const blinkAt = (t, list) => list.reduce((m, a) => Math.max(m, pulse(t, a, 0.07)), 0);
function sparkles(n = 70) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const b = ball(0.012 + rnd(i) * 0.013, glow(i % 3 ? '#9ffcee' : '#ffffff', 2.4), 6); b.userData.d = [rnd(i + 1) - 0.5, rnd(i + 2), rnd(i + 3) - 0.5, rnd(i + 4)]; g.add(b); }
  g.userData.set = (k, center, spread = 1) => { g.visible = k > 0 && k < 1; g.children.forEach((b) => { const d = b.userData.d; const r = easeOut(k) * spread * (0.6 + d[3]); b.position.set(center[0] + d[0] * r * 1.6, center[1] + (d[1] - 0.3) * r * 1.8 + k * 0.3, center[2] + d[2] * r * 1.6); b.scale.setScalar(Math.max(0.01, 1 - k)); }); };
  return g;
}
function badge(text, color = '#f6b730', w = 1.4, h = 0.5, sub) {
  const lines = sub ? [{ t: text, size: 170, y: 120, color }, { t: sub, size: 70, y: 235, color: '#fff' }] : [{ t: text, size: 190, color }];
  const m = sign(w, h, textTex(lines, { w: 1024, h: sub ? 300 : 360, draw: (g, c) => { g.fillStyle = 'rgba(12,16,45,0.88)'; const r = 60; g.beginPath(); g.roundRect(8, 8, c.width - 16, c.height - 16, r); g.fill(); g.strokeStyle = color; g.lineWidth = 14; g.stroke(); } }), { basic: true });
  m.material.depthTest = false; m.renderOrder = 10; return m;
}
const stepY = (z) => { const r = Math.round((z + 4.5) / 1.15); return r < 0 ? 0 : Math.min(6, r) * 0.28; };

// ---------- montagem ----------
export async function init() {
  CAPS = await (await fetch('/ep07/legendas.json')).json();
  S = { lobby: lobby(), hall: hall(), eye: eyeLab(), forest: forest() };
  S.teo = makePerson({ skin: '#c98a5a', shirt: '#f5b82e', pants: '#1f8f86', hair: '#2b1a12', sole: '#e05a47' });
  // vazio escuro (cegueira)
  const v = new THREE.Scene(); v.background = new THREE.Color('#03040a');
  v.add(new THREE.HemisphereLight('#3050a0', '#000', 0.4)); { const kl = new THREE.DirectionalLight('#ffffff', 2.2); kl.position.set(1, 3, 4); v.add(kl); } dust(v, 160, [6, 4, 6], '#5a7cff', [0, 1.6, 0]);
  S.void = v;
  S.spark = sparkles(); S.lobby.scene.add(S.spark);
  S.spark2 = sparkles(50); S.void.add(S.spark2);
  S.pop = kernels(70); S.lobby.scene.add(S.pop);
  S.pop2 = kernels(40); S.lobby.scene.add(S.pop2);
  S.flyBucket = popcornBucket(); S.lobby.scene.add(S.flyBucket); S.flyBucket.visible = false;
  // lâmpada da ideia
  const idea = new THREE.Group(); const bulb = ball(0.09, glow('#fff3a0', 5), 16); idea.add(bulb);
  for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 6), glow('#fff3a0', 4)); const a = i / 8 * Math.PI * 2; r.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0); r.rotation.z = a - Math.PI / 2; idea.add(r); }
  S.idea = idea;
  // placares / selos
  S.b10 = badge('00:10', '#ff5a5a', 1.6, 0.56); S.hall.scene.add(S.b10);
  S.b90 = badge('90%', '#ff4d5e', 1.0, 0.36, 'DO SANGUE NO FÍGADO'); S.forest.scene.add(S.b90);
  S.b3x = badge('3×', '#9cff7a', 0.7, 0.3, 'MAIS TRANSPARENTE'); S.forest.scene.add(S.b3x);
  S.qmark = sign(1.2, 1.2, textTex([{ t: '?', size: 900, color: '#f6b730', glow: true }], { w: 1024, h: 1024 }), { basic: true, toneMapped: false }); S.qmark.material.color.setScalar(1.4);
  S.lobby.scene.add(S.qmark); S.qmark.visible = false;
}

// ---------- estado do Téo ----------
function teoIn(scene, x, y, z, ry = 0) { const T = S.teo; scene.add(T.root); T.root.position.set(x, y, z); T.root.rotation.set(0, ry, 0); T.root.scale.setScalar(1); T.eyeBalls.visible = false; T.invis(0); return T; }

// ---------- planos ----------
// cada plano: [início, fim, posição da legenda, função(t, k, lt) → fx]
const SHOTS = [];
const shot = (s, e, cap, f) => SHOTS.push({ s, e, cap, f });

// A — o poder (close heroico, olhos brilhando)
shot(0, 1.24, 'top', (t, k) => {
  const L = S.lobby, T = teoIn(L.scene, 0, 0, 1);
  T.pose({ nod: -0.05, armL: { fwd: 0.15, out: 0.2 }, armR: { fwd: 0.15, out: 0.2 }, bob: Math.sin(t * 2) * 0.005 });
  T.expr({ mouth: 'grin', brow: 0.4, browTilt: 0.5, glow: t > 0.45, look: [0, -0.1], blink: blinkAt(t, [0.3]) });
  S.spark.userData.set(prog(t, 0.55, 1.6), [0, 1.62, 0.9], 0.9);
  cam(k, { p: [0.2, 1.35, 3.4], l: [0, 1.5, 1], fov: 32, roll: -0.04 }, { p: [0.12, 1.42, 2.75], l: [0, 1.56, 1], roll: 0.02 }, { t, ease: easeOut });
  return { flash: flashAt(t, 0.45, 0.2, 0.35), bloom: 0.4 };
});
// B — "ficar invisível": pisca transparente
shot(1.24, 2.48, 'top', (t, k) => {
  const L = S.lobby, T = teoIn(L.scene, 0, 0, 1);
  T.pose({ armL: { fwd: 0.5, bend: 1.4, out: 0.3 }, armR: { fwd: 0.2, out: 0.25 }, side: 0.05, turn: 0.15 });
  T.expr({ mouth: 'smirk', brow: 0.3, browTilt: 0.3, look: [-0.4, 0] });
  const flick = prog(t, 1.5, 1.75) * (1 - prog(t, 2.05, 2.4));
  T.invis(flick * 0.9, t, flick);
  S.spark.userData.set(prog(t, 1.55, 2.4), [0, 1.2, 1], 1.1);
  cam(k, { p: [-1.6, 1.0, 4.4], l: [0, 1.0, 0.8], fov: 36, roll: 0.05 }, { p: [-1.2, 1.05, 3.9], l: [0, 1.05, 0.8], roll: 0.02 }, { t });
  return { tint: flick * 0.35, flash: flashAt(t, 1.56, 0.15, 0.3) };
});
// C — o cinema (plano geral, Téo de costas)
shot(2.48, 3.32, 'top', (t, k) => {
  const L = S.lobby, T = teoIn(L.scene, -0.6, 0, 3.2, Math.PI);
  T.pose({ armL: { fwd: 0.05 }, armR: { fwd: 0.05 }, turn: 0.1 });
  cam(k, { p: [-1.3, 0.7, 6.2], l: [0, 3.4, -6], fov: 42, roll: -0.04 }, { p: [-1.0, 0.8, 5.6], l: [0, 3.5, -6], roll: -0.02 }, { t });
  return { leak: 0.4 };
});
// D — entrar sem pagar: porta da sala e preço
shot(3.32, 4.08, 'top', (t, k) => {
  const L = S.lobby; teoIn(L.scene, 30, 0, 30);
  cam(k, { p: [4.6, 1.5, -0.6], l: [7.2, 2.3, -6.7], fov: 42, roll: 0.04 }, { p: [5.2, 1.6, -1.6], l: [7.2, 2.4, -6.7], roll: 0.02 }, { t });
  return {};
});
shot(4.08, 5.14, 'bot', (t, k) => {
  const L = S.lobby, T = teoIn(L.scene, -1.75, 0, -2.05, 0.75);
  T.pose({ armL: { fwd: 0.9, bend: 1.6, out: 0.1 }, armR: { fwd: 0.9, bend: 1.6, out: 0.1 }, twist: Math.sin(t * 18) * 0.05, turn: -0.3 });
  T.expr({ mouth: 'smirk', brow: 0.2, browTilt: 0.6, look: [0.6, -0.1] });
  cam(k, { p: [-0.2, 1.55, -0.6], l: [-1.9, 1.75, -2.6], fov: 38 }, { p: [-0.45, 1.5, -0.95], l: [-1.9, 1.75, -2.6] }, { t });
  return {};
});
// E — moleza (contra-plongée)
shot(5.14, 5.8, 'bot', (t, k) => {
  const L = S.lobby, T = teoIn(L.scene, 0, 0, 1);
  T.pose({ armL: { fwd: 0.4, bend: 1.9, out: -0.1 }, armR: { fwd: 0.4, bend: 1.9, out: -0.1 }, nod: -0.12, lean: -0.05 });
  T.expr({ mouth: 'smirk', brow: 0.6, browTilt: 0.2, look: [0, -0.4] });
  cam(k, { p: [0.4, 0.7, 3.1], l: [0, 1.5, 1], fov: 38, roll: 0.08 }, { p: [0.35, 0.75, 2.8], l: [0, 1.52, 1], roll: 0.06 }, { t });
  return {};
});
// F — foi o que ele pensou (pose confiante, mãos na cintura)
shot(5.8, 6.84, 'top', (t, k) => {
  const L = S.lobby, T = teoIn(L.scene, -2.6, 0, -1.4, 0.35);
  T.pose({ armL: { fwd: -0.2, bend: 1.9, out: 0.55 }, armR: { fwd: -0.2, bend: 1.9, out: 0.55 }, tilt: 0.12, lean: -0.04 });
  T.expr({ mouth: 'grin', brow: 0.4, browTilt: 0.4, look: [0.2, 0], blink: blinkAt(t, [6.3]) });
  cam(k, { p: [-0.6, 1.3, 1.6], l: [-2.6, 1.15, -1.4], fov: 38 }, { p: [-0.9, 1.25, 1.2], l: [-2.6, 1.2, -1.4] }, { t });
  return {};
});
// G — sumiu na frente da bilheteria
shot(6.84, 8.58, 'top', (t, k) => {
  const L = S.lobby, T = teoIn(L.scene, -3.6, 0, -2.1, Math.PI);
  T.pose({ armL: { fwd: 0.05 }, armR: { fwd: 0.05 } });
  const v = prog(t, 7.0, 7.7);
  T.invis(v, t, v > 0 && v < 1 ? 1 : 0.2, v < 1 ? Math.min(1, v * 2.2) : lerp(1, 0.14, prog(t, 7.7, 8.1)));
  S.spark.userData.set(prog(t, 7.05, 8.1), [-3.6, 1.1, -2.1], 1.2);
  const c = L.clerk; c.expr({ mouth: t > 7.75 ? 'o' : 'smile', brow: t > 7.75 ? 0.8 : 0, look: [0, -0.2], blink: blinkAt(t, [7.9, 8.15]), eyeScale: t > 7.75 ? 1.2 : 1 });
  cam(k, { p: [-1.3, 1.4, 0.3], l: [-3.6, 1.55, -2.8], fov: 40, roll: 0.03 }, { p: [-1.6, 1.45, -0.1], l: [-3.6, 1.6, -2.8] }, { t });
  return { tint: v * (1 - v) * 1.4, flash: flashAt(t, 7.35, 0.15, 0.4) };
});
// H — e tudo ficou preto (visão do Téo apagando)
shot(8.58, 10.12, 'mid', (t, k) => {
  const L = S.lobby; L.clerk.expr({ mouth: 'o', brow: 0.8, eyeScale: 1.2, look: [0, 0] }); teoIn(L.scene, 30, 0, 30);
  cam(k, { p: [-3.6, 1.62, -2.0], l: [-3.6, 1.7, -4.0], fov: 46 }, { p: [-3.6, 1.6, -2.2], l: [-3.4, 1.5, -4.0], roll: 0.05 }, { t, shake: 0.008 });
  const f = prog(t, 8.9, 9.35);
  return { fade: f, vig: 0.42 + f * 0.6, blur: f * 30, sat: 1 - f * 0.6 };
});
// I — o Téo ficou cego (escuro, só o contorno)
shot(10.12, 11.54, 'bot', (t, k) => {
  const T = teoIn(S.void, 0, 0, 0, 0.2);
  T.invis(1, t, 0.15, 0.55); T.glass.uniforms.uC.value.set('#7fb6ff');
  const g = Math.sin(t * 3);
  T.pose({ armL: { fwd: 1.3 + g * 0.15, bend: 0.3, out: 0.15 }, armR: { fwd: 1.2 - g * 0.15, bend: 0.3, out: 0.15 }, turn: g * 0.4, lean: 0.08 });
  cam(k, { p: [1.2, 1.3, 3.2], l: [0, 1.2, 0], fov: 38 }, { p: [0.8, 1.35, 2.7], l: [0, 1.25, 0] }, { t });
  return { tint: 0.3, tintColor: '#5f8bff', vig: 0.7, fade: 1 - prog(t, 10.12, 10.4) };
});
// --------- olho ---------
function eyeState(t, o) {
  const E = S.eye;
  const lensX = -0.68, focus = v3(0.93, 0, 0), src = -3.2;
  const inK = prog(t, o.rayIn ?? 999, (o.rayIn ?? 999) + 0.7);
  const glassR = o.retinaGlass ?? 0, glassL = o.lensGlass ?? 0;
  E.retinaM.opacity = 1 - glassR * 0.88; E.retinaGlass.material.uniforms.uK.value = glassR;
  E.lensM.opacity = 0.85 - glassL * 0.8; E.lensGlass.material.uniforms.uK.value = glassL;
  E.rays.forEach((r, i) => {
    const y0 = r.userData.y0;
    const pA = v3(src, y0, 0), pL = v3(lensX, y0, 0);
    // depois da lente: converge no foco (lente normal) ou segue reto (lente invisível)
    const pEnd = glassL > 0.5 ? v3(0.93 * Math.sqrt(1 - y0 * y0) , y0, 0) : focus.clone();
    const total = inK * 2;
    const seg = (a, b, kk, m) => { const d = b.clone().sub(a); const len = d.length() * kk; m.visible = kk > 0.01; if (!m.visible) return; m.scale.set(1, len, 1); m.position.copy(a).addScaledVector(d.normalize(), len / 2); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d); };
    seg(pA, pL, clamp(total), r);
    const out = E.raysOut[i];
    const k2 = clamp(total - 1);
    seg(pL, pEnd, k2, out);
    // atravessa a retina invisível
    if (!out.userData.tail) { out.userData.tail = new THREE.Mesh(out.geometry, out.material); E.eye.add(out.userData.tail); }
    const tail = out.userData.tail; const pass = prog(t, o.passFrom ?? 999, (o.passFrom ?? 999) + 0.6);
    const dir = pEnd.clone().sub(pL).normalize();
    seg(pEnd, pEnd.clone().addScaledVector(dir, 2.6), pass, tail);
  });
  const hit = inK >= 1 ? 1 : 0;
  E.spot.visible = hit && glassL < 0.5 && glassR < 0.5; E.spot.position.set(0.93, 0, 0); E.spot.scale.setScalar(1 + 0.3 * Math.sin(t * 14));
  // sinal pelo nervo
  const sk = prog(t, o.signal ?? 999, (o.signal ?? 999) + 0.8);
  E.pulse.visible = sk > 0 && sk < 1; if (E.pulse.visible) E.pulse.position.copy(E.nerveCurve.getPointAt(sk));
  const lit = o.brainLit ? prog(t, o.brainLit, o.brainLit + 0.3) : 0;
  E.brain.material.emissive = E.brain.material.emissive ?? new THREE.Color(); E.brain.material.emissive.set('#ff4f9a').multiplyScalar(lit * 0.6 * (0.8 + 0.2 * Math.sin(t * 10)));
  E.brain.material.color.set(o.brainDim ? '#7a5f8a' : '#ff9fbd');
  for (const [k, l] of Object.entries(E.labels)) l.visible = false;
  for (const [k, when, pos] of o.labels ?? []) { const l = E.labels[k]; const a = prog(t, when, when + 0.15); if (a > 0) { l.visible = true; l.position.set(...pos); l.scale.setScalar(back(a)); l.quaternion.copy(camera.quaternion); } }
  E.bulb.scale.setScalar(1 + 0.08 * Math.sin(t * 9));
}
shot(11.54, 13.94, 'top', (t, k) => {
  eyeState(t, { rayIn: 12.55 });
  cam(k, { p: [-0.9, 0.6, 8.6], l: [-0.9, 0.5, 0], fov: 42, roll: -0.03 }, { p: [-0.6, 0.5, 7.6], l: [-0.6, 0.4, 0], roll: 0 }, { t });
  return { bloom: 0.5, vig: 0.5 };
});
shot(13.94, 16.44, 'top', (t, k) => {
  eyeState(t, { rayIn: 0, labels: [['retina', 14.6, [0.55, -1.05, 0.4]]] });
  S.eye.retinaM.color.set('#ff6f7d').lerp(new THREE.Color('#ffd0d6'), 0.5 * pulse(t, 15.0, 0.4) + 0.5 * pulse(t, 15.9, 0.3));
  cam(k, { p: [0.1, 0.0, 5.4], l: [0.3, -0.1, 0], fov: 40 }, { p: [0.5, -0.1, 3.9], l: [0.65, -0.25, -0.2], roll: 0.04 }, { t });
  return { bloom: 0.5, vig: 0.5 };
});
shot(16.44, 18.88, 'top', (t, k) => {
  eyeState(t, { rayIn: 0, signal: 17.4, brainLit: 18.15, labels: [['cerebro', 18.2, [-0.25, 2.5, 0.3]]] });
  S.eye.retinaM.color.set('#ff6f7d').lerp(new THREE.Color('#ffe08a'), pulse(t, 17.1, 0.5));
  cam(k, { p: [0.5, 0.2, 5.2], l: [0.6, 0.1, 0], fov: 42 }, { p: [0.6, 1.3, 6.6], l: [0.7, 1.2, -0.3], roll: -0.03 }, { t });
  return { bloom: 0.6, vig: 0.5 };
});
shot(18.88, 21.0, 'top', (t, k) => {
  const g = prog(t, 20.05, 20.6);
  eyeState(t, { rayIn: 0, retinaGlass: g, labels: [['retina', 19.2, [0.55, -1.05, 0.4]]] });
  S.eye.retinaM.color.set('#ff6f7d');
  cam(k, { p: [0.7, -0.1, 4.4], l: [0.6, -0.15, -0.2], fov: 40 }, { p: [0.6, -0.1, 3.8], l: [0.6, -0.15, -0.2], roll: 0.03 }, { t });
  return { bloom: 0.55, vig: 0.5, tint: pulse(t, 20.3, 0.4) * 0.45, flash: flashAt(t, 20.1, 0.15, 0.3) };
});
shot(21.0, 23.9, 'top', (t, k) => {
  eyeState(t, { rayIn: 0, retinaGlass: 1, passFrom: 21.2, brainDim: true, labels: [['nada', 22.4, [-0.2, 2.5, 0.3]]] });
  cam(k, { p: [0.9, 0.7, 7.4], l: [1.0, 0.6, 0], fov: 44 }, { p: [1.3, 0.8, 7.0], l: [1.3, 0.7, -0.2] }, { t });
  return { bloom: 0.6, vig: 0.5, tint: 0.15 };
});
// O — agora piora
shot(23.9, 24.8, 'bot', (t, k) => {
  const T = teoIn(S.void, 0, 0, 0, -0.2);
  T.invis(1, t, 0.2, 0.6); T.glass.uniforms.uC.value.set('#7fb6ff');
  T.pose({ armL: { fwd: 0.6, bend: 2.2, out: 0.05 }, armR: { fwd: 0.6, bend: 2.2, out: 0.05 }, nod: 0.15 });
  cam(k, { p: [0.25, 1.45, 2.5], l: [0, 1.45, 0], fov: 34, roll: 0.06 }, { p: [0.15, 1.5, 2.1], l: [0, 1.5, 0], roll: 0.03 }, { t, shake: 0.006 });
  return { tint: 0.35, tintColor: '#5f8bff', vig: 0.7, flash: flashAt(t, 23.9, 0.12, 0.25) };
});
shot(24.8, 28.34, 'top', (t, k) => {
  const g = prog(t, 25.9, 26.6);
  eyeState(t, { rayIn: 0, retinaGlass: 0, lensGlass: g, labels: [['lente', 25.0, [-0.7, -0.75, 0.4]]] });
  // depois de ficar invisível, os raios não convergem mais
  cam(k, { p: [-0.7, -0.1, 3.9], l: [-0.6, -0.2, 0], fov: 40, roll: -0.03 }, { p: [-0.1, 0.0, 5.4], l: [0.0, -0.1, 0] }, { t });
  return { bloom: 0.55, vig: 0.5, tint: pulse(t, 26.3, 0.4) * 0.4, flash: flashAt(t, 26.0, 0.15, 0.25) };
});
// Q — sem foco, sem imagem (visão borrada)
shot(28.34, 30.3, 'mid', (t, k) => {
  const L = S.lobby; teoIn(L.scene, 30, 0, 30);
  cam(k, { p: [-0.5, 1.6, 1.8], l: [2, 1.4, -4], fov: 50, roll: 0.06 }, { p: [0.4, 1.55, 1.2], l: [4, 1.2, -4], roll: -0.08 }, { t, shake: 0.012 });
  const b = lerp(18, 46, prog(t, 28.34, 29.6));
  return { blur: b, sat: lerp(0.9, 0.5, prog(t, 29.4, 30)), vig: 0.6, ca: 0.008 };
});
// R — bateu na catraca
shot(30.3, 31.68, 'top', (t, k) => {
  const L = S.lobby, T = teoIn(L.scene, 1.2, 0, -0.35, Math.PI);
  const hit = prog(t, 30.88, 30.95);
  T.invis(1, t, 0.3, 0.2 + pulse(t, 30.92, 0.3) * 0.6);
  const fold = pulse(t, 31.05, 0.45);
  T.root.position.z = lerp(-0.1, -0.5, prog(t, 30.3, 30.9)) + fold * 0.15;
  T.pose({ ...walkPose(t * 1.3, 1 - hit), hipX: fold * 0.6, lean: fold * 0.7, armL: { fwd: 0.9 * fold, bend: 1.2 }, armR: { fwd: 0.9 * fold, bend: 1.2 } });
  L.arms.rotation.z = -easeOut(prog(t, 30.9, 31.5)) * Math.PI * 2 / 3 * 1.0 + Math.sin(t * 40) * 0.05 * pulse(t, 31.0, 0.4);
  cam(k, { p: [3.2, 1.3, 1.6], l: [1.2, 0.9, -0.9], fov: 38 }, { p: [2.9, 1.2, 1.2], l: [1.2, 0.95, -0.9] }, { t, shake: 0.004 + pulse(t, 30.95, 0.25) * 0.05 });
  return { flash: flashAt(t, 30.9, 0.1, 0.35) };
});
// S — derrubou a pipoca
shot(31.68, 32.86, 'top', (t, k) => {
  const L = S.lobby; teoIn(L.scene, 30, 0, 30);
  const b = L.bucket; const tip = easeOut(prog(t, 31.95, 32.25));
  b.visible = true; b.rotation.z = tip * 1.7; b.position.set(0.6 + tip * 0.25, 1.25, 0.15);
  const pk = Math.max(0, t - 32.0);
  S.pop.visible = pk > 0; S.pop.userData.set(pk * 0.9, [4.4 + 0.85, 1.55, -4.2 + 0.15], 0);
  cam(k, { p: [6.6, 1.9, -0.6], l: [5.0, 1.25, -4.1], fov: 40 }, { p: [6.3, 1.8, -1.0], l: [5.0, 1.2, -4.1] }, { t, shake: 0.004 + pulse(t, 32.05, 0.2) * 0.03 });
  return {};
});
// T — pra quem tava olhando (reação)
shot(32.86, 33.86, 'bot', (t, k) => {
  const L = S.lobby; const p = L.queue[3]; p.root.rotation.y = Math.PI * 0.35;
  p.expr({ mouth: t > 33.25 ? 'open' : 'flat', eyeScale: t > 33.25 ? 1.25 : 1, brow: t > 33.25 ? 0.9 : 0, look: [0.6, 0], blink: blinkAt(t, [33.1]) });
  p.pose({ nod: -0.05, lean: -0.08 * prog(t, 33.2, 33.4) });
  const hp = p.root.position;
  cam(k, { p: [hp.x + 0.9, 1.6, hp.z + 0.9], l: [hp.x, 1.55, hp.z], fov: 32 }, { p: [hp.x + 0.75, 1.6, hp.z + 0.72], l: [hp.x, 1.57, hp.z] }, { t });
  return {};
});
// U — a pipoca saiu voando sozinha
shot(33.86, 35.46, 'top', (t, k) => {
  const L = S.lobby; teoIn(L.scene, 30, 0, 30); L.bucket.visible = false;
  const fb = S.flyBucket; fb.visible = true; const u = prog(t, 33.86, 35.46);
  fb.position.set(lerp(3.6, -1.2, u), 1.05 + Math.abs(Math.sin(u * 14)) * 0.06, lerp(-2.4, 0.6, u)); fb.rotation.set(Math.sin(u * 14) * 0.08, u * 0.6, Math.sin(u * 7) * 0.12);
  S.pop2.visible = true; S.pop2.userData.set(((t - 33.86) % 0.9) * 0.6, [fb.position.x, fb.position.y + 0.45, fb.position.z], 0);
  L.queue.forEach((p, i) => { p.root.rotation.y = Math.atan2(fb.position.x - p.root.position.x, fb.position.z - p.root.position.z); p.expr({ mouth: i % 2 ? 'o' : 'open', eyeScale: 1.25, brow: 0.9, look: [0, 0] }); });
  cam(0, { p: [fb.position.x + 1.6, 1.25, fb.position.z + 2.0], l: [fb.position.x, 1.15, fb.position.z], fov: 38, roll: 0.03 }, { p: [fb.position.x + 1.6, 1.25, fb.position.z + 2.0], l: [fb.position.x, 1.15, fb.position.z] }, { t });
  return {};
});
// V — teve uma ideia
shot(35.46, 36.7, 'top', (t, k) => {
  S.flyBucket.visible = false; S.pop2.visible = false;
  const T = teoIn(S.void, 0, 0, 0, 0.1);
  T.invis(1, t, 0.15, 0.55); T.glass.uniforms.uC.value.set(TEAL);
  T.pose({ armR: { fwd: 1.4, bend: 2.0, out: 0.1 }, nod: -0.1 });
  S.void.add(S.idea); const a = back(prog(t, 35.95, 36.2)); S.idea.visible = a > 0; S.idea.scale.setScalar(Math.max(0.01, a) * 0.8); S.idea.position.set(0, 2.25, 0.05); S.idea.quaternion.copy(camera.quaternion);
  cam(k, { p: [0.3, 1.6, 3.0], l: [0, 1.75, 0], fov: 36 }, { p: [0.2, 1.65, 2.6], l: [0, 1.8, 0] }, { t });
  return { bloom: 0.45, flash: flashAt(t, 35.97, 0.12, 0.3) };
});
// W — deixar visível só os olhos
shot(36.7, 38.54, 'top', (t, k) => {
  S.idea.visible = false;
  const T = teoIn(S.void, 0, 0, 0, 0);
  T.invis(1, t, 0.15, lerp(0.55, 0.12, prog(t, 37.4, 37.8))); T.glass.uniforms.uC.value.set(TEAL);
  T.pose({ nod: -0.03 });
  const pop = prog(t, 37.5, 37.75); T.eyeBalls.visible = pop > 0; T.eyeBalls.scale.setScalar(Math.max(0.01, back(pop)));
  T.eyeBalls.children.forEach((e) => (e.rotation.y = Math.sin(t * 3) * 0.3));
  S.spark2.userData.set(prog(t, 37.5, 38.3), [0, 1.75, 0.2], 0.5);
  cam(k, { p: [0, 1.62, 2.6], l: [0, 1.62, 0], fov: 32 }, { p: [0, 1.66, 1.8], l: [0, 1.66, 0] }, { t });
  return { flash: flashAt(t, 37.5, 0.12, 0.45), bloom: 0.45 };
});
// X — agora enxerga (entra na sala)
shot(38.54, 39.66, 'top', (t, k) => {
  const H = S.hall; H.scene.add(S.teo.root); S.teo.root.position.set(30, 0, 30);
  cam(k, { p: [0, stepY(3.3) + 1.62, 3.6], l: [0, 2.6, -8], fov: 52 }, { p: [0, stepY(3.0) + 1.6, 3.1], l: [0, 2.5, -8] }, { t });
  return { blur: lerp(24, 0, easeOut(prog(t, 38.54, 38.9))), flash: flashAt(t, 38.54, 0.2, 0.4), bloom: 0.45 };
});
// --------- sala ---------
function hallPeople(t, o = {}) {
  const H = S.hall;
  H.people.forEach((p, i) => {
    const [x, y, z] = p.home; p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.y = Math.PI;
    const scared = o.scared ? prog(t, o.scared + rnd(i) * 0.4, o.scared + 0.2 + rnd(i) * 0.4) : 0;
    const run = o.run ? prog(t, o.run + rnd(i + 5) * 0.5, o.run + 1.2 + rnd(i + 5) * 0.5) : 0;
    if (run > 0) {
      const dir = x > 0 ? 1 : -1;
      p.root.position.set(x + dir * run * 7, y + 0.42 * Math.min(1, run * 4), z + run * 2);
      p.root.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      p.pose({ ...walkPose(t * 2.6 + i * 0.3, 1.3), armL: { fwd: 2.6, bend: 0.4, out: 0.3 }, armR: { fwd: 2.6, bend: 0.4, out: 0.3 } });
      p.expr({ mouth: 'scream', eyeScale: 1.3, brow: 1, look: [0, 0] });
      p.root.visible = run < 0.98;
    } else {
      const lookBack = o.turn ? prog(t, o.turn + rnd(i) * 0.3, o.turn + 0.25 + rnd(i) * 0.3) : 0;
      p.pose({ legL: { lift: 1.45, knee: 1.5 }, legR: { lift: 1.45, knee: 1.5 }, armL: { fwd: lerp(0.4, 2.4, scared), bend: lerp(0.9, 0.5, scared), out: 0.2 + scared * 0.3 }, armR: { fwd: lerp(0.4, 2.4, scared), bend: lerp(0.9, 0.5, scared), out: 0.2 + scared * 0.3 },
        lean: lerp(-0.08, -0.25, scared), turn: lookBack * (x > 0 ? 2.2 : -2.2), twist: lookBack * (x > 0 ? 0.5 : -0.5) });
      p.expr(scared > 0.3 ? { mouth: 'scream', eyeScale: 1.3, brow: 1, look: [0, 0] } : { mouth: 'smile', look: [0, -0.2], blink: blinkAt(t, [40 + rnd(i) * 3]) });
    }
  });
}
function floatingEyes(t, z) {
  const H = S.hall, T = S.teo; H.scene.add(T.root);
  T.root.position.set(0, stepY(z), z); T.root.rotation.y = Math.PI; T.invis(1, t, 0, 0.06); T.glass.uniforms.uC.value.set(TEAL);
  T.eyeBalls.visible = true; T.eyeBalls.scale.setScalar(1);
  T.pose({ ...walkPose(t * 0.9, 0.8) });
  T.eyeBalls.children.forEach((e, i) => { e.rotation.y = Math.sin(t * 2 + i) * 0.4; });
}
shot(39.66, 41.22, 'top', (t, k) => {
  hallPeople(t); floatingEyes(t, lerp(2.6, 0.9, prog(t, 39.66, 41.22)));
  cam(k, { p: [0.3, 2.3, -7.0], l: [0, 1.7, 2], fov: 62, roll: 0.03 }, { p: [0.2, 2.25, -6.4], l: [0, 1.7, 1.5], roll: 0 }, { t });
  return { bloom: 0.5, vig: 0.55 };
});
shot(41.22, 43.52, 'top', (t, k) => {
  hallPeople(t, { turn: 41.3, scared: 41.75 }); floatingEyes(t, lerp(0.9, -0.4, prog(t, 41.22, 43.52)));
  cam(k, { p: [-0.4, 1.9, -5.6], l: [2.2, 1.2, -1.4], fov: 40 }, { p: [-0.3, 1.85, -5.2], l: [2.4, 1.15, -1.2], roll: -0.04 }, { t, shake: 0.006 });
  return { bloom: 0.5, vig: 0.55, flash: flashAt(t, 41.8, 0.1, 0.2) };
});
shot(43.52, 44.74, 'top', (t, k) => {
  hallPeople(t, { run: 43.55 }); floatingEyes(t, -0.4);
  cam(k, { p: [0, 3.2, -7.8], l: [0, 1.2, 1], fov: 56 }, { p: [0, 3.0, -7.3], l: [0, 1.2, 1] }, { t, shake: 0.008 });
  return { bloom: 0.5, vig: 0.5 };
});
shot(44.74, 45.94, 'top', (t, k) => {
  S.hall.people.forEach((p) => (p.root.visible = false)); floatingEyes(t, -0.4); S.teo.root.position.x = 30;
  const b = S.b10; b.visible = true; const a = back(prog(t, 44.85, 45.05)); b.scale.setScalar(Math.max(0.01, a));
  b.position.set(0, 3.1, -1.2); b.quaternion.copy(camera.quaternion);
  cam(k, { p: [0, 3.0, -7.6], l: [0, 1.5, 1], fov: 54 }, { p: [0, 3.2, -7.0], l: [0, 1.6, 1] }, { t });
  return { bloom: 0.5, vig: 0.5 };
});
// AC — ninguém conseguiu: Téo visível sozinho na sala vazia
shot(45.94, 48.72, 'top', (t, k) => {
  S.b10.visible = false; S.hall.people.forEach((p) => (p.root.visible = false));
  const H = S.hall, T = teoIn(H.scene, 1.25, stepY(0.1) - 0.42, 0.1, Math.PI);
  const shrug = pulse(t, 47.9, 0.5);
  T.pose({ legL: { lift: 1.45, knee: 1.5 }, legR: { lift: 1.45, knee: 1.5 }, armL: { fwd: 0.4 + shrug * 0.6, bend: 0.9 + shrug * 0.8, out: 0.25 + shrug * 0.5 }, armR: { fwd: 0.4 + shrug * 0.6, bend: 0.9 + shrug * 0.8, out: 0.25 + shrug * 0.5 }, lean: -0.1, tilt: shrug * 0.15 });
  T.expr({ mouth: t > 47.5 ? 'frown' : 'flat', brow: 0.2, browTilt: -0.5, look: [0, 0], blink: blinkAt(t, [46.7, 48.3]) });
  cam(k, { p: [0.1, 2.5, -2.8], l: [1.25, 1.7, 0.1], fov: 40 }, { p: [0.2, 2.35, -2.2], l: [1.25, 1.75, 0.1] }, { t });
  return { bloom: 0.5, vig: 0.55 };
});
// --------- rã-de-vidro ---------
function frogSet(t, k, eyesOpen = 1) {
  const F = S.forest; F.frog.set(t, k); F.frog.blink(1 - eyesOpen);
  F.frog.root.rotation.y = -0.25; F.frog.body.scale.y = 0.5 + 0.015 * Math.sin(t * 2.2);
}
shot(48.72, 50.4, 'top', (t, k) => {
  frogSet(t, 0); S.b90.visible = false; S.b3x.visible = false;
  cam(k, { p: [0.8, 5.5, 4.4], l: [0.1, 0.3, -0.6], fov: 40, roll: -0.08 }, { p: [1.7, 1.4, 3.1], l: [0.05, 0.1, -0.55], roll: 0 }, { t, ease: easeOut });
  return { bloom: 0.45, flash: flashAt(t, 48.72, 0.25, 0.5), vig: 0.5 };
});
shot(50.4, 52.66, 'top', (t, k) => {
  const sleep = prog(t, 50.45, 50.75); frogSet(t, 0.55 * prog(t, 51.2, 52.66), 1 - sleep);
  cam(k, { p: [-2.6, 0.55, -0.2], l: [0.05, 0.05, -0.55], fov: 34 }, { p: [-2.3, 0.5, -0.35], l: [0.05, 0.0, -0.55] }, { t });
  return { bloom: 0.45, vig: 0.5 };
});
shot(52.66, 55.2, 'top', (t, k) => {
  frogSet(t, lerp(0.55, 1, prog(t, 52.66, 54.6)), 0);
  const b = S.b90; const a = back(prog(t, 54.2, 54.45)); b.visible = a > 0; b.scale.setScalar(Math.max(0.01, a)); b.position.set(0.1, 1.05, -0.4); b.quaternion.copy(camera.quaternion);
  cam(k, { p: [-1.8, 0.4, -0.5], l: [0.05, -0.05, -0.62], fov: 32 }, { p: [-1.5, 0.35, -0.55], l: [0.05, -0.05, -0.62], roll: 0.04 }, { t });
  return { bloom: 0.45, vig: 0.5 };
});
shot(55.2, 57.44, 'top', (t, k) => {
  S.b90.visible = false;
  const F = S.forest; frogSet(t, 1, 0);
  const tr = prog(t, 55.6, 56.8); F.frog.skinM.opacity = lerp(0.26, 0.12, tr);
  const b = S.b3x; const a = back(prog(t, 55.62, 55.85)); b.visible = a > 0; b.scale.setScalar(Math.max(0.01, a)); b.position.set(0.05, 1.1, -0.5); b.quaternion.copy(camera.quaternion);
  const ang = lerp(-1.9, -1.1, k);
  cam(0, { p: [Math.sin(ang) * 2.6 + 0.05, 1.0, Math.cos(ang) * 2.6 - 0.6], l: [0.05, 0.05, -0.6], fov: 36 }, { p: [Math.sin(ang) * 2.6 + 0.05, 1.0, Math.cos(ang) * 2.6 - 0.6], l: [0.05, 0.05, -0.6] }, { t });
  return { bloom: 0.75, vig: 0.5, tint: pulse(t, 56.6, 0.4) * 0.25, tintColor: '#7dffb0', flash: flashAt(t, 56.6, 0.12, 0.25) };
});
shot(57.44, 59.86, 'top', (t, k) => {
  S.b3x.visible = false;
  const open = prog(t, 59.2, 59.5); frogSet(t, 1, open); S.forest.frog.skinM.opacity = 0.12;
  cam(k, { p: [-1.4, 0.7, 2.4], l: [0.05, 0.15, -0.4], fov: 34 }, { p: [-0.5, 0.6, 1.6], l: [0.0, 0.25, 0.0] }, { t });
  return { bloom: 0.45, vig: 0.5 };
});
shot(59.86, 60.64, 'bot', (t, k) => {
  frogSet(t, 1, 1 - blinkAt(t, [60.3])); S.forest.frog.skinM.opacity = 0.12;
  cam(k, { p: [-0.1, 0.4, 1.55], l: [-0.05, 0.28, 0.0], fov: 30 }, { p: [-0.1, 0.38, 1.35], l: [-0.05, 0.28, 0.0] }, { t });
  return { bloom: 0.45, vig: 0.55, flash: flashAt(t, 59.86, 0.12, 0.25) };
});
// AJ — pra ver, você precisa ser visto
shot(60.64, 63.54, 'bot', (t, k) => {
  const L = S.lobby; L.bucket.visible = true; L.bucket.rotation.z = 0; L.bucket.position.set(0.6, 1.25, 0.15); S.pop.visible = false;
  const T = teoIn(L.scene, 0, 0, 1, 0);
  T.pose({ nod: -0.04 });
  const look = prog(t, 62.3, 62.6);
  T.expr({ mouth: t > 62.6 ? 'smile' : 'flat', brow: 0.1, look: [lerp(-0.6, 0, look), lerp(-0.1, 0, look)], blink: blinkAt(t, [61.4]) });
  cam(k, { p: [0.05, 1.67, 2.3], l: [0, 1.67, 1], fov: 30 }, { p: [0.02, 1.68, 1.58], l: [0, 1.68, 1], roll: 0 }, { t, shake: 0.002 });
  return { leak: 0.45, warm: 0.07, vig: 0.55 };
});
// AK — e aí?
shot(63.54, 65.8, 'top', (t, k) => {
  const L = S.lobby, T = teoIn(L.scene, 0.3, 0, 0.6, -0.15);
  T.pose({ armL: { fwd: -0.2, bend: 1.9, out: 0.55 }, armR: { fwd: 0.3, bend: 0.3, out: 0.25 }, tilt: 0.12, side: -0.04 });
  T.expr({ mouth: 'smirk', brow: 0.5, browTilt: 0.2, browArch: 1, look: [0, 0], blink: blinkAt(t, [64.2]) });
  const fl = prog(t, 64.85, 65.05) * (1 - prog(t, 65.3, 65.6));
  T.invis(fl * 0.85, t, fl);
  S.spark.userData.set(prog(t, 64.85, 65.7), [0.3, 1.2, 0.6], 1);
  cam(k, { p: [0.9, 1.25, 3.4], l: [0.3, 1.15, 0.6], fov: 36 }, { p: [0.7, 1.3, 2.9], l: [0.3, 1.2, 0.6] }, { t });
  return { tint: fl * 0.35 };
});
// AL — segue o canal (grua com o banner)
shot(65.8, 67.74, 'top', (t, k) => {
  const L = S.lobby, T = teoIn(L.scene, 0.2, 0, -1.4, 0);
  const wave = Math.sin(t * 10);
  T.pose({ armR: { fwd: 0.2, bend: 0.8, out: 2.5 + wave * 0.2 }, armL: { fwd: 0.05, out: 0.15 } });
  T.expr({ mouth: 'grin', brow: 0.4, look: [0, -0.1] });
  cam(k, { p: [0.2, 1.0, 3.2], l: [0.2, 1.5, -1.4], fov: 44 }, { p: [0.2, 2.6, 4.6], l: [0.2, 3.4, -6.7], fov: 42 }, { t });
  return { leak: 0.35 };
});
// AM — qual poder o Téo testa agora?
shot(67.74, 99, 'top', (t, k) => {
  const L = S.lobby, T = teoIn(L.scene, 0, 0, 0.6, 0);
  T.pose({ armR: { fwd: 1.5, bend: 2.3, out: 0.1 }, armL: { fwd: 0.4, bend: 1.8, out: 0.2 }, tilt: -0.1, nod: -0.06 });
  T.expr({ mouth: 'flat', brow: 0.5, browTilt: -0.2, browArch: 1, look: [0.5, -0.5], blink: blinkAt(t, [69.0, 70.6]) });
  const q = S.qmark; const a = back(prog(t, 68.0, 68.3)); q.visible = a > 0; q.scale.setScalar(Math.max(0.01, a) * (1 + 0.04 * Math.sin(t * 5))); q.position.set(0.55, 2.35, 0.6); q.quaternion.copy(camera.quaternion);
  cam(prog(t, 67.74, 71.5), { p: [0.3, 1.4, 2.4], l: [0.1, 1.55, 0.6], fov: 38 }, { p: [0.5, 1.6, 4.6], l: [0.2, 1.6, 0.6], fov: 40 }, { t, ease: easeOut });
  return { fade: prog(t, 70.9, 71.5), leak: 0.35 };
});

// ---------- quadro ----------
export function renderAt(t) {
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) ?? SHOTS[SHOTS.length - 1];
  const k = prog(t, sh.s, sh.e);
  // reset de estados compartilhados
  S.teo.glass.uniforms.uC.value.set('#9ffcee'); S.teo.eyeBalls.visible = false; S.spark.visible = false; S.spark2.visible = false;
  S.pop.visible = false; S.pop2.visible = false; S.flyBucket.visible = false; S.qmark.visible = false; S.idea.visible = false;
  S.lobby.bucket.visible = true; S.lobby.bucket.rotation.z = 0; S.lobby.bucket.position.set(0.6, 1.25, 0.15);
  S.b10.visible = false; S.b90.visible = false; S.b3x.visible = false;
  const fx = sh.f(t, k) ?? {};
  const scene = S.teo.root.parent ?? S.lobby.scene;
  // a cena do plano é a que contém a câmera-alvo: escolhida pela ordem do roteiro
  frame(sh.sceneOverride ?? pickScene(t), t, fx);
  const cap = CAPS.find((c) => t >= c.s && t < c.e);
  drawCaption(cap, t, sh.cap);
}
function pickScene(t) {
  if (t < 10.12) return S.lobby.scene;
  if (t < 11.54) return S.void;
  if (t < 23.9) return S.eye.scene;
  if (t < 24.8) return S.void;
  if (t < 28.34) return S.eye.scene;
  if (t < 35.46) return S.lobby.scene;
  if (t < 38.54) return S.void;
  if (t < 48.72) return S.hall.scene;
  if (t < 60.64) return S.forest.scene;
  return S.lobby.scene;
}
