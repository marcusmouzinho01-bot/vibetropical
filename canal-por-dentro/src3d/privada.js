// Cenários e personagens do EP. 14 (privada por dentro): vaso cortado ao meio com água, redemoinho, banheiro, patinho, cocozinho, fedor, balde e gotinhas.
import { THREE, toon, glow, box, cyl, ball, at, textTex, sign, lights, rnd, lerp, clamp, v3 } from './world.js';
import { face } from './remedio.js';
const G = () => new THREE.Group(), PI = Math.PI, C = (c) => new THREE.Color(c);
const torus = (R, r, m, seg = 40, arc = PI * 2) => { const c = new THREE.Mesh(new THREE.TorusGeometry(R, r, 14, seg, arc), m); c.castShadow = c.receiveShadow = true; return c; };
const tile = (a, b, n, m, w = 1024, h = 1024) => textTex([], { w, h, draw: (g) => { g.fillStyle = b; g.fillRect(0, 0, w, h); const s = w / n; for (let y = 0; y < h / s; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 && m ? m : a; g.beginPath(); g.roundRect(x * s + 4, y * s + 4, s - 8, s - 8, 10); g.fill(); } } });

// ---------- personagens e objetos ----------
export function duck() { // patinho de borracha (barco do Pino)
  const g = G(), y = toon('#ffd21f'), o = toon('#ff7a2a'); const b = ball(0.5, y, 30); b.scale.set(0.9, 0.55, 1.15); b.position.y = 0.2; g.add(b); const r = torus(0.36, 0.1, y); r.rotation.x = PI / 2; r.scale.y = 1.2; r.position.y = 0.4; g.add(r);
  const t = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 20), y); t.position.set(0, 0.45, -0.6); t.rotation.x = -0.9; t.castShadow = true; g.add(t); const h = G(); h.position.set(0, 0.72, 0.52); const hb = ball(0.25, y, 26); h.add(hb); const bk = ball(0.12, o, 18); bk.scale.set(1.1, 0.42, 1); bk.position.set(0, -0.03, 0.26); h.add(bk);
  for (const x of [-1, 1]) { const e = ball(0.055, toon('#ffffff'), 14); e.position.set(x * 0.12, 0.08, 0.2); h.add(e); const p = ball(0.032, toon('#1a1424'), 12); p.position.set(x * 0.125, 0.085, 0.24); h.add(p); const w = ball(0.24, toon('#ffc400'), 18); w.scale.set(0.3, 0.6, 1); w.position.set(x * 0.46, 0.26, -0.05); g.add(w); } g.add(h); g.userData.head = h; return g;
}
export function poo() {
  const g = G(), m = toon('#8a5230'), b = G(); g.add(b); [[0.3, 0.13, 0.13], [0.21, 0.12, 0.32], [0.11, 0.1, 0.48]].forEach(([R, r, y], i) => { const t = torus(R, r, m, 30); t.rotation.x = PI / 2 + (i - 1) * 0.08; t.position.y = y; b.add(t); const f = cyl(R, R, r * 1.7, m); f.position.y = y; b.add(f); }); const c = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 18), m); c.position.set(0.02, 0.64, 0); c.rotation.z = -0.25; b.add(c);
  const F = face(1.15); F.position.set(0, 0.3, 0.37); b.add(F); const arms = []; for (const x of [-1, 1]) { const A = G(); A.position.set(x * 0.38, 0.25, 0); const a = cyl(0.03, 0.03, 0.26, m, 10); a.position.y = -0.13; A.add(a, at(ball(0.055, toon('#a56a40'), 12), 0, -0.27, 0)); b.add(A); arms.push(A); }
  g.userData.set = (e = {}) => { F.userData.set(e); arms.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * ((i ? e.armR : e.armL) ?? 0.5))); }; g.userData.set(); return g;
}
export function stink(col = '#8fd63a') { // o fedor
  const g = G(), m = toon(col, { transparent: true, opacity: 0.92, emissive: C(col), emissiveIntensity: 0.25 }), bl = []; for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, b = ball(0.13 + rnd(i) * 0.05, m, 16); b.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.16, 0); g.add(b); bl.push(b); } g.add(ball(0.22, m, 20)); const F = face(0.95); F.position.z = 0.22; g.add(F);
  g.userData.set = (t, e = {}) => { F.userData.set(e); bl.forEach((b, i) => b.scale.setScalar(1 + 0.16 * Math.sin(t * 5 + i * 2))); }; g.userData.set(0); return g;
}
export function brush() { const g = G(); const h = box(0.11, 0.75, 0.08, toon('#2fd0c0'), 0.04); h.position.y = 0.375; g.add(h); const b = box(0.13, 0.26, 0.08, toon('#ffffff'), 0.03); b.position.set(0, 0.68, 0.07); g.add(b); const F = face(0.3); F.scale.setScalar(0.42); F.position.set(0, 0.42, 0.05); g.add(F); g.userData.set = F.userData.set; return g; }
export function bucket() { const g = G(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.62, 36, 1, true), toon('#ff5a4c', { side: THREE.DoubleSide })); b.castShadow = true; g.add(b); const f = cyl(0.3, 0.3, 0.04, toon('#e0453a')); f.position.y = -0.3; g.add(f); const r = torus(0.42, 0.035, toon('#ffffff')); r.rotation.x = PI / 2; r.position.y = 0.31; g.add(r); const w = cyl(0.39, 0.39, 0.03, toon('#4ab8ff')); w.position.y = 0.2; g.add(w); const h = torus(0.42, 0.02, toon('#d8dce8'), 30, PI); h.position.y = 0.3; g.add(h); g.userData.w = w; return g; }
export function drops(n = 420, col = '#7dff7a') { const M = new THREE.Matrix4(), g = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), glow(col, 1.7), n); g.frustumCulled = false;
  // k: idade da nuvem em segundos do estudo (0–8); sobe até ~1,5 m
  g.userData.set = (t, k, o = {}) => { const H = o.h ?? 1.5, sp = o.sp ?? 0.42, cap = o.cap ?? 9; for (let i = 0; i < n; i++) { const a = rnd(i) * PI * 2, d = rnd(i + 31) * 0.35, u = clamp((k - d * 4) / (3 + rnd(i + 7) * 5)), y0 = H * (1 - Math.pow(1 - u, 2.2)) * (0.25 + 0.8 * rnd(i + 77)), y = Math.min(y0, cap + 0.03 * rnd(i)); const R = (0.1 + sp * rnd(i + 5) * Math.pow(u, 0.7)) * (y0 > cap ? 1.8 : 1); const s = u > 0 ? (0.006 + 0.009 * rnd(i + 3)) * (o.s ?? 1) : 0.00001; M.makeScale(s, s, s); M.setPosition(Math.cos(a + t * 0.5) * R + 0.05 * Math.sin(t * 2 + i), y + 0.02 * Math.sin(t * 3 + i), Math.sin(a + t * 0.5) * R + (o.z ?? 0) * u); g.setMatrixAt(i, M); } g.instanceMatrix.needsUpdate = true; }; return g; }

// ---------- vaso inteiro (tamanho real, 1 unidade = 1 m) ----------
export function toilet() {
  const g = G(), w = toon('#cdd9e4'), s = toon('#b9c8d6'), P = (a) => a.map(([x, y]) => new THREE.Vector2(x, y));
  const o = new THREE.Mesh(new THREE.LatheGeometry(P([[0, 0], [0.15, 0], [0.15, 0.05], [0.115, 0.13], [0.13, 0.22], [0.2, 0.32], [0.235, 0.41], [0.235, 0.44], [0.2, 0.44], [0.19, 0.4], [0.14, 0.31], [0.07, 0.26], [0, 0.25]]), 48), w); o.material.side = THREE.DoubleSide; o.scale.z = 1.25; o.castShadow = o.receiveShadow = true; g.add(o);
  const wa = new THREE.Mesh(new THREE.CircleGeometry(0.155, 40), toon('#4ab8ff')); wa.rotation.x = -PI / 2; wa.scale.y = 1.25; wa.position.y = 0.335; g.add(wa); const st = torus(0.2, 0.026, s); st.rotation.x = PI / 2; st.scale.set(1, 1.25, 1); st.position.y = 0.455; g.add(st);
  const L = G(); L.position.set(0, 0.465, -0.25); const l = cyl(0.235, 0.235, 0.028, w, 48); l.scale.z = 1.22; l.position.set(0, 0.014, 0.27); L.add(l); g.add(L);
  const b = box(0.32, 0.4, 0.2, w, 0.04); b.position.set(0, 0.22, -0.24); g.add(b); const T = box(0.46, 0.4, 0.2, w, 0.04); T.position.set(0, 0.66, -0.38); g.add(T); const tl = box(0.5, 0.05, 0.23, s, 0.02); tl.position.set(0, 0.875, -0.38); g.add(tl); const bt = cyl(0.045, 0.045, 0.03, toon('#c8d2dc')); bt.position.set(0, 0.91, -0.38); g.add(bt);
  g.userData.set = (e = {}) => { L.rotation.x = -(e.lid ?? 0) * 1.75; bt.position.y = 0.912 - (e.btn ?? 0) * 0.014; wa.rotation.z = e.spin ?? 0; }; g.userData.set(); return g;
}
export function banheiro() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#1d6f7a'); lights(s, { sky: '#e8fbff', ground: '#4a7a88', hemi: 1.05, key: '#fff3dc', keyI: 1.6, keyPos: [2.5, 5, 5], rim: '#8ff0ff', rimI: 0.9, shadowSize: 3.5 });
  const wt = tile('#3aa7b0', '#2b8791', 8, '#43b3bb'); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(4, 2.5); const wl = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), toon('#ffffff', { map: wt })); wl.position.set(0, 2.5, -0.9); wl.receiveShadow = true; s.add(wl); s.add(at(box(8, 0.1, 0.03, toon('#ffd75a'), 0), 0, 1.35, -0.88));
  const ft = tile('#e0cdb0', '#b8a488', 6, '#d4ba94'); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(4, 4); const fl = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), toon('#ffffff', { map: ft })); fl.rotation.x = -PI / 2; fl.position.z = 2; fl.receiveShadow = true; s.add(fl);
  const mt = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), toon('#ff8a6a')); mt.rotation.x = -PI / 2; mt.scale.x = 1.3; mt.position.set(0, 0.008, 0.75); mt.receiveShadow = true; s.add(mt);
  const T = toilet(); T.position.set(0, 0, -0.35); s.add(T);
  const P = G(); P.position.set(-0.42, 0.78, -0.8); const r = cyl(0.075, 0.075, 0.13, toon('#ffffff')); r.rotation.z = PI / 2; P.add(r, at(box(0.13, 0.16, 0.006, toon('#ffffff'), 0), 0, -0.1, 0.073)); s.add(P);
  const S = G(); S.position.set(0.78, 0, -0.5); S.add(at(box(0.55, 0.12, 0.45, toon('#cdd9e4'), 0.05), 0, 0.86, 0), at(cyl(0.07, 0.1, 0.8, toon('#b9c8d6')), 0, 0.4, 0)); const cp = cyl(0.055, 0.045, 0.12, toon('#ffb03a')); cp.position.set(-0.12, 0.98, 0.08); S.add(cp); const br = brush(); br.scale.setScalar(0.36); br.position.set(-0.12, 0.95, 0.08); br.rotation.z = 0.12; S.add(br); s.add(S);
  return { scene: s, T, brush: br, sink: S };
}

// ---------- vaso cortado ao meio ----------
const crv = (p) => new THREE.CatmullRomCurve3(p.map(([x, y]) => v3(x, y, 0)), false, 'centripetal'), HW = 0.17;
const PATH = crv([[-0.42, 0.98], [-0.2, 0.74], [0.08, 0.63], [0.34, 0.76], [0.47, 1.05], [0.66, 1.34], [0.9, 1.28], [1.02, 0.95], [1.05, 0.3], [1.05, -1], [1.05, -3.2]]);
export const canal = (u) => PATH.getPointAt(clamp(u)); // ponto no cano (0 = fundo do vaso, 1 = esgoto)
export const REST = 1.15; // nível de repouso (borda do sifão)
export function corte() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#12505c'); lights(s, { sky: '#e8fbff', ground: '#5a7a88', hemi: 1.3, key: '#fff3dc', keyI: 1.9, keyPos: [-3, 6, 8], rim: '#8ff0ff', rimI: 0.8, shadowSize: 5 });
  const wt = tile('#2f97a3', '#237a86', 8, '#37a3ae'); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(3, 2); const wl = new THREE.Mesh(new THREE.PlaneGeometry(14, 9.3), toon('#ffffff', { map: wt })); wl.position.set(0, 4.6, -1.3); wl.receiveShadow = true; s.add(wl);
  const N = 220, lo = [], up = [], mid = []; for (let i = 0; i <= N; i++) { const u = i / N, p = PATH.getPointAt(u), d = PATH.getTangentAt(u); mid.push(p); up.push([p.x - d.y * HW, p.y + d.x * HW]); lo.push([p.x + d.y * HW, p.y - d.x * HW]); }
  const smp = (a, n = 26) => crv(a).getPoints(n).map((p) => [p.x, p.y]), Lw = smp([[-1.3, 2.1], [-1.22, 1.7], [-1.0, 1.25], [-0.76, 1.0], lo[0]]), Rw = smp([[0.3, 2.1], [0.22, 1.7], [0.04, 1.34], [-0.13, 1.18], up[0]]), cut = (a) => a.filter(([, y], i) => i < 80 || y > 0);
  const poly = (a) => { const h = new THREE.Shape(); a.forEach(([x, y], i) => (i ? h.lineTo(x, y) : h.moveTo(x, y))); return h; }, ext = (a) => { const e = new THREE.ExtrudeGeometry(poly(a), { depth: 0.9, bevelEnabled: false }); e.translate(0, 0, -0.55); const m = new THREE.Mesh(e, [toon('#fff0dc'), toon('#ffffff', { side: THREE.DoubleSide })]); m.castShadow = m.receiveShadow = true; return m; };
  const eu = smp([[-0.72, 0], [-0.74, 0.3], [-0.95, 0.75], [-1.3, 1.25], [-1.46, 1.75], [-1.5, 2.1]]); s.add(ext([...Lw, ...cut(lo), [0.88, 0], ...eu])); s.add(ext([...Rw, ...cut(up), [1.22, 0], [1.44, 0], [1.46, 1.2], [1.5, 2.1]]));
  s.add(at(box(0.34, 0.08, 1.02, toon('#dfe8f0'), 0.03), -1.38, 2.14, -0.1)); s.add(at(box(0.16, 0.08, 1.02, toon('#dfe8f0'), 0.03), 0.36, 2.14, -0.1));
  const cavB = [...Lw, ...[...Rw].reverse()], bk = new THREE.Mesh(new THREE.ShapeGeometry(poly(cavB)), toon('#a9c3d6')); bk.position.z = -0.5; bk.receiveShadow = true; s.add(bk);
  const ribbon = () => { const g = new THREE.BufferGeometry(), p = [], uv = [], ix = []; for (let i = 0; i <= N; i++) { p.push(lo[i][0], lo[i][1], 0, up[i][0], up[i][1], 0); uv.push(i / N, 0, i / N, 1); if (i < N) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const rb = new THREE.Mesh(ribbon(), toon('#7f9db4', { side: THREE.DoubleSide })); rb.position.z = -0.5; s.add(rb);
  let iw = 0; mid.forEach((p, i) => { if (i < 130 && p.y > mid[iw].y) iw = i; }); const UW = iw / N;
  const U = { uT: { value: 0 }, uL: { value: REST }, uS: { value: 0 }, uTail: { value: 0 }, uF: { value: 0 }, uW: { value: UW }, uSw: { value: 0 }, uC1: { value: C('#1f8fe8') }, uC2: { value: C('#6fd0ff') } };
  const mat = (rib) => new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide, depthWrite: false, vertexShader: 'varying vec2 vU; varying vec3 vP; void main(){ vU=uv; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uT,uL,uS,uTail,uF,uW,uSw; uniform vec3 uC1,uC2; varying vec2 vU; varying vec3 vP;
    void main(){ float L=uL+.018*sin(vP.x*9.+uT*5.)+.012*sin(vP.x*17.-uT*7.); float st; bool in1;
      ${rib ? 'in1=(vP.y<uL&&vU.x<uW)||(vU.x<uS); if(vU.x<uTail) in1=in1&&vP.y<uL*0.0; st=smoothstep(.72,1.,sin(vU.x*150.-uT*30.+sin(vU.y*9.)*1.6))*uF; if(!in1) discard; float e=smoothstep(.0,.16,vU.y)*smoothstep(1.,.84,vU.y);' : 'if(vP.y>L) discard; vec2 q=vP.xy-vec2(-.45,.95); st=smoothstep(.6,1.,sin(atan(q.y,q.x)*5.+length(q)*16.+uT*16.))*uSw; float e=1.;'}
      float d=clamp((uL-vP.y)*1.1,0.,1.); vec3 c=mix(uC2,uC1,${rib ? '.55+.3*e' : 'd'}); ${rib ? '' : 'c+=.5*smoothstep(.035,.0,L-vP.y);'} c+=st*.45; gl_FragColor=vec4(c,.86); }` });
  const wb = new THREE.Mesh(new THREE.ShapeGeometry(poly(cavB)), mat(false)), wr = new THREE.Mesh(ribbon(), mat(true)); wb.position.z = wr.position.z = 0.3; wb.renderOrder = wr.renderOrder = 3; s.add(wb, wr);
  const xs = (A, y) => { for (let i = 1; i < A.length; i++) if (A[i][1] <= y) return lerp(A[i][0], A[i - 1][0], clamp((y - A[i][1]) / (A[i - 1][1] - A[i][1] + 1e-6))); return A[A.length - 1][0]; };
  const sf = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.8), toon('#9fe2ff', { transparent: true, opacity: 0.85 })); sf.rotation.x = -PI / 2; sf.position.z = -0.1; s.add(sf);
  // caixa de descarga
  const K = G(); s.add(K); const wh = toon('#ffffff'), cr = toon('#fff0dc'); K.add(at(box(1.3, 1.75, 0.06, toon('#c3d6e4'), 0), 0.95, 3.08, -0.52)); for (const x of [0.32, 1.58]) K.add(at(box(0.09, 1.75, 0.9, cr, 0.01), x, 3.08, -0.1)); K.add(at(box(0.32, 0.09, 0.9, cr, 0.01), 0.48, 2.24, -0.1), at(box(0.66, 0.09, 0.9, cr, 0.01), 1.27, 2.24, -0.1)); const lid = box(1.46, 0.12, 1.0, wh, 0.04); K.add(at(lid, 0.95, 4.02, -0.1)); const btn = cyl(0.13, 0.13, 0.1, toon('#ff5a4c')); K.add(at(btn, 0.8, 4.12, 0));
  const tw = box(1.16, 1, 0.78, toon('#3fb0ff', { transparent: true, opacity: 0.82 }), 0); tw.castShadow = false; tw.position.x = 0.95; K.add(tw); const ts = box(1.16, 0.03, 0.79, glow('#c8f0ff', 1), 0); ts.position.x = 0.95; K.add(ts);
  const fl = ball(0.17, toon('#ff8a2a'), 24); fl.scale.y = 0.75; const ar = cyl(0.02, 0.02, 1, toon('#8a94a8'), 10); K.add(fl, ar); K.add(at(cyl(0.035, 0.035, 1.4, toon('#aab4c8')), 1.44, 2.95, 0.12)); const flap = G(); flap.position.set(0.92, 2.31, 0.1); flap.add(at(box(0.34, 0.06, 0.4, toon('#ff4a3a'), 0.02), -0.15, 0, 0)); K.add(flap); const ch = cyl(0.012, 0.012, 1, toon('#ffd75a'), 8); K.add(ch);
  // água despencando
  const pc = crv([[0.76, 2.5], [0.74, 2.24], [0.55, 2.13], [0.3, 2.08], [0.1, 1.85], [-0.05, 1.45], [-0.15, 1.1]]), pg = new THREE.TubeGeometry(pc, 50, 0.1, 12), pu = { uT: U.uT, uP: { value: 0 }, uC1: U.uC1, uC2: U.uC2 };
  const pour = new THREE.Mesh(pg, new THREE.ShaderMaterial({ uniforms: pu, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU; void main(){ vU=uv; vec3 p=position+normal*(.05*sin(uv.x*22.)); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: 'uniform float uT,uP; uniform vec3 uC1,uC2; varying vec2 vU; void main(){ if(vU.x>uP||vU.x<uP-1.) discard; float s=smoothstep(.3,1.,sin(vU.x*30.-uT*34.+sin(vU.y*18.)*1.4)); gl_FragColor=vec4(mix(uC1,uC2,.45+.5*s)+s*.25,1.); }' })); pour.position.z = 0.12; s.add(pour);
  const foam = G(); for (let i = 0; i < 26; i++) { const b = ball(0.06 + rnd(i) * 0.05, toon('#ffffff', { transparent: true, opacity: 0.92 }), 10); b.castShadow = false; foam.add(b); } s.add(foam);
  const air = G(); for (let i = 0; i < 14; i++) { const b = ball(0.05 + rnd(i) * 0.05, toon('#e8fbff', { transparent: true, opacity: 0.9 }), 12); b.castShadow = false; air.add(b); } s.add(air);
  // chão e terra em corte
  for (const [x, w] of [[-3.06, 7.88], [5.22, 8]]) { s.add(at(box(w, 0.14, 2.4, toon('#f6dcb8'), 0), x, -0.07, 0)); s.add(at(box(w, 3.4, 1.5, toon('#5a3a2c'), 0), x, -1.84, -0.4)); } for (let i = 0; i < 26; i++) { const r = ball(0.06 + rnd(i) * 0.09, toon(['#7a543c', '#8a6448', '#4a2e22'][i % 3]), 8); const x = (rnd(i + 4) - 0.5) * 5; if (Math.abs(x - 1.05) > 0.4) s.add(at(r, x, -0.4 - rnd(i + 9) * 2.6, 0.36)); }
  for (const x of [0.84, 1.26]) s.add(at(box(0.08, 3.3, 0.9, toon('#d8dfe6'), 0), x, -1.75, -0.05));
  const set = (t, e = {}) => { const L = e.L ?? REST; U.uT.value = t; U.uL.value = L; U.uS.value = e.S ?? 0; U.uTail.value = e.tail ?? 0; U.uF.value = e.flow ?? 0; U.uSw.value = e.swirl ?? 0; const a = xs(Lw, L), b = xs(Rw, L); sf.visible = L > 1.1; sf.position.set((a + b) / 2, L, -0.1); sf.scale.x = Math.max(0.01, b - a);
    const k = e.tank ?? 0.72, h = 0.1 + 1.25 * k; tw.scale.y = h; tw.position.set(0.95, 2.29 + h / 2, -0.1); ts.position.set(0.95, 2.29 + h, -0.1); fl.position.set(0.7, 2.34 + h, 0.16); const ax = 1.44, ay = 3.5, dx = 0.7 - ax, dy = fl.position.y - ay; ar.scale.y = Math.hypot(dx, dy); ar.position.set((0.7 + ax) / 2, (fl.position.y + ay) / 2, 0.16); ar.rotation.z = Math.atan2(dy, dx) - PI / 2;
    flap.rotation.z = -(e.flap ?? 0) * 1.05; btn.position.y = 4.12 - (e.btn ?? 0) * 0.07; ch.scale.y = 1.6; ch.position.set(0.8, 3.2, 0.12); const pp = e.pour ?? 0; pu.uP.value = pp; pour.visible = pp > 0 && pp < 2;
    foam.visible = pp > 0.9 && pp < 1.9 || (e.foam ?? 0) > 0; foam.children.forEach((f, i) => { const q = (t * 2.2 + rnd(i)) % 1, an = rnd(i + 2) * PI; f.position.set((e.fx ?? -0.15) + Math.cos(an) * q * 0.55, L + Math.sin(an) * q * 0.3 * (1 - q) * 2.4, 0.25 + rnd(i + 5) * 0.12); f.scale.setScalar(1 - q * 0.7); });
    air.visible = (e.air ?? 0) > 0; air.children.forEach((f, i) => { const q = (t * 0.9 + rnd(i)) % 1, p = canal(lerp(0.3, 0.02, q)); f.position.set(p.x + 0.07 * Math.sin(t * 9 + i), p.y + 0.05 * Math.cos(t * 7 + i), 0.36); f.scale.setScalar((e.air ?? 0) * (0.6 + q)); }); }; set(0);
  return { scene: s, set, UW };
}
// ---------- redemoinho visto de cima ----------
export function funil() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#0f4a66'); lights(s, { sky: '#f0fbff', ground: '#5a90b0', hemi: 1.4, key: '#fff3dc', keyI: 1.9, keyPos: [3, 7, 4], rim: '#8ff0ff', shadowSize: 5 });
  const P = []; for (let i = 0; i <= 40; i++) { const r = 0.4 + i / 40 * 3.4; P.push(new THREE.Vector2(r, 0.05 + 2.6 * Math.pow((r - 0.4) / 3.4, 2.6))); } const wl = new THREE.Mesh(new THREE.LatheGeometry(P, 72), toon('#93aec4', { side: THREE.DoubleSide })); wl.receiveShadow = true; s.add(wl); const rim = torus(3.85, 0.28, toon('#b4c6d6'), 72); rim.rotation.x = PI / 2; rim.position.y = 2.7; s.add(rim);
  const Hh = (r, k) => 0.95 - k * 1.5 * Math.exp(-r * 1.5), U = { uT: { value: 0 }, uK: { value: 1 }, uC1: { value: C('#1478d8') }, uC2: { value: C('#7fdcff') } };
  const wg = new THREE.RingGeometry(0.02, 2.85, 90, 40); wg.rotateX(-PI / 2); const w = new THREE.Mesh(wg, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: 'uniform float uT,uK; varying vec3 vP; void main(){ vec3 p=position; float r=length(p.xz); p.y=.95-uK*1.5*exp(-r*1.5)+.035*sin(r*7.-uT*6.+atan(p.z,p.x)*3.); vP=p; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
    fragmentShader: 'uniform float uT,uK; uniform vec3 uC1,uC2; varying vec3 vP; void main(){ float r=length(vP.xz),a=atan(vP.z,vP.x); float s=sin(a*4.+log(r+.05)*7.+uT*7.*uK); float f=smoothstep(.55,1.,s)*.8+smoothstep(.93,1.,sin(a*7.+log(r+.05)*13.+uT*11.*uK))*.6; vec3 c=mix(uC1*.35,mix(uC1,uC2,smoothstep(.8,2.8,r)),smoothstep(.05,.9,r)); c+=f*vec3(.35,.42,.45)*smoothstep(.1,.7,r); c+=.35*smoothstep(2.62,2.8,r); gl_FragColor=vec4(c,1.); }' })); s.add(w);
  return { scene: s, y: Hh, set: (t, k = 1) => { U.uT.value = t; U.uK.value = k; } };
}
