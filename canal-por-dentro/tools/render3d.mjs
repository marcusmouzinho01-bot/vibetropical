// Renderiza um episódio 3D (src3d/*.js) quadro a quadro no Chromium (WebGL via SwiftShader) e codifica com ffmpeg.
// Uso: EP=src3d/ep07.js DATA=ep07 node tools/render3d.mjs stills 1.2,5,9 <pasta>
//      EP=src3d/ep07.js DATA=ep07 node tools/render3d.mjs video <duração> <saida.mp4>   (START=s e END=s para um trecho)
import { createRequire } from 'module';
import { spawn } from 'child_process';
import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const EP = process.env.EP ?? 'src3d/ep07.js', DATA = process.env.DATA ?? 'ep07', FPS = Number(process.env.FPS ?? 30);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
p.on('pageerror', (e) => { console.log('[pageerror]', e.message); if (!pronto) process.exit(1); }); let pronto = false; // erro antes de carregar: para na hora
await p.goto(`http://127.0.0.1:${srv.address().port}/src3d/index.html?ep=${EP}&data=${DATA}${process.env.NOCAP ? '&nocap=1' : ''}`);
await p.waitForFunction('window.ready === true', null, { timeout: 120000 }); pronto = true;
const draw = (t) => p.evaluate((t) => window.renderAt(t), t);
const mode = process.argv[2];
if (mode === 'stills') {
  fs.mkdirSync(process.argv[4], { recursive: true });
  for (const t of process.argv[3].split(',').map(Number)) { const t0 = Date.now(); await draw(t); await p.screenshot({ path: `${process.argv[4]}/f_${t.toFixed(2).padStart(6, '0')}.png` }); console.log(t, Date.now() - t0, 'ms'); }
} else {
  const dur = Number(process.argv[3]), out = process.argv[4], start = Number(process.env.START ?? 0), end = Number(process.env.END ?? dur);
  const audio = (start > 0 || end < dur) ? ['-an'] : ['-i', `${DATA}/narracao.mp3`, '-c:a', 'aac', '-b:a', '192k', '-shortest'];
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', ...audio,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.ceil(end * FPS), t0 = Date.now();
  for (let i = Math.round(start * FPS); i < n; i++) {
    await draw(i / FPS);
    const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
}
await b.close(); srv.close();
