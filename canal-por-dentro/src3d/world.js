// Motor 3D do canal (three.js): renderizador toon, personagens articulados, efeito "invisível",
// pós-produção (bloom, granulado, vinheta, aberração cromática, desfoque, tinta) e legendas.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };

export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const ease = (k) => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const easeOut = (k) => 1 - Math.pow(1 - k, 3);
export const back = (k) => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const noise1 = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(rnd(i), rnd(i + 1), u) * 2 - 1; };

// ---------------- renderizador ----------------
export const canvas = document.getElementById('gl');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.localClippingEnabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
export const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 400);

const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
export const composer = new EffectComposer(renderer, rt);
const renderPass = new RenderPass(null, camera);
composer.addPass(renderPass);
export const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.45, 0.6, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());
export const post = new ShaderPass({
  uniforms: {
    tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) },
    uGrain: { value: 0.07 }, uVig: { value: 0.42 }, uCA: { value: 0.0025 }, uBlur: { value: 0 },
    uTint: { value: new THREE.Color('#2ee6c4') }, uTintAmt: { value: 0 }, uSat: { value: 1.08 }, uFade: { value: 0 },
    uFlash: { value: 0 }, uWarm: { value: 0.04 }, uLeak: { value: 0.25 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime,uGrain,uVig,uCA,uBlur,uTintAmt,uSat,uFade,uFlash,uWarm,uLeak; uniform vec2 uRes; uniform vec3 uTint;
    varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    vec3 samp(vec2 uv){
      vec2 d=uv-.5; float r=dot(d,d);
      vec2 o=d*uCA*(1.+r*6.);
      return vec3(texture2D(tDiffuse,uv+o).r, texture2D(tDiffuse,uv).g, texture2D(tDiffuse,uv-o).b);
    }
    void main(){
      vec3 c=samp(vUv);
      if(uBlur>0.){
        vec3 acc=c; float n=1.;
        for(int i=0;i<16;i++){ float a=float(i)*2.39996; float rr=sqrt(float(i)+.5)/4.;
          vec2 o=vec2(cos(a),sin(a))*rr*uBlur/uRes*vec2(1.,1.); acc+=texture2D(tDiffuse,vUv+o).rgb; n+=1.; }
        c=acc/n;
      }
      float l=dot(c,vec3(.299,.587,.114));
      c=mix(vec3(l),c,uSat);
      c=mix(c, l*uTint*1.6+uTint*.08, uTintAmt);
      c+=vec3(uWarm,uWarm*.4,-uWarm*.6)*.5;
      // vazamento de luz suave no canto superior
      vec2 lp=vUv-vec2(.95,1.02); c+=vec3(1.,.55,.25)*uLeak*.18*exp(-dot(lp,lp)*5.);
      vec2 d=vUv-.5; float v=1.-uVig*smoothstep(.18,.85,length(d*vec2(1.,.8))*1.25);
      c*=v;
      c+=(h(vUv*uRes+fract(uTime*7.3)*91.)-.5)*uGrain;
      c=mix(c,vec3(1.),uFlash); c=mix(c,vec3(0.),uFade);
      gl_FragColor=vec4(c,1.);
    }`,
});
composer.addPass(post);

// ---------------- materiais ----------------
const gradTex = (() => {
  const d = new Uint8Array([105, 150, 205, 240, 255]);
  const t = new THREE.DataTexture(d, d.length, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
export const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: gradTex, ...o });
export const glow = (color, k = 2.5) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false });

// vidro "invisível": só a borda (fresnel) brilha
export const glassMat = () => new THREE.ShaderMaterial({
  uniforms: { uK: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Color('#9ffcee') }, uWave: { value: 0 } },
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vW;
    void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=-mv.xyz; vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float uK,uT,uWave; uniform vec3 uC; varying vec3 vN; varying vec3 vV; varying vec3 vW;
    void main(){ float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2);
      float band=smoothstep(.0,.25,sin(vW.y*26.-uT*9.)*.5+.5)*uWave;
      float a=(f*.85+.03+band*.5)*uK;
      gl_FragColor=vec4(uC*(.6+f*1.4)+band*.6,a); }`,
});

// ---------------- rosto (textura desenhada) ----------------
function faceTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  let key = '';
  const draw = (e) => {
    const k = JSON.stringify(e); if (k === key) return; key = k;
    const g = c.getContext('2d'); g.clearRect(0, 0, 512, 512);
    const ink = '#2a1d1a';
    const ex = 256, ey = 228, sep = 92, open = clamp(1 - (e.blink ?? 0)) * (e.eyeOpen ?? 1), sc = e.eyeScale ?? 1;
    // bochechas
    g.fillStyle = 'rgba(240,110,90,0.28)';
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(ex + s * 150, ey + 78, 38, 20, 0, 0, 7); g.fill(); }
    for (const s of [-1, 1]) {
      const x = ex + s * sep;
      if (e.glow) { const gr = g.createRadialGradient(x, ey, 4, x, ey, 70); gr.addColorStop(0, 'rgba(80,255,220,0.9)'); gr.addColorStop(1, 'rgba(80,255,220,0)'); g.fillStyle = gr; g.fillRect(x - 70, ey - 70, 140, 140); }
      if (open < 0.12) { g.strokeStyle = ink; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 34, ey + 4); g.quadraticCurveTo(x, ey + 18, x + 34, ey + 4); g.stroke(); continue; }
      const rx = 38 * sc, ry = 45 * sc * open;
      g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 6;
      g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fill(); g.stroke();
      g.save(); g.beginPath(); g.ellipse(x, ey, rx - 3, ry - 3, 0, 0, 7); g.clip();
      const lx = (e.look?.[0] ?? 0) * 15, ly = (e.look?.[1] ?? 0) * 15, pr = (e.pupil ?? 1) * 20;
      g.fillStyle = e.glow ? '#1bd6b0' : ink; g.beginPath(); g.arc(x + lx, ey + ly + 3, pr, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + lx + 6, ey + ly - 4, pr * 0.33, 0, 7); g.fill();
      g.restore();
    }
    // sobrancelhas
    const b = e.brow ?? 0, bt = e.browTilt ?? 0; // b: altura; bt: >0 bravo, <0 preocupado
    g.lineCap = 'round';
    for (const pass of e.stache ? [[ink, 24], ['#eceef3', 13]] : [[ink, 15]]) {
      g.strokeStyle = pass[0]; g.lineWidth = pass[1];
      for (const s of [-1, 1]) {
        const x = ex + s * sep, y = ey - 70 - b * 18 - (e.stache ? 8 : 0);
        const xi = x - s * 34, xo = x + s * 34; // interno / externo
        g.beginPath(); g.moveTo(xi, y + bt * 12); g.quadraticCurveTo(x, y - 8 - (e.browArch ?? 0) * 6, xo, y - bt * 8); g.stroke();
      }
    }
    // nariz
    g.strokeStyle = 'rgba(60,30,20,0.55)'; g.lineWidth = 6; g.beginPath(); g.moveTo(ex - 6, ey + 58); g.quadraticCurveTo(ex + 4, ey + 66, ex + 10, ey + 58); g.stroke();
    // bigode (Professor Pino)
    if (e.stache) {
      g.fillStyle = '#eceef3'; g.strokeStyle = ink; g.lineWidth = 7;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(ex, ey + 82); g.bezierCurveTo(ex + s * 34, ey + 60, ex + s * 104, ey + 66, ex + s * 122, ey + 112); g.bezierCurveTo(ex + s * 80, ey + 104, ex + s * 38, ey + 124, ex, ey + 106); g.closePath(); g.fill(); g.stroke(); }
    }
    // boca
    const my = ey + 128 + (e.stache ? 22 : 0), m = e.mouth ?? 'smile', w = e.mouthW ?? 1;
    g.strokeStyle = ink; g.lineWidth = 11; g.fillStyle = '#5a1f22';
    if (m === 'smile') { g.beginPath(); g.moveTo(ex - 46 * w, my - 8); g.quadraticCurveTo(ex, my + 34, ex + 46 * w, my - 8); g.stroke(); }
    else if (m === 'smirk') { g.beginPath(); g.moveTo(ex - 34, my + 4); g.quadraticCurveTo(ex + 14, my + 20, ex + 52, my - 16); g.stroke(); }
    else if (m === 'flat') { g.beginPath(); g.moveTo(ex - 30, my + 4); g.lineTo(ex + 30, my + 4); g.stroke(); }
    else if (m === 'frown') { g.beginPath(); g.moveTo(ex - 40, my + 16); g.quadraticCurveTo(ex, my - 12, ex + 40, my + 16); g.stroke(); }
    else if (m === 'grin') { g.beginPath(); g.moveTo(ex - 46, my - 10); g.quadraticCurveTo(ex, my + 52, ex + 46, my - 10); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(ex - 32, my - 8, 64, 12); }
    else if (m === 'o' || m === 'open') { const r = (m === 'o' ? 24 : 36) * (e.stache ? 0.8 : 1); g.beginPath(); g.ellipse(ex, my + 8, r * 0.85 * w, r * (e.mouthOpen ?? 1), 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e8737a'; g.beginPath(); g.ellipse(ex, my + 8 + r * 0.45, r * 0.5, r * 0.3, 0, 0, 7); g.fill(); }
    else if (m === 'scream') { g.beginPath(); g.ellipse(ex, my + 20, 42, 56, 0, 0, 7); g.fill(); g.stroke(); }
    tex.needsUpdate = true;
  };
  return { tex, draw };
}

// ---------------- personagem ----------------
const capsule = (r, len, mat) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 14), mat); m.castShadow = true; m.receiveShadow = true; return m; };
const sphere = (r, mat, seg = 24) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat); m.castShadow = true; m.receiveShadow = true; return m; };
const joint = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

export function makePerson(o = {}) {
  const skin = toon(o.skin ?? '#d9955f'), shirt = toon(o.shirt ?? '#f5b82e'), pants = toon(o.pants ?? '#22577a'),
    shoe = toon(o.shoe ?? '#f2f2f2'), sole = toon(o.sole ?? '#e05a47'), hairM = toon(o.hair ?? '#3b2418');
  const coatM = o.coat ? toon(o.coat) : null; const top = coatM ?? shirt; const legLo = o.shorts ? skin : pants;
  const mats = [skin, shirt, pants, shoe, sole, hairM]; if (coatM) mats.push(coatM);
  const root = new THREE.Group();
  const hips = joint(root, 0, 0.84, 0);
  const pelvis = capsule(0.14, 0.06, pants); pelvis.scale.set(1.15, 1, 0.8); hips.add(pelvis);
  const spine = joint(hips, 0, 0.06, 0);
  // tronco (moletom) torneado
  const prof = [[0.0, 0], [0.2, 0], [0.212, 0.07], [0.195, 0.26], [0.18, 0.37], [0.12, 0.44], [0.0, 0.45]].map(([x, y]) => new THREE.Vector2(x, y));
  const torso = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), top); torso.scale.set(1, 1, 0.72); torso.castShadow = true; torso.receiveShadow = true; spine.add(torso);
  const belly = sphere(0.19, top, 24); belly.position.set(0, 0.14, 0); belly.visible = false; belly.castShadow = true; spine.add(belly);
  if (o.hoodie !== false) { const hood = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.045, 10, 24), shirt); hood.rotation.x = Math.PI / 2 - 0.3; hood.position.set(0, 0.42, -0.05); hood.castShadow = true; spine.add(hood);
    const pocket = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.09, 0.03, 2, 0.015), toon(new THREE.Color(o.shirt ?? '#f5b82e').multiplyScalar(0.85))); pocket.position.set(0, 0.12, 0.145); spine.add(pocket); mats.push(pocket.material); }
  if (coatM) {
    const panel = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.3, 0.02, 2, 0.008), shirt); panel.position.set(0, 0.27, 0.132); panel.rotation.x = -0.12; spine.add(panel);
    const lapM = toon(o.coatShade ?? '#e4dccb'); mats.push(lapM);
    for (const sx of [-1, 1]) { const lap = new THREE.Mesh(new RoundedBoxGeometry(0.035, 0.3, 0.02, 2, 0.008), lapM); lap.position.set(sx * 0.065, 0.27, 0.138); lap.rotation.set(-0.12, 0, sx * 0.18); spine.add(lap); }
    const tieM = toon(o.tie ?? '#ef5a4c'); mats.push(tieM);
    for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.06, 4), tieM); w.rotation.z = sx * Math.PI / 2; w.position.set(sx * 0.03, 0.405, 0.12); spine.add(w); }
    const knot = sphere(0.016, toon('#c43f33'), 10); knot.position.set(0, 0.405, 0.13); spine.add(knot); mats.push(knot.material);
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.245, 0.34, 28, 1, true), coatM); coatM.side = THREE.DoubleSide; skirt.scale.set(1, 1, 0.78); skirt.position.y = -0.13; skirt.castShadow = true; hips.add(skirt);
    const pk = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.08, 0.01, 2, 0.006), lapM); pk.position.set(-0.11, 0.25, 0.13); pk.rotation.y = -0.4; spine.add(pk);
  }
  if (o.logo) { const lg = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), toon(o.logo)); lg.position.set(0.07, 0.34, 0.142); spine.add(lg); mats.push(lg.material); }
  const neck = joint(spine, 0, 0.44, 0);
  const nk = capsule(0.045, 0.04, skin); nk.position.y = 0.03; neck.add(nk);
  const head = joint(neck, 0, 0.0, 0.0);
  const hr = o.headR ?? 0.205;
  head.position.y = hr + 0.03;
  const skull = sphere(hr, skin, 32); skull.scale.set(1, 1.02, 0.95); skull.receiveShadow = false; head.add(skull);
  for (const s of [-1, 1]) { const ear = sphere(0.04, skin, 12); ear.position.set(s * hr * 0.98, -0.01, 0); ear.scale.set(0.6, 1, 0.8); head.add(ear); }
  // cabelo: calota + cachos (ou careca com tufos, no Professor Pino)
  if (o.puffs) {
    const pm = toon(o.puffs), ps = toon(o.puffShade ?? '#c3c8d4'); mats.push(pm, ps);
    const cluster = (x, y, z, r, n, seed) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + seed; const b = sphere(r * (0.75 + rnd(seed + i) * 0.35), i % 3 ? pm : ps, 14); b.position.set(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.6, z + (rnd(seed + i * 3) - 0.5) * r * 0.8); head.add(b); } const c = sphere(r, pm, 16); c.position.set(x, y, z); head.add(c); };
    for (const sx of [-1, 1]) cluster(sx * hr * 1.02, -0.005, -0.04, hr * 0.36, 6, sx * 3);
    cluster(-hr * 0.22, hr * 0.98, 0.0, hr * 0.2, 4, 11); cluster(hr * 0.22, hr * 0.98, 0.0, hr * 0.2, 4, 17);
  }
  if (o.glasses) {
    const fm = toon(o.glasses), lm = new THREE.MeshBasicMaterial({ color: '#e9fbf8', transparent: true, opacity: 0.16, depthWrite: false }); mats.push(fm);
    const ksc = hr / 0.205, ez = 0.198 * ksc, ey = 0.046 * ksc, ex = 0.054 * ksc, rr = 0.043 * ksc;
    for (const sx of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.0085 * ksc, 10, 32), fm); ring.position.set(sx * ex, ey, ez); ring.rotation.y = sx * 0.18; head.add(ring);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(rr, 28), lm); lens.position.copy(ring.position); lens.rotation.y = ring.rotation.y; lens.renderOrder = 4; head.add(lens);
      const tmp = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.17 * ksc, 6), fm); tmp.rotation.x = Math.PI / 2; tmp.position.set(sx * (ex + rr * 0.95), ey + 0.004, ez - 0.085 * ksc); tmp.rotation.y = sx * 0.12; head.add(tmp);
    }
    const br = new THREE.Mesh(new THREE.TorusGeometry(0.012 * ksc, 0.006 * ksc, 6, 12, Math.PI), fm); br.position.set(0, ey + 0.002, ez + 0.006); head.add(br);
  }
  if (o.mustache) { const nose = sphere(hr * 0.1, toon(new THREE.Color(o.skin ?? '#d9955f').multiplyScalar(0.88)), 16); nose.scale.set(0.9, 1.1, 0.9); nose.position.set(0, 0.012 * (hr / 0.205), hr * 0.985); head.add(nose); mats.push(nose.material); }
  if (o.pencil) {
    const pc = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.15, 6), toon('#f7c948')); pc.add(body);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.03, 6), toon('#f3d9b1')); tip.position.y = -0.09; tip.rotation.z = Math.PI; pc.add(tip);
    const er = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.02, 6), toon('#e86a6a')); er.position.y = 0.085; pc.add(er);
    pc.position.set(hr * 0.98, 0.05, 0.03); pc.rotation.set(0.3, 0, -0.9); head.add(pc); mats.push(body.material, tip.material, er.material);
  }
  if (o.band) { const bd = new THREE.Mesh(new THREE.TorusGeometry(hr * 0.86, 0.024, 8, 40), toon(o.band)); bd.rotation.x = Math.PI / 2 + 0.22; bd.position.set(0, hr * 0.56, -0.012); bd.scale.set(1.06, 1, 1.0); head.add(bd); mats.push(bd.material); }
  if (!o.bald) {
  const hairCut = new THREE.Mesh(new THREE.SphereGeometry(hr * 1.075, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), hairM); // topo
  hairCut.castShadow = true; hairCut.rotation.x = -0.35; hairCut.position.set(0, 0.012, -0.01); head.add(hairCut);
  const back = new THREE.Mesh(new THREE.SphereGeometry(hr * 1.05, 24, 16, Math.PI * 1.22, Math.PI * 0.56, 0.25, Math.PI * 0.4), hairM); back.position.z = -0.01; head.add(back);
  for (let i = 0; i < 11; i++) { const a = -0.85 + i * 0.17; const cu = sphere(0.042, hairM, 10); cu.position.set(Math.sin(a) * hr * 0.78, hr * 0.7 + Math.cos(i * 1.7) * 0.012, Math.cos(a) * hr * 0.6 - 0.01); head.add(cu); }
  }
  // rosto
  const face = faceTexture();
  const faceMat = new THREE.MeshToonMaterial({ map: face.tex, transparent: true, gradientMap: gradTex, depthWrite: false });
  const faceMesh = new THREE.Mesh(new THREE.SphereGeometry(hr * 1.004, 40, 30, Math.PI * 0.5 - 0.72 + Math.PI, 1.44, 0.78, 1.3), faceMat);
  faceMesh.rotation.y = Math.PI; faceMesh.scale.set(1, 1.02, 0.95); faceMesh.renderOrder = 2; head.add(faceMesh);
  mats.push(faceMat);
  // braços
  const arm = (s) => {
    const sh = joint(spine, s * 0.2, 0.37, 0);
    const up = capsule(0.052, 0.17, o.sleeves === 'tank' ? skin : top); up.position.y = -0.11; sh.add(up);
    const bic = sphere(0.046, o.sleeves === 'tank' ? skin : top, 16); bic.position.set(0, -0.1, 0.022); bic.scale.set(1, 1.5, 0.9); sh.add(bic);
    const el = joint(sh, 0, -0.24, 0);
    const lo = capsule(0.047, 0.18, o.sleeves === 'short' || o.sleeves === 'tank' ? skin : top); lo.position.y = -0.11; el.add(lo);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.035, 14), o.sleeves === 'tank' ? toon(o.wrist ?? '#e05a47') : toon(new THREE.Color(o.coat ?? o.shirt ?? '#f5b82e').multiplyScalar(0.8))); cuff.position.y = -0.2; el.add(cuff); mats.push(cuff.material);
    const hand = sphere(0.055, skin, 14); hand.position.y = -0.26; hand.scale.set(0.9, 1.05, 0.8); el.add(hand);
    return { sh, el, hand, up, bic };
  };
  const L = arm(1), R = arm(-1);
  const leg = (s) => {
    const hp = joint(hips, s * 0.09, -0.02, 0);
    const th = capsule(0.072, 0.24, pants); th.position.y = -0.17; hp.add(th);
    const kn = joint(hp, 0, -0.35, 0);
    const sn = capsule(0.064, 0.24, legLo); sn.position.y = -0.16; kn.add(sn);
    const ft = joint(kn, 0, -0.34, 0);
    const sh = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.09, 0.24, 3, 0.04), shoe); sh.position.set(0, -0.02, 0.05); sh.castShadow = true; ft.add(sh);
    const so = new THREE.Mesh(new RoundedBoxGeometry(0.125, 0.03, 0.25, 2, 0.012), sole); so.position.set(0, -0.06, 0.05); ft.add(so);
    return { hp, kn, ft };
  };
  const LL = leg(1), LR = leg(-1);

  // camada de vidro para o efeito invisível
  const glass = glassMat();
  const glassMeshes = [];
  const bodyMeshes = []; root.traverse((m) => { if (m.isMesh && m !== faceMesh) bodyMeshes.push(m); });
  for (const m of bodyMeshes) { const gm = new THREE.Mesh(m.geometry, glass); gm.renderOrder = 3; m.add(gm); glassMeshes.push(gm); }
  // olhos flutuantes (para a cena "só os olhos")
  const eyeBalls = new THREE.Group(); head.add(eyeBalls); eyeBalls.visible = false;
  for (const s of [-1, 1]) { const eb = sphere(0.052, toon('#ffffff'), 20); eb.position.set(s * 0.068, 0.02, hr * 0.97); eyeBalls.add(eb);
    const ir = new THREE.Mesh(new THREE.CircleGeometry(0.022, 20), new THREE.MeshBasicMaterial({ color: '#2a1d1a' })); ir.position.set(0, 0, 0.0522); eb.add(ir);
    const hl = new THREE.Mesh(new THREE.CircleGeometry(0.007, 12), new THREE.MeshBasicMaterial({ color: '#fff' })); hl.position.set(0.008, 0.008, 0.0526); eb.add(hl); }

  const P = {
    root, hips, spine, neck, head, L, R, LL, LR, face, faceMesh, mats, glass, eyeBalls,
    // pose: ângulos em radianos (x = frente/trás)
    pose(p = {}) {
      hips.position.y = 0.84 + (p.bob ?? 0) - (p.crouch ?? 0) * 0.2;
      hips.rotation.set(p.hipX ?? 0, p.hipY ?? 0, p.hipZ ?? 0);
      spine.rotation.set(p.lean ?? 0, p.twist ?? 0, p.side ?? 0);
      neck.rotation.set(p.nod ?? 0, p.turn ?? 0, p.tilt ?? 0);
      const A = (J, a = {}, s) => { J.sh.rotation.set(-(a.fwd ?? 0), a.yaw ?? 0, s * (a.out ?? 0.12)); J.el.rotation.set(-(a.bend ?? 0.15), 0, 0); };
      A(L, p.armL, 1); A(R, p.armR, -1);
      const G = (J, a = {}) => { J.hp.rotation.set(-(a.lift ?? 0), 0, a.out ?? 0); J.kn.rotation.set(a.knee ?? 0, 0, 0); J.ft.rotation.set(-(a.foot ?? 0), 0, 0); };
      G(LL, p.legL); G(LR, p.legR);
    },
    expr(e) { face.draw(o.mustache ? { eyeScale: 1.12, ...e, stache: true } : e); },
    belly(k = 0, jig = 0) { belly.visible = k > 0.01; belly.scale.set(1 + 0.12 * k + jig * 0.04, 0.82 + 0.12 * k - jig * 0.03, 0.72 + 0.55 * k + jig * 0.05); belly.position.set(0, 0.14 - 0.02 * k, 0.02 + 0.05 * k); },
    muscle(kl = 1, kr = kl) { for (const [J, k] of [[L, kl], [R, kr]]) { J.bic.scale.set(k, 1.5 * Math.sqrt(k), 0.9 * k); J.bic.position.z = 0.022 + (k - 1) * 0.02; J.up.scale.set(1 + (k - 1) * 0.3, 1, 1 + (k - 1) * 0.3); } },
    invis(k, t = 0, wave = 0, rim = k) {
      for (const m of mats) { m.transparent = k > 0.001 || m === faceMat; m.opacity = 1 - k; m.depthWrite = k < 0.5 && m !== faceMat; }
      glass.uniforms.uK.value = rim; glass.uniforms.uT.value = t; glass.uniforms.uWave.value = wave;
      for (const m of bodyMeshes) m.castShadow = k < 0.6;
    },
  };
  P.pose({}); P.expr({ mouth: 'smile' });
  return P;
}

// caminhada procedural (fase em ciclos)
export const walkPose = (ph, amt = 1, extra = {}) => {
  const s = Math.sin(ph * Math.PI * 2), c = Math.cos(ph * Math.PI * 2);
  return { bob: Math.abs(c) * 0.03 * amt, twist: s * 0.12 * amt, lean: 0.06 * amt,
    armL: { fwd: -s * 0.6 * amt, bend: 0.5 }, armR: { fwd: s * 0.6 * amt, bend: 0.5 },
    legL: { lift: s * 0.45 * amt, knee: Math.max(0, -c) * 0.7 * amt }, legR: { lift: -s * 0.45 * amt, knee: Math.max(0, c) * 0.7 * amt }, ...extra };
};

// ---------------- utilitários de cena ----------------
export function box(w, h, d, mat, r = 0.02) { const m = new THREE.Mesh(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d), mat); m.castShadow = true; m.receiveShadow = true; return m; }
export function cyl(rt, rb, h, mat, seg = 24) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; }
export function ball(r, mat, seg = 20) { return sphere(r, mat, seg); }
export function at(obj, x, y, z, parent) { obj.position.set(x, y, z); parent?.add(obj); return obj; }

export function textTex(lines, o = {}) {
  const c = document.createElement('canvas'); c.width = o.w ?? 1024; c.height = o.h ?? 256;
  const g = c.getContext('2d');
  if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, c.width, c.height); }
  if (o.draw) o.draw(g, c);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const L = Array.isArray(lines) ? lines : [lines];
  L.forEach((l, i) => {
    const sz = l.size ?? o.size ?? 120; g.font = `${l.weight ?? 900} ${sz}px "Roboto Condensed"`;
    if (l.glow ?? o.glow) { g.shadowColor = l.color ?? o.color ?? '#fff'; g.shadowBlur = 30; }
    g.fillStyle = l.color ?? o.color ?? '#fff';
    g.fillText(l.t ?? l, c.width / 2 + (l.x ?? 0), l.y ?? (c.height / 2 + (i - (L.length - 1) / 2) * sz * 1.05));
    g.shadowBlur = 0;
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function sign(w, h, tex, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.basic ? new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: o.toneMapped ?? true, color: o.color ?? 0xffffff }) : new THREE.MeshToonMaterial({ map: tex, gradientMap: gradTex, transparent: true }));
  m.receiveShadow = !o.basic; return m;
}

export function lights(scene, o = {}) {
  const hemi = new THREE.HemisphereLight(o.sky ?? '#cfe4ff', o.ground ?? '#5a3d55', o.hemi ?? 1.4); scene.add(hemi);
  const sun = new THREE.DirectionalLight(o.key ?? '#fff1dc', o.keyI ?? 2.4);
  sun.position.set(...(o.keyPos ?? [4, 9, 6])); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 6;
  const s = o.shadowSize ?? 8; Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.5, far: 40 });
  scene.add(sun); scene.add(sun.target);
  const rim = new THREE.DirectionalLight(o.rim ?? '#9fd6ff', o.rimI ?? 1.2); rim.position.set(-5, 4, -6); scene.add(rim);
  return { hemi, sun, rim };
}

// poeira flutuando na luz
export function dust(scene, n = 260, box = [8, 4, 8], color = '#fff2cc', center = [0, 2, 0]) {
  const g = new THREE.BufferGeometry(); const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = (rnd(i) - 0.5) * box[0]; p[i * 3 + 1] = (rnd(i + 99) - 0.5) * box[1]; p[i * 3 + 2] = (rnd(i + 199) - 0.5) * box[2]; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(color).multiplyScalar(1.6), size: 0.018, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }));
  m.position.set(...center); scene.add(m);
  m.userData.tick = (t) => { m.position.y = center[1] + Math.sin(t * 0.3) * 0.1; m.rotation.y = t * 0.03; };
  return m;
}

// ---------------- câmera ----------------
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
export function cam(k, from, to, o = {}) {
  // from/to: {p:[x,y,z], l:[x,y,z], fov, roll}
  const e = (o.ease ?? ease)(clamp(k));
  _a.set(...from.p).lerp(_b.set(...to.p), e);
  camera.position.copy(_a);
  const shake = o.shake ?? 0.004, t = o.t ?? 0;
  camera.position.x += noise1(t * 1.3) * shake * 10; camera.position.y += noise1(t * 1.1 + 7) * shake * 10;
  _a.set(...from.l).lerp(_b.set(...to.l), e); camera.lookAt(_a);
  camera.rotateZ(lerp(from.roll ?? 0, to.roll ?? 0, e) + noise1(t * 0.9 + 3) * shake * 0.5);
  camera.fov = lerp(from.fov ?? 40, to.fov ?? from.fov ?? 40, e); camera.updateProjectionMatrix();
}

// ---------------- legendas ----------------
export const capCanvas = document.getElementById('cap');
const cg = capCanvas.getContext('2d');
export function drawCaption(cap, t, pos = 'top') {
  cg.clearRect(0, 0, W, H);
  if (!cap) return;
  const parts = cap.text.split('*');
  const size = 84; cg.font = `800 ${size}px "Roboto Condensed"`;
  const widths = parts.map((p) => cg.measureText(p).width), total = widths.reduce((a, b) => a + b, 0);
  const k = prog(t, cap.s, cap.s + 0.09), sc = lerp(1.18, 1, easeOut(k));
  const y = pos === 'top' ? 340 : pos === 'mid' ? 960 : 1180;
  cg.save(); cg.translate(W / 2, y); cg.scale(sc, sc); cg.globalAlpha = clamp(k * 1.5);
  let x = -total / 2;
  parts.forEach((p, i) => {
    cg.textBaseline = 'middle';
    cg.lineJoin = 'round'; cg.lineWidth = 9; cg.strokeStyle = 'rgba(15,12,20,0.95)';
    cg.shadowColor = 'rgba(0,0,0,0.55)'; cg.shadowBlur = 14; cg.shadowOffsetY = 5;
    cg.strokeText(p, x, 0); cg.shadowBlur = 0; cg.shadowOffsetY = 0;
    cg.fillStyle = i % 2 ? '#f6b730' : '#ffffff'; cg.fillText(p, x, 0);
    x += widths[i];
  });
  cg.restore();
}

// ---------------- laço de quadro ----------------
export function frame(scene, t, fx = {}) {
  renderPass.scene = scene;
  const u = post.uniforms;
  u.uTime.value = t; u.uTintAmt.value = fx.tint ?? 0; if (fx.tintColor) u.uTint.value.set(fx.tintColor);
  u.uBlur.value = fx.blur ?? 0; u.uFade.value = fx.fade ?? 0; u.uFlash.value = fx.flash ?? 0;
  u.uSat.value = fx.sat ?? 1.08; u.uVig.value = fx.vig ?? 0.42; u.uCA.value = fx.ca ?? 0.0025; u.uWarm.value = fx.warm ?? 0.04; u.uLeak.value = fx.leak ?? 0.25;
  bloom.strength = fx.bloom ?? 0.45;
  scene.traverse((o) => o.userData.tick?.(t));
  composer.render();
}
