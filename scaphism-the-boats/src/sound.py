"""Original score, sound effects and mix, all synthesised (no samples, nothing to license). sound.py <work dir>"""
import numpy as np,soundfile as sf,json,sys,os
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
W=sys.argv[1]; here=os.path.dirname(os.path.abspath(__file__)); TL=json.load(open(f'{here}/timeline.json')); T=163.42; sr=48000; n=int(T*sr); t=np.arange(n)/sr; R=np.random.default_rng(17); tau=2*np.pi
def bp(x,lo,hi,o=2):
    if lo and hi: s=butter(o,[lo,hi],'band',fs=sr,output='sos')
    elif lo: s=butter(o,lo,'high',fs=sr,output='sos')
    else: s=butter(o,hi,'low',fs=sr,output='sos')
    return sosfilt(s,x)
env=lambda *p:np.interp(t,[a for a,_ in p],[b for _,b in p])
def slow(rate,seed): r=np.random.default_rng(seed); k=int(T*rate)+3; x=np.interp(np.arange(n)/sr*rate,np.arange(k),r.standard_normal(k)); return x
def add(b,x,at,g=1,pan=0):
    i=int(at*sr); 
    if i<0: x=x[-i:]; i=0
    m=min(len(x),n-i); 
    if m<=0: return
    a=(pan+1)*np.pi/4; b[0,i:i+m]+=x[:m]*g*np.cos(a)*1.41; b[1,i:i+m]+=x[:m]*g*np.sin(a)*1.41
def verb(b,sec,lo,hi,seed):
    r=np.random.default_rng(seed); m=int(sec*sr); e=np.exp(-6.9*np.arange(m)/m)*np.minimum(1,np.arange(m)/(.02*sr)); o=np.zeros_like(b)
    for c in(0,1): ir=bp(r.standard_normal(m),lo,hi,1)*e; ir/=np.sqrt((ir**2).sum()); o[c]=fftconvolve(b[c],ir)[:n]
    return o
mu=np.zeros((2,n)); wet=np.zeros((2,n)); fx=np.zeros((2,n)); fxw=np.zeros((2,n))
hz=lambda m:440*2**((m-69)/12)
# ---------------- MUSIC: D phrygian, no pulse until the count of days
def strings(m,a,d,g,pan=0,br=900,atk=3,rel=4):
    Q=sr//4; lp=lambda y,w,k_:sosfilt(butter(1,w,k_,fs=Q,output='sos'),y)
    k=int((d+rel)*Q); u=np.arange(k)/Q; x=np.zeros(k); f=hz(m); r=np.random.default_rng(int(m*7+a))
    for v in range(5):
        ph=tau*np.cumsum(f*(1+(r.random()-.5)*.006+.0022*np.sin(tau*(4.3+r.random())*u+r.random()*6)*np.minimum(1,u/3)))/Q
        for h in range(1,14): 
            if f*h<5000: x+=np.sin(h*ph+r.random()*6)/h**1.25
    x+=lp(r.standard_normal(k),[f*2,f*7],'band')*.25
    e=np.minimum(1,u/atk)**1.5*np.clip((d+rel-u)/rel,0,1)**1.5; x=resample_poly(lp(x,br,'low')*e/7,4,1)
    add(mu,x,a,g*.45,pan); add(wet,x,a,g*.8,pan)
def pluck(m,a,g,pan=0,d=5):  # low, damped lute-like string
    f=hz(m); P=int(sr/f); r=np.random.default_rng(int(a*100)); b=bp(r.standard_normal(P*4),None,2600,1)[-P:]; k=int(d*sr); y=np.zeros(k+P); y[:P]=b-b.mean()
    for i in range(1,k//P+1):
        s=y[(i-1)*P:i*P]; q=.996*(.5*s+.5*np.roll(s,1)); y[i*P:(i+1)*P]=q[:len(y[i*P:(i+1)*P])]
    y=y[:k]; y/=abs(y).max(); add(mu,y,a,g*.5,pan); add(wet,y,a,g*.9,pan)
def drum(a,g,f0=46,d=2.2):
    u=np.arange(int(d*sr))/sr; x=np.sin(tau*np.cumsum(f0*(1+1.1*np.exp(-u*32)))/sr)*np.exp(-u*3.1)+bp(R.standard_normal(len(u)),60,420,1)*np.exp(-u*26)*.5; add(mu,x,a,g*.8); add(wet,x,a,g*.7)
def breath(notes,g,pan):  # reed-flute line, breathy, distant
    L=notes[-1][0]+notes[-1][2]-notes[0][0]+2; k=int(L*sr); u=np.arange(k)/sr; f=np.zeros(k); e=np.zeros(k); a0=notes[0][0]
    f[:]=hz(notes[0][1]); 
    for a,m,d in notes: i=int((a-a0)*sr); f[i:]=hz(m); w=u-(a-a0); e=np.maximum(e,np.clip(w/.55,0,1)*np.clip((d+.7-w)/.9,0,1)*(w>0))
    s=int(.13*sr); f=fftconvolve(np.pad(f,(s,s),'edge'),np.ones(s)/s,'same')[s:-s]; f*=1+.006*np.sin(tau*4.7*u)*np.clip(e*1.4-.5,0,1); ph=tau*np.cumsum(f)/sr
    x=(np.sin(ph)+.32*np.sin(2*ph)+.14*np.sin(3*ph)+.05*np.sin(4*ph))+bp(R.standard_normal(k),500,3600,1)*.45; x*=e**1.4; add(mu,x,a0,g*.25,pan); add(wet,x,a0,g,pan)
# drone, always present, breathing
dr=sum(np.sin(tau*f*t+p+.6*slow(.2,int(f)))*g for f,g,p in[(36.71,.9,0),(36.95,.6,1),(73.42,.55,2),(73.9,.35,3),(110.1,.22,4),(146.8,.08,5)])*(1+.18*slow(.25,3))
dr*=env((0,0),(5,.75),(27,.7),(29,.5),(56,.6),(78,.7),(97,1),(106,1.15),(108,.5),(120,.95),(127,.7),(131,.45),(134,.6),(147,.6),(158,.5),(163,0)); mu+=dr*.13
S=[(38,1,13,.7),(45,2,11,.4),(50,6,9,.35),(51,14,8,.32),(46,15,11,.4),(38,22,9,.5), (41,28,9,.35),(50,29,8,.25),(43,36,7,.35),(50,37,6,.25),(38,41,7,.7),(39,44.5,4,.45),(45,47.5,8,.35),(53,49,7,.22),
 (38,56,9,.55),(46,58,7,.4),(50,59,6,.3),(41,64,6,.4),(53,64.5,6,.28),(57,65,5,.2),(38,70,8,.6),(51,71,7,.3),(39,73,5,.4),
 (62,77.5,10,.20),(63,79,9,.16),(38,78,12,.5),(39,89,8,.5),(50,89,8,.3),(51,90,7,.32),(56,92,5,.2),(38,97,9,.8),(44,98.5,8,.5),(51,100,6,.35),(33,102,4,.8),
 (38,109,9,.5),(45,112,8,.4),(50,114,8,.35),(51,117,8,.38),(53,119,7,.36),(57,121,5,.34),(58,122.5,4,.3),(38,126.5,6,.5),
 (38,132,9,.6),(45,133,8,.4),(50,135,7,.34),(46,140.5,7,.45),(53,141.5,6,.3),(43,147,6,.45),(50,148,6,.35),(38,152,7,.7),(45,152.5,6.5,.45),(50,153,6,.38),(57,154.5,4.5,.26)]
for j,(m,a,d,g) in enumerate(S): strings(m,a,d,g*.5,pan=(-.45,.4,-.15,.25)[j%4],br=600+500*(g<.35))
breath([(8.8,74,1.7),(10.6,75,.9),(11.6,74,2.6)],.10,.3); breath([(27.0,69,1.2),(28.2,70,.7),(28.9,69,1.8)],.06,-.3); breath([(56.0,74,1.0),(57.0,72,.7),(57.7,70,2.0)],.06,.3)
breath([(131.2,74,1.8),(133.1,72,.8),(133.9,70,1.2),(135.1,69,3)],.10,-.25); breath([(154.6,69,1.3),(156,70,.9),(156.9,69,1.1),(158,62,3.6)],.10,.15)
for a,m in[(5,38),(14.6,38),(16.1,45),(21,39),(28.2,50),(30.1,45),(32.3,51),(34.7,50),(37,45),(39,43),(47.6,50),(49.6,45),(51.4,57),(52.4,58),(53.4,50),(64.6,57),(66.1,53),(67.7,50),(77.9,38),(140.8,50),(143,45),(147.2,38),(150,45),(153,50)]: pluck(m,a,.30,pan=.2*np.sin(a))
for a,g in[(8.45,.9),(14.4,.5),(46.25,.8),(70.2,.5),(77.8,.8),(97.2,.7),(103.5,.6),(106.2,.9),(147.1,.8),(158.7,.6)]: drum(a,g*.55)
# ---------------- SFX
wn=lambda s:np.random.default_rng(s).standard_normal(n)
dia=lambda:env((0,1),(26.8,1),(28.4,.12),(40.8,.12),(42,1),(47,1),(48.2,.12),(56,.12),(57.6,1),(64,1),(65.2,.3),(69.9,.3),(71,1),(200,1))
D=dia()
for c in(0,1):
    w=bp(wn(40+c),110,520,1)*(1+.45*slow(.35,50+c))+.35*bp(wn(42+c),600,1500,1)*np.clip(slow(.3,52+c),0,3); w*=env((0,0),(3,1),(78,1),(80,.5),(97,.8),(104,1.3),(107,.5),(109,.8),(126,1.3),(131,1),(157,1),(163,0)); fx[c]+=w*.055*D
    q=bp(wn(44+c),350,2600,1)*np.clip(.35+.65*np.sin(tau*t/ (4.1+c*.7)+c*2+.8*slow(.2,60+c)),0,1)**2; fx[c]+=q*.020*D*env((0,1),(78,1),(80,.25),(97,.4),(107,.5),(131,1.2),(157,1),(162.5,0)) # lapping water
    q=bp(wn(46+c),2800,7500,1)*np.clip(slow(.6,70+c)-.3,0,2)**1.5; fx[c]+=q*.018*D*env((0,1),(157,1),(162,0)) # reeds
def bird(a,g,pan,f=2300):
    for k in range(R.integers(2,4)): d=.16; u=np.arange(int(d*sr))/sr; x=np.sin(tau*np.cumsum(f*(1-.25*u/d+.05*np.sin(tau*28*u)))/sr)*np.sin(np.pi*u/d)**2; add(fxw,x,a+k*.27,g,pan)
for a,p in[(2.2,-.7),(6.7,.5),(16.6,-.5),(23.9,.8),(132.4,.6),(142.5,-.6),(149.5,.5),(156.2,-.3)]: bird(a,.05,p,1500+900*R.random())
def creak(a,d,g,pan,f=70):  # stick-slip: irregular impulses exciting wood modes
    k=int((d+.4)*sr); x=np.zeros(k); p=0
    while p<d: x[int(p*sr)]=(.4+R.random())*np.sin(np.pi*min(p/d,1))**.5; p+=1/(f*(1+.8*np.sin(p/d*3))*(1+.3*(R.random()-.5)))
    y=sum(bp(x,fc*.94,fc*1.06,1)*h for fc,h in[(310,1),(540,.9),(890,.8),(1430,.5),(2300,.25)]); y/=abs(y).max(); add(fx,y,a,g*.6,pan); add(fxw,y,a,g*.4,pan)
def thud(a,g,pan=0,f=82):
    u=np.arange(int(1.2*sr))/sr; x=np.sin(tau*f*u*(1+.3*np.exp(-u*40)))*np.exp(-u*11)+.6*np.sin(tau*f*2.7*u)*np.exp(-u*17)+.35*np.sin(tau*f*5.3*u)*np.exp(-u*28)+bp(R.standard_normal(len(u)),200,2500,1)*np.exp(-u*55)*.8; add(fx,x,a,g*.7,pan); add(fxw,x,a,g*.5,pan)
for a,d,g,p,f in[(17,1.1,.05,-.3,55),(41.6,1.2,.12,-.4,70),(43.4,1.4,.12,.4,60),(45.1,1.0,.13,0,80),(98.5,1.5,.10,0,45),(101.8,1.8,.12,.2,38),(104.3,1.6,.12,-.1,32),(133.7,1.5,.15,-.2,58),(136,1.6,.13,.3,66),(138.4,1.3,.10,0,74),(143.5,1.2,.05,.4,50)]: creak(a,d,g,p,f)
thud(46.22,.42); thud(46.36,.16,.4,110); thud(140.7,.16,.4,95)
def scratch(a,d,g,pan): # reed pen on papyrus
    k=int(d*sr); u=np.arange(k)/sr; x=bp(R.standard_normal(k),2200,6500,1)*(.45+.55*np.abs(np.sin(tau*5.5*u+3*np.sin(3*u))))*np.minimum(1,np.minimum(u/.05,(d-u)/.12)); add(fx,x,a,g,pan)
for a,d in[(28.2,1.3),(29.7,1.6),(31.5,1.0),(32.7,1.4),(34.3,.8),(36.5,1.6),(51.3,.55),(52.3,.55),(53.3,.55)]: scratch(a,d,.045,.25*np.sin(a*3))
def rustle(a,d,g,pan): 
    k=int(d*sr); u=np.arange(k)/sr; add(fx,bp(R.standard_normal(k),700,4200,1)*np.sin(np.pi*u/d)**2*(.6+.4*np.sin(tau*7*u+4*np.sin(5*u))),a,g,pan)
for a,d,p in[(41.3,1.2,-.6),(43.2,1.6,.6),(58,2,-.4),(71,1.5,-.4)]: rustle(a,d,.030,p)
def pour(a,d,g,pan,visc):  # bubbles: decaying rising sines; honey = slow and low, milk = bright and dense
    k=int((d+.5)*sr); x=np.zeros(k); m=int(d*(28 if visc else 170))
    for _ in range(m):
        s=R.random()*d; f=(170+330*R.random()) if visc else 420*np.exp(1.5*R.random()); L=int((.06 if visc else .028)*sr*(.6+R.random())); u=np.arange(L)/sr; i=int(s*sr); y=np.sin(tau*(f*u+f*3*u*u*(1 if visc else 2)))*np.exp(-u*(45 if visc else 110))*np.minimum(1,u/.002)*(.3+R.random()); q=min(L,k-i); x[i:i+q]+=y[:q]
    u=np.arange(k)/sr; x+=bp(R.standard_normal(k),500 if visc else 900,1400 if visc else 4500,1)*(.03 if visc else .10); x*=np.clip(u/.3,0,1)*np.clip((d+.3-u)/.5,0,1); add(fx,x,a,g,pan); add(fxw,x,a,g*.4,pan)
pour(65.6,4.6,.075,.05,True); pour(71.7,6.0,.055,-.1,False)
# flies
fl=np.zeros((2,n)); act=env((82,0),(86,.10),(89.3,.22),(92,.6),(96.4,1),(98,.75),(103,.6),(106.6,.12),(107.4,0))
for j in range(16):
    f=165+75*R.random(); r1,r2=.3+.9*R.random(),.2+.5*R.random(); near=np.clip(.35+.65*np.sin(tau*r1*t*.6+j)+.35*slow(1.1,200+j),0,1.6)**2; ph=tau*np.cumsum(f*(1+.035*slow(3,300+j)+.03*np.sin(tau*r2*t+j)))/sr
    x=(np.sin(ph)+.7*np.sin(2*ph)+.5*np.sin(3*ph)+.33*np.sin(4*ph)+.2*np.sin(6*ph))*near*act*np.clip(act*20-j,0,1); p=np.clip(np.sin(tau*r2*.7*t+j*1.7),-1,1); a=(p+1)*np.pi/4; fl[0]+=x*np.cos(a); fl[1]+=x*np.sin(a)
fx+=np.stack([bp(c,140,2600,1) for c in fl])*.016
u=bp(np.sin(tau*3950*t)*(.5+.5*np.sin(tau*31*t))+.4*wn(88),3300,5200,1); fx+=u*.0045*env((77.5,0),(80,1),(95,.6),(99,0)) # heat: insect shimmer
# time-lapse: one soft pass per day
DUR=[1.9,1.5,1.2,1.0,.85]+[.72]*8+[.8,.95,1.2,1.5]; a=109.6
for i,d in enumerate(DUR):
    k=int(d*1.25*sr); v=np.arange(k)/k; x=bp(R.standard_normal(k),180,1100,1)*np.sin(np.pi*v)**3; add(fx,x,a-.1*d,.085,-.7); add(fx,x*v,a,.075,.8); drum(a,.20+.022*i,50); add(fx,bp(R.standard_normal(int(.10*sr)),1800,5200,1)*np.exp(-np.arange(int(.10*sr))/sr*38),a+.05,.10,-.3+.04*i); a+=d
u=bp(np.sin(tau*4300*t+2*np.sin(tau*2*t)),3800,4900,1)*np.clip(np.sin(tau*13*t),0,1)*np.clip(np.sin(tau*.9*t)*3,0,1); fx+=u*.007*env((125.5,0),(127.5,1),(130.5,1),(132,0)) # night crickets
# ---------------- VOICE
v,vs=sf.read(f'{W}/voice_raw.wav'); v=resample_poly(v,48000,vs)[:n]; v=np.pad(v,(0,n-len(v)))
v=bp(v,62,None); v=v+.42*bp(v,85,210,1)-.16*bp(v,280,480,1)+.20*bp(v,2600,5200,1)
lev=np.sqrt(np.maximum(fftconvolve(v**2,np.ones(2400)/2400,"same"),0)+1e-9); th=.085; v*=np.minimum(1,(th/lev)**.42); v/=abs(v).max()
vv=np.stack([v,v]); vr=verb(vv,1.1,180,4200,5)
duck=fftconvolve((lev>.012).astype(float),np.hanning(int(.7*sr))/np.hanning(int(.7*sr)).sum(),'same')
mus=mu+verb(wet,4.6,90,4800,1)*.55; mus/=np.percentile(abs(mus),99.9); eff=fx+verb(fxw,2.4,150,6000,2)*.8
if '--stems' in sys.argv: 
    for a,b in[('voice',vv*.7),('music',mus*.4),('sfx',eff)]: sf.write(f'{W}/stem_{a}.wav',(b.T).astype('float32'),sr)
trim=env((96,1),(98,.72),(104,.72),(106.5,1),(109,.8),(123,.8),(126,1))
m=vv*.62+vr*.035+mus*.36*(1-.60*duck)*trim+eff*2.5*(1-.30*duck)
m*=env((0,0),(.6,1),(160.2,1),(163.2,0)); m=np.tanh(m*1.05)/1.05; sf.write(f'{W}/mix.wav',m.T.astype('float32'),sr)
def db(x,a,b): return round(20*np.log10(np.sqrt((x[:,int(a*sr):int(b*sr)]**2).mean())+1e-9),1)
for nme,a,b in[('open',1,5),('1',15,26),('2A',29,35),('2B',41.6,46.4),('honey',65,69),('pour',71,76.8),('heat',80,88),('flies',90,96),('close',98,106),('lapse',115,117),('lapse2',120.5,122.5),('night',127,130),('lift',134,139),('end',148,155.8)]: print(nme,'vox',db(vv*.62,a,b),'mus',db(mus*.36*(1-.60*duck)*trim,a,b),'sfx',db(eff*2.5*(1-.30*duck),a,b))
