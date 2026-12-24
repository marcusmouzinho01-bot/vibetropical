// Capa do EP. 10: quadro limpo do 3D + título. Uso: node tools/capa_ep10.mjs <quadro.png> <saida.png>
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const f64 = (p) => fs.readFileSync(p).toString('base64');
const font = f64('node_modules/@fontsource/roboto-condensed/files/roboto-condensed-latin-900-normal.woff2');
const html = `<style>@font-face{font-family:RC;font-weight:900;src:url(data:font/woff2;base64,${font})}
body{margin:0;width:1080px;height:1920px;position:relative;overflow:hidden;font-family:RC;font-weight:900;background:url(data:image/png;base64,${f64(process.argv[2])}) center/cover;text-align:center;color:#fff}
.g{position:absolute;inset:0;background:linear-gradient(#070b2ce6 0,#070b2c99 26%,#0000 42%,#0000 78%,#070b2ccc)}
.p{position:absolute;top:70px;border-radius:60px;font-size:50px;padding:10px 46px}.l{position:absolute;left:0;right:0;-webkit-text-stroke:26px #0d0f24;paint-order:stroke fill;line-height:1}
</style><div class="g"></div><div class="p" style="left:60px;background:#d8262f">EP. 10</div><div class="p" style="right:60px;border:4px solid #47f0d0;color:#47f0d0;font-size:42px">@professorpino</div>
<div class="l" style="top:225px;font-size:118px">O PAPAI NOEL</div><div class="l" style="top:345px;font-size:212px;color:#f6b730;transform:rotate(-2deg)">ENTALOU?!</div>
<div class="l" style="bottom:150px;font-size:76px;-webkit-text-stroke-width:20px">COMO ELE ENTRA</div><div style="position:absolute;bottom:50px;left:50%;transform:translateX(-50%);background:#f6b730;color:#14162e;border-radius:60px;font-size:58px;padding:10px 50px;white-space:nowrap">PELA CHAMINÉ? 🎅</div>`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: process.argv[3] }); await b.close();
