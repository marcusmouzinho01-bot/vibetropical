// Estilo CARTUM NOTURNO: contorno grosso, sombra dura em 2 tons, luz de recorte e cenário pintado.
// Transforma qualquer personagem 3D do canal em desenho: cartum(objeto). A luz de cada plano se escolhe com luz({...}).
import { THREE, W, H, rnd, capCanvas, prog, easeOut, lerp } from './world.js';
export const INK = '#17102e';
const C3 = (c) => new THREE.Color(c), U = { uKey: { value: new THREE.Vector3(-0.5, 0.6, 0.6).normalize() }, uRim: { value: new THREE.Vector3(0.8, 0.45, -0.1).normalize() }, uLit: { value: C3('#ffffff') }, uShade: { value: C3('#7a68b8') }, uRimC: { value: C3('#ffe9c4') }, uRimK: { value: 1 }, uFlat: { value: 0 }, uFlatC: { value: C3('#1a1030') } };
export function luz({ key = [-0.5, 0.6, 0.6], rim = [0.8, 0.45, -0.1], lit = '#ffffff', shade = '#7a68b8', rimC = '#ffe9c4', rimK = 1, flat = null } = {}) {
  U.uKey.value.set(...key).normalize(); U.uRim.value.set(...rim).normalize(); U.uLit.value.set(lit); U.uShade.value.set(shade); U.uRimC.value.set(rimC); U.uRimK.value = rimK; U.uFlat.value = flat ? 1 : 0; if (flat) U.uFlatC.value.set(flat);
}
const outline = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uPx: { value: 7 }, uRes: { value: new THREE.Vector2(W, H) }, uC: { value: C3(INK) }, uFlat: U.uFlat, uFlatC: U.uFlatC },
  vertexShader: 'uniform float uPx; uniform vec2 uRes; void main(){ vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); vec2 d=n.xy/max(length(n.xy),.0001); p.xy+=d*uPx*2./uRes*p.w; gl_Position=p; }',
  fragmentShader: 'uniform vec3 uC,uFlatC; uniform float uFlat; void main(){ gl_FragColor=vec4(mix(uC,uFlatC,uFlat),1.); }' });
export function cartum(root) {
  const add = [];
  root.traverse((o) => {
    if (!o.isMesh || o.userData.ct) return; o.userData.ct = true; const m = o.material;
    if (m.isShaderMaterial) { if (m !== outline) o.visible = false; return; }
    if (!m.isMeshToonMaterial) return;
    if (!m.userData.ct) { m.userData.ct = true; const rosto = !!m.map && m.transparent;
      m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.fragmentShader = 'uniform vec3 uKey,uRim,uLit,uShade,uRimC,uFlatC; uniform float uRimK,uFlat;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 nn=normalize(normal); float k=step(.08,dot(nn,uKey)); outgoingLight=diffuseColor.rgb*mix(uShade,uLit,k);
        ${rosto ? '' : 'float e=1.-abs(nn.z); float r=step(.62,e)*step(.45,dot(nn,uRim))*uRimK; outgoingLight=mix(outgoingLight,uRimC,r);'}
        outgoingLight=mix(outgoingLight,uFlatC,uFlat);
        #include <opaque_fragment>`); }; m.needsUpdate = true; }
    if (!m.transparent) add.push(o);
  });
  for (const o of add) { const h = new THREE.Mesh(o.geometry, outline); h.userData.ct = true; o.add(h); }
  return root;
}
// ---------- cenário pintado (tela 1080x1920 com folga para a câmera andar) ----------
const MX = 108, MY = 192;
export function painel(draw) {
  const c = document.createElement('canvas'); c.width = W + MX * 2; c.height = H + MY * 2; const g = c.getContext('2d'); g.translate(MX, MY); g.lineJoin = g.lineCap = 'round'; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const h = 2 * 12 * Math.tan(19 * Math.PI / 180) * c.height / H, m = new THREE.Mesh(new THREE.PlaneGeometry(h * c.width / c.height, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false })); m.position.set(0, 1.4, -6); return m;
}
export const CAM0 = { p: [0, 1.4, 6], l: [0, 1.4, 0], fov: 38 }; // câmera em que o painel encaixa na tela
const L = -MX, R = W + MX, T = -MY, B = H + MY;
export function ceu(g, cores, { nuvem = '#3a2468', y0 = 200, y1 = 900, n = 9, estrelas = 70, seed = 1 } = {}) {
  const gr = g.createLinearGradient(0, T, 0, B * 0.62); cores.forEach((c, i) => gr.addColorStop(i / (cores.length - 1), c)); g.fillStyle = gr; g.fillRect(L, T, R - L, B - T);
  g.fillStyle = '#fff3d8'; for (let i = 0; i < estrelas; i++) { g.globalAlpha = 0.35 + rnd(i + seed) * 0.6; g.beginPath(); g.arc(L + rnd(i * 3 + seed) * (R - L), T + rnd(i * 7 + seed) * 1000, 1.5 + rnd(i) * 2.5, 0, 7); g.fill(); } g.globalAlpha = 1;
  for (let i = 0; i < n; i++) { const x = L + rnd(i * 5 + seed) * (R - L), y = lerp(y0, y1, rnd(i * 9 + seed)), w = 120 + rnd(i + 3) * 220; g.fillStyle = nuvem; g.globalAlpha = 0.75; for (let j = 0; j < 7; j++) { g.beginPath(); g.ellipse(x + (rnd(i * 11 + j) - 0.5) * w * 1.6, y + (rnd(i * 13 + j) - 0.5) * 44, w * (0.25 + rnd(j + i) * 0.3), 13 + rnd(j * 3 + i) * 20, -0.12, 0, 7); g.fill(); } } g.globalAlpha = 1;
}
export function lua(g, x, y, r, cor = '#fdeecb') { const h = g.createRadialGradient(x, y, r * 0.9, x, y, r * 1.7); h.addColorStop(0, 'rgba(253,238,203,.35)'); h.addColorStop(1, 'rgba(253,238,203,0)'); g.fillStyle = h; g.beginPath(); g.arc(x, y, r * 1.7, 0, 7); g.fill(); g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(214,190,140,.55)'; for (const [a, b, s] of [[-0.45, -0.35, 0.16], [0.3, -0.5, 0.1], [0.45, 0.1, 0.2], [-0.2, 0.4, 0.13], [-0.6, 0.2, 0.08], [0.1, -0.1, 0.09]]) { g.beginPath(); g.arc(x + a * r, y + b * r, s * r, 0, 7); g.fill(); } }
export const forma = (g, pts, fill, lw = 7) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } };
export const caixa = (g, x, y, w, h, fill, lw = 7) => forma(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, lw);
export function pedras(g, y0, claro, escuro, linha = 'rgba(23,16,46,.55)') { // calçamento em perspectiva
  const gr = g.createLinearGradient(0, y0, 0, B); gr.addColorStop(0, escuro); gr.addColorStop(1, claro); g.fillStyle = gr; g.fillRect(L, y0, R - L, B - y0); g.strokeStyle = linha; let y = y0, i = 0;
  while (y < B) { const h = 14 + (y - y0) * 0.14 + 6, n = h * 2.4; g.lineWidth = 2 + h * 0.035; let x = L - rnd(i) * n; while (x < R) { const w = n * (0.7 + rnd(i * 3 + x) * 0.6), j = (k) => (rnd(x + k + i) - 0.5) * h * 0.35; g.beginPath(); g.moveTo(x + h * 0.2, y + j(1)); g.lineTo(x + w * 0.85, y + j(2)); g.quadraticCurveTo(x + w, y + j(3), x + w * 0.97, y + h * 0.75); g.lineTo(x + w * 0.8, y + h + j(4)); g.lineTo(x + h * 0.1, y + h + j(5)); g.quadraticCurveTo(x - h * 0.05, y + h * 0.6, x + h * 0.2, y + j(1)); g.stroke(); x += w; } y += h; i++; }
}
export const brilho = (g, x, y, r, cor = '255,200,110', a = 0.6) => { const h = g.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, `rgba(${cor},${a})`); h.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = h; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
// ---------- legenda: 1 a 2 palavras no meio da tela; *palavra forte* em laranja com borda branca ----------
const cg = capCanvas.getContext('2d');
export function legenda(cap, t, y = 1040) {
  cg.clearRect(0, 0, W, H); if (!cap) return; const forte = cap.text.includes('*'), txt = cap.text.replace(/\*/g, ''), k = easeOut(prog(t, cap.s, cap.s + 0.1)); cg.save(); cg.translate(W / 2, y); cg.scale(lerp(0.86, 1, k), lerp(0.86, 1, k)); cg.globalAlpha = 0.3 + 0.7 * k; cg.font = `900 ${forte ? 74 : 66}px Montserrat`; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.lineJoin = 'round'; cg.lineWidth = forte ? 16 : 14; cg.strokeStyle = forte ? '#ffffff' : INK; cg.strokeText(txt, 0, 0); cg.fillStyle = forte ? '#e8461e' : '#ffffff'; cg.fillText(txt, 0, 0); cg.restore();
}
