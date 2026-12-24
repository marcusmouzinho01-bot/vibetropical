# voz com pausas + trilha pop original (sintetizada aqui) + lista de efeitos
import subprocess, numpy as np, json, sys
SR=44100; D=31.0; R=np.random.default_rng(7)
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'<f4')
cut=[0,3.9,7.12,10.3,12.8,16.14,18.75,22.02,99]; off=[.5,1.0,1.35,1.7,2.05,2.4,3.8,4.2]; o=np.zeros(int(D*SR))
for a,b,k in zip(cut,cut[1:],off):
    s=v[int(a*SR):int(b*SR)].copy(); f=min(400,len(s)//4); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); i=int((a+k)*SR); o[i:i+len(s)]+=s
def sv(f,y,af='anull'): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',af,'-ar','44100','-b:a','192k',f],input=y.astype('<f4').tobytes(),check=True)
sv('narracao.mp3',o,'loudnorm=I=-16:TP=-2')
x=np.zeros(int(SR*(D+3)))
def add(t,s):
    i=int(t*SR); e=min(len(x),i+len(s)); x[i:e]+=s[:e-i]
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def kick(t): n=T(.3); add(t,.9*np.sin(2*np.pi*(48*n+9*(1-np.exp(-n*32))))*np.exp(-n*13))
def clap(t): n=T(.2); w=R.normal(size=len(n)); w=w-np.convolve(w,np.ones(9)/9,'same'); add(t,.3*w*(np.exp(-n*28)+.6*(n>.012)*np.exp(-np.maximum(n-.012,0)*24)))
def hat(t,a=.1): n=T(.06); w=np.diff(R.normal(size=len(n)+1)); add(t,a*w*np.exp(-n*80))
def pluck(t,m,a,d=.5,c=9): n=T(d); f=hz(m); add(t,a*sum(np.sin(2*np.pi*f*k*n)/k**1.4 for k in(1,2,3,4))*np.exp(-n*c)*np.minimum(1,n/.004))
def bass(t,m,d=.22): n=T(d); f=hz(m); add(t,.38*np.tanh(1.8*np.sin(2*np.pi*f*n)+.5*np.sin(4*np.pi*f*n))*np.minimum(1,n/.005)*np.minimum(1,(d-n)/.03))
CH=[(48,(60,64,67,71)),(43,(59,62,67,71)),(45,(60,64,69,72)),(41,(60,65,69,72))]
MEL=[76,None,79,76,None,74,72,None, 74,None,79,74,None,71,74,None, 72,None,76,79,None,76,72,None, 72,None,77,76,None,74,72,74]
for i,m in enumerate((69,64,60,64,69,64,60,62)): pluck(.4+i*.5,m,.16,1.4,3)          # mundo cinza: notas tristes
def groove(t0,beats,mel=True):
    for b in range(beats):
        t=t0+b*.5; r,c=CH[(b//4)%4]; kick(t)
        if b%2: clap(t)
        hat(t+.25,.16); hat(t+.125,.06); hat(t+.375,.06)
        bass(t+.0,r-12); bass(t+.25,r); 
        if b%4==3: bass(t+.375,r+7-12)
        for m in c: pluck(t+.25,m,.075,.3,12)
        if b%4==0:
            for m in c: pluck(t,m,.1,.6,6)
        if mel:
            for k in(0,1):
                m=MEL[(b*2+k)%32]
                if m: pluck(t+k*.25,m+12,.085,.5,8)
groove(4.9,31)
for i in range(12): clap(20.5+i*.125*(1-i*.012)) if i>3 else None
groove(22.0,15)
for m in(48,60,64,67,72,76,84): pluck(29.5,m,.16,2,2.2)
kick(29.5)
k=int(.19*SR); x[k:]+=.16*x[:-k]; x=np.tanh(x[:int(D*SR)]*1.1); x[-int(.8*SR):]*=np.linspace(1,0,int(.8*SR)); sv('sfx/musica.mp3',x*.8)
C=lambda f,t,p,**k:dict(f=f+'.mp3',t=t,peak=p,**k)
json.dump([C('musica',0,-11),C('vento',0,-24,dur=4.4,fin=.4,fout=.6),C('gota',4.5,-9),C('boom',4.9,-12),C('powerup',5.0,-17),C('whoosh',4.85,-14),C('ding',6.3,-14),
 C('tesoura',8.1,-15),C('whoosh',8.4,-14),C('sparkle',8.6,-12),C('sparkle',10.6,-15,pitch=1.2),C('whoosh',11.95,-15,pitch=.8),C('gota',12.3,-14),C('gota',13.2,-16,pitch=1.2),
 C('tesoura',14.5,-14),C('whoosh',14.8,-14),C('pop',15.95,-9),C('foto',17.2,-14),C('prisma',18.5,-13,dur=2,fout=.4),C('pop',19.0,-13),C('riser',20.4,-12,dur=1.55),C('magia',20.6,-13,dur=2.4,fout=.6),
 C('boom',22.0,-9),C('sparkle',22.05,-11),C('whoosh',26.2,-18),*[C('pop',27.3+i*.14,-15,pitch=1+i*.09) for i in range(5)],C('sparkle',29.5,-14)],open('sfx/cues.json','w'))
