import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { professor } from '../src/professor.js';
const out = process.argv[2];
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 560" width="1600" height="560" style="background:#ffe9c7">
${[{}, {mouth:0.5}, {mouth:1, arm:'point', brow:1}, {blink:1, arm:'wave', armT:0.25}].map((o,i)=>`<g transform="translate(${i*400} 20)">${professor(o)}</g>`).join('')}</svg>`;
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1600,height:560}});
await p.setContent(`<body style="margin:0">${svg}</body>`); await p.screenshot({path: out}); await b.close();
