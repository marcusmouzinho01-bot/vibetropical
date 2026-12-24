# voz com pausas + "Jingle Bells" (J. Pierpont, 1857, domínio público) e efeitos, sintetizados aqui
import subprocess, numpy as np, json
SR=44100; D=35.0; rg=np.random.default_rng(3)
def sv(f,y,af='anull'): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',af,'-ar','44100','-b:a','192k',f],input=y.astype('<f4').tobytes(),check=True)
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voz.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'<f4')
o=np.zeros(int(D*SR))
for a,b,k in((0,2.65,.5),(2.65,8.5,.7),(8.5,11.35,1.0),(11.35,16.1,2.4),(16.1,21.85,2.8),(21.85,24.4,3.2),(24.4,30,3.8)):
    s=v[int(a*SR):int(b*SR)].copy(); f=min(400,len(s)//4); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); i=int((a+k)*SR); s=s[:len(o)-i]; o[i:i+len(s)]+=s
sv('narracao.mp3',o,'loudnorm=I=-16:TP=-2')
x=np.zeros(int(SR*(D+4))); hz=lambda m:440*2**((m-69)/12); T=lambda d:np.arange(int(d*SR))/SR
def add(y,t,s): i=int(t*SR); e=min(len(y),i+len(s)); y[i:e]+=s[:max(0,e-i)]
def sino(y,t,m,a): n=T(1.6); f=hz(m); add(y,t,a*(np.sin(2*np.pi*f*n)*np.exp(-3*n)+.4*np.sin(2*np.pi*2*f*n)*np.exp(-5*n)+.22*np.sin(2*np.pi*2.76*f*n)*np.exp(-9*n))*np.minimum(1,n/.002))
def piano(y,t,m,a,d=.5): n=T(d); f=hz(m); add(y,t,a*sum(w*np.sin(2*np.pi*f*k*n)*np.exp(-n*(4+1.5*k)) for k,w in((1,1),(2,.5),(3,.25),(4,.12)))*np.minimum(1,n/.004)*np.minimum(1,(d-n)/.05))
def baixo(y,t,m,a): n=T(.32); f=hz(m); add(y,t,a*(np.sin(2*np.pi*f*n)+.35*np.sin(4*np.pi*f*n))*np.exp(-6*n)*np.minimum(1,n/.004)*np.minimum(1,(.32-n)/.04))
def cordas(y,t,m,a,d): n=T(d); f=hz(m); add(y,t,a/3*sum(np.sin(2*np.pi*f*c*k*n)/k**1.8 for c in(.997,1,1.003) for k in(1,2,3))*np.minimum(1,n/.15)*np.minimum(1,(d-n)/.25))
def guizo(y,t,a): n=T(.12); r=rg.standard_normal(len(n)); r=np.diff(r,prepend=0); add(y,t,a*r*np.exp(-n*38))
def bumbo(y,t,a): n=T(.25); add(y,t,a*np.sin(2*np.pi*(50*n+4*(1-np.exp(-n*28))))*np.exp(-n*14))
def caixa(y,t,a): n=T(.14); add(y,t,a*(rg.standard_normal(len(n))*.5+np.sin(2*np.pi*190*n)*.5)*np.exp(-n*30))
Q=1.306/4; E,F,G,C,Dd=76,77,79,72,74
mel=[[(0,E),(1,E),(2,E)],[(0,E),(1,E),(2,E)],[(0,E),(1,G),(2,C),(3.5,Dd)],[(0,E)],[(0,F),(1,F),(2,F),(3.5,F)],[(0,F),(1,E),(2,E),(3,E),(3.5,E)],[(0,E),(1,Dd),(2,Dd),(3,E)],[(0,Dd),(2,G)]]
mel=mel+mel[:6]+[[(0,G),(1,G),(2,F),(3,Dd)],[(0,C)]]
K=dict(C=(48,60,64,67),F=(41,60,65,69),D=(50,60,66,69),G=(43,59,62,67)); ac='CCCCFCDGCCCCFCGC'
def banda(y,t0,n0,n1,cheio):
    for b in range(n0,n1):
        t=t0+(b-n0)*4*Q; c=K[ac[b]]; w=t<19 or t>24.8; g=1 if w else .55
        for q,m in mel[b]:
            sino(y,t+q*Q,m,.3); 
            if cheio: sino(y,t+q*Q,m+12,.1); piano(y,t+q*Q,m,.16)
        for q in range(4):
            baixo(y,t+q*Q,c[0] if q%2==0 else c[0]+(7 if c[0]<48 else -5),.34*g)
            for k in(0,.5): guizo(y,t+(q+k)*Q,(.11 if k==0 else .06)*(1 if cheio else .7))
            [piano(y,t+(q+.5)*Q,m,.075,.25) for m in c[1:]]
            if cheio: (bumbo if q%2==0 else caixa)(y,t+q*Q,(.5 if q%2==0 else .13)*g)
        if cheio: [cordas(y,t,m,.06 if w else .1,4*Q+.2) for m in c[1:]]
p=np.zeros(int(SR*14)); banda(p,.1,0,8,False)
# a música "desliga" em 9,45 s, como rádio sem tomada
i0=int(9.45*SR); L=int(.75*SR); u=np.arange(L)/SR; pos=i0+(u-u**2/(2*.75))*SR; p2=p.copy(); p2[i0:]=0; p2[i0:i0+L]=np.interp(pos,np.arange(len(p)),p)*np.linspace(1,.2,L); x[:len(p2)]+=p2
for k in range(6): baixo(x,10.6+k*.5,(45,48)[k%2],.22)
banda(x,13.9,0,16,True)
te=13.9+15*4*Q
for k,m in enumerate((60,64,67,72,76,79,84)): sino(x,te+.05+k*.09,m+12,.14)
for m in(48,60,64,67): cordas(x,te,m,.08,1.9)
for d,g in((.09,.16),(.19,.1),(.31,.06)): k=int(d*SR); x[k:]+=g*x[:-k]
x=x[:int(D*SR)]; x[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR)); x/=abs(x).max(); sv('sfx/musica.mp3',np.tanh(x*1.6)*.85)
n=T(.12); sv('sfx/clique.mp3',(rg.standard_normal(len(n))*np.exp(-n*160)+np.sin(2*np.pi*140*n)*np.exp(-n*50)+np.roll(rg.standard_normal(len(n))*np.exp(-n*200)*.6,1800))*.5)
n=T(.9); s=np.sign(np.sin(2*np.pi*(120*n+900*n**2)))*.3+rg.standard_normal(len(n))*.35*(rg.random(len(n)//200+1).repeat(200)[:len(n)]>.55); sv('sfx/raio.mp3',s*np.exp(-n*4)*.6)
C_=lambda f,t,p,**k:dict(f=f+'.mp3',t=t,peak=p,**k)
json.dump([C_('musica',0,-12),C_('whoosh',.05,-20),C_('magia',.4,-21,dur=2,fout=.6),C_('sparkle',2.5,-17),C_('whoosh',3.2,-20),
 *[C_('pop',t,-13,pitch=1+i*.07) for i,t in enumerate((3.65,4.4,5.1,5.65,6.65))],*[C_('pop',7.75+i*.1,-18,pitch=.9+i*.09) for i in range(8)],
 C_('boom',9.5,-13),C_('whoosh',12.7,-17),C_('riser',12.55,-19,dur=1.3),C_('clique',13.88,-6),C_('raio',13.9,-13),C_('boom',13.95,-11),C_('sparkle',14.1,-12),C_('sinos',14.0,-14,dur=2.2,fout=1),
 *[C_('ding',15.0+i*.45,-20,pitch=1+(i%4)*.12) for i in range(8)],C_('whoosh',18.65,-18),*[C_('ding',t,-15,pitch=q) for t,q in((21.4,1),(22.0,1.12),(22.72,1.26),(23.48,1.5))],C_('sparkle',23.6,-16),
 C_('whoosh',24.85,-16),C_('pop',25.2,-12,pitch=.8),C_('sparkle',25.9,-15),C_('coracao',26.8,-10),C_('boom',28.35,-12),C_('sinos',28.35,-12,dur=3,fout=1.2),C_('sparkle',28.5,-12),C_('magia',30.1,-19,dur=2,fout=.6),C_('sparkle',32.6,-16)],open('sfx/cues.json','w'))
