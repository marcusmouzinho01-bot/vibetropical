
const cv=document.getElementById('c'),g=cv.getContext('2d'),W=1080,H=1920,PI=Math.PI,rad=PI/180;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),E=x=>{x=cl(x);return x*x*(3-2*x)},S=(t,a,b)=>E((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k,back=x=>{x=cl(x);return x<=0?0:1+2.6*(x-1)**3+1.6*(x-1)**2};
const rnd=i=>{const s=Math.sin(i*127.1+3.7)*43758.5;return s-Math.floor(s)};
const logo=new Image();logo.src='logo.png';window.ready=Promise.all([logo.decode(),document.fonts.load('800 20px M'),document.fonts.load('20px A')]).then(initGL);
// ---------- mechas
let PELE=['#c9824f','#a5603a'];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rgb=c=>`rgb(${c.map(v=>Math.round(cl(v,0,255)))})`,mc=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),sh=(c,k)=>k>0?mc(c,[255,255,255],k):mc(c,[20,0,30],-k);
function lock(P,w,col,o={}){const n=P.length,L=[],Rr=[],k0=o.from||0,k1=o.to??1;if(k1<=k0)return;const a0=Math.floor(k0*(n-1)),a1=Math.max(a0+1,Math.ceil(k1*(n-1)));
 const N=[];for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,s=i/(n-1),ww=w*Math.pow(Math.sin(PI*(.24+.76*s)),.85)*.5*Math.min(1,.4+s*7);N.push([-(b[1]-a[1])/d*ww,(b[0]-a[0])/d*ww])}
 const poly=(u,v)=>{g.beginPath();for(let i=a0;i<=a1;i++)g[i==a0?'moveTo':'lineTo'](P[i][0]+N[i][0]*u,P[i][1]+N[i][1]*u);for(let i=a1;i>=a0;i--)g.lineTo(P[i][0]+N[i][0]*v,P[i][1]+N[i][1]*v);g.closePath()};
 const q=g.createLinearGradient(...P[0],...P[n-1]);q.addColorStop(0,rgb(sh(col,-.35)));q.addColorStop(.35,rgb(col));q.addColorStop(.7,rgb(sh(col,.12)));q.addColorStop(1,rgb(sh(col,-.05)));
 g.fillStyle=q;poly(1,-1);g.fill();g.fillStyle=rgb(sh(col,-.28));g.globalAlpha*=.75;poly(-.55,-1);g.fill();g.globalAlpha/=.75;g.fillStyle=rgb(sh(col,.38));g.globalAlpha*=.8;poly(.62,.3);g.fill();g.globalAlpha/=.8;g.fillStyle=rgb(sh(col,.2));poly(-.02,-.16);g.fill()}
const PAL={cinza:['#8b8d93','#6f7178','#a2a4aa','#7d7f86'],verm:['#e8102e','#ff3b30','#b80a3a','#ff5a3c','#f0134d'],ouro:['#ffc21a','#ffdb4d','#f59a0c','#ffce33','#e8860a'],azul:['#0a5be0','#19b5f0','#0a3fae','#22d3ee','#2f7bff'],roxo:['#7b1fd1','#a838e8','#5512a0','#d13bd6','#8e2de2'],arco:['#f0134d','#ff6a1f','#ffc21a','#22d3ee','#0a5be0','#8e2de2','#e0219c','#19c37d']};
for(const k in PAL)PAL[k]=PAL[k].map(hex);
const NL=66,NC=34,NP=44;
function walk(r,d0,tg,turn,len,amp,fr,ph,end){let[x,y]=r,h=d0;const P=[[x,y]],st=len/(NP-1);for(let j=1;j<NP;j++){const s=j/(NP-1);h+=((s>.62&&end!=null?end:tg)-h)*(1-(1-turn)**(23/(NP-1)));const a=(h+amp*Math.sin(fr*s*2*PI+ph)*Math.min(1,s*3))*rad;x+=Math.cos(a)*st;y+=Math.sin(a)*st;P.push([x,y])}return P}
function hair(st,i,t){const a=i/(NL-1),j=rnd(i),k=rnd(i+300),an=mix(-58,-232,a),r=[-15+136*Math.cos(an*rad),-38+142*Math.sin(an*rad)],tn=an-90,m=j-.5;
 if(i>=NL)return topo(st,i,t);
 switch(st){
 case'cinza':return walk(r,tn,-270+m*12,.2,430+k*130,7,1,j*6+t*.8);
 case'verm':return walk(r,tn+10,mix(-165,-246,a)+m*22,.17,470+k*190,34,1.25,j*6-t*4.2);
 case'ouro':return walk(r,an,an+m*26,.2,330+k*170,92,2.6+k,j*6+Math.sin(t*2)*.4);
 case'azul':return walk(r,tn,mix(-252,-266,a)+m*10,.2,700+k*120,11,1.1,a*5-t*1.9);
 case'roxo':return walk(r,tn,-272+m*6,.24,mix(500,215,a)+k*30,4,1,j*3+t,-385);
 case'arco':return walk(r,mix(tn,an,.4),mix(-118,-262,a)+m*26,.15,680+k*300,36,1.3,j*6-t*3.4)}}
// mechas da linha do cabelo, que cobrem a lateral da cabeça
function topo(st,i,t){const b=(i-NL)/(NC-1),j=rnd(i),k=rnd(i+300),m=j-.5,r=[mix(-16,68,b**.8)+m*8,mix(40,-168,b)],d=mix(-215,-160,b);
 switch(st){
 case'cinza':return walk(r,d,-268+m*8,.16,400+k*110,6,1,j*6+t*.8);
 case'verm':return walk(r,d,mix(-232,-178,b)+m*18,.12,420+k*150,26,1.2,j*6-t*4.2);
 case'ouro':{const R=[mix(-120,34,rnd(i+11)),mix(-150,50,rnd(i+21))],a=Math.atan2(R[1]+30,R[0]-70)/rad;return walk([Math.min(R[0],mix(-14,44,cl((40-R[1])/190))),R[1]],a,a+m*60,.2,170+k*70,95,2+k,j*6+Math.sin(t*2)*.4)}
 case'azul':return walk(r,d,mix(-262,-256,b)+m*8,.15,640+k*120,9,1.1,b*3-t*1.9);
 case'roxo':return walk(r,d,-268+m*6,.17,mix(230,440,b)+k*20,4,1,j*3+t,-385);
 case'arco':return walk(r,d,mix(-250,-165,b)+m*22,.12,560+k*240,32,1.3,j*6-t*3.4)}}
const SC=[['cinza',0],['verm',4.9],['ouro',8.45],['azul',12.0],['roxo',14.85],['arco',18.55]];
const BG={cinza:['#b9bbc0','#8d9096'],verm:['#ffd23f','#ff9a1f'],ouro:['#ff4f9a','#c2125f'],azul:['#ffd9e4','#ff8fb3'],roxo:['#4be8d8','#0fb5b0'],arco:['#fffaf0','#ffe9cf']};
const ROUPA={cinza:'#55575e',verm:'#7a0826',ouro:'#4a0a5e',azul:'#0b2f7a',roxo:'#2a0a52',arco:'#231942'};
function fundo(m,t){const[a,b]=BG[m],q=g.createRadialGradient(540,800,60,540,800,1250);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,W,H);
 if(m=='cinza'){g.strokeStyle='#ffffff55';g.lineWidth=4;for(let i=0;i<46;i++){const x=rnd(i)*1200-60,y=(rnd(i+50)*2000+t*1100)%2050-60;g.beginPath();g.moveTo(x,y);g.lineTo(x-8,y+50);g.stroke()}return}
 g.save();g.translate(540,800);g.rotate(t*.12);g.fillStyle='#ffffff';for(let i=0;i<18;i++){g.globalAlpha=.15;if(m=='arco'){g.fillStyle=rgb(PAL.arco[i%8]);g.globalAlpha=.2}g.beginPath();g.moveTo(0,0);g.arc(0,0,1700,i*20*rad,(i*20+10)*rad);g.fill()}g.restore();
 for(let i=0;i<16;i++){const x=rnd(i+9)*W,y=((rnd(i+70)*2100-t*(60+90*rnd(i)))%2100+2100)%2100-90,r=14+rnd(i+33)*46;g.save();g.globalAlpha=.5;g.translate(x,y);
  if(m=='ouro')estrela(0,0,r,'#ffe27a',t+i);else if(m=='azul'){g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(0,0,r,0,7);g.stroke();g.beginPath();g.arc(-r*.3,-r*.3,r*.3,3,4.6);g.stroke()}else if(m=='verm'){g.fillStyle='#ff4a2e';coracao(r)}else if(m=='roxo'){g.fillStyle='#ffe600';g.rotate(.2);g.beginPath();[[.2,-1],[-.6,.15],[-.05,.15],[-.25,1],[.6,-.2],[.05,-.2]].forEach(p=>g.lineTo(p[0]*r,p[1]*r));g.fill()}else{g.fillStyle=rgb(PAL.arco[i%8]);g.beginPath();g.arc(0,0,r*.6,0,7);g.fill()}g.restore()}}
function coracao(r){g.beginPath();g.moveTo(0,r*.9);g.bezierCurveTo(-r*1.5,-r*.2,-r*.7,-r*1.2,0,-r*.4);g.bezierCurveTo(r*.7,-r*1.2,r*1.5,-r*.2,0,r*.9);g.fill()}
function estrela(x,y,r,c,ro=0){g.save();g.translate(x,y);g.rotate(ro*.4);g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const q=i%2?r*.28:r,b=i*PI/4;g.lineTo(q*Math.cos(b),q*Math.sin(b))}g.fill();g.restore()}
function corpo(m,k,ant,t){const c=rgb(mc(hex(ROUPA[ant]),hex(ROUPA[m]),k)),gr=m=='cinza'?1:ant=='cinza'?1-k:0,sk=mc(hex(PELE[0]),hex('#9b9ca1'),gr),sd=mc(hex(PELE[1]),hex('#7e8086'),gr);
 g.fillStyle=rgb(sd);g.beginPath();g.moveTo(66,150);g.bezierCurveTo(52,220,60,280,74,330);g.lineTo(-100,350);g.bezierCurveTo(-78,260,-80,180,-96,90);g.fill();
 g.fillStyle=rgb(sk);g.beginPath();g.moveTo(50,200);g.bezierCurveTo(46,260,60,310,150,345);g.bezierCurveTo(215,372,250,430,262,520);g.lineTo(-262,520);g.bezierCurveTo(-255,420,-215,370,-150,345);g.bezierCurveTo(-85,318,-80,270,-84,200);g.fill();
 g.fillStyle=c;g.beginPath();g.moveTo(-252,440);g.bezierCurveTo(-120,470,60,500,236,428);g.bezierCurveTo(290,560,300,760,310,1000);g.lineTo(-330,1000);g.bezierCurveTo(-320,760,-300,560,-252,440);g.fill();
 g.strokeStyle='#ffffff44';g.lineWidth=5;g.beginPath();g.moveTo(-250,452);g.bezierCurveTo(-120,482,60,512,238,440);g.stroke();
 // cabeça de perfil
 g.fillStyle=rgb(sk);g.beginPath();g.moveTo(40,-186);g.bezierCurveTo(100,-170,124,-120,122,-72);g.bezierCurveTo(120,-52,116,-46,120,-32);g.bezierCurveTo(130,-8,150,10,164,28);g.bezierCurveTo(166,40,150,46,136,48);g.bezierCurveTo(136,54,152,60,152,70);g.bezierCurveTo(152,77,142,80,136,81);g.bezierCurveTo(146,84,150,92,146,100);g.bezierCurveTo(140,110,128,110,128,120);g.bezierCurveTo(138,136,136,158,118,170);g.bezierCurveTo(90,188,40,176,-6,142);g.bezierCurveTo(-60,150,-150,60,-150,-40);g.bezierCurveTo(-150,-150,-50,-200,40,-186);g.fill();
 g.fillStyle=rgb(sd);g.globalAlpha=.35;g.beginPath();g.moveTo(118,170);g.bezierCurveTo(90,188,40,176,-6,142);g.bezierCurveTo(40,158,90,160,118,170);g.fill();g.globalAlpha=1}
const BOCA={cinza:'#77787e',verm:'#d90429',ouro:'#e0218a',azul:'#e85d8a',roxo:'#6a0dad',arco:'#e8102e'};
function rosto(m,t){const lc='#2b1420',fe=m=='azul'||(m=='cinza')||(t*.55)%1>.955;
 g.lineCap='round';g.strokeStyle=lc;
 g.lineWidth=9;g.beginPath();const b=m=='roxo'?-8:m=='cinza'?6:0;g.moveTo(58,-74+b);g.quadraticCurveTo(84,-94+b*.5,112,-78);g.stroke();
 if(fe){g.lineWidth=6;g.beginPath();g.moveTo(66,-34);g.quadraticCurveTo(88,-20,108,-34);g.stroke();for(const[x,y,u,v]of[[72,-29,64,-18],[84,-25,80,-12],[96,-26,98,-12],[106,-32,114,-20]]){g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}}
 else{g.fillStyle='#fff';g.beginPath();g.moveTo(66,-32);g.quadraticCurveTo(92,-60,112,-40);g.quadraticCurveTo(108,-24,66,-32);g.fill();g.fillStyle='#4a2412';g.beginPath();g.ellipse(100,-39,8,11,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(103,-43,3,0,7);g.fill();g.lineWidth=7;g.beginPath();g.moveTo(56,-40);g.lineTo(68,-34);g.quadraticCurveTo(92,-62,114,-41);g.lineTo(124,-52);g.stroke()}
 g.fillStyle=BOCA[m];g.beginPath();g.moveTo(100,80);g.bezierCurveTo(116,68,140,58,152,69);g.bezierCurveTo(152,77,142,80,136,81);g.bezierCurveTo(146,84,150,92,146,99);g.bezierCurveTo(130,106,112,94,100,80);g.fill();
 g.strokeStyle=lc;g.lineWidth=3.5;g.beginPath();const sm=m=='cinza'?8:m=='azul'?-4:-9;g.moveTo(136,81);g.quadraticCurveTo(114,86,94,80+sm);g.stroke();
 if(m!='cinza'){g.globalAlpha=.32;g.fillStyle='#ff3d6e';g.beginPath();g.ellipse(72,34,26,17,-.2,0,7);g.fill();g.globalAlpha=1}}
function brinco(m,t){if(m=='cinza')return;g.save();g.translate(2,66);g.rotate(Math.sin(t*5)*.14);g.strokeStyle='#ffd447';g.lineWidth=8;g.beginPath();g.arc(0,34,30,0,7);g.stroke();g.strokeStyle='#fff3b8';g.lineWidth=3;g.beginPath();g.arc(0,34,31,3.4,4.8);g.stroke();g.restore()}
function coroa(k,t){if(k<=0)return;g.save();g.translate(-2,mix(-900,-196,k));g.rotate(-.12+Math.sin(t*6)*.02);g.scale(1.25,1.25);const q=g.createLinearGradient(0,-90,0,20);q.addColorStop(0,'#fff0a0');q.addColorStop(1,'#f0a010');g.fillStyle=q;g.strokeStyle='#a55c00';g.lineWidth=4;g.lineJoin='round';g.beginPath();[[-80,16],[-98,-70],[-48,-26],[0,-100],[48,-26],[98,-70],[80,16]].forEach(p=>g.lineTo(...p));g.closePath();g.fill();g.stroke();[[-98,-74,'#22d3ee'],[0,-106,'#e8102e'],[98,-74,'#22d3ee'],[0,-10,'#e0219c'],[-42,-4,'#22d3ee'],[42,-4,'#22d3ee']].forEach(([x,y,c])=>{g.fillStyle=c;g.beginPath();g.arc(x,y,10,0,7);g.fill()});g.restore()}
function oculos(k){if(k<=0)return;g.save();g.translate(0,mix(-900,0,k));g.rotate(-.03);g.strokeStyle='#16061f';g.lineWidth=11;g.beginPath();g.moveTo(-14,-46);g.lineTo(66,-46);g.stroke();const q=g.createLinearGradient(50,-70,130,10);q.addColorStop(0,'#ff3fa4');q.addColorStop(.5,'#3a0a6a');q.addColorStop(1,'#12021f');g.fillStyle=q;g.lineWidth=8;g.beginPath();g.moveTo(44,-74);g.lineTo(140,-62);g.quadraticCurveTo(142,6,92,4);g.quadraticCurveTo(54,0,44,-74);g.closePath();g.fill();g.stroke();g.strokeStyle='#ffffffcc';g.lineWidth=6;g.beginPath();g.moveTo(68,-54);g.lineTo(82,-22);g.stroke();g.restore()}
function nuvem(t,a){if(a<=0)return;g.save();g.globalAlpha=a;g.translate(560+Math.sin(t*1.2)*22,440);g.fillStyle='#5d6067';for(const[x,y,r]of[[-120,20,62],[-50,-22,86],[50,-14,78],[122,22,58],[0,30,72]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.fillStyle='#75787f';for(const[x,y,r]of[[-54,-34,64],[44,-26,58]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.restore()}
// ---------- mulher
function mulher(t){let i=SC.findLastIndex(s=>t>=s[1]);const[m,t0]=SC[i],ant=i?SC[i-1][0]:m,k=i?cl((t-t0)/.55):1,mo=i?back((t-t0)/.75):1,sw=i?S(t,t0,t0+.65):1,bt=t>4.9?Math.exp(-(((t-4.9)%.5)*7)):0;
 const z=1.24+bt*.012+.05*S(t,t0,t0+3.5);g.save();g.translate(575,900+bt*7);g.scale(z,z);g.rotate(m=='cinza'?.05+Math.sin(t)*.01:Math.sin(t*3.1)*.018);
 corpo(m,k,ant,t);const pa=PAL[ant],pm=PAL[m];
 g.fillStyle=rgb(sh(mc(pa[1],pm[1],k),-.3));g.beginPath();g.ellipse(-22,-46,132,146,0,0,7);g.save();g.clip();g.beginPath();g.moveTo(52,-260);g.lineTo(46,-150);g.quadraticCurveTo(30,-60,-10,-10);g.lineTo(-20,110);g.lineTo(-300,110);g.lineTo(-300,-260);g.fill();g.restore();
 const ord=[...Array(NL).keys()].sort((a,b)=>(b+rnd(b+77)*16)-(a+rnd(a+77)*16));
 rosto(m,t);
 for(const j of[...ord,...Array(NC).keys().map(x=>x+NL)]){const A=mo<1||mo>1?hair(ant,j,t):null,B=hair(m,j,t),P=A&&(t-t0)<.75&&i?B.map((p,q)=>[mix(A[q][0],p[0],mo),mix(A[q][1],p[1],mo)]):B,w=(m=='ouro'?58:m=='roxo'?50:56)*(.75+.5*rnd(j+5)),cA=pa[Math.floor(rnd(j+900)*pa.length)],cB=pm[m=='arco'?j%8:Math.floor(rnd(j+900)*pm.length)];
  if(sw<1)lock(P,w,cA,{from:Math.max(0,sw-.05)});if(sw>.02)lock(P,w,cB,{to:sw})}
 brinco(m,t);
 if(m=='verm')coroa(back((t-5.9)/.4)*(1-S(t,8.25,8.45)),t);if(m=='roxo'||m=='arco')oculos(back((t-15.6)/.38)*(1-S(t,18.3,18.55)));g.restore();
 if(m=='ouro')for(let q=0;q<14;q++){const p=(t*1.3+rnd(q)*3)%1;estrela(120+rnd(q+3)*800,420+rnd(q+8)*760,46*Math.sin(p*PI),'#fffbe0',t*3+q)}}
// ---------- textos
function T(s,x,y,sz,c,o={}){g.save();g.translate(x,y);g.rotate(o.r||0);const k=o.k??1;g.scale(k,k);g.globalAlpha=o.a??1;g.font=`${o.f=='A'?400:800} ${sz}px ${o.f||'M'}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(o.st){g.strokeStyle=o.st;g.lineWidth=o.sw||18;g.strokeText(s,0,0)}g.fillStyle=c;g.fillText(s,0,0);g.restore()}
function rich(ps,y,sz,a,k,st){g.save();g.font=`800 ${sz}px M`;const w=ps.map(p=>g.measureText(p[0]).width),sp=sz*.27;let x=-(w.reduce((a,b)=>a+b,0)+sp*(ps.length-1))/2;g.globalAlpha=a;g.translate(W/2,y);g.scale(k,k);g.textBaseline='middle';g.lineJoin='round';ps.forEach((p,i)=>{g.strokeStyle=st||'#1c0f2a';g.lineWidth=sz*.24;g.strokeText(p[0],x,0);g.fillStyle=p[1]||'#fff';g.fillText(p[0],x,0);x+=w[i]+sp});g.restore()}
const CAP=[[.55,2.08,[[['E se o seu']],[['cabelo contasse','#ffd447']]]],[2.12,4.55,[[['como você está se']],[['sentindo hoje?','#ffd447']]]],[6.0,8.3,[[['pra quem acordou']],[['PODEROSA','#ff5a5f']]]],[9.55,11.9,[[['pra quem nasceu']],[['PRA BRILHAR','#ffd447']]]],[12.95,14.75,[[['pra quem quer']],[['PAZ','#4fd8ff']]]],[15.7,18.45,[[['pra quem não deve']],[['SATISFAÇÃO A NINGUÉM!','#e58bff']]]],[18.6,20.15,[[['Ah, você quer']],[['TODAS?','#ffd447']]]],[20.2,21.0,[[['ENTÃO VEM!','#ffd447']]]]];
const PALAV=[[4.95,8.4,'Vermelho','#e8102e','#fff',182],[8.5,11.95,'Dourado','#ffd447','#6b0535',196],[12.05,14.8,'Azul','#0a5be0','#fff',270],[14.9,18.5,'Roxo','#7b1fd1','#fff',260]];
// ---------- redemoinho de mechas que vira a logo
let CX=540,CY=770,ESC=.72;
function giro(t){const G=S(t,20.45,21.15),Z=S(t,21.2,22.0),n=44,rot=(1-Z)*(t-22)*3.4;const L=mix(mix(0,1750,G),330,Z),r0=mix(4,210,Z);if(G<=0)return;
 for(let lay=0;lay<2;lay++)for(let i=0;i<n;i++){const a=(i+lay*.5)/n*2*PI+rot,h0=a/rad,l=L*(.7+.6*rnd(i+lay*60)),P=walk([CX+Math.cos(a)*r0,CY+Math.sin(a)*r0*1.09],h0,h0+(1-Z)*95+(rnd(i)-.5)*50,.12,l,30,1.2,i-t*5);lock(P,mix(mix(30,330,G),62,Z)*(.8+.5*rnd(i+9)),PAL.arco[(Math.floor(i/3)+lay*3+i%2)%8])}}
let gl,U,gc;function initGL(){gc=document.createElement('canvas');gc.width=1152;gc.height=1152;gl=gc.getContext('webgl',{preserveDrawingBuffer:true,premultipliedAlpha:false});const mk=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};const p=gl.createProgram();
 gl.attachShader(p,mk(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
 gl.attachShader(p,mk(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D s;uniform float t,k;void main(){vec2 c=vec2(807.,765.),e=vec2(310.,340.),p=(v*1600.-c)/e;float r=length(p),th=atan(p.y,p.x),d=smoothstep(1.08,1.9,r);
 float a=th+d*.075*sin(r*4.5-t*2.6+th*3.),q=r+d*.07*sin(t*2.1+th*5.);vec2 u=(c+vec2(cos(a),sin(a))*q*e)/1600.;vec3 o=texture2D(s,clamp(u,.002,.998)).rgb;
 float sw=mod(t*.42,1.6)*5.-3.;float b=smoothstep(.22,0.,abs(p.x+p.y*.5-sw));o+=o*b*.9*step(r,1.06);
 vec2 m=min(v,1.-v);float f=smoothstep(0.,.05,min(m.x,m.y));o=mix(vec3(.1905),o,f);
 float al=smoothstep(0.,.25,k*3.2-r*(1.+.12*sin(th*9.)));gl_FragColor=vec4(o,al);}`));gl.linkProgram(p);gl.useProgram(p);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,logo);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);U={t:gl.getUniformLocation(p,'t'),k:gl.getUniformLocation(p,'k')}}
function marca(t,k){gl.viewport(0,0,1152,1152);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(U.t,t);gl.uniform1f(U.k,k);gl.drawArrays(gl.TRIANGLES,0,3);const b=1+.012*Math.exp(-(((t-22)%.5)*7))*(t<29.5?1:0);g.save();g.translate(CX,CY);g.scale(b,b);g.drawImage(gc,-807*ESC,-765*ESC,1600*ESC,1600*ESC);g.restore()}
function confete(t,t0,y){const u=(t-t0)/2.6;if(u<0||u>1)return;for(let i=0;i<90;i++){const a=rnd(i)*2*PI,v=(300+rnd(i+50)*900)*(1-(1-u)**3);g.save();g.translate(540+Math.cos(a)*v,y+Math.sin(a)*v+420*u*u);g.rotate(rnd(i)*6+t*6);g.globalAlpha=1-u**3;g.fillStyle=rgb(PAL.arco[i%8]);g.fillRect(-11,-6,22*Math.cos(t*8+i),12);g.restore()}}
function fim(t){g.fillStyle='rgb(49,49,50)';g.fillRect(0,0,W,H);if(t<22.25)giro(t);confete(t,22,CY);marca(t,S(t,21.75,22.5));
 const a=S(t,24.0,24.3)*(1-S(t,26.1,26.3)),q=g.createLinearGradient(150,0,930,0);['#ff3b5e','#ff8a1f','#ffd447','#22d3ee','#a838e8'].forEach((c,i)=>q.addColorStop(i/4,c));
 if(a>0){T('A sua cor',540,1470,120,'#ffe9a8',{f:'A',a,k:.85+.15*back((t-24)/.45)});T('mora aqui.',540,1602,120,q0(q),{f:'A',a,k:.85+.15*back((t-24)/.45)})}
 const b=S(t,26.35,26.7);if(b>0){const k=.85+.15*back((t-26.35)/.45);T('Qual é a sua cor',540,1450,104,'#ffe9a8',{f:'A',a:b,k});T('hoje?',540,1565,120,q0(q),{f:'A',a:b,k});
  ['verm','ouro','azul','roxo','arco'].forEach((c,i)=>{const e=back((t-27.3-i*.14)/.4);if(e>0){g.save();g.translate(290+i*125,1710+Math.sin(t*4+i)*7);g.scale(e,e);if(c=='arco'){const l=g.createLinearGradient(-45,0,45,0);[0,2,3,5].forEach((n,j)=>l.addColorStop(j/3,rgb(PAL.arco[n])));g.fillStyle=l}else g.fillStyle=rgb(PAL[c][0]);coracao(46);g.fillStyle='#ffffff88';g.beginPath();g.ellipse(-22,-18,9,6,-.7,0,7);g.fill();g.restore()}})}
 const f=S(t,30.5,31);if(f>0){g.fillStyle=`rgba(0,0,0,${f})`;g.fillRect(0,0,W,H)}}
const q0=q=>{const l=g.createLinearGradient(-330,0,330,0);['#ff3b5e','#ff8a1f','#ffd447','#22d3ee','#b45cff'].forEach((c,i)=>l.addColorStop(i/4,c));return l};
window.frame=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;if(t>=21.2){fim(t);return}
 let i=SC.findLastIndex(s=>t>=s[1]);const[m,t0]=SC[i];if(i&&t-t0<.6){fundo(SC[i-1][0],t);g.save();g.beginPath();g.arc(480,700,1600*E((t-t0)/.6),0,7);g.clip();fundo(m,t);g.restore()}else fundo(m,t);
 for(const[a,b,s,c,st,z]of PALAV){const k=back((t-a)/.4)*(1-S(t,b-.15,b));if(k>0)T(s,540,300,z,c,{f:'A',k,st,sw:26,r:-.05})}
 nuvem(t,1-S(t,4.7,5));mulher(t);
 if(t>4.35&&t<4.95){const u=(t-4.35)/.55,y=mix(-80,690,u*u);g.fillStyle='#e8102e';g.beginPath();g.moveTo(500,y-90);g.bezierCurveTo(520,y-30,555,y,555,y+30);g.arc(500,y+30,55,0,PI);g.bezierCurveTo(445,y,480,y-30,500,y-90);g.fill();g.fillStyle='#ffffffaa';g.beginPath();g.ellipse(478,y+30,9,20,.3,0,7);g.fill()}
 for(let s=1;s<SC.length;s++){const u=(t-SC[s][1])/.7;if(u>0&&u<1)for(let n=0;n<34;n++){const a=rnd(n+s*40)*2*PI,v=(160+rnd(n+5)*760)*(1-(1-u)**2.5);g.globalAlpha=1-u*u;g.fillStyle=rgb(PAL[SC[s][0]][n%PAL[SC[s][0]].length]);g.beginPath();g.arc(500+Math.cos(a)*v,690+Math.sin(a)*v+300*u*u,(8+30*rnd(n+70))*(1-u*.6),0,7);g.fill()}g.globalAlpha=1}
 for(const[a,b,l]of CAP){const k=S(t,a-.08,a+.12)*(1-S(t,b-.08,b+.05));if(k>0)l.forEach((p,n)=>rich(p,1480+n*112-(l.length<2?-40:0),l.length<2?120:n?(p[0][0].length>16?70:92):66,k,mix(.86,1,k)))}
 if(t>20.4)giro(t)};
window.capa=()=>{fundo('arco',2);mulher(19.6);T('Qual é a sua',540,200,128,'#231942',{f:'A',st:'#fff',sw:24});T('cor hoje?',540,365,200,'#e0219c',{f:'A',st:'#fff',sw:28});g.save();const R=250;g.translate(540,1590);g.beginPath();g.ellipse(0,0,R*.93,R*1.02,0,0,7);g.shadowColor='#0008';g.shadowBlur=40;g.fill();g.shadowBlur=0;g.clip();const z=R*.93/322;g.drawImage(logo,-807*z,-765*z,1600*z,1600*z);g.restore()};
