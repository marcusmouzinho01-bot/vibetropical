# "Noite Feliz" (F. Gruber, 1818, domínio público) em caixinha de música + batida de coração, sintetizadas aqui
import subprocess, numpy as np, json
SR=44100; D=29.0; Q=60/100; x=np.zeros(int(SR*(D+4)))
def note(t,m,a,d=2.2):
    i=int(t*SR)
    if i>=len(x): return
    n=np.arange(int(d*SR))/SR; f=440*2**((m-69)/12)
    s=sum(k*np.sin(2*np.pi*f*r*n)*np.exp(-n*c) for r,k,c in((1,1,2.2),(2,.25,3),(2.76,.18,7)))*a*np.minimum(1,n/.003)
    e=min(len(x),i+len(s)); x[i:e]+=s[:e-i]
G,A,E,D2,B,C,F=67,69,64,74,71,72,65
mel=[(G,1.5),(A,.5),(G,1),(E,3),(G,1.5),(A,.5),(G,1),(E,3),(D2,2),(D2,1),(B,3),(C,2),(C,1),(G,3),
     (A,2),(A,1),(C,1.5),(B,.5),(A,1),(G,1.5),(A,.5),(G,1),(E,3)]
ch=[(48,55,64)]*4+[(43,55,65)]*2+[(48,55,64)]*2+[(53,57,60)]*2+[(48,55,64)]*2
t=0
for n,b in mel: note(t,n+12,.45); t+=b*Q
for b,c in enumerate(ch):
    for k,m in enumerate(c): note((b*3+k)*Q,m+12,.2)
end=t                                   # fecho: arpejo de dó maior
for k,m in enumerate((60,64,67,72,76,79,84)): note(end+k*.16,m+0,.35,4)
for k,m in enumerate((72,76,79,84,88)): note(end+3.4+k*.2,m,.3,4)
for d,g in((.13,.3),(.29,.2),(.47,.12)): k=int(d*SR); x[k:]+=x[:-k]*g
x=x[:int(D*SR)]; x*=np.minimum(1,(D-np.arange(len(x))/SR)/1.5); x=x/abs(x).max()*.8
def sv(f,y): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','160k',f],input=y.astype('<f4').tobytes(),check=True)
sv('sfx/musica.mp3',x); print('melodia termina em',round(end,2))
n=np.arange(int(.6*SR))/SR
def th(t0,a): u=np.maximum(0,n-t0); return a*np.sin(2*np.pi*(58*u+ 3*(1-np.exp(-u*30))))*np.exp(-u*16)*(n>=t0)
sv('sfx/coracao.mp3',(th(0,.8)+th(.2,.55)))
C=lambda f,t,p,**k:dict(f=f+'.mp3',t=t,peak=p,**k)
json.dump([C('musica',0,-15),*[C('coracao',t,-7) for t in(.15,1.0,10.75,11.65,12.55,13.45)],C('whoosh',1.5,-20),
 C('foto',6.3,-15),C('pop',7.4,-13),C('pop',8.55,-13,pitch=1.15),C('whoosh',9.7,-18),C('magia',10.3,-18,dur=1.8,fout=.5),
 C('sparkle',14.4,-12),C('sinos',14.4,-15,dur=1.6,fout=.5),C('whoosh',15.75,-18),C('magia',16.1,-16,dur=2,fout=.6),C('ding',17.2,-12),
 *[C('pop',18.7+i*.16,-18,pitch=1+i*.08) for i in range(4)],C('riser',19.0,-21,dur=1.2),C('boom',20.25,-12),C('sinos',20.3,-10,dur=3,fout=1),C('sparkle',22.4,-13),C('sinos',25.8,-15,dur=2.4,fout=1)],open('sfx/cues.json','w'))
