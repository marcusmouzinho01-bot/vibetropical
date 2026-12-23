// Cenários do EP. 07 (músculo): academia, dentro do músculo, quarto à noite e estúdio de gráficos.
import { THREE, toon, glow, box, cyl, ball, at, textTex, sign, lights, dust, rnd, lerp, clamp, easeOut, back, v3, prog } from './world.js';
import { brainMesh } from './sets.js';

// ---------------- objetos ----------------
export function dumbbell(color = '#e0453a', s = 1) {
  const g = new THREE.Group();
  const bar = cyl(0.016, 0.016, 0.34, toon('#c9ccd6'), 10); bar.rotation.z = Math.PI / 2; g.add(bar);
  for (const x of [-1, 1]) {
    const w = cyl(0.068, 0.068, 0.07, toon(color), 6); w.rotation.z = Math.PI / 2; w.position.x = x * 0.13; g.add(w);
    const cap = cyl(0.04, 0.04, 0.02, toon('#2b2d36'), 10); cap.rotation.z = Math.PI / 2; cap.position.x = x * 0.175; g.add(cap);
  }
  g.scale.setScalar(s); return g;
}
export function tub(label, sub, body = '#1b1d26', accent = '#f6b730', s = 1) {
  const g = new THREE.Group();
  const lt = textTex([{ t: label, size: 150, y: 110, color: accent }, { t: sub, size: 62, y: 205, color: '#ffffff' }], { w: 1024, h: 300, bg: body, draw: (c, cv) => { c.fillStyle = accent; c.fillRect(0, 262, cv.width, 18); } });
  const mats = [toon(body), toon('#ffffff', { map: lt }), toon(body)];
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 36, 1, false), toon('#ffffff', { map: lt }));
  b.castShadow = true; b.rotation.y = -Math.PI / 2; g.add(b); b.position.y = 0.21;
  const lid = cyl(0.205, 0.205, 0.07, toon(accent), 36); lid.position.y = 0.455; g.add(lid);
  g.scale.setScalar(s); return g;
}
export function milkCarton(s = 1) {
  const g = new THREE.Group();
  const lt = textTex([{ t: 'LEITE', size: 150, color: '#2d6cdf' }], { w: 512, h: 512, bg: '#ffffff', draw: (c) => { c.fillStyle = '#2d6cdf'; c.fillRect(0, 0, 512, 80); c.fillStyle = '#9fd0ff'; c.beginPath(); c.ellipse(256, 420, 180, 50, 0, 0, 7); c.fill(); } });
  const b = box(0.3, 0.42, 0.3, toon('#d9d9d9', { map: lt }), 0.01); b.position.y = 0.21; g.add(b);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.3, 3), toon('#2d6cdf')); roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.scale.set(1, 1, 0.55); roof.position.y = 0.5; g.add(roof);
  g.scale.setScalar(s); return g;
}
export function progressBar(label, color = '#38e07b', w = 1.6) {
  const g = new THREE.Group();
  const frame = box(w + 0.08, 0.3, 0.06, toon('#10142e'), 0.04); g.add(frame);
  const back_ = box(w, 0.2, 0.02, glow('#252a55', 1), 0.02); back_.position.z = 0.032; g.add(back_);
  const fillM = glow(color, 1.6); const fill = box(w, 0.2, 0.03, fillM, 0.02); fill.position.z = 0.04; g.add(fill);
  const lab = sign(w + 0.4, 0.26, textTex([{ t: label, size: 120, color: '#ffffff' }], { w: 1024, h: 170 }), { basic: true }); lab.position.set(0, 0.3, 0.03); g.add(lab);
  const pct = []; for (let i = 0; i <= 100; i += 10) pct.push(textTex([{ t: i + '%', size: 130, color: '#ffffff' }], { w: 512, h: 170 }));
  const pl = sign(0.5, 0.17, pct[0], { basic: true }); pl.position.set(w / 2 + 0.36, 0, 0.03); g.add(pl);
  for (const m of g.children) if (m.material) { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 12; }
  g.userData.set = (k, c) => { k = clamp(k); fill.scale.x = Math.max(0.001, k); fill.position.x = -w / 2 * (1 - k); if (c) fillM.color.set(c).multiplyScalar(1.6); pl.material.map = pct[Math.round(k * 10)]; };
  g.userData.set(0); return g;
}
export function bigSign(text, color = '#f6b730', w = 1.4, h = 0.5, sub, size) {
  const lines = sub ? [{ t: text, size: size ?? 170, y: 120, color }, { t: sub, size: 70, y: 235, color: '#fff' }] : [{ t: text, size: size ?? 190, color }];
  const m = sign(w, h, textTex(lines, { w: 1024, h: sub ? 300 : 360, draw: (g, c) => { g.fillStyle = 'rgba(12,16,45,0.9)'; g.beginPath(); g.roundRect(8, 8, c.width - 16, c.height - 16, 60); g.fill(); g.strokeStyle = color; g.lineWidth = 14; g.stroke(); } }), { basic: true });
  m.material.depthTest = false; m.renderOrder = 10; return m;
}
export function glowText(text, color = '#f6b730', w = 1, h = 1, size = 700) {
  const m = sign(w, h, textTex([{ t: text, size, color, glow: true }], { w: 1024, h: Math.round(1024 * h / w) }), { basic: true, toneMapped: false }); m.material.color.setScalar(1.4); m.material.depthTest = false; m.renderOrder = 11; return m;
}
function crescent(r = 0.3, color = '#ffe27a') {
  const sh = new THREE.Shape(); sh.absarc(0, 0, r, Math.PI * 0.35, Math.PI * 1.65, false);
  sh.absarc(r * 0.42, 0, r * 0.82, Math.PI * 1.5, Math.PI * 0.5, true);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 }), glow(color, 1.5)); return m;
}
export function plateFood() {
  const g = new THREE.Group();
  const pl = cyl(0.34, 0.28, 0.05, toon('#f4f4f4'), 32); g.add(pl);
  const rice = ball(0.13, toon('#fff7e6'), 14); rice.scale.set(1.2, 0.5, 1); rice.position.set(-0.1, 0.05, 0.02); g.add(rice);
  const meat = box(0.2, 0.06, 0.12, toon('#b36a3a'), 0.03); meat.position.set(0.1, 0.06, -0.05); meat.rotation.y = 0.4; g.add(meat);
  for (let i = 0; i < 3; i++) { const br = ball(0.05, toon('#3bb54a'), 10); br.position.set(0.05 + i * 0.07, 0.08, 0.12); g.add(br); }
  const egg = cyl(0.07, 0.07, 0.02, toon('#ffffff'), 18); egg.position.set(-0.12, 0.05, -0.15); g.add(egg); const yk = ball(0.03, toon('#ffb21f'), 10); yk.position.set(-0.12, 0.07, -0.15); g.add(yk);
  return g;
}
export function iconRow() {
  const g = new THREE.Group();
  const d = dumbbell('#e0453a', 2.4); d.rotation.z = 0.4; g.add(d);
  const p = plateFood(); p.scale.setScalar(1.7); p.rotation.x = 0.9; g.add(p);
  const m = crescent(0.36); g.add(m);
  g.userData.items = [d, p, m];
  g.userData.set = (t, starts) => { g.userData.items.forEach((o, i) => { const a = back(prog(t, starts[i], starts[i] + 0.3)); o.visible = a > 0; o.position.set((i - 1) * 1.05, 0.05 * Math.sin(t * 3 + i), 0); const s0 = o.userData.s0 ?? (o.userData.s0 = o.scale.x); o.scale.setScalar(Math.max(0.01, a) * s0); o.rotation.y = Math.sin(t * 1.5 + i) * 0.3; }); };
  return g;
}

// ---------------- academia ----------------
function rubberTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = 34 + rnd(x * 7 + y * 3) * 10; g.fillStyle = `rgb(${v},${v + 2},${v + 8})`; g.fillRect(x * 128, y * 128, 128, 128); }
  g.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 900; i++) g.fillRect(rnd(i) * 512, rnd(i + 5) * 512, 2, 2);
  g.strokeStyle = '#15161c'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); return t;
}
function mirrorTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#7f9bc4'); gr.addColorStop(1, '#3d4f78'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.fillStyle = 'rgba(255,255,255,0.22)'; for (const x of [60, 110, 300, 330]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, 0); g.lineTo(x - 60, 256); g.lineTo(x - 100, 256); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function gym() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#161b2e'); s.fog = new THREE.Fog('#161b2e', 14, 30);
  lights(s, { sky: '#ffe9d2', ground: '#33304a', hemi: 1.45, keyI: 2.3, keyPos: [3, 9, 6], rim: '#69b7ff', rimI: 1.5, shadowSize: 8 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon('#ffffff', { map: rubberTex() })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  const wall = box(30, 9, 0.4, toon('#2a3152'), 0); at(wall, 0, 4.5, -5.5, s);
  const stripe = box(30, 0.35, 0.45, toon('#f6b730'), 0); at(stripe, 0, 0.55, -5.4, s);
  const sideL = box(0.4, 9, 30, toon('#232945'), 0); at(sideL, -6.5, 4.5, 0, s);
  const sideR = box(0.4, 9, 30, toon('#232945'), 0); at(sideR, 6.5, 4.5, 0, s);
  // espelhos
  const mt = mirrorTex();
  for (let i = 0; i < 4; i++) { const fr = box(2.1, 2.5, 0.08, toon('#9aa3b8'), 0.02); at(fr, -3.3 + i * 2.2, 2.05, -5.28, s); const mi = sign(2.0, 2.4, mt, { basic: true }); mi.material.color.setScalar(0.9); at(mi, -3.3 + i * 2.2, 2.05, -5.22, s); }
  // letreiro neon
  const neon = sign(5.6, 1.1, textTex([{ t: 'ACADEMIA PINO', size: 170, color: '#47f0d0', glow: true }], { w: 1024, h: 200 }), { basic: true, toneMapped: false }); neon.material.color.setScalar(1.7); at(neon, 0, 4.15, -5.25, s);
  const banner = sign(3.4, 0.62, textTex([{ t: '»  @professorpino  «', size: 120, color: '#ffffff' }], { w: 1024, h: 186, bg: '#2140a8' })); banner.rotation.y = Math.PI / 2; at(banner, -6.28, 3.2, -1.6, s);
  const poster = sign(2.6, 0.9, textTex([{ t: 'TREINO • COMIDA • SONO', size: 96, color: '#f6b730' }], { w: 1024, h: 330, bg: '#10142e' })); poster.rotation.y = -Math.PI / 2; at(poster, 6.28, 2.6, -1.0, s);
  // suporte de halteres
  const rack = new THREE.Group(); at(rack, -3.4, 0, -4.4, s);
  const rm = toon('#30333f'); for (const x of [-1.3, 1.3]) { const leg = box(0.08, 0.95, 0.5, rm, 0.02); at(leg, x, 0.47, 0, rack); }
  for (const y of [0.45, 0.85]) { const tray = box(2.7, 0.05, 0.42, rm, 0.02); tray.rotation.x = -0.25; at(tray, 0, y, 0, rack); }
  const cols = ['#e0453a', '#2f7ff0', '#f6b730', '#3bb54a', '#9b59ff', '#ff7a2f'];
  for (let i = 0; i < 6; i++) for (const row of [0, 1]) { const d = dumbbell(cols[(i + row * 2) % 6], 0.8 + row * 0.15); d.rotation.y = Math.PI / 2; at(d, -1.05 + i * 0.42, 0.53 + row * 0.4, row ? -0.06 : 0.06, rack); }
  // banco
  const bench = new THREE.Group(); at(bench, 1.9, 0, -2.0, s);
  const pad = box(0.45, 0.14, 1.4, toon('#1f8f86'), 0.06); at(pad, 0, 0.5, 0, bench);
  const frameB = box(0.12, 0.42, 1.2, toon('#30333f'), 0.02); at(frameB, 0, 0.22, 0, bench);
  const foot = box(0.5, 0.06, 0.1, toon('#30333f'), 0.02); at(foot, 0, 0.03, 0.55, bench); const foot2 = foot.clone(); foot2.position.z = -0.55; bench.add(foot2);
  // rack de agachamento com barra
  const sq = new THREE.Group(); at(sq, 3.9, 0, -4.2, s);
  for (const x of [-0.9, 0.9]) for (const z of [-0.4, 0.4]) { const p = box(0.08, 2.4, 0.08, toon('#c9ccd6'), 0.01); at(p, x, 1.2, z, sq); }
  const barb = cyl(0.025, 0.025, 2.4, toon('#d9dce6'), 10); barb.rotation.z = Math.PI / 2; at(barb, 0, 1.45, 0.4, sq);
  for (const x of [-1, 1]) for (const k of [0, 1]) { const pl = cyl(0.3 - k * 0.07, 0.3 - k * 0.07, 0.05, toon(k ? '#e0453a' : '#202330'), 28); pl.rotation.z = Math.PI / 2; at(pl, x * (1.0 + k * 0.06), 1.45, 0.4, sq); }
  // kettlebells
  for (let i = 0; i < 3; i++) { const kb = new THREE.Group(); const b = ball(0.16 - i * 0.02, toon(['#202330', '#e0453a', '#2f7ff0'][i]), 18); b.position.y = 0.15; kb.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 18, Math.PI), toon('#202330')); h.position.y = 0.3; kb.add(h); at(kb, -1.4 + i * 0.45, 0, -4.6, s); }
  // potes
  const whey = tub('WHEY', 'PROTEÍNA DO LEITE'); at(whey, 1.9, 0.57, -2.45, s);
  const crea = tub('CREATINA', '3 A 5 G POR DIA', '#f2f2f2', '#2f7ff0', 0.6); at(crea, 1.95, 0.57, -1.95, s);
  const bottle = cyl(0.05, 0.05, 0.26, toon('#47c6ff'), 14); at(bottle, 1.8, 0.7, -1.5, s);
  // luminárias
  for (const x of [-3, 0, 3]) { const l = cyl(0.3, 0.42, 0.22, toon('#202330'), 20); at(l, x, 5.6, -1.6, s); const d = cyl(0.36, 0.36, 0.02, glow('#fff3d6', 2.5), 20); at(d, x, 5.48, -1.6, s); }
  dust(s, 220, [10, 5, 8], '#fff2cc', [0, 2.5, -1]);
  return { scene: s, whey, crea, bench, rack };
}

// ---------------- dentro do músculo ----------------
function fiberTex(base = '#c8324a', light = '#de5466') {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 64, 256);
  g.fillStyle = light; g.fillRect(0, 30, 64, 50); g.fillRect(0, 158, 64, 50);
  g.fillStyle = 'rgba(90,15,40,0.55)'; g.fillRect(0, 0, 64, 5); g.fillRect(0, 128, 64, 5);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function muscleLab() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#1c0612'); s.fog = new THREE.Fog('#1c0612', 7, 20);
  lights(s, { sky: '#ffd6e0', ground: '#2a0718', hemi: 1.3, keyI: 2.0, keyPos: [2, 6, 7], rim: '#5fe8ff', rimI: 1.8, shadowSize: 6 });
  const L = 16;
  const ft = fiberTex(); ft.repeat.set(3, 70);
  const capTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#7a1a30'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e8566c'; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.fillStyle = '#ff8a9a'; for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const px = 128 + x * 17 + (y % 2) * 8, py = 128 + y * 16; if ((px - 128) ** 2 + (py - 128) ** 2 < 108 ** 2) { g.beginPath(); g.arc(px, py, 6, 0, 7); g.fill(); } } g.strokeStyle = '#ffd0d8'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const capM = toon('#ffffff', { map: capTex });
  const bundle = new THREE.Group(); s.add(bundle);
  const fibers = [];
  const pos = [[0, 0]]; for (let ring = 1; ring <= 2; ring++) for (let i = 0; i < ring * 6; i++) { const a = i / (ring * 6) * Math.PI * 2 + ring * 0.3; pos.push([Math.cos(a) * ring * 1.0, Math.sin(a) * ring * 1.0]); }
  pos.forEach(([y, z], i) => {
    const side = toon('#ffffff', { map: i ? ft : fiberTex('#d23a52', '#ec6a7a') }); if (i === 0) { side.map.wrapS = side.map.wrapT = THREE.RepeatWrapping; side.map.repeat.set(3, 70); }
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, L, 40, 1, false), [side, capM, capM]);
    m.rotation.z = Math.PI / 2; m.position.set(0, 1.3 + y, -1.2 + z); m.castShadow = true; m.receiveShadow = true; m.userData.front = i > 0 && z > 0.05; bundle.add(m); fibers.push(m);
  });
  const hero = fibers[0];
  // membrana (endomísio) brilhante ao redor do feixe
  const sheath = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.65, L, 48, 1, true), new THREE.MeshBasicMaterial({ color: '#ff8fb0', transparent: true, opacity: 0.06, side: THREE.BackSide, depthWrite: false }));
  sheath.rotation.z = Math.PI / 2; sheath.position.set(0, 1.3, -1.2); s.add(sheath);
  // núcleos (roxos) na superfície da fibra herói
  const nucM = toon('#7a3cff'); const nucs = [];
  for (let i = 0; i < 11; i++) { const n = ball(0.09, nucM, 14); n.scale.set(2.2, 0.7, 1); const a = (rnd(i) - 0.5) * 2.2; n.userData.base = [-4 + i * 0.8 + rnd(i + 1) * 0.3, a]; nucs.push(n); s.add(n); }
  const placeNuc = (n, R) => { const [x, a] = n.userData.base; n.position.set(x, 1.3 + Math.sin(a) * R, -1.2 + Math.cos(a) * R); n.rotation.x = -a; };
  // microlesões: rachaduras luminosas
  const cracks = new THREE.Group(); s.add(cracks); const crM = glow('#ffb347', 3);
  for (let i = 0; i < 16; i++) { const c = new THREE.Group(); let x = 0, y = 0; for (let j = 0; j < 4; j++) { const len = 0.12 + rnd(i * 9 + j) * 0.12, ang = (rnd(i * 5 + j) - 0.5) * 2.4; const seg = box(len, 0.025, 0.025, crM, 0); seg.position.set(x + Math.cos(ang) * len / 2, y + Math.sin(ang) * len / 2, 0); seg.rotation.z = ang; c.add(seg); x += Math.cos(ang) * len; y += Math.sin(ang) * len; }
    const a = (rnd(i + 40) - 0.5) * 1.8; c.userData.a = a; c.position.set(-2.6 + rnd(i + 60) * 5.2, 1.3 + Math.sin(a) * 0.46, -1.2 + Math.cos(a) * 0.46); c.rotation.x = -a; cracks.add(c); }
  const sparks = new THREE.Group(); s.add(sparks);
  for (let i = 0; i < 40; i++) { const b = ball(0.018, glow('#ffd28a', 3), 6); b.userData.d = [rnd(i) - 0.5, rnd(i + 1), rnd(i + 2) - 0.5, rnd(i + 3)]; sparks.add(b); }
  // células-satélite
  const sats = [];
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(); const mem = ball(0.2, new THREE.MeshToonMaterial({ color: '#58e6c4', transparent: true, opacity: 0.8 }), 20); g.add(mem); const nu = ball(0.09, toon('#7a3cff'), 12); g.add(nu); g.userData.i = i; s.add(g); sats.push(g); }
  // laboratório de filamentos (sarcômero) em outra região
  const sarc = new THREE.Group(); sarc.position.set(40, 1.3, 0); s.add(sarc);
  const zM = toon('#ffe0a8'); for (const x of [-2.1, 2.1]) { const z = box(0.12, 3.2, 3.2, zM, 0.04); z.position.x = x; sarc.add(z); }
  const myoM = toon('#8f4bff'), actM = toon('#ff9a3c'), headM = toon('#b98bff');
  const filaments = [];
  const grid = []; for (let r = -3; r <= 3; r++) for (let c = -2; c <= 2; c++) grid.push([r * 0.42, c * 0.5]);
  grid.forEach(([y, z], i) => {
    const thick = (Math.abs(Math.round(y / 0.42)) + Math.abs(Math.round(z / 0.5))) % 2 === 0;
    const g = new THREE.Group(); g.position.set(0, y, z); sarc.add(g);
    if (thick) { const m = cyl(0.07, 0.07, 2.4, myoM, 10); m.rotation.z = Math.PI / 2; g.add(m); for (let k = 0; k < 10; k++) { if (Math.abs(k - 4.5) < 1) continue; const h = ball(0.032, headM, 8); h.position.set(-1.05 + k * 0.23, Math.sin(k * 2.1) * 0.08, Math.cos(k * 2.1) * 0.08); g.add(h); } }
    else for (const sx of [-1, 1]) { const a = cyl(0.03, 0.03, 1.6, actM, 8); a.rotation.z = Math.PI / 2; a.position.x = sx * 1.25; g.add(a); for (let k = 0; k < 7; k++) { const bd = ball(0.035, actM, 6); bd.position.set(sx * (0.5 + k * 0.25), 0, 0.02 * Math.sin(k)); g.add(bd); } }
    const ring = Math.max(Math.abs(y) / 0.42, Math.abs(z) / 0.5); g.userData = { ring, thick }; filaments.push(g);
  });
  const sLabels = { act: bigSign('ACTINA', '#ff9a3c', 1.3, 0.42), myo: bigSign('MIOSINA', '#a46bff', 1.4, 0.42) };
  sLabels.act.position.set(1.4, 1.95, 1.7); sLabels.myo.position.set(-1.2, -1.35, 1.7); sarc.add(sLabels.act); sarc.add(sLabels.myo);
  dust(s, 260, [14, 6, 8], '#ffc2d2', [0, 1.4, -1]);
  // plataforma do Professor Pino (micro-explorador)
  const pad = new THREE.Group(); const disc = cyl(0.55, 0.62, 0.1, toon('#20294f'), 32); pad.add(disc); const ringG = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.025, 8, 40), glow('#47f0d0', 2.5)); ringG.rotation.x = Math.PI / 2; ringG.position.y = -0.03; pad.add(ringG);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.6, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#47f0d0', transparent: true, opacity: 0.12, depthWrite: false })); beam.position.y = -0.36; beam.rotation.x = Math.PI; pad.add(beam);
  s.add(pad);
  const api = {
    scene: s, hero, fibers, nucs, cracks, sparks, sats, sarc, filaments, sLabels, pad, sheath,
    thick(k) { hero.scale.set(k, 1, k); for (const n of nucs) placeNuc(n, 0.45 * k + 0.02); cracks.children.forEach((c) => { const a = c.userData.a; c.position.y = 1.3 + Math.sin(a) * (0.46 * k); c.position.z = -1.2 + Math.cos(a) * (0.46 * k); }); },
    all(k) { fibers.forEach((f) => f.scale.set(k, 1, k)); },
    front(v) { fibers.forEach((f) => { if (f.userData.front) f.visible = v; }); },
    lesions(k, t) { cracks.visible = k > 0; cracks.children.forEach((c, i) => { const a = clamp(k * 1.6 - i / 16 * 0.6); c.scale.setScalar(Math.max(0.01, a)); c.visible = a > 0.01; }); crM.color.set('#ffb347').multiplyScalar(2 + Math.sin(t * 20) * 0.8 * k); },
    spark(k, x = 0) { sparks.visible = k > 0 && k < 1; sparks.children.forEach((b) => { const d = b.userData.d; const r = easeOut(k) * (0.5 + d[3]); b.position.set(x + d[0] * r * 3, 1.8 + d[1] * r * 1.2, -0.7 + d[2] * r * 2); b.scale.setScalar(Math.max(0.01, 1 - k)); }); },
    satellites(k) {
      sats.forEach((g) => { const i = g.userData.i; const kk = clamp(k * 1.5 - i * 0.12); const tx = -2 + i * 1.0, a = 0.6 - i * 0.3; const R = 0.45 * hero.scale.y;
        const start = v3(tx - 1.5, 3.2, 1.4), end = v3(tx, 1.3 + Math.sin(a) * 0.62, -1.2 + Math.cos(a) * 0.62);
        const mv = easeOut(clamp(kk / 0.6)); g.position.lerpVectors(start, end, mv); g.position.y += Math.sin(mv * Math.PI) * 0.4;
        const merge = clamp((kk - 0.6) / 0.4); g.scale.set(1 + merge * 0.6, Math.max(0.05, 1 - merge * 0.9), 1 + merge * 0.3); g.children[0].material.opacity = 0.8 * (1 - merge); g.visible = kk > 0 && merge < 1; g.rotation.x = -a; });
    },
    newNuclei(k) { nucs.forEach((n, i) => { const isNew = i >= 6; const a = isNew ? back(clamp(k * 1.5 - (i - 6) * 0.12 - 0.5)) : 1; n.visible = a > 0.01; const sc = Math.max(0.01, a); n.scale.set(2.2 * sc, 0.7 * sc, sc); }); },
    filamentsK(k, t) { filaments.forEach((g) => { const show = g.userData.ring <= 1 ? 1 : back(clamp(k * 2.4 - (g.userData.ring - 2) * 0.6)); g.visible = show > 0.01; g.scale.setScalar(Math.max(0.01, show)); }); },
  };
  api.thick(1); api.newNuclei(1);
  return api;
}

// ---------------- quarto à noite ----------------
export function bedroom() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#0c1030'); s.fog = new THREE.Fog('#0c1030', 10, 24);
  const hemi = new THREE.HemisphereLight('#7f8cff', '#1a1030', 1.1); s.add(hemi);
  const moonL = new THREE.DirectionalLight('#bcd0ff', 1.6); moonL.position.set(-4, 6, 3); moonL.castShadow = true; moonL.shadow.mapSize.set(2048, 2048); moonL.shadow.radius = 6; Object.assign(moonL.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); s.add(moonL);
  const lamp = new THREE.PointLight('#ffb35c', 6, 6, 1.6); lamp.position.set(1.9, 1.3, -1.1); s.add(lamp);
  const floor = box(20, 0.1, 20, toon('#3a2f55'), 0); at(floor, 0, -0.05, 0, s);
  const wall = box(20, 8, 0.3, toon('#2a3170'), 0); at(wall, 0, 4, -2.6, s);
  // janela com lua
  const win = box(1.6, 1.4, 0.1, toon('#c7b48a'), 0.02); at(win, -1.6, 2.4, -2.42, s);
  const sky = sign(1.45, 1.25, textTex([], { w: 512, h: 448, draw: (g) => { const gr = g.createLinearGradient(0, 0, 0, 448); gr.addColorStop(0, '#0b1650'); gr.addColorStop(1, '#2a3f9a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 448); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { g.globalAlpha = 0.4 + rnd(i) * 0.6; g.fillRect(rnd(i + 3) * 512, rnd(i + 7) * 448, 3, 3); } g.globalAlpha = 1; g.fillStyle = '#fff3c2'; g.beginPath(); g.arc(360, 120, 60, 0, 7); g.fill(); g.fillStyle = '#122061'; g.beginPath(); g.arc(385, 105, 54, 0, 7); g.fill(); g.fillStyle = '#c7b48a'; g.fillRect(250, 0, 12, 448); g.fillRect(0, 218, 512, 12); } }), { basic: true }); at(sky, -1.6, 2.4, -2.36, s);
  // cama
  const bed = new THREE.Group(); at(bed, 0, 0, -0.6, s);
  const fr = box(1.3, 0.35, 2.4, toon('#7a4a2b'), 0.04); at(fr, 0, 0.22, 0, bed);
  const head = box(1.3, 1.0, 0.12, toon('#6a3e22'), 0.04); at(head, 0, 0.6, -1.2, bed);
  const mat = box(1.2, 0.18, 2.25, toon('#f3efe6'), 0.06); at(mat, 0, 0.48, 0.02, bed);
  const pillow = box(0.7, 0.14, 0.38, toon('#ffffff'), 0.07); at(pillow, 0, 0.64, -0.88, bed);
  const blanket = box(1.26, 0.2, 1.45, toon('#1f8f86'), 0.08); at(blanket, 0, 0.63, 0.38, bed);
  const nst = box(0.5, 0.55, 0.45, toon('#7a4a2b'), 0.03); at(nst, 1.0, 0.28, -1.1, s);
  const lb = cyl(0.04, 0.08, 0.35, toon('#f2e3c2'), 12); at(lb, 1.0, 0.73, -1.1, s); const shade = cyl(0.12, 0.18, 0.18, glow('#ffcf8a', 1.4), 16); at(shade, 1.0, 0.96, -1.1, s);
  const clockT = []; for (const h of ['23:00', '02:00', '05:00', '07:00']) clockT.push(textTex([{ t: h, size: 210, color: '#ff4d5e', glow: true }], { w: 512, h: 256, bg: '#090a12' }));
  const clock = sign(0.3, 0.15, clockT[0], { basic: true, toneMapped: false }); clock.material.color.setScalar(1.3); at(clock, 0.85, 0.65, -0.87, s); clock.rotation.y = -0.3;
  // hormônio do crescimento (partículas que descem da cabeça)
  const gh = new THREE.Group(); s.add(gh);
  for (let i = 0; i < 46; i++) { const b = ball(0.03 + rnd(i) * 0.02, glow(i % 2 ? '#7dffb0' : '#c4ff7a', 2.6), 8); b.userData.o = rnd(i + 1); b.userData.r = [rnd(i + 2) - 0.5, rnd(i + 3) - 0.5]; gh.add(b); }
  const zzz = []; for (let i = 0; i < 3; i++) { const z = glowText('Z', '#bcd0ff', 0.4, 0.4, 820); s.add(z); zzz.push(z); }
  dust(s, 120, [6, 3, 5], '#9fb0ff', [0, 1.5, -0.5]);
  return { scene: s, bed, gh, zzz, clock, clockT };
}

// ---------------- estúdio de gráficos ----------------
export function studio() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#0b1238'); s.fog = new THREE.Fog('#0b1238', 12, 26);
  lights(s, { sky: '#d8e4ff', ground: '#1a1a4a', hemi: 1.4, keyI: 2.0, keyPos: [3, 8, 6], rim: '#ff9ad5', rimI: 1.3, shadowSize: 7 });
  const gt = textTex([], { w: 512, h: 512, draw: (g) => { g.fillStyle = '#101a4a'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(90,140,255,0.35)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); } } });
  gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(10, 10);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon('#ffffff', { map: gt })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  const back_ = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), toon('#151f5a')); back_.position.set(0, 7, -6); s.add(back_);
  const banner = sign(3.6, 0.66, textTex([{ t: '»  @professorpino  «', size: 120, color: '#ffffff' }], { w: 1024, h: 186, bg: '#2140a8' })); banner.scale.setScalar(0.8); at(banner, -3.6, 3.0, -5.9, s);
  dust(s, 200, [10, 5, 8], '#9fc0ff', [0, 2.2, -1]);
  // gráfico: proteína × ganho (platô a partir de ~1,6 g/kg/dia)
  const chart = new THREE.Group(); at(chart, 0, 1.75, -1.5, s); chart.scale.setScalar(0.8);
  const W = 2.6, H = 1.8, X0 = -W / 2, Y0 = -H / 2;
  const ct = textTex([], { w: 1024, h: 720, draw: (g) => {
    g.fillStyle = 'rgba(8,12,40,0.92)'; g.beginPath(); g.roundRect(0, 0, 1024, 720, 50); g.fill(); g.strokeStyle = '#47f0d0'; g.lineWidth = 8; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(120, 80 + i * 90); g.lineTo(980, 80 + i * 90); g.stroke(); }
    g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.beginPath(); g.moveTo(120, 60); g.lineTo(120, 620); g.lineTo(990, 620); g.stroke();
    g.fillStyle = '#ffffff'; g.font = '800 46px "Roboto Condensed"'; g.textAlign = 'center';
    [0, 0.8, 1.6, 2.4, 3.2].forEach((v, i) => g.fillText(String(v).replace('.', ','), 120 + i * 215, 676));
    g.font = '800 40px "Roboto Condensed"'; g.fillText('PROTEÍNA POR DIA (g por kg)', 560, 712 - 4);
    g.save(); g.translate(60, 340); g.rotate(-Math.PI / 2); g.fillText('GANHO DE MÚSCULO', 0, 0); g.restore();
  } });
  const board = sign(W + 0.6, (W + 0.6) * 720 / 1024, ct, { basic: true }); chart.add(board);
  const px = (v) => -1.355 + v / 3.2 * 2.53, py = (g) => -0.935 + g * 1.65; // eixos dentro da textura
  const pts = []; for (let i = 0; i <= 80; i++) { const v = i / 80 * 3.2; const g = 1 - Math.exp(-v * 2.1); pts.push(v3(px(v), py(g * 0.95 / (1 - Math.exp(-3.2 * 2.1))), 0.03)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, 0.028, 8), glow('#f6b730', 2.2)); chart.add(tube);
  const vline = new THREE.Group(); chart.add(vline); for (let i = 0; i < 14; i++) { const d = box(0.025, 0.07, 0.01, glow('#ff5a6e', 2.2), 0); d.position.set(px(1.6), py(0) + 0.06 + i * 0.12, 0.04); vline.add(d); }
  const teto = bigSign('TETO: 1,6 g', '#ff5a6e', 0.95, 0.3); teto.position.set(px(1.6), py(1.05) + 0.12, 0.06); chart.add(teto);
  const flat = new THREE.Mesh(new THREE.PlaneGeometry(px(3.2) - px(1.6), py(1.0) - py(0)), new THREE.MeshBasicMaterial({ color: '#ff5a6e', transparent: true, opacity: 0.1, depthWrite: false })); flat.position.set((px(1.6) + px(3.2)) / 2, (py(1.0) + py(0)) / 2, 0.02); chart.add(flat);
  const dot = ball(0.06, glow('#ffffff', 3), 14); chart.add(dot);
  const chartApi = { group: chart, set(k, t, dotV) { const n = Math.floor(clamp(k) * tube.geometry.index.count / 3) * 3; tube.geometry.setDrawRange(0, n); vline.visible = k > 0.55; teto.visible = k > 0.6; flat.visible = k > 0.6; dot.visible = dotV != null; if (dotV != null) { const v = dotV; const g = (1 - Math.exp(-v * 2.1)) * 0.95 / (1 - Math.exp(-3.2 * 2.1)); dot.position.set(px(v), py(g), 0.07); } } };
  // bateria (creatina → ATP)
  const bat = new THREE.Group(); at(bat, 0, 1.6, -1.2, s);
  const shell = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.2, 8, 28), new THREE.MeshToonMaterial({ color: '#c9e6ff', transparent: true, opacity: 0.35, depthWrite: false })); bat.add(shell);
  const tip = cyl(0.18, 0.18, 0.16, toon('#c9ccd6'), 20); tip.position.y = 1.08; bat.add(tip);
  const cells = []; for (let i = 0; i < 5; i++) { const c = cyl(0.32, 0.32, 0.2, glow('#38e07b', 1.6), 28); c.position.y = -0.56 + i * 0.28; bat.add(c); cells.push(c); }
  const bolt = sign(0.9, 0.9, textTex([], { w: 512, h: 512, draw: (g) => { g.shadowColor = '#ffe14a'; g.shadowBlur = 30; g.fillStyle = '#ffe14a'; g.beginPath(); g.moveTo(300, 30); g.lineTo(130, 290); g.lineTo(250, 290); g.lineTo(200, 480); g.lineTo(390, 200); g.lineTo(270, 200); g.closePath(); g.fill(); } }), { basic: true, toneMapped: false }); bolt.material.color.setScalar(1.5); bolt.position.set(0, 0, 0.5); bat.add(bolt);
  const atp = bigSign('ATP', '#ffe14a', 0.8, 0.32); atp.position.set(0, 1.45, 0.2); bat.add(atp);
  const batApi = { group: bat, set(k, t) { cells.forEach((c, i) => { const on = clamp(k * 5 - i); c.visible = on > 0.02; c.scale.set(1, Math.max(0.01, on), 1); c.material.color.set(k < 0.4 ? '#ff5a4c' : k < 0.75 ? '#f6b730' : '#38e07b').multiplyScalar(1.6 + 0.4 * Math.sin(t * 12)); }); bolt.scale.setScalar(1 + 0.08 * Math.sin(t * 9)); } };
  // cérebro → nervo → fibras acendendo
  const neuro = new THREE.Group(); at(neuro, 0, 0, -1.2, s);
  const brain = brainMesh(); brain.position.set(0, 3.15, 0); brain.scale.setScalar(0.85); neuro.add(brain);
  const ncurve = new THREE.CatmullRomCurve3([v3(0, 2.7, 0), v3(0.3, 2.1, 0.1), v3(-0.2, 1.6, 0.1), v3(0, 1.15, 0)]);
  const nerve = new THREE.Mesh(new THREE.TubeGeometry(ncurve, 60, 0.05, 8), toon('#ffe08a')); neuro.add(nerve);
  const fibG = new THREE.Group(); fibG.position.set(0, 0.55, 0); neuro.add(fibG); const fibs = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const m = new THREE.MeshToonMaterial({ color: '#b8344c', emissive: new THREE.Color('#ffd23a'), emissiveIntensity: 0 }); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.25, 24), m); f.rotation.x = Math.PI / 2; f.position.set((c - 2.5) * 0.32, r * 0.32 - 0.32, 0); f.castShadow = true; fibG.add(f); fibs.push(f); }
  const pulses = []; for (let i = 0; i < 4; i++) { const p = ball(0.07, glow('#ffffff', 4), 10); neuro.add(p); pulses.push(p); }
  const neuroApi = { group: neuro, set(k, t, lit) { pulses.forEach((p, i) => { const u = ((t * 1.3 + i / 4) % 1); p.position.copy(ncurve.getPoint(u)); p.visible = k > 0; }); fibs.forEach((f, i) => { const on = (i * 7) % 18 < lit; f.material.emissiveIntensity = on ? 0.3 + 0.12 * Math.sin(t * 14 + i) : 0; }); brain.material.emissive?.set('#ff6fa8'); } };
  brain.material = new THREE.MeshToonMaterial({ color: '#ff9fbd', emissive: new THREE.Color('#ff6fa8'), emissiveIntensity: 0.15 });
  // calendário
  const days = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'].map((d) => textTex([{ t: d, size: 300, color: '#1b1d26' }], { w: 512, h: 512, bg: '#ffffff', draw: (g) => { g.fillStyle = '#ef5a4c'; g.fillRect(0, 0, 512, 110); } }));
  const cal = new THREE.Group(); at(cal, 0, 2.3, -1.4, s);
  const page = sign(1.1, 1.1, days[0], { basic: true }); page.material.color.setScalar(0.8); cal.add(page); const calBack = box(1.18, 1.18, 0.06, toon('#c9ccd6'), 0.03); calBack.position.z = -0.04; cal.add(calBack);
  for (const x of [-0.3, 0.3]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 12), toon('#30333f')); r.position.set(x, 0.56, 0.02); cal.add(r); }
  const calApi = { group: cal, set(i, flip) { page.material.map = days[i % 7]; page.rotation.x = flip < 0.35 ? -flip / 0.35 * 1.2 : 0; } };
  // pilha de estudos
  const papers = new THREE.Group(); at(papers, 0, 0, -1.2, s); const pM = [toon('#ffffff'), toon('#e8eefc'), toon('#fff6dc')];
  for (let i = 0; i < 26; i++) { const p = box(0.85, 0.035, 0.6, pM[i % 3], 0.005); p.userData.i = i; p.userData.r = (rnd(i) - 0.5) * 0.5; papers.add(p); }
  const papersApi = { group: papers, set(k) { papers.children.forEach((p) => { const i = p.userData.i; const a = clamp(k * 30 - i); const fall = 1 - easeOut(a); p.visible = a > 0; p.position.set(p.userData.r * 0.15 + fall * 0.8, 0.02 + i * 0.04 + fall * 2, fall * 0.5); p.rotation.y = p.userData.r + fall * 2; }); } };
  return { scene: s, chart: chartApi, bat: batApi, neuro: neuroApi, cal: calApi, papers: papersApi };
}
