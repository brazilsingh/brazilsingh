"""Bake the painted textures. One hull is baked and used for BOTH vessels in EVERY shot, so the design cannot drift."""
import numpy as np,sys,os
from PIL import Image
from scipy.ndimage import gaussian_filter as G
from scipy.spatial import cKDTree
out=sys.argv[1]; os.makedirs(out,exist_ok=True); R=np.random.default_rng(16)
def spec(h,w,beta,lo=1,seed=0,sx=1,sy=1):
    r=np.random.default_rng(seed); fy=np.fft.fftfreq(h)[:,None]*h*sy; fx=np.fft.rfftfreq(w)[None]*w*sx
    k=np.hypot(fy,fx); k[0,0]=1e9; a=np.where(k<lo,0,k**-beta)
    n=np.fft.irfft2(a*np.exp(2j*np.pi*r.random(a.shape)),(h,w)); return n/n.std()
u8=lambda a:(np.clip(a,0,1)*255+.5).astype('uint8')
def nrm(h,s):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*s; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*s; return gx,gy
# --- noise
n=1024; np.dstack([.5+.17*spec(n,n,1.75,2,1),.5+.17*spec(n,n,1.35,6,2),.5+.17*spec(n,n,1.9,3,3),np.ones((n,n))]).clip(0,1).astype('<f4').tofile(f'{out}/noise.bin') # float: 8-bit noise bands in smooth skies
# --- ground 4m tile: cracked silt + pebbles
n=2048; yy,xx=np.mgrid[0:n,0:n]
def tile(p): return np.concatenate([p+[i*n,j*n] for i in(-1,0,1) for j in(-1,0,1)])
wx=xx+14*spec(n,n,1.6,3,5); wy=yy+14*spec(n,n,1.6,3,6)
p=R.random((420,2))*n; d,_=cKDTree(tile(p)).query(np.stack([wx,wy],-1).reshape(-1,2),k=2,workers=4)
crack=np.clip((d[:,1]-d[:,0]).reshape(n,n)/11,0,1); crack=crack**.6
m=np.clip(.5+.45*spec(n,n,2,1.5,9),0,1); crack=1-(1-crack)*m
h=.55*crack+.05*spec(n,n,1.5,8,7)+.03*spec(n,n,.9,40,8)
p=R.random((2600,2))*n; rad=3+13*R.random(2600)**4; d,i=cKDTree(tile(p)).query(np.stack([xx,yy],-1).reshape(-1,2),workers=4)
q=d/rad[i%2600]; peb=np.sqrt(np.clip(1-q*q,0,1)).reshape(n,n)*(rad[i%2600].reshape(n,n)/16); h=h+peb*.8
gx,gy=nrm(G(h,.8,mode='wrap'),2.2)
Image.fromarray(u8(np.dstack([.5-gx*.5,.5-gy*.5,.12+.75*crack*(.8+.1*spec(n,n,1.3,6,11))+.2*(peb>0)*peb]))).save(f'{out}/ground.png')
# --- hull, side elevation. metres: x -0.8..0.8, y 0..0.40 ; row 0 = top (gunwale side)
W,H=2560,640; L,D=.74,.36
x=np.linspace(-.8,.8,W)[None].repeat(H,0); y=np.linspace(.40,0,H)[:,None].repeat(W,1)
u=x/L; keel=D*(.05*u**2+.62*np.abs(u)**7); end=L*(1-.10*(1-y/D)**1.6)
v=(y-keel)/(D-keel+1e-6); inside=(y<=D)&(v>0)&(np.abs(x)<end)
alpha=G(inside.astype(float),1.0)
ns=5; vv=np.clip(v,0,.9999)*ns; k=np.floor(vv); fr=vv-k
rnd=np.random.default_rng(4).random((9,9))
seam=np.exp(-(np.minimum(fr,1-fr)/.055)**2)
butt=np.zeros_like(x); shade=np.zeros_like(x)
for s in range(ns):
    for j,b in enumerate([-.42+.55*rnd[s,0],.12+.5*rnd[s,1]]): butt+=(k==s)*np.exp(-((x-b)/.0025)**2); shade+=(k==s)*(x>b)*(rnd[s,3+j]-.5)*.3
    shade+=(k==s)*(rnd[s,5]-.5)*.35
gr=np.zeros_like(x); lng=spec(H,W,1.0,3,21,sx=11,sy=1.0); big=spec(H,W,1.7,2,22,sx=4)
fib=np.sin((vv*17+5*spec(H,W,2.0,1.5,23,sx=6)+k*3.1)*2.2); 
pegs=np.zeros_like(x); 
for s in range(1,ns):
    for c in np.arange(-.70,.70,.115): 
        for o in(-.085,.085): pegs=np.maximum(pegs,np.exp(-(((x-c-.02*(s%2))/.0052)**2+((vv-s-o*2)*.066/.0052)**2)**2))
rail=np.clip((v-.93)/.02,0,1); 
post=np.clip((np.abs(x)-(end-.040))/.004,0,1)
hgt=-1.0*seam*(1-rail)-butt*.7+.10*lng+.07*fib+.5*pegs*.4+.9*rail+.8*post
hgt=G(hgt,.9); gx,gy=nrm(hgt,1.25)
Nx=np.sign(u)*np.abs(u)**5*.75-gx; Ny=-(1-np.clip(v,0,1))**1.3*1.05+.12-(fr-.5)*.22+gy; Nz=np.full_like(x,.85)
l=np.sqrt(Nx**2+Ny**2+Nz**2)
base=np.array([.36,.245,.155])[None,None]; tone=1+shade*.9+.10*lng+.10*fib+.16*big
grey=np.clip(.35+.28*big+.5*v-.2,0,.75)[...,None]; pitch=np.clip(1.15-v*3.2+.25*big,0,1)[...,None]
c=base*tone[...,None]; c=c*(1-grey*.6)+np.array([.36,.33,.29])*tone[...,None]*grey*.6; c=c*(1-pitch*.72)+np.array([.05,.042,.038])*pitch*.72
c*=(1-.72*seam*(1-rail)-.5*np.clip(butt,0,1))[...,None]; c*=(1-.55*pegs)[...,None]; c*=(1+.18*rail)[...,None]
Image.fromarray(np.dstack([u8(c),u8(alpha)])).save(f'{out}/hull.png')
Image.fromarray(u8(np.dstack([.5+.5*Nx/l,.5+.5*Ny/l,.5+.5*Nz/l]))).save(f'{out}/hulln.png')
# --- papyrus
W,H=2400,1350; f1=spec(H,W,1.05,4,31,sx=.35,sy=9); f2=spec(H,W,1.05,4,32,sx=9,sy=.35); b=spec(H,W,1.9,1.5,33); f=spec(H,W,.5,60,34)
t=1+.045*f1+.045*f2+.075*b+.022*f; yy,xx=np.mgrid[0:H,0:W]; 
e=np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy))/H; t*=1-.38*np.exp(-(e+.018*b)/.06)
c=np.array([.74,.60,.41])*t[...,None]; stain=np.clip(b-.9,0,1)[...,None]; c*=1-stain*np.array([.10,.17,.26])
Image.fromarray(u8(c)).save(f'{out}/papyrus.png')
