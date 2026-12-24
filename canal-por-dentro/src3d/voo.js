// Cenários e objetos do EP. 11 (Natal): Terra vista do espaço, cidade à noite, céu com nuvens, trenó com renas, bola de fogo, relógios, aviões.
import { THREE, toon, glow, box, cyl, ball, at, textTex, sign, lights, rnd, lerp, clamp, v3 } from './world.js';
import { sleigh, reindeer, snow, gift } from './natal.js';

const G = () => new THREE.Group();
const torus = (R, r, m, seg = 48) => { const c = new THREE.Mesh(new THREE.TorusGeometry(R, r, 12, seg), m); c.castShadow = true; return c; };

// ---------------- trenó completo (o Papai Noel senta em .seat) ----------------
export function team(n = 2) {
  const g = G(); g.add(sleigh()); const deer = [];
  for (let r = 0; r < n; r++) for (const x of [-1, 1]) {
    const d = reindeer(r === n - 1 && x === 1), w = G(); d.scale.setScalar(0.82); w.add(d); at(w, x * 0.36, 0, 1.65 + r * 1.25, g);
    const kids = d.children.slice(1, 9), legs = []; // pernas articuladas para o galope
    for (let i = 0; i < 4; i++) { const p = G(), a = kids[i * 2], b = kids[i * 2 + 1]; p.position.set(a.position.x, 0.66, a.position.z); for (const m of [a, b]) { m.position.sub(p.position); p.add(m); } d.add(p); legs.push(p); }
    w.userData.legs = legs; deer.push(w);
  }
  const rein = toon('#5a2f1c'); for (const x of [-1, 1]) { const a = v3(x * 0.18, 1.12, 0.75), b = v3(x * 0.36, 0.98, 1.6 + (n - 1) * 1.25); const c = cyl(0.012, 0.012, a.distanceTo(b), rein, 6); c.position.copy(a).lerp(b, 0.5); c.quaternion.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize()); g.add(c); }
  g.userData.run = (t, k = 1, sp = 11) => deer.forEach((w, i) => { const ph = t * sp + i * 1.3; w.position.y = Math.sin(ph) * 0.05 * k; w.rotation.x = Math.cos(ph) * 0.07 * k; w.userData.legs.forEach((l, j) => { l.rotation.x = (j % 2 ? -1 : 1) * 0.55 * k + Math.sin(ph + (j % 2) * 2.4) * 0.5 * k; }); });
  g.userData.seat = (P) => { g.add(P.root); P.root.position.set(0, -0.08, 0.3); P.root.rotation.set(0, 0, 0); P.root.scale.setScalar(1); return P; };
  g.userData.SIT = { legL: { lift: 1.45, knee: 1.5 }, legR: { lift: 1.45, knee: 1.5 } };
  return g;
}

// ---------------- 1. espaço ----------------
export const ll = (lat, lon, r = 2) => { const a = (lon + 180) * Math.PI / 180, b = lat * Math.PI / 180; return v3(-Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r); };
export const faceLon = (lon) => -(lon + 90) * Math.PI / 180; // rotação y que põe a longitude de frente para a câmera
export function earth(tex, R = 2) {
  const col = (c) => ({ value: new THREE.Color(c) });
  const m = new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, sun: { value: v3(1, 0.1, 0.2) }, br: { value: 0 }, lit: { value: 1 }, oD: col('#2f86e6'), oN: col('#0c1a56'), lD: col('#5cb85a'), lN: col('#1d3f6c'), cB: col('#ffd23a') },
    vertexShader: 'varying vec2 vU; varying vec3 vN, vP; void main(){ vU = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D map; uniform vec3 sun, oD, oN, lD, lN, cB; uniform float br, lit; varying vec2 vU; varying vec3 vN, vP;
      void main(){ vec3 q = texture2D(map, vU).rgb, n = normalize(vN); float d = dot(n, normalize(sun)); float k = smoothstep(-.03,.03,d)*.72 + smoothstep(.42,.5,d)*.28;
        float cap = smoothstep(.925,.94,vU.y) + (1.-smoothstep(.1,.115,vU.y)); vec3 day = mix(mix(oD, lD, q.r), vec3(.9,.95,1.), clamp(cap,0.,1.)), ngt = mix(mix(oN, lN, q.r), vec3(.2,.27,.5), clamp(cap,0.,1.));
        ngt = mix(ngt, mix(vec3(.02,.42,.14), ngt, .15), q.g*br); vec3 c = mix(ngt, day, k); c += vec3(1.5,.95,.35) * q.b * lit * (1.-k);
        float e = fwidth(vU.x)*2.5; float bo = abs(texture2D(map, vU+vec2(e,0.)).g - texture2D(map, vU-vec2(e,0.)).g) + abs(texture2D(map, vU+vec2(0.,e*2.)).g - texture2D(map, vU-vec2(0.,e*2.)).g); c += cB * clamp(bo,0.,1.) * br * .9;
        float f = pow(1. - max(0., dot(n, normalize(cameraPosition - vP))), 2.6); c += vec3(.25,.55,1.2) * f * (.35 + .65*k); gl_FragColor = vec4(c, 1.); }` });
  const g = G(), e = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), m); g.add(e); g.userData.u = m.uniforms; g.userData.R = R; return g;
}
const stars = (s, n = 500, R = 60, sz = 0.35) => { const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rnd(i) * 6.283, y = rnd(i + 9) * 2 - 1, q = Math.sqrt(1 - y * y); p.set([Math.cos(a) * q * R, y * R, Math.sin(a) * q * R], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#dfe8ff', size: sz, fog: false })); m.frustumCulled = false; s.add(m); return m; };
export function space(tex) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#070b2e'); const L = lights(s, { sky: '#b9c8ff', ground: '#3a3a78', hemi: 1.5, key: '#fff4e0', keyI: 1.8, keyPos: [3, 5, 8], rim: '#7fb4ff', rimI: 1.6, shadowSize: 3 }); L.sun.castShadow = false;
  stars(s); const E = earth(tex); s.add(E); const sun = ball(3.2, glow('#ffdf80', 1.25), 32); s.add(sun); s.add(new THREE.AmbientLight('#8090ff', 0.4));
  const setSun = (a, y = 0.12) => { const d = v3(Math.sin(a), y, Math.cos(a)); E.userData.u.sun.value.copy(d); sun.position.copy(d).multiplyScalar(34); };
  const trail = G(), tm = glow('#ffd84a', 1.5); for (let i = 0; i < 90; i++) { const b = ball(0.014, tm, 6); b.castShadow = false; trail.add(b); } E.add(trail); trail.visible = false;
  return { scene: s, E, sun, setSun, trail };
}
// alfinetes de cidades no globo
export function pins(E, list) { const m = toon('#ff4d4d', { emissive: new THREE.Color('#a01020'), emissiveIntensity: 0.6 }), w = toon('#ffffff'); return list.map(([lat, lon]) => { const p = G(), c = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.09, 16), m); c.rotation.x = Math.PI; c.position.y = 0.045; p.add(c); at(ball(0.036, m, 16), 0, 0.105, 0, p); at(ball(0.016, w, 12), 0, 0.105, 0.028, p); p.position.copy(ll(lat, lon, 2)); p.quaternion.setFromUnitVectors(v3(0, 1, 0), p.position.clone().normalize()); E.add(p); p.visible = false; return p; }); }

// ---------------- 2. cidade à noite (casas instanciadas) ----------------
export function city() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#131c58'); s.fog = new THREE.Fog('#1b2670', 16, 58);
  const L = lights(s, { sky: '#b0c0ff', ground: '#443a70', hemi: 1.45, key: '#e6ebff', keyI: 1.7, keyPos: [-5, 10, 7], rim: '#7fb4ff', rimI: 1.4, shadowSize: 9 }); stars(s, 260, 90, 0.5);
  at(box(120, 0.2, 200, toon('#c9d6f5'), 0), 0, -0.1, 0, s);
  const NX = 14, NZ = 60, SX = 2.3, SZ = 2.6, N = NX * NZ; const im = (geo, mat) => { const m = new THREE.InstancedMesh(geo, mat, N); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = true; s.add(m); return m; };
  const body = im(new THREE.BoxGeometry(1.35, 1.0, 1.35), toon('#ffffff')), rg = new THREE.CylinderGeometry(1, 1, 1.6, 3); rg.rotateX(Math.PI / 2); rg.rotateZ(Math.PI); rg.scale(0.98, 0.62, 1); const roof = im(rg, toon('#e8effd'));
  const win = im(new THREE.BoxGeometry(1.41, 0.4, 1.41), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })), M = new THREE.Matrix4(), c = new THREE.Color(); win.castShadow = false; const pos = [];
  const cols = ['#7f92d8', '#c07fae', '#6fb3b0', '#d69a72', '#a98ad8', '#7fae8a'];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; let x = (i - 6.5) * SX; x += Math.sign(x) * 0.65 + (rnd(k) - 0.5) * 0.3; const z = (j - 40) * SZ + (rnd(k + 3) - 0.5) * 0.4, h = 0.85 + rnd(k + 5) * 0.5; pos.push([x, z]); M.makeScale(1, h, 1).setPosition(x, h / 2, z); body.setMatrixAt(k, M); body.setColorAt(k, c.set(cols[Math.floor(rnd(k + 8) * 6)])); M.makeTranslation(x, h + 0.29, z); roof.setMatrixAt(k, M); M.makeTranslation(x, h * 0.52, z); win.setMatrixAt(k, M); win.setColorAt(k, c.set('#000')); roof.setColorAt(k, c.set('#fff')); }
  const on = new THREE.Color('#ffc24a').multiplyScalar(1.35), off = new THREE.Color('#2a3570'), cold = new THREE.Color('#8f9cc8'), warm = new THREE.Color('#ffd9a0');
  // f(x, z) → 0..1: quanto a casa já foi visitada
  const visit = (f) => { pos.forEach(([x, z], k) => { const v = clamp(f(x, z, k)); win.setColorAt(k, c.copy(off).lerp(on, v)); roof.setColorAt(k, c.copy(cold).lerp(warm, v)); }); win.instanceColor.needsUpdate = roof.instanceColor.needsUpdate = true; };
  const gifts = G(); for (let i = 0; i < 16; i++) gifts.add(gift(['#d8262f', '#1f9e8f', '#f5b82e', '#4aa8ff'][i % 4], ['#ffd23a', '#ffffff'][i % 2], 0.26, 1)); s.add(gifts); snow(s, 420, [12, 8, 14], [0, 4, 0]);
  return { scene: s, visit, gifts, pos, sun: L.sun };
}

// ---------------- 3. céu + bola de fogo ----------------
export function sky() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#121a5a'); s.fog = new THREE.Fog('#1c2878', 14, 46);
  lights(s, { sky: '#b6c6ff', ground: '#5a4a90', hemi: 1.45, key: '#eef0ff', keyI: 1.8, keyPos: [4, 8, 8], rim: '#8fb8ff', rimI: 1.6, shadowSize: 5 }); stars(s, 420, 60, 0.35);
  const clouds = G(); for (let i = 0; i < 26; i++) { const c = G(), m = toon(i % 2 ? '#8fa2e6' : '#a9b8f2'); for (let j = 0; j < 5; j++) { const b = ball(0.5 + rnd(i * 5 + j) * 0.5, m, 14); b.castShadow = false; b.scale.y = 0.62; b.position.set((j - 2) * 0.62, rnd(i + j * 3) * 0.3, rnd(i + j) * 0.4); c.add(b); } clouds.add(c); } s.add(clouds);
  const lines = G(), lm = new THREE.MeshBasicMaterial({ color: '#cfdcff', transparent: true, opacity: 0.55 }); for (let i = 0; i < 46; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 1.6), lm); lines.add(b); } s.add(lines);
  const set = (t, v = 1, ry = 0) => { clouds.rotation.y = lines.rotation.y = ry; clouds.children.forEach((c, i) => { const u = (rnd(i) + t * 0.5 * v) % 1, x = (i % 2 ? 1 : -1) * (3.2 + rnd(i + 4) * 6); c.position.set(x, -3.6 + rnd(i + 7) * 2.2 + (i % 5 === 0 ? 6 : 0), lerp(12, -26, u)); }); lines.children.forEach((b, i) => { const u = (rnd(i + 40) + t * 1.7 * v) % 1, a = rnd(i + 3) * 6.283, r = 1.5 + rnd(i + 12) * 2.6; b.position.set(Math.cos(a) * r, 0.9 + Math.sin(a) * r, lerp(8, -9, u)); b.scale.z = 0.4 + v; }); };
  return { scene: s, set };
}
export function fireball() {
  const g = G(), sh = (k, a) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 }, a: { value: a } },
    vertexShader: 'varying vec2 vU; uniform float t,k; void main(){ vU = uv; vec3 p = position; float u = uv.y; p.xy *= .75 + .25*k + .12*u*sin(uv.x*37.7 + t*21. + u*9.); p.z -= u*u*1.6*k*(.6+.4*sin(uv.x*25.1 - t*13.)); gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }',
    fragmentShader: 'varying vec2 vU; uniform float t,k,a; float n(vec2 p){ return sin(p.x*12.566+sin(p.y*7.+t*9.)*1.3)*.5+.5; } void main(){ float u = vU.y; float f = n(vec2(vU.x*3., u*3.-t*3.))*.6 + n(vec2(vU.x*5.+.3, u*6.-t*5.))*.4; float m = smoothstep(u*1.05-.12, u*1.05+.18, f*.75+.28) * (1.-u*.8); m = floor(m*4.+.5)/4.; vec3 c = mix(vec3(1.9,1.25,.35), vec3(1.6,.22,.03), smoothstep(0.,.55,u)); gl_FragColor = vec4(c, m*k*a); }' });
  for (const [r, len, a] of [[1.55, 6.6, 0.5], [1.15, 5.0, 0.3]]) { const pr = []; for (let i = 0; i <= 26; i++) { const u = i / 26; pr.push(new THREE.Vector2(Math.max(0.001, r * Math.pow(u, 0.42)), -u * len)); } const m = new THREE.Mesh(new THREE.LatheGeometry(pr, 64), sh(1, a)); m.geometry.rotateX(Math.PI / 2); m.position.set(0, 0.85, 4.35); m.renderOrder = 6; g.add(m); }
  const ms = ['#ff5a1a', '#ff9a2c', '#ffd85a'].map((c) => glow(c, 1.1)), sp = G(); for (let i = 0; i < 110; i++) { const b = ball(0.03 + rnd(i) * 0.05, ms[i % 3], 7); b.castShadow = false; sp.add(b); } g.add(sp); const L = new THREE.PointLight('#ff7a2a', 0, 9, 1.4); L.position.set(0, 1.6, 2.4); g.add(L);
  g.userData.set = (t, k) => { g.visible = k > 0.01; for (const m of g.children.slice(0, 2)) { m.material.uniforms.t.value = t; m.material.uniforms.k.value = k; } sp.children.forEach((b, i) => { const u = (t * (1.3 + rnd(i)) + rnd(i + 5)) % 1, a = rnd(i + 2) * 6.283, r = 1.2 * Math.pow(u, 0.4) * (0.9 + rnd(i + 6) * 0.35); b.position.set(Math.cos(a) * r, 0.85 + Math.sin(a) * r, 4.3 - u * 7); b.scale.setScalar(Math.max(0.01, k * (0.9 - u * 0.7))); }); L.intensity = k * (5 + Math.sin(t * 31)); };
  return g;
}

// ---------------- objetos ----------------
export function clock(r = 0.4, col = '#f4bb35', face = '#fff6e0') {
  const g = G(); const tx = textTex([], { w: 512, h: 512, draw: (c) => { c.fillStyle = face; c.fillRect(0, 0, 512, 512); c.translate(256, 256); for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * Math.PI / 30); c.fillStyle = '#3a2a4a'; i % 5 ? c.fillRect(-2, -232, 4, 14) : c.fillRect(-6, -234, 12, 30); c.restore(); } c.fillStyle = '#3a2a4a'; c.font = '900 74px "Roboto Condensed"'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) c.fillText(i, Math.sin(i * Math.PI / 6) * 166, -Math.cos(i * Math.PI / 6) * 166 + 4); c.setTransform(1, 0, 0, 1, 0, 0); } });
  const b = cyl(r * 1.04, r * 1.04, r * 0.22, toon(col), 48); b.rotation.x = Math.PI / 2; g.add(b); const f = new THREE.Mesh(new THREE.CircleGeometry(r * 0.93, 48), toon('#ffffff', { map: tx })); f.position.z = r * 0.115; g.add(f); const rim = torus(r * 0.98, r * 0.075, toon(col)); rim.position.z = r * 0.11; g.add(rim);
  const hand = (l, w, c, z) => { const h = G(), m = box(w * r, l * r, r * 0.03, toon(c), 0); m.position.y = l * r * 0.42; h.add(m); h.position.z = r * z; g.add(h); return h; }; const H = hand(0.5, 0.085, '#3a2a4a', 0.15), M = hand(0.75, 0.06, '#3a2a4a', 0.18), S = hand(0.8, 0.028, '#e0303a', 0.21); const p = ball(r * 0.07, toon('#e0303a'), 14); p.position.z = r * 0.2; g.add(p);
  g.userData.set = (h, s = 0) => { H.rotation.z = -h * Math.PI / 6; M.rotation.z = -(h % 1) * Math.PI * 2; S.rotation.z = -s * Math.PI / 30; }; g.userData.set(10.17); return g;
}
export function pocketWatch(r = 0.2) { const g = clock(r); const c = cyl(r * 0.16, r * 0.16, r * 0.2, toon('#f4bb35'), 16); c.position.y = r * 1.16; g.add(c); const o = torus(r * 0.22, r * 0.055, toon('#f4bb35'), 24); o.position.y = r * 1.45; g.add(o); return g; }
export function plane(s = 1) {
  const g = G(), w = toon('#f2f5fc'), b = toon('#2d6cdf'), d = toon('#8b94ad'); const f = cyl(0.075, 0.075, 0.62, w, 16); f.rotation.z = Math.PI / 2; g.add(f); const n = ball(0.075, w, 16); n.scale.x = 1.5; n.position.x = -0.31; g.add(n); const t = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 16), w); t.rotation.z = -Math.PI / 2; t.position.x = 0.4; g.add(t); at(box(0.5, 0.022, 0.156, b, 0), -0.02, 0.012, 0, g);
  for (const x of [-1, 1]) { const k = box(0.15, 0.018, 0.42, w, 0); k.rotation.y = x * -0.45; k.position.set(0.05, -0.02, x * 0.24); g.add(k); const e = cyl(0.03, 0.03, 0.1, d, 12); e.rotation.z = Math.PI / 2; e.position.set(-0.02, -0.055, x * 0.2); g.add(e); const q = box(0.08, 0.014, 0.17, w, 0); q.rotation.y = x * -0.45; q.position.set(0.42, 0.02, x * 0.09); g.add(q); } const v = box(0.1, 0.19, 0.018, b, 0); v.rotation.z = -0.4; v.position.set(0.42, 0.12, 0); g.add(v); g.scale.setScalar(s); return g;
}
export function board(lines, w = 1.9, h = 1.25) { const g = G(); g.add(box(w + 0.14, h + 0.14, 0.05, toon('#8a5a33'), 0.02)); const t = sign(w, h, textTex(lines, { w: 1024, h: Math.round(1024 * h / w), bg: '#1f4d43' }), { basic: true }); t.position.z = 0.03; g.add(t); return g; }
export function list() { // lista de entregas que desce até o chão
  const g = G(), tx = textTex([], { w: 400, h: 1400, draw: (c) => { c.fillStyle = '#fff3d6'; c.fillRect(0, 0, 400, 1400); c.fillStyle = '#b3202c'; c.font = '900 74px "Roboto Condensed"'; c.textAlign = 'center'; c.fillText('ENTREGAS', 200, 90); for (let i = 0; i < 25; i++) { c.fillStyle = '#5a4a6a'; c.fillRect(100, 150 + i * 50, 130 + rnd(i) * 130, 12); c.strokeStyle = '#b3202c'; c.lineWidth = 6; c.strokeRect(40, 140 + i * 50, 30, 30); } } });
  const geo = new THREE.PlaneGeometry(0.44, 1.7, 1, 30), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = (0.85 - p.getY(i)) / 1.7; const y = Math.max(0, 1 - u * 1.45), over = Math.max(0, u - 0.69) * 1.7; p.setXYZ(i, p.getX(i), y * 1.17 + 0.02, over + Math.sin(u * 5) * 0.03); } geo.computeVertexNormals(); const m = new THREE.Mesh(geo, toon('#ffffff', { map: tx, side: THREE.DoubleSide })); m.castShadow = true; g.add(m); const r = cyl(0.035, 0.035, 0.52, toon('#8a5a33'), 12); r.rotation.z = Math.PI / 2; r.position.set(0, 1.2, 0); g.add(r); return g;
}
export function armchair() { const g = G(), m = toon('#2a8f7e'), d = toon('#1f7466'); at(box(1.0, 0.34, 0.8, m, 0.08), 0, 0.32, 0, g); at(box(1.0, 0.95, 0.24, m, 0.11), 0, 0.78, -0.36, g); for (const x of [-1, 1]) { at(box(0.2, 0.62, 0.84, d, 0.09), x * 0.56, 0.42, 0.02, g); for (const z of [-0.3, 0.3]) at(cyl(0.04, 0.03, 0.14, toon('#6b4024'), 10), x * 0.45, 0.07, z, g); } return g; }
export function seesaw() { const g = G(); const f = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.5, 4), toon('#f4bb35')); f.position.y = 0.25; f.castShadow = true; g.add(f); const b = G(); b.position.y = 0.52; at(box(2.5, 0.08, 0.7, toon('#b0643a'), 0.03), 0, 0, 0, b); g.add(b); g.userData.beam = b; return g; }
