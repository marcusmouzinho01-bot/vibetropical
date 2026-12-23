// Cenários do EP. 09 (iPhone 17 Pro Max por dentro): celular gigante em vista explodida, chip, câmara de vapor,
// bateria, prisma da teleobjetiva, motor de vibração e régua.
import { THREE, toon, glow, box, cyl, ball, at, textTex, sign, lights, dust, rnd, lerp, clamp, easeOut, back, prog, v3 } from './world.js';

// medidas do celular gigante (10× o real: 163 × 78 × 8,75 mm)
export const PW = 0.78, PH = 1.63, PD = 0.0875;
const ORANGE = '#e8772e', ORANGE_D = '#b9551c';

function rr(w, h, r) { const s = new THREE.Shape(); const x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function slab(w, h, d, mat, r = 0.08) { const g = new THREE.ExtrudeGeometry(rr(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -d / 2); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m; }

// tela: papel de parede, ilha, relógio e ícones genéricos
function screenTex() {
  return textTex([], { w: 512, h: 1070, draw: (g) => {
    const gr = g.createLinearGradient(0, 0, 512, 1070); gr.addColorStop(0, '#ff9a3c'); gr.addColorStop(0.5, '#d6386b'); gr.addColorStop(1, '#3a1f8a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 1070);
    g.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(80 + i * 90, 700 + Math.sin(i) * 120, 140, 0, 7); g.fill(); }
    g.fillStyle = '#000'; g.beginPath(); g.roundRect(186, 26, 140, 42, 21); g.fill();
    g.fillStyle = '#fff'; g.font = '700 150px "Roboto Condensed"'; g.textAlign = 'center'; g.fillText('10:09', 256, 260);
    g.font = '600 40px "Roboto Condensed"'; g.fillText('terça-feira, 23', 256, 110);
    const cols = ['#38e07b', '#2d7fe0', '#f6b730', '#ef5a4c', '#9b5cff', '#47f0d0', '#ff7ab0', '#ffffff'];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = cols[(r * 4 + c) % 8]; g.beginPath(); g.roundRect(46 + c * 110, 380 + r * 130, 82, 82, 22); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.roundRect(30, 940, 452, 106, 40); g.fill();
    for (let c = 0; c < 4; c++) { g.fillStyle = cols[(c + 3) % 8]; g.beginPath(); g.roundRect(56 + c * 110, 952, 82, 82, 22); g.fill(); }
  } });
}
function pcbTex() {
  return textTex([], { w: 512, h: 512, draw: (g) => {
    g.fillStyle = '#123d2a'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(230,190,80,0.65)'; g.lineWidth = 3;
    for (let i = 0; i < 60; i++) { g.beginPath(); let x = rnd(i) * 512, y = rnd(i + 1) * 512; g.moveTo(x, y); for (let k = 0; k < 4; k++) { if (k % 2) x += (rnd(i + k) - 0.5) * 200; else y += (rnd(i + k + 9) - 0.5) * 200; g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = '#d9b45a'; for (let i = 0; i < 120; i++) { g.beginPath(); g.arc(rnd(i + 300) * 512, rnd(i + 301) * 512, 3, 0, 7); g.fill(); }
  } });
}
function chipLabel(txt, sub) { return textTex([{ t: txt, size: 150, color: '#e9edf5', y: 230 }, { t: sub, size: 52, color: '#9aa3b5', y: 340 }], { w: 512, h: 512, bg: '#2b2f3a', draw: (g) => { g.strokeStyle = '#5a6070'; g.lineWidth = 10; g.strokeRect(14, 14, 484, 484); } }); }

export function phone() {
  const root = new THREE.Group();
  const P = {}; // peças
  const alu = toon(ORANGE), aluD = toon(ORANGE_D);
  // carcaça unibody (traseira + laterais)
  P.back = new THREE.Group(); root.add(P.back);
  const shell = slab(PW, PH, PD * 0.55, alu, 0.1); shell.position.z = -PD * 0.22; P.back.add(shell);
  const glassWin = slab(PW * 0.62, PH * 0.42, 0.006, toon('#d97a3e'), 0.04); glassWin.position.set(0, -0.32, -PD * 0.52); P.back.add(glassWin);
  // planalto da câmera (barra de ponta a ponta)
  const plat = slab(PW - 0.01, 0.42, 0.03, aluD, 0.09); plat.position.set(0, PH / 2 - 0.23, -PD * 0.58); P.back.add(plat);
  P.lenses = [];
  const lensM = toon('#15161c'), ringM = toon('#c9ccd6'), glassM = new THREE.MeshToonMaterial({ color: '#2a3c66', emissive: new THREE.Color('#0c1440') });
  for (const [x, y] of [[-0.2, PH / 2 - 0.14], [-0.2, PH / 2 - 0.33], [-0.05, PH / 2 - 0.235]]) {
    const L = new THREE.Group(); L.position.set(x, y, -PD * 0.62); P.back.add(L);
    const r = cyl(0.075, 0.08, 0.035, ringM, 32); r.rotation.x = Math.PI / 2; L.add(r);
    const k = cyl(0.062, 0.062, 0.04, lensM, 32); k.rotation.x = Math.PI / 2; L.add(k);
    const g = new THREE.Mesh(new THREE.CircleGeometry(0.045, 32), glassM.clone()); g.position.z = -0.021; g.rotation.y = Math.PI; L.add(g);
    L.userData.glass = g; P.lenses.push(L);
  }
  const flash = cyl(0.025, 0.025, 0.02, toon('#fff3d6'), 20); flash.rotation.x = Math.PI / 2; flash.position.set(0.2, PH / 2 - 0.15, -PD * 0.62); P.back.add(flash);
  const lidar = cyl(0.025, 0.025, 0.02, toon('#111'), 20); lidar.rotation.x = Math.PI / 2; lidar.position.set(0.2, PH / 2 - 0.32, -PD * 0.62); P.back.add(lidar);
  // botões
  for (const [y, h] of [[0.3, 0.16], [0.08, 0.16]]) { const b = box(0.012, h, 0.03, alu, 0.006); b.position.set(-PW / 2 - 0.006, y, 0); P.back.add(b); }
  const side = box(0.012, 0.22, 0.03, alu, 0.006); side.position.set(PW / 2 + 0.006, 0.25, 0); P.back.add(side);
  const camCtl = box(0.012, 0.1, 0.03, toon('#3a3d48'), 0.006); camCtl.position.set(PW / 2 + 0.006, -0.25, 0); P.back.add(camCtl);
  // tela (vidro na frente)
  P.screen = new THREE.Group(); root.add(P.screen);
  const bezel = slab(PW - 0.004, PH - 0.004, 0.012, toon('#0a0a0e'), 0.1); P.screen.add(bezel);
  const scrMat = new THREE.MeshBasicMaterial({ map: screenTex(), toneMapped: false }); P.scrMat = scrMat;
  const scr = new THREE.Mesh(new THREE.ShapeGeometry(rr(PW - 0.04, PH - 0.04, 0.085)), scrMat);
  { const uv = scr.geometry.attributes.uv, pos = scr.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / (PW - 0.04) + 0.5, pos.getY(i) / (PH - 0.04) + 0.5); }
  scr.position.z = 0.0135; P.screen.add(scr); P.scr = scr;
  P.screen.position.z = PD / 2 - 0.006;
  // placa lógica (metade de cima)
  P.board = new THREE.Group(); root.add(P.board);
  const pcb = box(PW - 0.12, 0.62, 0.012, toon('#ffffff', { map: pcbTex() }), 0.01); P.board.add(pcb);
  P.chip = new THREE.Group(); P.chip.position.set(-0.05, 0.02, 0.014); P.board.add(P.chip);
  const chipB = box(0.2, 0.2, 0.018, toon('#ffffff', { map: chipLabel('A19 PRO', '3 nm') }), 0.006); P.chip.add(chipB);
  P.chipGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ color: '#ff5a2a', transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); P.chipGlow.position.z = 0.012; P.chip.add(P.chipGlow);
  const small = [[0.18, 0.18, 0.13, 0.1, 'RAM 12GB'], [0.18, -0.16, 0.12, 0.09, 'N1'], [-0.2, -0.2, 0.1, 0.08, 'MODEM'], [0.2, 0.0, 0.08, 0.06, '']];
  for (const [x, y, w, h, l] of small) { const c = box(w, h, 0.012, toon('#ffffff', { map: textTex([{ t: l, size: 90, color: '#cfd5e0' }], { w: 512, h: 384, bg: '#30343f' }) }), 0.004); c.position.set(x, y, 0.012); P.board.add(c); }
  P.board.position.set(0, 0.42, 0);
  // câmara de vapor (placa prateada sobre a placa lógica)
  P.vapor = new THREE.Group(); root.add(P.vapor);
  const vpM = new THREE.MeshToonMaterial({ color: '#c9ced8', emissive: new THREE.Color('#000000') }); P.vpM = vpM;
  const vp = box(PW - 0.16, 0.66, 0.01, vpM, 0.02); P.vapor.add(vp);
  P.water = new THREE.Mesh(new THREE.PlaneGeometry(PW - 0.2, 0.6), new THREE.MeshBasicMaterial({ color: '#36b9ff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); P.water.position.z = 0.007; P.vapor.add(P.water);
  P.vapor.position.set(0, 0.42, 0);
  // bateria (metade de baixo) na bandeja
  P.battery = new THREE.Group(); root.add(P.battery);
  const tray = box(PW - 0.08, 0.86, 0.008, toon('#a7adb8'), 0.02); tray.position.z = -0.012; P.battery.add(tray);
  const batT = textTex([{ t: 'BATERIA', size: 110, color: '#e9edf5', y: 170 }, { t: '≈ 5.000 mAh', size: 80, color: '#38e07b', y: 300 }], { w: 512, h: 512, bg: '#1d2027', draw: (g) => { g.fillStyle = '#2c303a'; g.fillRect(20, 20, 472, 472); } });
  const bat = box(PW - 0.14, 0.78, 0.035, toon('#ffffff', { map: batT }), 0.02); P.battery.add(bat); P.batBody = bat;
  P.screws = []; for (const [x, y] of [[-0.3, 0.38], [0.3, 0.38], [-0.3, -0.38], [0.3, -0.38]]) { const s = new THREE.Group(); s.position.set(x, y, 0.0); P.battery.add(s); const h = cyl(0.018, 0.018, 0.012, toon('#d9dde6'), 14); h.rotation.x = Math.PI / 2; s.add(h); const c = box(0.024, 0.005, 0.004, toon('#30333d'), 0); c.position.z = 0.007; s.add(c); const c2 = c.clone(); c2.rotation.z = Math.PI / 2; s.add(c2); P.screws.push(s); }
  P.glue = []; for (const x of [-0.15, 0.15]) { const gl = box(0.08, 0.6, 0.004, glow('#e8f6ff', 1.0), 0.002); gl.position.set(x, 0, -0.02); P.battery.add(gl); P.glue.push(gl); }
  P.battery.position.set(0, -0.36, 0);
  // motor de vibração e alto-falante (embaixo)
  P.taptic = box(0.2, 0.08, 0.03, toon('#5a5f6c'), 0.01); P.taptic.position.set(-0.2, -0.75, 0); root.add(P.taptic);
  P.spk = box(0.16, 0.07, 0.03, toon('#2b2f3a'), 0.01); P.spk.position.set(0.2, -0.75, 0); root.add(P.spk);
  // anel do MagSafe (ímãs)
  P.mag = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 8, 48), toon('#8a909c')); P.mag.position.set(0, -0.3, -0.03); root.add(P.mag);
  // brilho da água (raio X)
  P.drop = new THREE.Group(); root.add(P.drop);
  const dM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#5fd0ff').multiplyScalar(1.8), transparent: true, opacity: 0.9, toneMapped: false });
  const d1 = ball(0.09, dM, 24); d1.scale.set(1, 1.15, 1); P.drop.add(d1); const d2 = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.12, 24), dM); d2.position.y = 0.12; P.drop.add(d2);
  P.drop.position.set(-0.05, 0.42, 0.06); P.drop.visible = false;
  const shellMats = [alu, aluD, bezel.material, toon('#d97a3e')]; shell.userData.mats = shellMats;
  const all = [shell, glassWin, plat, bezel, side, camCtl];
  root.userData = {
    P,
    // vista explodida: 0 = fechado; 1 = peças espalhadas pelo eixo z
    explode(k, spread = 1) {
      const e = k * spread;
      P.screen.position.z = PD / 2 - 0.006 + e * 0.75;
      P.vapor.position.z = e * 0.45; P.board.position.z = e * 0.2; P.battery.position.z = e * 0.25;
      P.taptic.position.z = e * 0.15; P.spk.position.z = e * 0.15; P.mag.position.z = -0.03 - e * 0.2;
      P.back.position.z = -e * 0.45;
    },
    xray(k) { for (const m of [shell, glassWin, plat, bezel]) { m.material.transparent = k > 0; m.material.opacity = 1 - 0.8 * k; m.material.depthWrite = k < 0.5; } scr.visible = k < 0.5; },
    bright(k) { P.scrMat.color.setScalar(k); },
  };
  root.userData.explode(0); root.userData.bright(1);
  return root;
}

// ---------------- laboratório (palco escuro com pódio giratório) ----------------
export function lab() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#070a1c'); s.fog = new THREE.Fog('#070a1c', 9, 22);
  lights(s, { sky: '#dbe6ff', ground: '#161a40', hemi: 1.3, keyI: 2.2, keyPos: [3, 8, 6], rim: '#5fd0ff', rimI: 1.8, shadowSize: 6 });
  const gt = textTex([], { w: 512, h: 512, draw: (g) => { g.fillStyle = '#0b1030'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(90,170,255,0.32)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); } } });
  gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(10, 10);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon('#ffffff', { map: gt })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  const back_ = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), toon('#0a0f30')); back_.position.set(0, 7, -6); s.add(back_);
  const banner = sign(3.6, 0.66, textTex([{ t: '»  @professorpino  «', size: 120, color: '#ffffff' }], { w: 1024, h: 186, bg: '#c4551c' })); banner.scale.setScalar(0.75); at(banner, -2.2, 3.1, -5.9, s);
  // pódio
  const ped = new THREE.Group(); s.add(ped);
  const base = cyl(0.62, 0.7, 0.16, toon('#1a2050'), 48); base.position.y = 0.08; ped.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.02, 8, 64), glow('#ff8a3c', 2.4)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.16; ped.add(ring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 4, 48, 1, true), new THREE.MeshBasicMaterial({ color: '#7ad8ff', transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide })); beam.position.y = 2.1; ped.add(beam);
  // dinheiro caindo
  const cash = new THREE.Group(); s.add(cash);
  const billT = textTex([{ t: 'R$ 100', size: 120, color: '#0f3d2a' }], { w: 512, h: 256, bg: '#7fd6a2', draw: (g) => { g.strokeStyle = '#2f7a52'; g.lineWidth = 14; g.strokeRect(12, 12, 488, 232); } });
  for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), new THREE.MeshToonMaterial({ map: billT, side: THREE.DoubleSide })); b.userData.d = [rnd(i) - 0.5, rnd(i + 1), rnd(i + 2) - 0.5, rnd(i + 3)]; cash.add(b); }
  cash.userData.set = (t, on) => { cash.visible = on > 0; cash.children.forEach((b, i) => { const d = b.userData.d; const y = 3.4 - ((t * (0.9 + d[3] * 0.5) + d[1] * 3.4) % 3.4); b.position.set(d[0] * 2.4, y, d[2] * 1.6 + 0.4); b.rotation.set(t * (1 + d[3]) + i, t * 0.7 + i, Math.sin(t * 2 + i) * 0.6); }); };
  dust(s, 200, [10, 5, 8], '#ffc79f', [0, 2.2, -1]);
  return { scene: s, ped, cash, beam };
}

// ---------------- chip por dentro ----------------
export function chipLab() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#040814'); s.fog = new THREE.Fog('#040814', 6, 16);
  s.add(new THREE.HemisphereLight('#bcd0ff', '#0a0a20', 1.3)); const k = new THREE.DirectionalLight('#ffffff', 1.6); k.position.set(2, 5, 4); s.add(k);
  // pastilha (die) com blocos: CPU, GPU, Neural Engine, cache
  const dieT = textTex([], { w: 1024, h: 1024, draw: (g) => {
    g.fillStyle = '#1a2233'; g.fillRect(0, 0, 1024, 1024);
    const blk = (x, y, w, h, c, l) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 4; g.strokeRect(x, y, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + rnd(i + x) * w, y + rnd(i + y) * h, 8, 8); } if (l) { g.fillStyle = '#fff'; g.font = '800 54px "Roboto Condensed"'; g.textAlign = 'center'; g.fillText(l, x + w / 2, y + h / 2 + 18); } };
    blk(40, 40, 440, 300, '#3a6ee8', 'CPU'); blk(520, 40, 464, 420, '#2fb36b', 'GPU'); blk(40, 380, 440, 260, '#9b5cff', 'NEURAL'); blk(520, 500, 464, 200, '#e0a63a', 'CACHE'); blk(40, 680, 944, 300, '#2a3550', '');
    g.strokeStyle = 'rgba(120,200,255,0.25)'; g.lineWidth = 2; for (let i = 0; i < 80; i++) { g.beginPath(); g.moveTo(40 + rnd(i) * 944, 680); g.lineTo(40 + rnd(i) * 944, 980); g.stroke(); }
  } });
  const die = box(2.2, 2.2, 0.06, toon('#ffffff', { map: dieT }), 0.02); die.position.set(0, 1.4, -0.8); s.add(die);
  // transistores: fileiras de "aletas" brilhantes (instanciadas)
  const n = 26 * 18; const fin = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.022, 0.05), glow('#7ad8ff', 1.8), n);
  const m4 = new THREE.Matrix4(); let i = 0; for (let r = 0; r < 18; r++) for (let c = 0; c < 26; c++) { m4.makeTranslation(-1.0 + c * 0.08, 0.6 + r * 0.09, 0.4); fin.setMatrixAt(i++, m4); }
  s.add(fin); fin.visible = false;
  // fio de cabelo em corte (disco marrom) com fileira de transistores
  const hair = new THREE.Group(); s.add(hair); hair.position.set(0, 1.45, 0.2);
  const hairT = textTex([], { w: 512, h: 512, draw: (g) => { const gr = g.createRadialGradient(256, 256, 20, 256, 256, 256); gr.addColorStop(0, '#8a5a32'); gr.addColorStop(0.8, '#6a3e1e'); gr.addColorStop(1, '#4a2a12'); g.fillStyle = gr; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,220,180,0.25)'; g.lineWidth = 6; for (let r = 60; r < 250; r += 40) { g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); } } });
  const disc = cyl(0.95, 0.95, 0.2, [toon('#5a3214'), toon('#ffffff', { map: hairT }), toon('#5a3214')], 64); disc.rotation.x = Math.PI / 2; hair.add(disc);
  const row = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.05, 0.02), glow('#7ad8ff', 2.4), 150); for (let j = 0; j < 150; j++) { m4.makeTranslation(-0.93 + j * 0.0125, 0, 0.12); row.setMatrixAt(j, m4); } hair.add(row);
  hair.visible = false;
  dust(s, 160, [8, 5, 6], '#7ad8ff', [0, 1.5, -0.5]);
  return {
    scene: s, die, fin, hair, row,
    wave(t, on = 1) { fin.visible = on > 0; const c = new THREE.Color(); for (let j = 0; j < n; j++) { const r = Math.floor(j / 26), cc = j % 26; const v = 0.5 + 0.5 * Math.sin(t * 8 - cc * 0.5 - r * 0.3); c.set('#7ad8ff').lerp(new THREE.Color('#ffffff'), v).multiplyScalar(0.6 + v * 1.6); fin.setColorAt(j, c); } fin.instanceColor.needsUpdate = true; },
    fill(k) { row.count = Math.max(1, Math.floor(150 * clamp(k))); },
  };
}

// ---------------- câmara de vapor em corte ----------------
export function vaporLab() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#071022'); s.fog = new THREE.Fog('#071022', 6, 16);
  lights(s, { sky: '#dfe9ff', ground: '#101a38', hemi: 1.3, keyI: 1.8, keyPos: [2, 7, 5], rim: '#5fd0ff', rimI: 1.6, shadowSize: 5 });
  const g = new THREE.Group(); g.position.set(0, 1.35, 0); g.scale.setScalar(0.6); s.add(g);
  const W_ = 2.0, D_ = 1.1;
  // placa de baixo, treliça e tampa transparente
  const bot = box(W_, 0.05, D_, toon('#c3c9d4'), 0.02); bot.position.y = -0.12; g.add(bot);
  const latT = textTex([], { w: 512, h: 512, draw: (c) => { c.fillStyle = '#9aa2b0'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#d9dee8'; c.lineWidth = 6; for (let i = -512; i < 1024; i += 28) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 512, 512); c.moveTo(i + 512, 0); c.lineTo(i, 512); c.stroke(); } } });
  const lat = new THREE.Mesh(new THREE.PlaneGeometry(W_ - 0.1, D_ - 0.1), toon('#ffffff', { map: latT })); lat.rotation.x = -Math.PI / 2; lat.position.y = -0.09; g.add(lat);
  const topM = new THREE.MeshToonMaterial({ color: '#dfe6f2', transparent: true, opacity: 0.22, depthWrite: false });
  const top = box(W_, 0.04, D_, topM, 0.02); top.position.y = 0.14; g.add(top);
  const wallM = new THREE.MeshToonMaterial({ color: '#c3c9d4' });
  for (const [x, z, w, d] of [[0, D_ / 2, W_, 0.04], [0, -D_ / 2, W_, 0.04], [W_ / 2, 0, 0.04, D_], [-W_ / 2, 0, 0.04, D_]]) { const wl = box(w, 0.26, d, wallM, 0.01); wl.position.set(x, 0.01, z); g.add(wl); }
  // chip quente embaixo
  const chip = box(0.5, 0.08, 0.5, toon('#2b2f3a'), 0.02); chip.position.y = -0.2; g.add(chip);
  const hot = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), new THREE.MeshBasicMaterial({ color: '#ff4a1a', transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); hot.rotation.x = -Math.PI / 2; hot.position.y = -0.085; g.add(hot);
  // gotas (água) e vapor
  const dropM = new THREE.MeshToonMaterial({ color: '#2fa8ff', emissive: new THREE.Color('#0a3a6a') });
  const steamM = new THREE.MeshBasicMaterial({ color: '#eaf6ff', transparent: true, opacity: 0.6, depthWrite: false });
  const parts = [];
  for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), dropM); const v = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), steamM); g.add(m); g.add(v); parts.push({ m, v, a: rnd(i) * Math.PI * 2, r: 0.2 + rnd(i + 1) * 0.6, ph: rnd(i + 2) }); }
  // feixe do laser e faíscas
  const laser = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.4, 8), glow('#ff3b6b', 3)); g.add(laser);
  const sparks = []; for (let i = 0; i < 30; i++) { const sp = ball(0.012, glow('#ffd36a', 3), 6); g.add(sp); sparks.push(sp); }
  const seam = new THREE.Mesh(new THREE.BufferGeometry(), glow('#ffb36a', 2.2)); g.add(seam);
  const per = new THREE.CurvePath(); const hw = W_ / 2, hd = D_ / 2, y = 0.14; const pts = [v3(-hw, y, hd), v3(hw, y, hd), v3(hw, y, -hd), v3(-hw, y, -hd), v3(-hw, y, hd)]; for (let i = 0; i < 4; i++) per.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
  seam.geometry = new THREE.TubeGeometry(per, 200, 0.012, 6, false);
  const label = sign(1.2, 0.3, textTex([{ t: 'ÁGUA', size: 150, color: '#5fd0ff' }], { w: 512, h: 128 }), { basic: true }); label.position.set(0, 0.5, 0.3); g.add(label); label.visible = false;
  dust(s, 140, [8, 4, 6], '#9fd8ff', [0, 1.6, -0.5]);
  return {
    scene: s, g, hot, laser, label, top,
    // ciclo: k=0 água; esquenta → vapor sobe/espalha → condensa nas bordas → volta pela treliça
    cycle(t, heat, on = 1) {
      hot.material.opacity = heat * (0.65 + Math.sin(t * 12) * 0.1);
      parts.forEach((p, i) => {
        const u = (t * 0.45 + p.ph) % 1;
        const ca = Math.cos(p.a), sa = Math.sin(p.a);
        if (!on) { p.m.visible = p.v.visible = false; return; }
        if (heat < 0.05) { p.v.visible = false; p.m.visible = true; p.m.position.set(ca * p.r * 0.9, -0.07, sa * p.r * 0.45); p.m.scale.setScalar(1); return; }
        // fase 0–0.4: vapor sai do centro e se espalha por cima; 0.4–0.55 condensa; 0.55–1 volta como gota pela treliça
        if (u < 0.45) { const k = u / 0.45; p.v.visible = true; p.m.visible = false; const rr = lerp(0.1, 0.95, k); p.v.position.set(ca * rr * 0.98, lerp(-0.05, 0.09, Math.min(1, k * 3)), sa * rr * 0.5); p.v.scale.setScalar(0.6 + k * 0.6); }
        else { const k = (u - 0.45) / 0.55; p.v.visible = false; p.m.visible = true; const rr = lerp(0.95, 0.1, k); p.m.position.set(ca * rr * 0.98, -0.07, sa * rr * 0.5); p.m.scale.setScalar(k < 0.1 ? k * 10 : 1); }
      });
    },
    weld(k, t) {
      laser.visible = k > 0 && k < 1; const n = seam.geometry.index.count; seam.geometry.setDrawRange(0, Math.floor(clamp(k) * n / 3) * 3); seam.visible = k > 0;
      const p = per.getPoint(clamp(k)); laser.position.set(p.x, p.y + 1.2, p.z);
      sparks.forEach((sp, i) => { sp.visible = laser.visible; const u = (t * 3 + rnd(i)) % 1; sp.position.set(p.x + (rnd(i + 1) - 0.5) * u * 0.6, p.y + u * 0.3 - u * u * 0.5, p.z + (rnd(i + 2) - 0.5) * u * 0.6); });
    },
  };
}

// ---------------- prisma da teleobjetiva (tetraprisma) ----------------
export function prismLab() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#05081a'); s.fog = new THREE.Fog('#05081a', 6, 16);
  s.add(new THREE.HemisphereLight('#cfe0ff', '#0a0a20', 1.2)); const k = new THREE.DirectionalLight('#ffffff', 1.4); k.position.set(2, 5, 5); s.add(k);
  const g = new THREE.Group(); g.position.set(-0.27, 1.45, -0.3); g.scale.setScalar(0.6); s.add(g);
  // corpo de vidro do prisma (forma de "trapézio" extrudado)
  const sh = new THREE.Shape(); sh.moveTo(-0.9, -0.55); sh.lineTo(0.9, -0.55); sh.lineTo(0.55, 0.55); sh.lineTo(-0.55, 0.55); sh.lineTo(-0.9, -0.55);
  const pg = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }); pg.translate(0, 0, -0.25);
  const glass = new THREE.Mesh(pg, new THREE.MeshToonMaterial({ color: '#8fe3ff', transparent: true, opacity: 0.28, depthWrite: false })); g.add(glass);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(pg, 20), new THREE.LineBasicMaterial({ color: '#bff1ff' })); g.add(edges);
  // caminho da luz: entra de cima, bate 4 vezes e sai para o sensor
  const P = [v3(-0.7, 1.4, 0), v3(-0.7, 0.42, 0), v3(-0.62, -0.45, 0), v3(0.62, -0.45, 0), v3(0.7, 0.42, 0), v3(1.7, 0.42, 0)];
  const path = new THREE.CurvePath(); for (let i = 0; i < P.length - 1; i++) path.add(new THREE.LineCurve3(P[i], P[i + 1]));
  const beam = new THREE.Mesh(new THREE.TubeGeometry(path, 400, 0.022, 8, false), glow('#fff27a', 3)); g.add(beam);
  const hits = [1, 2, 3, 4].map((i) => { const b = ball(0.06, glow('#ffffff', 3), 12); b.position.copy(P[i]); g.add(b); return b; });
  const nums = [1, 2, 3, 4].map((i, j) => { const n = sign(0.3, 0.3, textTex([{ t: String(j + 1), size: 200, color: '#ffe14a' }], { w: 256, h: 256 }), { basic: true }); n.position.copy(P[i]).add(v3(j < 2 ? -0.28 : 0.28, j === 0 || j === 3 ? 0.1 : -0.22, 0.1)); g.add(n); return n; });
  const sensor = box(0.08, 0.7, 0.5, toon('#6a3cff', { emissive: new THREE.Color('#2a0a80') }), 0.01); sensor.position.set(1.78, 0.42, 0); g.add(sensor);
  const lens = cyl(0.25, 0.25, 0.06, new THREE.MeshToonMaterial({ color: '#2a3c66', transparent: true, opacity: 0.8 }), 32); lens.position.set(-0.7, 1.15, 0); g.add(lens);
  dust(s, 140, [8, 4, 6], '#fff2b0', [0, 1.6, -0.5]);
  return {
    scene: s, g, sensor,
    shine(k) { const n = beam.geometry.index.count; beam.geometry.setDrawRange(0, Math.floor(clamp(k) * n / 3) * 3); const seg = clamp(k) * 5; hits.forEach((h, i) => { h.visible = seg > i + 1; nums[i].visible = seg > i + 1; nums[i].scale.setScalar(back(clamp((seg - i - 1) * 2))); }); sensor.material.emissive.set('#2a0a80').lerp(new THREE.Color('#ff6af0'), clamp(seg - 4.8) * 5); },
  };
}

// ---------------- motor de vibração (Taptic) em corte ----------------
export function tapticLab() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#0b0716'); s.fog = new THREE.Fog('#0b0716', 6, 16);
  lights(s, { sky: '#ffe0f0', ground: '#1a0a30', hemi: 1.3, keyI: 1.9, keyPos: [2, 7, 5], rim: '#ff7ab0', rimI: 1.6, shadowSize: 5 });
  const g = new THREE.Group(); g.position.set(0, 1.4, -0.3); g.scale.setScalar(0.68); s.add(g);
  const house = box(2.0, 0.7, 0.7, new THREE.MeshToonMaterial({ color: '#c3c9d4', transparent: true, opacity: 0.18, depthWrite: false }), 0.04); g.add(house);
  const frameM = toon('#8a909c'); const bottom = box(2.0, 0.04, 0.7, frameM, 0.01); bottom.position.y = -0.35; g.add(bottom);
  const mass = new THREE.Group(); g.add(mass);
  const mb = box(0.7, 0.42, 0.42, toon('#3a3f4c'), 0.04); mass.add(mb);
  const lbl = sign(0.6, 0.18, textTex([{ t: 'PESO', size: 120, color: '#ffffff' }], { w: 512, h: 150 }), { basic: true }); lbl.position.z = 0.22; mass.add(lbl);
  const mags = []; for (const x of [-0.8, 0.8]) { const m = new THREE.Group(); m.position.x = x; g.add(m); const n = box(0.16, 0.5, 0.5, toon(x < 0 ? '#ef4b4b' : '#2d6cdf'), 0.03); m.add(n); const l = sign(0.14, 0.14, textTex([{ t: x < 0 ? 'N' : 'S', size: 200, color: '#fff' }], { w: 256, h: 256 }), { basic: true }); l.position.z = 0.26; m.add(l); mags.push(m); }
  const coil = []; for (const x of [-0.5, 0.5]) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 10, 24), toon('#d0813c')); c.rotation.y = Math.PI / 2; c.position.x = x; g.add(c); coil.push(c); }
  // molas
  const springs = [-1, 1].map((sd) => { const pts = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 12; pts.push(v3(i / 80, Math.cos(a) * 0.08, Math.sin(a) * 0.08)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.012, 6), toon('#d9dde6')); g.add(m); return [m, sd]; });
  const fieldL = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.01, 6, 40), glow('#7ad8ff', 2.2)); r.rotation.y = Math.PI / 2; g.add(r); return r; });
  dust(s, 120, [8, 4, 6], '#ffc0e0', [0, 1.6, -0.5]);
  return {
    scene: s, g, mass,
    shake(t, amp = 1) {
      const x = Math.sin(t * 18) * 0.22 * amp; mass.position.x = x;
      springs.forEach(([m, sd]) => { const x0 = sd * 0.95, x1 = x + sd * 0.35; m.position.x = Math.min(x0, x1); m.scale.x = Math.abs(x0 - x1); m.rotation.y = sd > 0 ? 0 : 0; });
      fieldL.forEach((r, i) => { const u = (t * 2 + i / 3) % 1; r.position.x = x + Math.sign(Math.sin(t * 18)) * (0.2 + u * 0.4); r.scale.setScalar(0.6 + u); r.material.color.set('#7ad8ff').multiplyScalar(2.2 * (1 - u) * amp); });
      coil.forEach((c) => c.material.emissive?.set?.('#000'));
    },
  };
}

// ---------------- objetos ----------------
export function ruler(len = 1.2) {
  const g = new THREE.Group();
  const t = textTex([], { w: 1024, h: 160, draw: (c) => { c.fillStyle = '#f6d84a'; c.fillRect(0, 0, 1024, 160); c.fillStyle = '#1b1d26'; for (let i = 0; i <= 120; i++) { const x = 20 + i * (984 / 120); const h = i % 10 === 0 ? 70 : i % 5 === 0 ? 50 : 30; c.fillRect(x, 0, 3, h); if (i % 10 === 0) { c.font = '800 40px "Roboto Condensed"'; c.textAlign = 'center'; c.fillText(String(i / 10), x, 115); } } } });
  const r = box(len, 0.13, 0.02, toon('#ffffff', { map: t }), 0.01); g.add(r); return g;
}
export function tvBox() {
  const g = new THREE.Group();
  const fr = box(1.5, 0.9, 0.06, toon('#15161c'), 0.02); g.add(fr);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.82), new THREE.MeshBasicMaterial({ map: textTex([{ t: 'TV', size: 160, color: 'rgba(255,255,255,0.5)' }], { w: 512, h: 300, bg: '#3a4560' }), toneMapped: false })); scr.position.z = 0.032; g.add(scr);
  const st = box(0.06, 0.4, 0.06, toon('#15161c'), 0.01); st.position.y = -0.62; g.add(st); const ft = box(0.5, 0.03, 0.25, toon('#15161c'), 0.01); ft.position.y = -0.82; g.add(ft);
  g.userData.scr = scr; return g;
}
export function bolt(s = 1, color = '#ffe14a') {
  const sh = new THREE.Shape(); sh.moveTo(0.05, 0.5); sh.lineTo(-0.2, -0.02); sh.lineTo(0.0, -0.02); sh.lineTo(-0.08, -0.5); sh.lineTo(0.22, 0.08); sh.lineTo(0.02, 0.08); sh.lineTo(0.12, 0.5);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }), glow(color, 2.4)); m.scale.setScalar(s); return m;
}
// placar 2D que conta (ex.: 0 → 3000 nits)
export function counterSign(fmt, color = '#ffe14a', w = 1.2, h = 0.42) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 270; const g = c.getContext('2d');
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthTest: false })); m.renderOrder = 15;
  let last = null;
  m.userData.set = (v) => { const s = fmt(v); if (s === last) return; last = s; g.clearRect(0, 0, 768, 270); g.fillStyle = 'rgba(8,10,28,0.88)'; g.beginPath(); g.roundRect(6, 6, 756, 258, 60); g.fill(); g.strokeStyle = color; g.lineWidth = 10; g.stroke(); g.fillStyle = color; g.font = '900 150px "Roboto Condensed"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 384, 142); tx.needsUpdate = true; };
  m.userData.set(0); return m;
}

// régua de 1 cm (no tamanho do celular gigante: 1 cm = 0,1)
export function cmRuler() {
  const g = new THREE.Group();
  const t = textTex([], { w: 1024, h: 300, draw: (c) => { c.fillStyle = '#f6d84a'; c.fillRect(0, 0, 1024, 300); c.fillStyle = '#1b1d26'; for (let i = 0; i <= 10; i++) { const x = 40 + i * 94.4; c.fillRect(x - 4, 0, 8, i % 5 === 0 ? 150 : 90); } c.font = '900 110px "Roboto Condensed"'; c.textAlign = 'center'; c.fillText('1 cm', 512, 255); } });
  const r = box(0.112, 0.033, 0.004, toon('#ffffff', { map: t }), 0.002); g.add(r); return g;
}
