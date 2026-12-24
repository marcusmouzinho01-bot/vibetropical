// node render.mjs video <quadro ini> <quadro fim> <saida.mp4> | fotos <pasta> t1 t2… | capa
import{createRequire}from'module';import{spawn}from'child_process';import fs from'fs';
const{chromium}=createRequire(import.meta.url)('playwright');const[m,...a]=process.argv.slice(2);
const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('pageerror',e.message));await p.goto('file://'+process.cwd()+'/'+(process.env.CENA||'cena')+'.html');await p.evaluate(()=>window.ready);
const shot=()=>p.screenshot({type:'jpeg',quality:95});
if(m=='video'){const[i,f,o]=a,ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p',o],{stdio:['pipe','inherit','inherit']});
 for(let k=+i;k<+f;k++){await p.evaluate(t=>frame(t),k/30*(+process.env.VEL||1));if(!ff.stdin.write(await shot()))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}
else if(m=='fotos'){fs.mkdirSync(a[0],{recursive:true});for(const t of a.slice(1)){await p.evaluate(t=>frame(t),+t);fs.writeFileSync(`${a[0]}/${(+t).toFixed(2).padStart(6,'0')}.jpg`,await shot())}}
else{await p.evaluate(()=>capa());await p.screenshot({path:process.env.CAPA||'saida/capa-hugo-hd-natal.png'})}
await b.close();
