// Capa do EP. 18: quadro limpo do 3D + título. Uso: node tools/capa_ep18.mjs <quadro.png> <saida.png>
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const f64 = (p) => fs.readFileSync(p).toString('base64');
const font = f64('node_modules/@fontsource/roboto-condensed/files/roboto-condensed-latin-900-normal.woff2');
const html = `<style>@font-face{font-family:RC;font-weight:900;src:url(data:font/woff2;base64,${font})}
body{margin:0;width:1080px;height:1920px;position:relative;overflow:hidden;font-family:RC;font-weight:900;background:url(data:image/png;base64,${f64(process.argv[2])}) center/cover;text-align:center;color:#fff}
.g{position:absolute;inset:0;background:linear-gradient(#3a0818e6 0,#3a081888 22%,#0000 32%,#0000 78%,#3a0818cc)}
.p{position:absolute;top:70px;border-radius:60px;font-size:50px;padding:10px 46px}.l{position:absolute;left:0;right:0;-webkit-text-stroke:26px #0d0f24;paint-order:stroke fill;line-height:1}
</style><div class="g"></div><div class="p" style="left:50%;transform:translateX(-50%);border:4px solid #47f0d0;color:#47f0d0;font-size:42px">@professorpino</div>
<div class="l" style="top:155px;font-size:120px">O QUE O CALOR DE</div><div class="l" style="top:268px;font-size:235px;color:#ffd23a;transform:rotate(-2deg);white-space:nowrap">40 °C</div><div class="l" style="top:500px;font-size:112px">FAZ COM VOCÊ?</div>
<div class="l" style="top:1330px;font-size:92px;-webkit-text-stroke-width:22px;color:#ff6a4a">OLHA POR DENTRO...</div>`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: process.argv[3] }); await b.close();
