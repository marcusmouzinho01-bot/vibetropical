import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
import { W, H, FPS } from '../src/engine.js';
// EP=src/ep02.js DATA=ep02 node tools/render.mjs ...  (padrão: EP01)
const EP = process.env.EP ?? 'src/video.js', DATA = process.env.DATA ?? 'audio';
const { render } = await import('../' + EP);
const data = { env: JSON.parse(fs.readFileSync(`${DATA}/envelope.json`)), caps: JSON.parse(fs.readFileSync(`${DATA}/legendas.json`)) };
const mode = process.argv[2];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: W, height: H } });
await p.setContent('<html><body style="margin:0;background:#000"><div id=v></div></body></html>');
const draw = async (t) => p.evaluate((s) => { document.getElementById('v').innerHTML = s; }, render(t, data));
if (mode === 'stills') {
  const times = process.argv[3].split(',').map(Number);
  for (const t of times) { await draw(t); await p.screenshot({ path: `${process.argv[4]}/f_${String(t).padStart(5,'0')}.png` }); }
} else {
  const dur = Number(process.argv[3] ?? 77.56), out = process.argv[4];
  // START=6 → renderiza só de 6 s até dur, sem áudio (para trocar um trecho de um vídeo pronto)
  const start = Number(process.env.START ?? 0), audio = start > 0 ? ['-an'] : ['-i', `${DATA}/narracao.mp3`, '-c:a', 'aac', '-b:a', '192k', '-shortest'];
  const ff = spawn('ffmpeg', ['-y','-v','error','-f','image2pipe','-framerate',String(FPS),'-i','-',...audio,
    '-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart', out], { stdio: ['pipe','inherit','inherit'] });
  const n = Math.ceil(dur * FPS);
  for (let i = Math.round(start * FPS); i < n; i++) {
    await draw(i / FPS);
    const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log(`frame ${i}/${n}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await b.close();
