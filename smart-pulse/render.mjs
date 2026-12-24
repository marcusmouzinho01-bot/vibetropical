// node render.mjs video <ini> <fim> <saida.mp4> | fotos <pasta> t1 t2… | cartoes
import{createRequire}from'module';import{spawn}from'child_process';import fs from'fs';
const{chromium}=createRequire(import.meta.url)('playwright');const[m,...a]=process.argv.slice(2);
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('pageerror',e.message));await p.goto('file://'+process.cwd()+'/cena.html');
// file:// "suja" o canvas com o logo: capturamos pela tela
await p.setViewportSize({width:1080,height:1920});await p.evaluate(()=>window.ready);
const shot=(type='jpeg')=>p.screenshot(type=='jpeg'?{type,quality:95}:{type});
if(m=='video'){const[i,f,o]=a,ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p',o],{stdio:['pipe','inherit','inherit']});
 for(let k=+i;k<+f;k++){await p.evaluate(t=>frame(t),k/30);if(!ff.stdin.write(await shot()))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}
else if(m=='fotos'){fs.mkdirSync(a[0],{recursive:true});for(const t of a.slice(1)){await p.evaluate(t=>frame(t),+t);fs.writeFileSync(`${a[0]}/${(+t).toFixed(2).padStart(6,'0')}.jpg`,await shot())}}
else{await p.evaluate(()=>cartao(1080,1920));fs.writeFileSync('saida/cartao-natal-status.png',await shot('png'));await p.setViewportSize({width:1080,height:1350});await p.evaluate(()=>cartao(1080,1350));fs.writeFileSync('saida/cartao-natal-feed.png',await shot('png'))}
await b.close();
