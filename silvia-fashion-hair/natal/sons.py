# voz com pausas + trilha emocionante (piano, cordas e, no fim, "Noite Feliz", F. Gruber 1818, domínio público), sintetizadas aqui
import subprocess, numpy as np, json, sys
SR=44100; D=46.0
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'<f4')
cut=[0,5.2,6.86,9.3,13.72,21.75,27.16,30.76,33.46,99]; off=[1.0,1.4,1.9,2.3,2.8,3.3,4.3,4.6,5.3]; o=np.zeros(int(D*SR))
for a,b,k in zip(cut,cut[1:],off):
    s=v[int(a*SR):int(b*SR)].copy(); f=min(500,len(s)//4); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); i=int((a+k)*SR); s=s[:len(o)-i]; o[i:i+len(s)]+=s
def sv(f,y,af='anull'): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',af,'-ar','44100','-b:a','192k',f],input=y.astype('<f4').tobytes(),check=True)
sv('natal/narracao.mp3',o,'loudnorm=I=-16:TP=-2')
x=np.zeros(int(SR*(D+6))); hz=lambda m:440*2**((m-69)/12); T=lambda d:np.arange(int(d*SR))/SR
def add(t,s): i=int(t*SR); e=min(len(x),i+len(s)); x[i:e]+=s[:max(0,e-i)]
def piano(t,m,a,d=3.2):
    n=T(d); f=hz(m); add(t,a*sum(w*np.sin(2*np.pi*f*k*(1+.0004*k*k)*n)*np.exp(-n*(1.1+.7*k)) for k,w in((1,1),(2,.5),(3,.24),(4,.12),(5,.06)))*np.minimum(1,n/.004)*np.minimum(1,(d-n)/.2))
def cordas(t,m,a,d):
    n=T(d); f=hz(m); y=sum(np.sin(2*np.pi*f*c*k*n+2.0*np.sin(2*np.pi*5*n+k)*.03*k)/k**1.7 for c in(.997,1,1.003) for k in(1,2,3,4)); add(t,a*y/3*np.minimum(1,n/.9)*np.minimum(1,(d-n)/.9))
def caixinha(t,m,a):
    n=T(2.4); f=hz(m); add(t,a*(np.sin(2*np.pi*f*n)*np.exp(-2*n)+.3*np.sin(2*np.pi*2.76*f*n)*np.exp(-7*n))*np.minimum(1,n/.003))
B=.62  # compasso de 4 tempos = 2,48 s
CH=[(48,55,60,64),(47,55,62,67),(45,52,60,64),(41,53,57,65),(48,55,60,64),(43,55,59,62),(45,52,60,64),(41,53,57,60),(43,55,62,65),(48,55,64,67)]
seq=[0,1,2,3,0,1,2,3,4,5]+[3,5,6,7,8]; t=.3
M={0:[(0,76,2),(2,74,2)],1:[(0,74,3),(3,72,1)],2:[(0,72,2),(2,76,2)],3:[(0,77,2),(2,76,2)],4:[(0,79,4)],5:[(0,74,2),(2,79,2)],6:[(0,81,2),(2,79,2)],7:[(0,77,2),(2,76,2)],8:[(0,74,2),(2,79,2)]}
for q,c in enumerate(seq):
    C=CH[c]; g=.6+.5*min(1,q/11); r=C[0]
    piano(t,r-0,.26*g)
    for k,n in enumerate((1,2,3,2,1,2,3,2)): piano(t+k*B/2,C[n],.13*g,2.2)
    if q>=1:
        for off_,m,_ in M[c if c<9 else 0]: piano(t+off_*B,m,.24*g)
    if q>=4:
        for m in C: cordas(t-.3,m,.05*min(1,(q-3)/7)+.01,4*B+1.0)
    if q>=10:
        cordas(t-.3,C[3]+12,.05,4*B+1); [caixinha(t+k*B/2,C[1+k%3]+24,.05) for k in range(8)]
    t+=4*B
t=38.9; Q=.56
for m,b in((79,1.5),(81,.5),(79,1),(76,3),(79,1.5),(81,.5),(79,1),(76,3)): caixinha(t,m+12-12,.3); piano(t,m-12,.16); t+=b*Q
for q in range(4):
    for k,m in enumerate((48,55,64)): piano(38.9+(q*3+k)*Q,m,.16)
for m in(48,55,60,64): cordas(38.3,m,.05,7.4)
for k,m in enumerate((72,76,79,84)): caixinha(43.9+k*.22,m+12,.16)
for d,g in((.17,.22),(.31,.16),(.53,.12),(.83,.07)): k=int(d*SR); x[k:]+=g*x[:-k]
x=x[:int(D*SR)]; x[-int(1.2*SR):]*=np.linspace(1,0,int(1.2*SR)); x/=abs(x).max(); sv('natal/sfx/musica.mp3',np.tanh(x*1.5)*.85)
C=lambda f,t,p,**k:dict(f=f+'.mp3',t=t,peak=p,**k)
json.dump([C('musica',0,-8),C('lareira',0,-30,dur=15.5,fin=.8,fout=1),C('sinos',.2,-20,dur=2,fout=.8),C('magia',3.9,-19,dur=2.4,fout=.8),
 C('whoosh',6.35,-21),C('sparkle',7.4,-18),C('whoosh',8.55,-21),C('sparkle',10.0,-18),C('whoosh',11.35,-21),C('coracao',12.6,-9),C('coracao',13.5,-9),C('tesoura',14.7,-12),C('sparkle',15.1,-18),
 C('magia',16.4,-20,dur=2.4,fout=.8),C('ding',20.6,-17),C('ding',21.95,-17,pitch=1.12),C('ding',23.4,-17,pitch=1.26),
 *[C('pop',25.2+i*.52,-22,pitch=.8+i*.08) for i in range(8)],C('riser',28.3,-22,dur=1.5),C('sparkle',29.9,-11),C('sinos',29.9,-15,dur=2.6,fout=1),
 C('coracao',35.4,-8),C('sparkle',35.4,-14),C('coracao',36.3,-9),C('whoosh',37.5,-17),C('magia',37.6,-16,dur=2,fout=.6),C('boom',38.9,-15),C('sinos',38.9,-12,dur=3.2,fout=1.2),C('sparkle',41.5,-17)],open('natal/sfx/cues.json','w'))
