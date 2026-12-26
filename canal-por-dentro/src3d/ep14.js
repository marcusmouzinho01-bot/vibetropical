// EP. 14 (3D) — "O que tem dentro da privada?" — versão 3D do EP. 03, com o Professor Pino encolhido num patinho, o Téo, o cocozinho e o fedor.
import { THREE, makePerson, frame, cam, drawCaption, capCanvas, camera, clamp, lerp, prog, ease, easeOut, back, rnd, v3, toon, glow, ball, box, cyl, at, sign, textTex, W, H } from './world.js';
import { studio, glowText } from './gym.js';
import { mini } from './remedio.js';
import { duck, poo, stink, bucket, drops, banheiro, corte, funil, canal, REST as NIVEL } from './privada.js';

let S, D, CAPS = [], WORDS = []; const PI = Math.PI, END = 60.2;
const pulse = (t, a, d = 0.25) => Math.max(0, 1 - Math.abs(t - a) / d);
const flashAt = (t, a, d = 0.18, m = 0.5) => (t >= a && t < a + d ? (1 - (t - a) / d) * m : 0);
const autoBlink = (t, seed = 0) => { const p = (((t + seed * 1.7) % 3.1) + 3.1) % 3.1; return p < 0.12 ? 1 - Math.abs(p - 0.06) / 0.06 : 0; };
function talk(t) { const w = WORDS.find((x) => t >= x.s && t < x.e + 0.04); if (!w) return 0; const u = (t - w.s) / Math.max(0.08, w.e - w.s); return 0.35 + 0.65 * Math.abs(Math.sin(u * PI * Math.max(1, Math.round((w.e - w.s) / 0.16)))); }
const pop = (o, t, a, s = 1, d = 0.25) => { const k = back(prog(t, a, a + d)); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k) * s); };
const BILL = [];

export async function init() {
  CAPS = await (await fetch('/ep14/legendas.json')).json(); WORDS = await (await fetch('/ep14/palavras-brutas.json')).json();
  S = { st: studio(), cut: corte(), ban: banheiro(), fun: funil() };
  for (const o of S.st.scene.children) if (Math.abs(o.position.x + 3.6) < 0.01 && Math.abs(o.position.z + 5.9) < 0.01) o.visible = false;
  S.teo = makePerson({ skin: '#c98a5a', shirt: '#3a7be0', pants: '#e9e4da', hair: '#2b1a12', sole: '#e05a47' });
  S.pino = makePerson({ skin: '#c98a5c', shirt: '#f5b82e', coat: '#e9e4da', pants: '#2f3550', shoe: '#5a3a28', sole: '#3a2418', hoodie: false, bald: true, puffs: '#e3e6ee', glasses: '#0f766e', mustache: true, pencil: true, headR: 0.225, tie: '#ef5a4c' });
  S.duck = duck(); S.poo = poo(); S.st1 = [stink(), stink('#a8e04a'), stink('#7cc63a')]; S.bk = bucket(); S.dr = drops(460); S.dm = [0, 1, 2, 3, 4].map(() => mini('#7be86a'));
  S.roll = new THREE.Group(); const rc = cyl(0.2, 0.2, 0.36, toon('#e4e8ee')); const rh = cyl(0.08, 0.08, 0.37, toon('#a8825a')); rc.rotation.z = rh.rotation.z = PI / 2; const rs = box(0.35, 0.4, 0.015, toon('#e4e8ee'), 0); rs.position.set(0, -0.2, 0.195); S.roll.add(rc, rh, rs);
  S.q = glowText('?', '#f6b730', 0.7, 0.7, 900); S.q2 = [0, 1, 2, 3].map((i) => glowText('?', i % 2 ? '#7dff7a' : '#f6b730', 0.34, 0.34, 900));
  S.line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => canal(i / 39 * 0.5))), 90, 0.03, 10), glow('#ffd23a', 1.6)); S.line.position.z = 0.42;
  S.laser = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.6), new THREE.MeshBasicMaterial({ color: '#3dff5a', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
  S.gun = new THREE.Group(); const gb = cyl(0.05, 0.05, 0.3, toon('#3a4258')); gb.rotation.z = PI / 2; const gl = ball(0.05, glow('#5aff6a', 2)); gl.position.x = 0.16; S.gun.add(gb, gl);
  S.ruler = sign(0.3, 1.62, textTex([], { w: 240, h: 1296, draw: (g) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 240, 1296); g.fillStyle = '#1a1430'; g.textAlign = 'left'; g.textBaseline = 'middle'; for (let i = 0; i <= 15; i++) { const y = 1248 - i * 80; g.fillRect(0, y - 4, i % 5 ? 50 : 100, 8); if (i % 5 === 0) { g.font = '900 66px "Roboto Condensed"'; g.fillText(['0', '0,5', '1 m', '1,5'][i / 5], 112, y); } } } }), { basic: true, color: 0xc0c0c0 });
  S.x = new THREE.Group(); for (const a of [-1, 1]) { const b = box(0.12, 0.8, 0.08, glow('#ff3a3a', 1.1), 0.03); b.rotation.z = a * PI / 4; S.x.add(b); }
  S.smoke = new THREE.Group(); for (let i = 0; i < 16; i++) S.smoke.add(ball(0.12, toon('#e8fbff', { transparent: true, opacity: 0.9 }), 12));
  S.cup = new THREE.Group(); const jc = cyl(0.4, 0.33, 0.8, toon('#ff8a2a')); jc.position.y = 0.44; const gls = cyl(0.46, 0.37, 1.2, toon('#cfeeff', { transparent: true, opacity: 0.28 })); gls.position.y = 0.62; gls.castShadow = false; const sc = new THREE.CatmullRomCurve3([v3(-0.05, 0.12, 0), v3(0.05, 0.9, 0), v3(0.14, 1.55, 0), v3(0.32, 1.78, 0), v3(0.62, 1.6, 0), v3(0.7, 0.9, 0.05), v3(0.72, 0.35, 0.05)], false, 'centripetal'); S.cup.add(jc, gls, new THREE.Mesh(new THREE.TubeGeometry(sc, 70, 0.06, 14), toon('#ff5a78')));
  S.cupd = []; for (let i = 0; i < 9; i++) { const b = ball(0.06, toon('#ff8a2a'), 12); S.cup.add(b); S.cupd.push(b); }
  S.fall = new THREE.Group(); for (let i = 0; i < 60; i++) S.fall.add(ball(0.09 + rnd(i) * 0.06, toon(i % 3 ? '#3fa8f4' : '#a8e4ff'), 10));
  S.props = [S.duck, S.poo, ...S.st1, S.bk, S.dr, ...S.dm, S.roll, S.q, ...S.q2, S.line, S.laser, S.gun, S.ruler, S.x, S.smoke, S.cup, S.fall];
}

// ---------- auxiliares ----------
function place(P, sc, x, y, z, ry = 0, s = 1) { sc.add(P.root); P.root.position.set(x, y, z); P.root.rotation.set(0, ry, 0); P.root.scale.setScalar(s); P.invis(0); return P; }
const pinoIn = (sc, x, y, z, ry, s) => place(S.pino, sc, x, y, z, ry, s), teoIn = (sc, x, y, z, ry, s) => place(S.teo, sc, x, y, z, ry, s);
const pinoTalk = (t, e = {}) => { const m = talk(t); S.pino.expr({ mouth: m > 0 ? 'open' : 'smile', mouthOpen: m * 0.75, mouthW: 0.9, brow: 0.3, blink: autoBlink(t, 2), ...e }); };
const wave = (t) => ({ fwd: 0.3, bend: 0.7, out: 2.45 + Math.sin(t * 10) * 0.25 }), REST = { fwd: 0.3, out: 0.3, bend: 0.8 }, POINT = { fwd: 1.4, out: 0.8, bend: 0.15 }, HEAD = { fwd: 1.5, out: 0.95, bend: 2.15 };
const put = (o, sc, x, y, z, ry = 0, s = 1) => { sc.add(o); o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(s); return o; };
const puff = (sc, t, t0, x, y, z, s = 1) => { const u = (t - t0) / 0.7; sc.add(S.smoke); S.smoke.visible = u > 0 && u < 1; S.smoke.children.forEach((b, i) => { const a = i * 2.4; b.position.set(x + Math.cos(a) * u * 0.7 * s, y + Math.sin(a) * u * 0.6 * s, z + rnd(i) * 0.2); b.scale.setScalar(Math.max(0.01, (1 - u) * (1 + rnd(i)) * s)); }); };
const SHOTS = []; const shot = (start, f) => SHOTS.push({ start, f });

// Pino sentado no patinho
const barco = (sc, t, x, y, z, ry, s, pose = {}, rz = 0) => { put(S.duck, sc, x, y, z, ry, s); S.duck.rotation.z = rz; S.duck.userData.head.rotation.z = Math.sin(t * 6) * 0.1; const P = pinoIn(sc, x, y - 0.42 * s, z, ry, s * 0.95); P.root.rotation.z = rz; P.pose({ legL: { lift: 1.55, knee: 1.5 }, legR: { lift: 1.55, knee: 1.5 }, armL: REST, armR: REST, ...pose }); return P; };
const FLY = (t) => ({ armL: { fwd: 0.3, out: 2.2 + Math.sin(t * 12) * 0.3, bend: 0.3 }, armR: { fwd: 0.3, out: 2.2 + Math.cos(t * 12) * 0.3, bend: 0.3 } });
const pooIn = (sc, x, y, z, ry, s, e) => { put(S.poo, sc, x, y, z, ry, s); S.poo.userData.set(e); };
const ride = (o, u, z = 0.42, dy = 0) => { const p = canal(u); o.position.set(p.x, p.y + dy, z); };
const cut = (t, e) => { S.cut.set(t, e); return S.cut.scene; };

// ===== A — gancho: redemoinho (o fim do vídeo emenda aqui)
const hook = (w) => {
  const F = S.fun, k = w < 1.66 ? 0.85 : lerp(0.85, 1.25, prog(w, 1.66, 2.3)); F.set(w + 20, k); const r = w < 1.5 ? 1.55 : lerp(1.55, 0.75, ease(prog(w, 1.5, 2.6))), a = 1.35 + Math.sin(w * 1.1) * 0.5 - Math.max(0, w - 1.5) * 1.6, x = Math.cos(a) * r, z = Math.sin(a) * r;
  barco(F.scene, w, x, F.y(r, k) - 0.02, z, 0.25 + Math.sin(w * 3) * 0.25, 0.95, FLY(w), Math.sin(w * 4) * 0.12); pinoTalk(w < 0 ? w + END : w, { brow: 0.9, mouth: 'open', mouthOpen: 0.45 + talk(w < 0 ? w + END : w) * 0.4 });
  const pa = a + 2.5, pr = r * 1.12; pooIn(F.scene, Math.cos(pa) * pr, F.y(pr, k) - 0.12, Math.sin(pa) * pr, 0.1, 1.0, { mouth: 0.9, brow: 1, eye: 1.12, armL: 2.5 + Math.sin(w * 15) * 0.3, armR: 2.5 + Math.cos(w * 15) * 0.3, look: [0, -0.6] }); const qa = a + 4.3, qr = r * 1.25; put(S.roll, F.scene, Math.cos(qa) * qr, F.y(qr, k) + 0.12, Math.sin(qa) * qr, w * 2, 1.4); S.roll.rotation.z = w * 3;
  const c = (w + 1.44) / 4.1; cam(0, { p: [lerp(0.6, -0.5, c), lerp(6.2, 5.2, c), lerp(5.4, 4.4, c)], l: [0, 0.95, 0.25], fov: 42, roll: lerp(-0.12, 0.14, c) }, { p: [0, 1, 4], l: [0, 1, 0] }, { t: w, shake: 0.012 }); return { scene: F.scene };
};
shot(0, (t) => ({ ...hook(t), flash: flashAt(t, 1.66, 0.12, 0.25), tag: t > 1.66 ? ['ELA PUXA!', '#47f0d0', 1.72] : null }));
shot(2.6, (t, k) => { // quem puxa?
  const sc = cut(t, { L: 1.35, S: 1, flow: 1, swirl: 1, tank: 0.3, flap: 1, pour: 1.3 }); barco(sc, t, -0.55, 1.33, 0.05, 0.3, 0.42, { ...FLY(t) }, Math.sin(t * 5) * 0.12); pinoTalk(t, { look: [0.6, -0.4], brow: 0.8 }); put(S.q, sc, 0.75, 1.25, 0.65, 0, 1); pop(S.q, t, 2.95, 1.5); S.q.rotation.z = Math.sin(t * 6) * 0.12;
  cam(k, { p: [0, 1.7, 8.6], l: [0, 1.6, 0], fov: 40, roll: 0.05 }, { p: [0.3, 1.4, 5.6], l: [0.15, 1.25, 0], roll: -0.03 }, { t }); return { scene: sc, flash: flashAt(t, 2.6, 0.12, 0.3), tint: 0.05, tintColor: '#103060', tag: ['QUEM PUXA?', '#f6b730', 3.3] };
});
// ===== B — Pino encolhido + promessa
shot(4.16, (t, k) => {
  const sc = cut(t, {}), u = ease(prog(t, 5.3, 6.5)); barco(sc, t, -0.52, 1.13 + Math.sin(t * 3) * 0.015, 0.05, 0.1, 0.42, { armR: wave(t) }, Math.sin(t * 2.5) * 0.06); pinoTalk(t, { brow: 0.6 });
  cam(0, { p: [lerp(-0.5, 0, u), lerp(1.55, 2.4, u), lerp(2.3, 10.5, u)], l: [lerp(-0.52, 0, u), lerp(1.42, 2.0, u), 0], fov: 40, roll: lerp(-0.05, 0.02, u) }, { p: [0, 1, 4], l: [0, 1, 0] }, { t }); return { scene: sc, flash: flashAt(t, 4.16, 0.12, 0.3), tag: t > 5.4 ? ['DENTRO DA PRIVADA!', '#47f0d0', 5.95] : null };
});
shot(6.92, (t, k) => { // tá limpinha
  const sc = cut(t, {}); const j = prog(t, 7.85, 8.05), P = barco(sc, t, -0.68, 1.13, 0.05, 0.35, 0.4, j > 0.5 ? { armR: { fwd: 0.4, out: 0.5, bend: 0.8 }, armL: { fwd: 1.2, out: 0.5, bend: 0.3 } } : { armR: { fwd: 0.4, out: 0.7, bend: 1.2 }, armL: { fwd: 0.4, out: 0.7, bend: 1.2 } }, Math.sin(t * 2.5) * 0.06); pinoTalk(t, j > 0.5 ? { look: [0.9, -0.3], brow: 1 } : {}); pooIn(sc, -0.2, lerp(0.75, 1.1, back(j)), 0.38, -0.2, 0.42, { mouth: 0.6, brow: 0.7, armL: 0.6, armR: 2.4 + Math.sin(t * 14) * 0.35, blink: autoBlink(t) });
  cam(k, { p: [-0.3, 1.55, 2.9], l: [-0.42, 1.4, 0], fov: 40, roll: 0.05 }, { p: [-0.4, 1.5, 2.6], l: [-0.42, 1.38, 0], roll: -0.02 }, { t }); return { scene: sc, tag: ['LIMPINHA... QUASE', '#f6b730', 8.05] };
});
shot(8.8, (t, k) => { // a coisa invisível (promessa)
  const B = S.ban; B.T.userData.set({ lid: 1 }); const hit = prog(t, 10.9, 12.2), T = teoIn(B.scene, 0.12, 0, 0.45, 0); T.pose({ armL: hit > 0.2 ? HEAD : REST, armR: hit > 0.2 ? { ...HEAD, out: 0.8 } : REST, lean: hit * -0.05, tilt: Math.sin(t * 6) * 0.05 * hit }); T.expr(hit > 0.2 ? { mouth: 'o', brow: 1, eyeScale: 1.15 } : { mouth: 'smile', look: [Math.sin(t * 2), 0], blink: autoBlink(t) });
  S.q2.forEach((q, i) => { const u = ((t - 10.5) * 0.7 + i * 0.25) % 1, on = t > 10.5; q.visible = on; B.scene.add(q); q.position.set(0.12 + [-0.42, 0.4, -0.28, 0.5][i] * (0.6 + u * 0.5), 0.6 + u * 1.5, 0.75); q.scale.setScalar(on ? Math.sin(u * PI) * 1.05 + 0.01 : 0.01); });
  const P = pinoIn(B.scene, -0.62, 0, 0.5, 0.35, 0.92); P.pose({ armL: POINT, armR: { fwd: 1.9, out: 0.1, bend: 1.9 } }); pinoTalk(t, { brow: 0.8, look: [0.5, 0.1] });
  const r = 0.5 + 0.5 * Math.sin(t * 8); cam(k, { p: [0.2, 1.4, 5.4], l: [-0.1, 1.15, 0], fov: 40, roll: -0.05 }, { p: [0, 1.4, 4.7], l: [-0.08, 1.2, 0], roll: 0.03 }, { t }); return { scene: B.scene, tint: hit * (0.08 + r * 0.1), tintColor: '#20ff60', vig: 0.5, tag: ['EU MOSTRO NO FINAL!', '#ff6b6b', 9.5] };
});
// ===== C — a caixa
shot(12.9, (t, k) => {
  const sc = cut(t, {}); barco(sc, t, 1.12, 3.24 + Math.sin(t * 3) * 0.015, 0.0, -0.2, 0.44, { armR: wave(t) }, Math.sin(t * 2.5) * 0.07); pinoTalk(t, { brow: 0.6 });
  cam(k, { p: [0.6, 3.6, 6.4], l: [0.7, 3.1, 0], fov: 40, roll: 0.05 }, { p: [0.75, 3.3, 5.0], l: [0.88, 3.05, 0], roll: -0.02 }, { t }); return { scene: sc, flash: flashAt(t, 12.9, 0.12, 0.3), tag: ['UNS 6 LITROS', '#6fd0ff', 15.2] };
});
shot(16.12, (t, k) => { // botão e tampa do fundo
  const op = prog(t, 17.3, 17.5), dr = ease(prog(t, 17.4, 19.7)), pr = prog(t, 16.6, 16.75), tk = 0.72 * (1 - dr * 0.85), sc = cut(t, { tank: tk, flap: op, btn: pr, pour: prog(t, 17.4, 17.9) * 1.0 + (t > 17.9 ? 0.4 : 0), L: lerp(NIVEL, 1.32, prog(t, 17.9, 19.5)), swirl: prog(t, 18, 19) }); const y = 2.39 + 1.25 * tk;
  barco(sc, t, 1.12, y - 0.05, 0.0, -0.2, 0.44, t > 17.3 ? FLY(t) : {}, Math.sin(t * (t > 17.3 ? 9 : 2.5)) * 0.1); pinoTalk(t, t > 17.3 ? { mouth: 'open', mouthOpen: 0.7, brow: 1, look: [-0.3, -0.7] } : { look: [-0.2, 0.9] });
  const u = ease(prog(t, 17.1, 17.9)); cam(0, { p: [lerp(0.8, 0.45, u), lerp(4.3, 2.6, u), lerp(4.4, 6.0, u)], l: [lerp(0.95, 0.5, u), lerp(3.6, 2.45, u), 0], fov: 40, roll: lerp(-0.05, 0.04, u) }, { p: [0, 1, 4], l: [0, 1, 0] }, { t, shake: 0.004 + pulse(t, 17.45, 0.5) * 0.05 }); return { scene: sc, flash: flashAt(t, 16.72, 0.1, 0.3), tag: t < 17.3 ? ['CLIC!', '#ff6b6b', 16.72] : ['A ÁGUA DESPENCA', '#6fd0ff', 18.0] };
});
// ===== D — o sifão
const pinoFora = (sc, t, pose, e = {}) => { const P = pinoIn(sc, -0.42, 0, 1.0, 0.45, 0.78); P.pose(pose); pinoTalk(t, e); return P; };
shot(19.55, (t, k) => {
  const sc = cut(t, {}), on = t > 20.9; put(S.line, sc, 0, 0, 0.42); S.line.visible = on; S.line.geometry.setDrawRange(0, Math.floor(90 * prog(t, 20.9, 22.4)) * 60); const g = 0.5 + 0.5 * Math.sin(t * 9); S.line.material.color.set('#ffd23a').multiplyScalar(1 + g * 0.8);
  pinoFora(sc, t, { armL: { fwd: 1.3, out: 0.7, bend: 0.15 }, armR: REST }, { look: [0.7, 0], brow: 0.5 });
  cam(k, { p: [0.0, 1.6, 7.2], l: [0.05, 1.3, 0], fov: 40, roll: 0.05 }, { p: [0.35, 1.2, 4.9], l: [0.3, 1.02, 0], roll: -0.02 }, { t }); return { scene: sc, vig: 0.55, tag: t < 22.6 ? ['O SEGREDO', '#f6b730', 20.2] : ['O SIFÃO', '#f6b730', 22.75] };
});
shot(23.36, (t, k) => { // rolha de água × fedor
  const sc = cut(t, {}); S.st1.forEach((f, i) => { const b = Math.abs(Math.sin(t * 3.4 + i * 1.3)), y = [0.62, 0.15, -0.35][i] + b * [0.3, 0.16, 0.14][i]; put(f, sc, 1.05 + Math.sin(t * 6 + i) * 0.03, y, 0.42, 0, [0.62, 0.55, 0.55][i]); f.userData.set(t, { angry: 1, mouth: 0.3 + b * 0.5, look: [-0.5, 0.6], blink: autoBlink(t, i) }); });
  const P = pinoFora(sc, t, t > 26.2 ? { armR: { fwd: 1.75, out: 0.0, bend: 1.6 }, armL: { fwd: 1.2, out: 0.6, bend: 0.2 } } : { armL: { fwd: 1.2, out: 0.6, bend: 0.2 }, armR: REST }, t > 26.2 ? { browTilt: 0.6, look: [0.7, -0.2] } : { look: [0.7, -0.1] });
  const e = pulse((t * 0.55) % 1, 0.5, 0.5); put(S.x, sc, 0.72, 1.42, 0.62); pop(S.x, t, 26.3, 0.42 + e * 0.06);
  cam(k, { p: [0.5, 1.05, 6.2], l: [0.27, 0.9, 0], fov: 40, roll: -0.04 }, { p: [0.3, 0.95, 5.8], l: [0.27, 0.85, 0], roll: 0.03 }, { t }); return { scene: sc, tint: 0.05, tintColor: '#60ff20', tag: t < 26.3 ? ['BARREIRA DE ÁGUA', '#6fd0ff', 25.7] : ['FEDOR BARRADO!', '#9be84a', 26.4] };
});
// ===== E — enche, puxa, arrasta
const enche = (t) => lerp(NIVEL, 1.86, ease(prog(t, 27.7, 29.7)));
shot(27.32, (t, k) => {
  const L = enche(t), sc = cut(t, { L, pour: prog(t, 27.32, 27.8) + (t > 27.8 ? 0.4 : 0), tank: 0.72 - prog(t, 27.4, 30) * 0.55, flap: 1, swirl: prog(t, 27.8, 28.5), S: prog(t, 28.5, 29.7) * 0.29 }); barco(sc, t, -0.62, L - 0.03, 0.05, 0.3, 0.42, FLY(t), Math.sin(t * 6) * 0.14); pinoTalk(t, { mouth: 'open', mouthOpen: 0.6 + talk(t) * 0.3, brow: 1, look: [0.6, 0.3] }); pooIn(sc, -0.12, L - 0.1, 0.36, -0.2, 0.42, { mouth: 0.9, brow: 1, armL: 2.5, armR: 2.5 + Math.sin(t * 14) * 0.3, look: [0.6, 0.3] });
  cam(k, { p: [0, 1.9, 7.2], l: [0, 1.75, 0], fov: 40, roll: 0.05 }, { p: [-0.05, 1.7, 5.6], l: [0, 1.5, 0], roll: -0.03 }, { t, shake: 0.02 }); return { scene: sc, flash: flashAt(t, 27.32, 0.12, 0.35), tag: ['ÁGUA DEMAIS!', '#6fd0ff', 28.3] };
});
shot(29.6, (t, k) => { // a curva enche e o sifão liga
  const f = prog(t, 29.75, 31.6), sf = lerp(0.29, 1, f * f), sc = cut(t, { L: lerp(1.86, 1.5, prog(t, 31.2, 32)), S: sf, flow: prog(t, 30.4, 31), swirl: 1, tank: 0.2, flap: 1, pour: 1.3 }); const u = lerp(0.02, 0.62, ease(prog(t, 30.2, 32.1))); pooIn(sc, 0, 0, 0, 0, 0.36, { mouth: 1, brow: 1, eye: 1.15, armL: 2.7, armR: 2.7, look: [0.5, -0.4] }); ride(S.poo, u, 0.45, -0.1); S.poo.rotation.z = Math.sin(t * 9) * 0.4; barco(sc, t, -0.6, S.cut ? lerp(1.83, 1.47, prog(t, 31.2, 32)) : 1.8, 0.05, 0.3, 0.42, FLY(t), Math.sin(t * 7) * 0.16); pinoTalk(t, { mouth: 'open', mouthOpen: 0.6, brow: 1, look: [0.6, -0.6] });
  cam(k, { p: [0.0, 1.45, 5.2], l: [0.05, 1.3, 0], fov: 40, roll: -0.04 }, { p: [0.25, 1.2, 5.6], l: [0.1, 1.15, 0], roll: 0.04 }, { t, shake: 0.015 }); return { scene: sc, tag: t < 31.0 ? ['ENCHEU A CURVA', '#6fd0ff', 30.4] : ['A GRAVIDADE PUXA!', '#47f0d0', 31.2] };
});
shot(31.95, (t, k) => { // passeio pelo cano
  const sc = cut(t, { L: 1.4, S: 1, flow: 1, swirl: 1, tank: 0.2, flap: 1 }), v = prog(t, 31.95, 33.2), u = lerp(0.03, 0.56, v * v * 0.35 + v * 0.65), p = canal(u), q = canal(u + 0.01); barco(sc, t, p.x, p.y - 0.06, 0.5, 0.5, 0.3, FLY(t), Math.sin(t * 8) * 0.35); pinoTalk(t, { mouth: 'open', mouthOpen: 0.95, brow: 1 }); pooIn(sc, 0, 0, 0, 0, 0.3, { mouth: 1, brow: 1, armL: 2.7, armR: 2.7 }); ride(S.poo, u + 0.1, 0.45, -0.08); S.poo.rotation.z = t * 5; put(S.roll, sc, 0, 0, 0, t * 6, 0.45); ride(S.roll, Math.max(0, u - 0.09), 0.45);
  cam(0, { p: [p.x + 0.1, p.y + 0.1, 2.9], l: [p.x, p.y + 0.02, 0], fov: 44, roll: Math.sin(t * 4) * 0.12 }, { p: [0, 1, 4], l: [0, 1, 0] }, { t, shake: 0.03 }); return { scene: sc, flash: flashAt(t, 31.95, 0.12, 0.3), tag: ['ARRASTA TUDO!', '#ff6b6b', 32.3] };
});
shot(33.14, (t, k) => { // canudo
  const St = S.st, P = pinoIn(St.scene, -0.55, 0, 0.4, 0.35); P.pose({ armL: POINT, armR: REST }); pinoTalk(t, { look: [0.6, 0], brow: 0.6 }); put(S.cup, St.scene, 0.14, 0.6, 0.5, 0, 0.7); S.cupd.forEach((b, i) => { const u = (t * 1.8 + i / 9) % 1; b.position.set(0.72, 0.35 - u * u * 0.95, 0.05); }); 
  cam(k, { p: [0.2, 1.4, 5.0], l: [0, 1.15, 0.3], fov: 40, roll: 0.05 }, { p: [0.1, 1.35, 4.5], l: [0, 1.15, 0.3], roll: -0.02 }, { t }); return { scene: St.scene, flash: flashAt(t, 33.14, 0.1, 0.3), tag: ['IGUAL CANUDO', '#ff9a4a', 33.3] };
});
shot(34.12, (t, k) => { // glub-glub
  const off = prog(t, 36.6, 37.1), sc = cut(t, { L: lerp(1.0, NIVEL, ease(prog(t, 36.6, 37.4))), S: 0, air: 1 - off, tank: 0.12, swirl: 1 - prog(t, 34.2, 35.5) }); const b = Math.abs(Math.sin(t * 9)) * 0.05 * (1 - off); pinoFora(sc, t, { armL: { fwd: 1.2, out: 0.6, bend: 0.2 }, armR: t < 35.2 ? { fwd: 1.5, out: 0.9, bend: 2.1 } : REST }, { look: [0.6, 0], brow: 0.7 }); put(S.duck, sc, -0.55, 0.98 + b + off * 0.15, 0.1, 0.5, 0.34); S.duck.rotation.z = Math.sin(t * 9) * 0.25 * (1 - off);
  cam(k, { p: [0.2, 1.3, 5.2], l: [0.08, 1.05, 0], fov: 40, roll: -0.05 }, { p: [0.15, 1.2, 4.6], l: [0.1, 1.0, 0], roll: 0.03 }, { t, shake: 0.004 + (1 - off) * 0.01 }); return { scene: sc, tag: t < 35.2 ? ['GLUB GLUB!', '#6fd0ff', 34.5] : t < 36.7 ? ['ENTROU AR', '#ffffff', 35.8] : ['DESLIGOU', '#ff6b6b', 36.75] };
});
// ===== F — desafio do balde
shot(37.66, (t, k) => {
  const B = S.ban; B.T.userData.set({ lid: 1 }); const P = pinoIn(B.scene, -0.55, 0, 0.35, 0.3, 0.95); P.pose({ armL: { fwd: 1.25, out: 0.3, bend: 0.4 }, armR: { fwd: 1.25, out: 0.2, bend: 0.5 } }); pinoTalk(t, { brow: 0.7 }); put(S.bk, B.scene, -0.3, 0.8 + Math.sin(t * 4) * 0.02, 0.8, 0.2, 0.52); put(S.x, B.scene, 0, 0.72, -0.4); pop(S.x, t, 38.95, 0.4); S.x.position.z = -0.35;
  const n = Math.ceil(40.8 - t); cam(k, { p: [0.25, 1.4, 4.9], l: [-0.08, 1.0, 0], fov: 40, roll: 0.05 }, { p: [0, 1.3, 4.3], l: [-0.08, 1.02, 0], roll: -0.02 }, { t }); return { scene: B.scene, flash: flashAt(t, 37.66, 0.12, 0.35), warm: 0.06, tag: ['SIM ou NÃO?   ' + clamp(n, 1, 3), '#f6b730', 38.1] };
});
shot(40.82, (t, k) => { // dá!
  const h = prog(t, 41.1, 41.4), f = prog(t, 41.7, 42.9), sc = cut(t, { L: lerp(NIVEL, 1.72, ease(prog(t, 41.3, 41.9))) - 0.35 * prog(t, 42.7, 43.6), S: t > 41.6 ? lerp(0.2, 1, f * f) : 0, flow: prog(t, 42, 42.4), swirl: prog(t, 41.4, 41.9), tank: 0, foam: h, fx: -0.5 }); put(S.bk, sc, -0.8, 2.9, 0.35, 0, 0.85); S.bk.rotation.z = -h * 2.0; S.bk.userData.w.visible = h < 0.3; sc.add(S.fall); S.fall.visible = t > 41.15 && t < 42.7; S.fall.position.set(0, 0, 0); S.fall.children.forEach((b, i) => { const u = (t - 41.15) * 2.1 - rnd(i) * 1.9; b.visible = u > 0 && u < 1; b.position.set(lerp(-0.6, -0.5, u) + (rnd(i + 3) - 0.5) * 0.22 + 0.25 * u * (1 - u), 2.75 - 1.15 * u * u, 0.2 + rnd(i + 8) * 0.25); });
  const P = pinoIn(sc, 0.42, 0, 1.0, -0.35, 0.72); P.pose({ armL: { fwd: 0.3, out: 2.3, bend: 0.3 }, armR: { fwd: 0.3, out: 2.3, bend: 0.3 }, bob: Math.abs(Math.sin(t * 8)) * 0.06 }); P.root.position.x = 0.8; pinoTalk(t, { brow: 0.9, look: [-0.5, 0.3] });
  cam(k, { p: [0.1, 1.9, 7.4], l: [0.0, 1.75, 0], fov: 40, roll: -0.05 }, { p: [0.1, 1.6, 6.4], l: [0.0, 1.55, 0], roll: 0.03 }, { t, shake: 0.004 + pulse(t, 41.4, 0.3) * 0.05 }); return { scene: sc, flash: flashAt(t, 40.86, 0.15, 0.4), tag: t < 42.5 ? ['DÁ!', '#38e07b', 40.9] : ['LIGOU SOZINHO', '#38e07b', 42.6] };
});
// ===== G — a coisa invisível
const sala2 = () => { const B = S.ban; B.T.userData.set({ lid: 1 }); return B; };
const nuvem = (sc, t, k, o = {}) => { put(S.dr, sc, 0, 0.42, -0.25); S.dr.userData.set(t, k, o); };
shot(43.64, (t, k) => {
  const B = sala2(), r = prog(t, 44.8, 45.1); nuvem(B.scene, t, r * (0.5 + (t - 44.8) * 2.4), { s: 1.0 }); S.dm.forEach((m, i) => { const u = (t - 44.85 - i * 0.1) * 1.1; put(m, B.scene, [-0.42, -0.2, 0.05, 0.3, 0.5][i], 0.5 + easeOut(clamp(u)) * [0.95, 0.6, 1.1, 0.7, 0.98][i], 0.3, 0, 0.85); m.visible = u > 0; m.userData.set({ mouth: 0.7, brow: 0.7, blink: autoBlink(t, i), look: [Math.sin(t * 3 + i), 0.3] }); });
  cam(k, { p: [0, 1.6, 3.9], l: [0, 0.7, -0.2], fov: 40, roll: 0.05 }, { p: [0, 1.3, 4.0], l: [0, 1.05, -0.2], roll: -0.03 }, { t }); return { scene: B.scene, sat: 0.95, vig: 0.65, tint: 0.16, tintColor: '#062030', flash: flashAt(t, 43.64, 0.12, 0.3), tag: ['GOTINHAS!', '#7dff7a', 45.05] };
});
shot(46.06, (t, k) => { // laser
  const B = sala2(); nuvem(B.scene, t, 1.5 + (t - 46.06) * 1.0); const P = pinoIn(B.scene, -0.68, 0, 0.35, 0.8, 0.9); P.pose({ armL: { fwd: 1.45, out: 0.15, bend: 0.1 }, armR: { fwd: 1.3, out: 0.1, bend: 0.4 } }); pinoTalk(t, { look: [0.5, 0], browTilt: 0.3 }); put(S.gun, B.scene, -0.26, 1.18, 0.55, -0.5); const on = t > 46.9 ? 1 : 0; put(S.laser, B.scene, 0.12, 1.35, -0.2); S.laser.visible = !!on; S.laser.material.opacity = 0.13 + 0.05 * Math.sin(t * 30);
  cam(k, { p: [0.2, 1.4, 4.9], l: [-0.08, 1.15, 0], fov: 40, roll: -0.05 }, { p: [0, 1.35, 4.5], l: [-0.08, 1.15, 0], roll: 0.02 }, { t }); return { scene: B.scene, vig: 0.75, tint: 0.3, tintColor: '#031a24', bloom: 0.6, flash: flashAt(t, 46.9, 0.12, 0.3), tag: ['TESTE COM LASER', '#7dff7a', 46.95] };
});
shot(47.88, (t, k) => { // 8 s, 1,5 m
  const B = sala2(), s8 = 8 * prog(t, 47.95, 50.2); nuvem(B.scene, t, s8 * 1.05); put(S.laser, B.scene, 0.05, 1.35, -0.25); put(S.ruler, B.scene, 0.5, 1.23, 0.1); const P = pinoIn(B.scene, -0.66, 0, 0.35, 0.4, 0.88); P.pose({ armL: { fwd: 1.2 + s8 * 0.08, out: 0.5, bend: 0.2 }, armR: REST }); pinoTalk(t, { look: [0.5, 0.6], brow: 0.9 });
  cam(k, { p: [0, 1.2, 5.0], l: [-0.05, 1.15, 0], fov: 40, roll: 0.04 }, { p: [0, 1.55, 4.8], l: [-0.05, 1.28, 0], roll: -0.02 }, { t }); return { scene: B.scene, vig: 0.7, tint: 0.26, tintColor: '#031a24', bloom: 0.6, tag: [`${Math.floor(s8)} s  →  ${(1.5 * prog(s8, 0, 7.6)).toFixed(1).replace('.', ',')} m`, '#7dff7a', 48.0] };
});
shot(50.46, (t, k) => { // rosto
  const B = sala2(); nuvem(B.scene, t, 7 + (t - 50.46), { z: 0.45, sp: 0.6, s: 0.75 }); const T = teoIn(B.scene, 0, 0, 0.25, 0); T.pose({ armL: { fwd: 1.6, out: 0.7, bend: 1.7 }, armR: { fwd: 1.6, out: 0.7, bend: 1.7 }, tilt: Math.sin(t * 20) * 0.03 }); T.expr({ mouth: 'scream', brow: 1, eyeScale: 1.2, browTilt: -0.6, look: [Math.sin(t * 7) * 0.5, -0.4] });
  cam(k, { p: [0.15, 1.6, 3.4], l: [0, 1.45, 0.2], fov: 40, roll: -0.06 }, { p: [0, 1.6, 2.3], l: [0, 1.56, 0.2], roll: 0.05 }, { t, shake: 0.015 }); return { scene: B.scene, vig: 0.6, tint: 0.16, tintColor: '#083a20', bloom: 0.5, flash: flashAt(t, 50.46, 0.12, 0.3), tag: ['NA SUA CARA', '#ff6b6b', 51.5] };
});
shot(52.1, (t, k) => { // escova
  const B = sala2(); B.brush.userData.set({ sad: 1, brow: 1, mouth: 0.9, eye: 1.15, look: [-0.8, 0.2 + Math.sin(t * 9) * 0.2] }); B.brush.rotation.z = 0.12 + Math.sin(t * 34) * 0.05; put(S.dr, B.scene, 0.45, 0.55, -0.3); S.dr.userData.set(t, 5 + (t - 52.1) * 2, { h: 1.0, sp: 0.4, s: 0.7 });
  cam(k, { p: [0.75, 1.25, 1.7], l: [0.62, 1.05, -0.4], fov: 36, roll: 0.06 }, { p: [0.68, 1.18, 0.95], l: [0.66, 1.06, -0.4], roll: -0.05 }, { t, shake: 0.008 }); return { scene: B.scene, vig: 0.6, tint: 0.1, tintColor: '#083a20', bloom: 0.5, tag: ['ECA!!!', '#ff6b6b', 53.0] };
});
// ===== H — tampa, comentário e loop
shot(53.78, (t, k) => {
  const B = S.ban, c = prog(t, 53.95, 54.25), bt = pulse(t, 56.1, 0.25); B.T.userData.set({ lid: 1 - c * c, btn: bt }); nuvem(B.scene, t, t < 54.25 ? 3 : 2 + (t - 54.25), { cap: c >= 1 ? 0.03 : 9, h: c >= 1 ? 0.4 : 1.2, sp: 0.2, s: 0.8 }); const P = pinoIn(B.scene, -0.6, 0, 0.3, 0.4, 0.92); P.pose(t > 55.3 ? { armL: { fwd: 1.3, out: 0.6, bend: 0.2 }, armR: { fwd: 1.5, out: 0.2, bend: 1.4 } } : { armL: { fwd: 1.0, out: 0.6, bend: 0.2 }, armR: REST }); pinoTalk(t, { look: [0.5, -0.4], brow: 0.6 }); puff(B.scene, t, 54.25, 0, 0.5, 0.15, 0.6);
  cam(k, { p: [0.2, 1.35, 4.6], l: [-0.1, 0.95, 0], fov: 40, roll: 0.04 }, { p: [0, 1.25, 4.1], l: [-0.12, 0.95, 0], roll: -0.02 }, { t, shake: 0.004 + pulse(t, 54.25, 0.2) * 0.04 }); return { scene: B.scene, warm: 0.06, tag: t < 55.3 ? ['SEGURA UMA PARTE', '#38e07b', 54.4] : ['TAMPA → DESCARGA', '#38e07b', 55.5] };
});
shot(56.62, (t, k) => {
  const B = S.ban, o = 0.5 + 0.5 * Math.sin((t - 56.6) * 5.2); B.T.userData.set({ lid: o }); const P = pinoIn(B.scene, -0.58, 0, 0.45, 0.2, 0.95), T = teoIn(B.scene, 0.52, 0, 0.4, -0.2, 0.95), c = t > 57.8; P.pose({ armR: c ? { fwd: 1.5, out: 0.15, bend: 0.3 + Math.sin(t * 10) * 0.15 } : { fwd: 1.9, out: 0.1, bend: 1.9 }, armL: REST }); pinoTalk(t, { brow: 0.8 }); T.pose({ armR: { fwd: 0.4, out: 0.6, bend: 1.2 }, armL: { fwd: 0.4, out: 0.6, bend: 1.2 } }); T.expr({ mouth: 'smirk', brow: 0.6, look: [-0.8, 0.2] });
  cam(k, { p: [-0.15, 1.45, 4.9], l: [-0.03, 1.15, 0.3], fov: 40, roll: -0.04 }, { p: [0, 1.4, 4.5], l: [-0.03, 1.18, 0.3], roll: 0.02 }, { t }); return { scene: B.scene, warm: 0.06, tag: t < 57.8 ? ['ABERTA ou FECHADA?', '#47f0d0', 56.95] : ['COMENTA!', '#f6b730', 57.85] };
});
shot(58.74, (t) => hook(t - END));
shot(500, () => { // capa
  const sc = cut(3, { L: 1.6, S: 1, flow: 1, swirl: 1, tank: 0.35, flap: 1, pour: 1.3 }); barco(sc, 0.4, -0.6, 1.57, 0.1, 0.25, 0.62, FLY(0.4), -0.08); S.pino.expr({ mouth: 'open', mouthOpen: 0.9, brow: 1, look: [0.6, -0.4] }); pooIn(sc, 0, 0, 0, -0.1, 0.6, { mouth: 0.95, brow: 1, eye: 1.12, armL: 2.6, armR: 2.6 }); ride(S.poo, 0.17, 0.5, -0.12); put(S.st1[0], sc, 1.05, 0.5, 0.5, 0, 0.75); S.st1[0].userData.set(1, { angry: 1, mouth: 0.6, look: [-0.5, 0.4] }); cam(0, { p: [0.05, 1.7, 6.7], l: [0, 1.75, 0], fov: 40 }, { p: [0, 1, 4], l: [0, 1, 0] }, { t: 3 }); return { scene: sc, bloom: 0.35 };
});
for (let i = 0; i < SHOTS.length; i++) { SHOTS[i].s = SHOTS[i].start; SHOTS[i].e = SHOTS[i + 1]?.start ?? 999; }

// ---------- etiqueta e mapa da viagem ----------
const ng = capCanvas.getContext('2d');
function drawTag([text, color, t0], t) {
  if (t < t0) return; const a = back(prog(t, t0, t0 + 0.22)); ng.save(); ng.font = '900 76px "Roboto Condensed"'; const w = ng.measureText(text).width + 96;
  ng.translate(W / 2, 1440); ng.scale(a, a); ng.fillStyle = 'rgba(10,14,40,0.88)'; ng.beginPath(); ng.roundRect(-w / 2, -56, w, 112, 56); ng.fill();
  ng.strokeStyle = color; ng.lineWidth = 8; ng.stroke(); ng.fillStyle = color; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillText(text, 0, 4); ng.restore();
}
const STOPS = [['CAIXA', 13.4], ['SIFÃO', 22.8], ['PUXÃO', 31.0], ['BALDE', 38.1], ['INVISÍVEL', 44.0]];
function drawMap(t) { // barra de progresso com cadeado no fim
  if (t < 9.3 || t > 58.74) return; const a = easeOut(prog(t, 9.3, 9.7)) * (1 - prog(t, 58.5, 58.74)), y = 196, x0 = 160, x1 = 920, n = STOPS.length, X = (i) => lerp(x0, x1, i / (n - 1)); ng.save(); ng.globalAlpha = a; ng.fillStyle = 'rgba(10,14,40,0.72)'; ng.beginPath(); ng.roundRect(90, y - 52, 900, 134, 46); ng.fill();
  let q = -0.5; for (let i = 0; i < n; i++) { const p = i ? STOPS[i - 1][1] : 12.9; q += (i ? 1 : 0.5) * prog(t, p, STOPS[i][1]); } const px = lerp(x0, x1, clamp(q / (n - 1))); ng.lineCap = 'round'; ng.lineWidth = 12; ng.strokeStyle = 'rgba(255,255,255,0.28)'; ng.beginPath(); ng.moveTo(x0, y); ng.lineTo(x1, y); ng.stroke(); ng.strokeStyle = '#6fd0ff'; ng.beginPath(); ng.moveTo(x0, y); ng.lineTo(px, y); ng.stroke();
  STOPS.forEach(([name, ts], i) => { const on = t >= ts, last = i === n - 1, x = X(i), s = 1 + 0.5 * pulse(t, ts + 0.1, 0.25) + (last && !on ? 0.1 * Math.sin(t * 6) : 0); ng.fillStyle = on ? (last ? '#ff5a5a' : '#6fd0ff') : last ? '#f6b730' : '#5a6490'; ng.beginPath(); ng.arc(x, y, (last ? 27 : 19) * s, 0, 7); ng.fill(); ng.strokeStyle = '#ffffff'; ng.lineWidth = 5; ng.stroke();
    if (last) { ng.strokeStyle = ng.fillStyle = '#1a1430'; ng.lineWidth = 5; ng.beginPath(); if (!on) { ng.arc(x, y - 5, 8, PI, 0); ng.stroke(); ng.fillRect(x - 11, y - 5, 22, 17); } else { ng.fillStyle = '#fff'; ng.font = '900 38px "Roboto Condensed"'; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillText('!', x, y + 2); } }
    ng.font = '900 32px "Roboto Condensed"'; ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.fillStyle = on ? '#ffffff' : last ? '#f6b730' : '#aab4dc'; ng.fillText(name, x, y + 52); });
  if (t > 12.9 && t < 44.5) { ng.fillStyle = '#ffffff'; ng.beginPath(); ng.arc(px, y, 14, 0, 7); ng.fill(); ng.fillStyle = '#1f8fe8'; ng.beginPath(); ng.arc(px, y, 9, 0, 7); ng.fill(); } ng.restore();
}
export function renderAt(t) {
  const sh = SHOTS.find((s) => t >= s.s && t < s.e) ?? SHOTS[SHOTS.length - 1], k = prog(t, sh.s, Math.min(sh.e, sh.s + 60));
  for (const P of [S.teo, S.pino]) { P.root.parent?.remove(P.root); P.root.visible = true; P.muscle(1); P.belly(0); }
  for (const o of S.props) { o.parent?.remove(o); o.visible = false; } S.bk.userData.w.visible = true; S.ban.brush.rotation.z = 0.12; S.ban.brush.userData.set();
  for (const g of [S.st.cal.group, S.st.chart.group, S.st.bat.group, S.st.neuro.group, S.st.papers.group]) g.visible = false;
  BILL.length = 0; const fx = sh.f(t, k) ?? {}; for (const o of BILL) o.quaternion.copy(camera.quaternion);
  frame(fx.scene, t, { bloom: 0.35, ...fx });
  if (location.search.includes('nocap')) return;
  drawCaption(CAPS.find((c) => t >= c.s && t < c.e), t, 'top'); drawMap(t); if (fx.tag) drawTag(fx.tag, t);
}
