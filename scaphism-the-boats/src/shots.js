// The edit. Times come from timeline.json via the narration; every shot is a pure function of time t (seconds).
const mix=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*k):a+(b-a)*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},ez=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};
const PAL={
 night:{zen:[.006,.011,.020],mid:[.017,.027,.040],hor:[.048,.062,.076],amb:[.060,.080,.115],grd:[.07,.07,.08],sunC:[.50,.62,.85]},
 pre:{zen:[.012,.028,.050],mid:[.045,.066,.085],hor:[.215,.150,.110],amb:[.085,.108,.135],grd:[.10,.088,.076],sunC:[1.0,.50,.23]},
 dawn:{zen:[.026,.050,.076],mid:[.135,.130,.122],hor:[.56,.315,.150],amb:[.135,.148,.165],grd:[.20,.155,.105],sunC:[1.45,.80,.37]},
 day:{zen:[.125,.180,.205],mid:[.36,.355,.29],hor:[.72,.59,.40],amb:[.24,.245,.23],grd:[.36,.29,.20],sunC:[1.55,1.24,.84]}};
const pal=(a,b,k)=>{const o={};for(const n in PAL[a])o[n]=mix(PAL[a][n],PAL[b][n],k);return o};
const byElev=e=>e<-.04?pal('night','pre',ss(-.30,-.04,e)):e<.10?pal('pre','dawn',ss(-.04,.10,e)):pal('dawn','day',ss(.10,.75,e));
const base=(p,o)=>Object.assign({mode:0,cam:[0,1.2,6,1.2],hy:.05,sun:[.3,.05],moon:[9,9],moonI:0,disc:1,glow:1,cloud:.5,ct:0,stars:0,mist:.5,fog:1,key:1,heat:0,fg:1,fgx:.72,lower:1,upper:1,up0:[0,0,0],up:[0,.36,0],bgb:0,wet:1,win:[-3,-.1,6,3],exp:1,ray:.5,soft:.6,dark:0,honey:0,L:null,act:null,fx:null,dg:[0,0,1]},p,o);
const drift=(t,a=1)=>[a*(.010*Math.sin(t*.53)+.006*Math.sin(t*1.13+1)),a*(.006*Math.sin(t*.47+2)+.003*Math.sin(t*1.31))];
const motes=(n,seed,a=.5)=>(c,t,P)=>{const r=rnd(seed);for(let i=0;i<n;i++){const z=-3.5+r()*7,sp=.03+.06*r(),X=((r()*9+t*sp)%9)-4.5,Y=.1+2.1*r()+.12*Math.sin(t*(.3+r()*.5)+i),b=r();const p=P(X,Y,z);if(!p)continue;c.fillStyle=`rgba(255,226,180,${a*(.10+.30*b)*(.6+.4*Math.sin(t*.8+i*3))})`;c.beginPath();c.arc(p[0],p[1],Math.min(9,p[2]*.0028*(1+2.4*Math.max(0,-z)/3)),0,7);c.fill();}};
// flies: k = share of the swarm that has settled on the target silhouette
function flies(n,T0,settle){return(c,t,P)=>{const r=rnd(515);for(let i=0;i<n;i++){const a=r()*6.28,b=r()*6.28,f1=.9+1.6*r(),f2=1.1+1.9*r(),R=.12+.95*Math.pow(r(),1.6),t0=r(),z=(r()-.5)*1.5,tx=r(),ty=r(),crawl=r()*6.28;
  const k=settle(t);if(t0>k*1.02)continue;const inn=ss(t0,t0+.10,k),land=ss(.35+t0*.62,.42+t0*.62,k)*(i%10<7?1:0);
  const at=u=>{const X=T0[0]-.03+R*1.25*Math.sin(u*f1+a)+.10*Math.sin(u*f2*2.7+b),Y=T0[1]+.12+R*.62*Math.sin(u*f2+b)+.07*Math.sin(u*f1*3.1+a);
   const an=tx*6.28,rr=Math.sqrt(ty),lx=T0[0]-.005+.135*rr*Math.cos(an)+.004*Math.sin(u*2+crawl),ly=T0[1]+.030+.108*rr*Math.sin(an)+.004*Math.cos(u*1.6+crawl);
   const far=(1-inn)*2.2;return[mix(X+far*Math.cos(a),lx,land),Math.max(.03,mix(Y+far*.5*Math.abs(Math.sin(a)),ly,land))]};
  const p0=at(t),p1=at(t+.018),A=P(p0[0],p0[1],land>.5?0:z),B=P(p1[0],p1[1],land>.5?0:z);if(!A||!B)continue;const s=A[2]*(land>.5?.0074:.0050),bl=Math.min(1,Math.abs(z)*1.1*(1-land)),v=Math.min(s*2.2,Math.hypot(B[0]-A[0],B[1]-A[1])),an=land>.5?crawl:Math.atan2(B[1]-A[1],B[0]-A[0]);
  c.save();c.globalAlpha=.94-.62*bl;c.fillStyle='#060404';c.translate(A[0],A[1]);c.rotate(an);c.beginPath();c.ellipse(0,0,s*.95+v*.5,s*(.55+.4*bl),0,0,7);c.fill();
  if(land<.5){c.globalAlpha*=.28;c.beginPath();c.ellipse(-s*.3,-s*.5,s*1.3,s*.55,.5+Math.sin(t*90+i),0,7);c.fill();}c.restore();}}}
// ----- time-lapse clock: seventeen days
const DUR=[1.9,1.5,1.2,1.0,.85,.72,.72,.72,.72,.72,.72,.72,.72,.8,.95,1.2,1.5],TL0=109.6;
function dayAt(t){let u=t-TL0;if(u<0)return[0,.12*Math.max(0,1+u/2.4)];for(let i=0;i<17;i++){if(u<DUR[i])return[i,.12+.88*(u/DUR[i])+(i?-.12*(1-u/DUR[i]):0)];u-=DUR[i];}return[17,cl(u/9)*.10];}
const DAYT=(()=>{const o=[];let u=TL0;for(const d of DUR){o.push(u);u+=d}o.push(u);return o})();
function lapse(t){const[d,ph]=dayAt(t);const cont=d+ph;let e,ax;
 if(d>=17){e=-.45;ax=2;}else{const dl=.66;e=ph<dl?1.02*Math.sin(Math.PI*ph/dl)-.03:-.62*Math.sin(Math.PI*(ph-dl)/(1-dl))-.03;ax=-1.05+2.1*(ph/dl);}
 // light follows a smooth daily wave, not the raw elevation: no hard flashes when days are short
 const amp=mix(.66,1,cl(((DUR[Math.min(d,16)])-.72)/.7)),dl_=d>=17||(d==16&&ph>.83)?0:.5+.5*amp*Math.cos(2*Math.PI*(ph-.33));const nt=1-cl((dl_-.12)/.40),mp=d>=17?.42+ph:(ph-.66)/.34;const moon=[-.75+1.35*mp,.16+.34*Math.sin(Math.PI*cl(mp))];
 const day=cl((dl_-.38)/.62),pp=dl_<.34?pal('night','pre',dl_/.34):dl_<.67?pal('pre','dawn',(dl_-.34)/.33):pal('dawn','day',(dl_-.67)/.33*.62);const L=nt>.5?[moon[0],Math.max(moon[1],.25),-.7]:[ax,Math.max(e,.03),-.55];
 return base(pp,{sun:[ax,e],moon:nt>0?moon:[9,9],moonI:nt*.9,disc:ss(-.05,.25,e),glow:.20+.80*day,stars:nt,key:nt>.5?.42*cl((nt-.5)/.4):day,L,cloud:.38+.18*Math.sin(cont*2.1),ct:cont*26,exp:mix(1.55,1,day)*mix(1,.88,day),mist:.30+.35*(1-day),ray:.35*day,cont,d,ph});}
// ----- ink diagram
function vessel(c,cy,p,wash=.10,top=false){const X0=440,X1=1480,hw=172;const edge=(s,k)=>{const o=[];for(let i=0;i<=60;i++){const u=i/60*2-1;const w=hw*k*(.40+.60*Math.pow(1-Math.pow(Math.abs(u),2.7),.62));o.push([960+u*520*(k>.99?1:.985),cy+s*w]);}return o};
 const line=(P,q,w,a=.9)=>{const n=Math.floor(P.length*cl(q));if(n<2)return;c.lineWidth=w;c.strokeStyle=`rgba(38,24,14,${a})`;c.beginPath();P.slice(0,n).forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.stroke();};
 const o=[...edge(-1,1),...edge(1,1).reverse()];o.push(o[0]);
 if(p>.55){c.fillStyle=`rgba(92,56,28,${wash*ss(.55,1,p)})`;c.beginPath();o.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.fill();}
 if(top){for(const k of[.80,.58,.35,.12])for(const s of[-1,1])line(edge(s,k),p*1.5-.4,2.2,.75);line([[440,cy],[960,cy],[1480,cy]].flatMap((v,i,a)=>i?Array.from({length:20},(_,j)=>[a[i-1][0]+(v[0]-a[i-1][0])*(j+1)/20,cy]):[v]),p*1.5-.5,4);}
 else{const i=[...edge(-1,.87),...edge(1,.87).reverse()];i.push(i[0]);line(i,p*1.3-.2,2.4);for(let j=1;j<9;j++){const u=j/9*2-1,w=hw*.87*(.40+.60*Math.pow(1-Math.pow(Math.abs(u),2.7),.62));line([[960+u*510,cy-w],[960+u*510+5,cy],[960+u*510,cy+w]],(p-.45-j*.03)*5,2,.55);}for(const k of[.55,.22])for(const s of[-1,1])line(edge(s,k),p*1.4-.45,1.4,.4);}
 line(o,p*1.15,5.5);}
function planMan(c,cy,a,hi=null){if(a<=0)return;c.save();c.globalAlpha=a;const ink='#1d130c';const part=(P,h)=>{c.fillStyle=h>0?`rgb(${Math.round(29+125*h)},${Math.round(19+25*h)},${Math.round(12+6*h)})`:ink;cr(c,P);c.fill();};
 const M=(x,y)=>[960+x,cy+y];const H=hi||[0,0,0];
 if(!hi){part([M(-508,-34),M(-470,-60),M(-440,-128),M(-370,-140),M(-250,-108),M(-120,-92),M(0,-104),M(120,-88),M(300,-66),M(440,-48),M(500,-44),M(500,-6),M(330,-6),M(140,0),M(330,6),M(500,6),M(500,44),M(440,48),M(300,66),M(120,88),M(0,104),M(-120,92),M(-250,108),M(-370,140),M(-440,128),M(-470,60),M(-508,34)],0);
  for(const s of[-1,1])part([M(-440,s*120),M(-380,s*142),M(-230,s*150),M(-100,s*150),M(-10,s*176),M(4,s*164),M(-20,s*138),M(-110,s*118),M(-250,s*112),M(-400,s*104)],0);}
 part([M(-520,-30),M(-548,-34),M(-572,-62),M(-622,-72),M(-672,-52),M(-690,0),M(-672,52),M(-622,72),M(-572,62),M(-548,34),M(-520,30)],H[0]);
 for(const s of[-1,1]){part([M(-22,s*168),M(20,s*170),M(44,s*182),M(66,s*186),M(64,s*195),M(44,s*195),M(82,s*204),M(80,s*214),M(42,s*208),M(76,s*226),M(68,s*234),M(32,s*216),M(50,s*238),M(40,s*242),M(12,s*214),M(-14,s*192)],H[1]);
  part([M(505,s*12),M(560,s*10),M(604,s*14),M(618,s*30),M(604,s*48),M(556,s*46),M(505,s*42)],H[2]);}
 c.restore();}
function label(c,s,x,y,a,al='center',sz=46,f='FellI',col='#22150c'){if(a<=0)return;c.save();c.globalAlpha=cl(a);c.font=`${sz}px ${f}`;c.textAlign=al;c.fillStyle=col;c.fillText(s,x,y);c.restore();}
function lead(c,x0,y0,x1,y1,p,col='rgba(110,32,16,.9)'){if(p<=0)return;p=cl(p);c.strokeStyle=col;c.lineWidth=2.6;c.beginPath();c.moveTo(x0,y0);c.lineTo(mix(x0,x1,p),mix(y0,y1,p));c.stroke();c.fillStyle=col;c.beginPath();c.arc(x0,y0,5,0,7);c.fill();}
function dia1(c,t){const a=t-27.5;vessel(c,745,(a-.6)/3.6);vessel(c,310,(a-2.3)/3.6,.24,true);
 label(c,'the lower vessel',1500,985,ss(3.6,4.8,a),'right');label(c,'the upper vessel',1500,112,ss(5.0,6.2,a),'right');
 const g=ss(5.6,7.4,a)*(1-.0);c.setLineDash([14,12]);c.lineWidth=2.4;c.strokeStyle='rgba(110,32,16,.75)';for(const x of[440,1480]){c.beginPath();c.moveTo(x,372);c.lineTo(x,mix(372,672,g));c.stroke();}c.setLineDash([]);
 planMan(c,745,ss(36.4,39.0,t)*.92);}
function dia2(c,t){vessel(c,540,1,.10);planMan(c,540,1,[0,0,0]);const h=[ss(51.2,51.9,t),ss(52.2,52.9,t),ss(53.2,53.9,t)];
 c.save();c.fillStyle='#b18a57';c.globalAlpha=.55;c.beginPath();c.ellipse(960,540,512,150,0,0,7);c.fill();c.restore();vessel(c,540,1,.34,true);planMan(c,540,1,h);
 lead(c,335,460,300,330,ss(51.3,52,t));label(c,'head',300,310,ss(51.6,52.4,t),'center',56,'FellI','#5e1c0e');
 lead(c,1000,322,1060,212,ss(52.3,53,t));lead(c,1000,758,1060,868,ss(52.3,53,t));label(c,'hands',1075,222,ss(52.6,53.4,t),'left',56,'FellI','#5e1c0e');label(c,'hands',1075,892,ss(52.6,53.4,t),'left',56,'FellI','#5e1c0e');
 lead(c,1572,560,1640,690,ss(53.3,54,t));label(c,'feet',1650,740,ss(53.6,54.4,t),'center',56,'FellI','#5e1c0e');
 label(c,'Schematic after Plutarch. Proportions are interpretive.',440,975,ss(48.4,49.6,t),'left',40,'FellI','#150c06');}
// ----- actors
const lying=(o={})=>({back:(c,t)=>{condemnedBack(c,0,.36,.03*Math.sin(t*.35)*(o.still||t>70?0:1));},front:c=>handFront(c,.10,.36)});
const both=(...a)=>({back:(c,t)=>a.forEach(x=>x.back&&x.back(c,t)),front:(c,t)=>a.forEach(x=>x.front&&x.front(c,t))});
const birds=(c,t,P,s)=>{for(let i=0;i<7;i++){const u=(t-s.t0)*.045,x=1500-u*1500-i*46-(i%3)*22,y=210+Math.abs(i-3)*17+20*Math.sin(t*.4+i)+u*-60,w=13*Math.sin(t*7+i*1.7);c.strokeStyle='rgba(14,12,12,.75)';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(x-13,y-w*.7);c.quadraticCurveTo(x-5,y-2,x,y);c.quadraticCurveTo(x+5,y-2,x+13,y-w*.7);c.stroke();}};
const SHOTS=[
{n:'1A',a:0,x:0,f:t=>{const k=ez(-4,17,t),d=drift(t);return base(pal('pre','dawn',.10+.25*ss(0,15,t)),{cam:[mix(-.9,.1,k)+d[0],1.25+d[1],mix(9.4,6.6,k),1.25],hy:-.03,sun:[-.52,mix(-.035,.012,ss(0,15,t))],up0:[-.95,0,0],up:[.95,0,0],mist:.95,cloud:.62,ct:t,disc:.8,glow:.9,key:.45,L:[-.5,.16,-.7],stars:.25*(1-ss(0,12,t)),fg:1,fgx:.74,ray:.5,fx:(c,t,P,s)=>{motes(50,3,.35)(c,t,P);birds(c,t,P,{t0:-3})}})}},
{n:'1B',a:14.4,x:1.4,f:t=>{const k=ez(12,30,t),d=drift(t);return base(pal('pre','dawn',.62),{cam:[mix(-2.0,-.35,k)+d[0],.62+d[1],mix(3.5,3.0,k),1.2],hy:.10,sun:[-.33,.052],up0:[-.95,0,.0],up:[.95,0,0],mist:.8,cloud:.55,ct:t,key:.75,L:[-.55,.42,-.35],fgx:.9,ray:.6,fx:motes(80,4,.6)})}},
{n:'2A',a:27.4,x:1.3,f:t=>{const k=ez(27,42,t);return base(PAL.dawn,{mode:1,dg:[mix(-.02,.0,k),mix(.012,-.012,k),mix(1.0,1.05,k)],fx:dia1,ray:0,soft:.8})}},
{n:'2B',a:40.9,x:1.1,f:t=>{const y=.36+.60*(1-ez(41.4,46.25,t))+.004*Math.sin(t*3.1)*(1-ss(45,46.2,t)),k=ez(40,48,t),d=drift(t),l=mix(.36,.99,ez(41.4,46.25,t));
  return base(pal('pre','dawn',.85),{cam:[d[0],1.05+d[1],mix(4.7,4.0,k),1.2],hy:.09,sun:[.02,.075],mist:.7,cloud:.5,ct:t,key:.8,L:[.05,.5,-.35],up:[0,y,.012*Math.sin(t*1.7)*(1-ss(45,46.2,t))],win:[-2.4,-.1,4.8,2.4],fgx:.86,ray:.7,fx:motes(60,5,.6),
   act:both({back:(c,t)=>{attendant(c,-1.30,1,l,[-.70,y+.24],[-.66,y+.20],-.15);attendant(c,1.30,-1,l*.97,[.70,y+.24],[.66,y+.20],-.15);bodyOpen(c,0,.36,.006*Math.sin(t*1.6));}},lying())})}},
{n:'2C',a:47.2,x:1.0,f:t=>{const k=ez(46,58,t);return base(PAL.dawn,{mode:1,dg:[mix(-.05,.0,k),0,mix(1.08,1.0,k)],fx:dia2,ray:0,soft:.8})}},
{n:'3A',a:56.4,x:1.4,f:t=>{const k=ez(55,66,t),d=drift(t),r=ez(57.6,60.2,t);return base(pal('dawn','day',.16),{cam:[mix(-.35,-.72,k)+d[0],.98+d[1],mix(4.3,3.5,k),1.2],hy:.09,sun:[-.62,.17],mist:.42,cloud:.45,ct:t,key:.8,L:[-.75,.55,-.2],win:[-3.0,-.1,4.8,2.4],fgx:.98,ray:.6,fx:motes(60,6,.6),
   act:both({back:(c,t)=>{const hx=mix(-1.16,-.99,r),hy=mix(.98,.69,r)+.004*Math.sin(t*1.3);attendant(c,-1.62,1,mix(.25,.86,r),[hx-.03,hy-.03],[hx+.03,hy-.045],.05);bowl(c,hx+.05,hy+.03,1);attendant(c,1.35,-1,.03,[1.22,.93],[1.18,.95],.12+.03*Math.sin(t*.5));}},lying())})}},
{n:'3B',a:64.3,x:1.1,f:t=>base(pal('dawn','day',.12),{mode:2,honey:cl((t-65.3)/5.6),sun:[-.5,.1],key:1,ray:0,soft:.9,exp:1.05})},
{n:'3C',a:70.0,x:1.0,f:t=>{const k=ez(69,79,t),d=drift(t),p=ez(70.8,72.4,t)*(1-ez(77.2,78.4,t)*.6);return base(pal('dawn','day',.20),{cam:[mix(-1.0,-.93,k)+d[0],.86+d[1],mix(2.9,2.45,k),1.2],hy:.10,sun:[-.60,.24],mist:.34,cloud:.45,ct:t,key:.85,L:[-.7,.6,-.2],win:[-2.6,-.1,4.0,2.0],fgx:1.10,ray:.7,fx:motes(60,7,.7),
   act:both({back:(c,t)=>{const jx=-1.03,jy=1.0+.006*Math.sin(t*1.4),a=-1.95*p;const f=ss(71.6,72.5,t)*(1-ss(77.6,78.2,t));if(f>0){const mx=jx-Math.sin(a)*.13,my=jy+Math.cos(a)*.13,top=my,bot=.465,y1=mix(top,bot,ss(71.6,72.2,t));const g=c.createLinearGradient(0,my,0,bot);g.addColorStop(0,'#f3e2b8');g.addColorStop(1,'#e2b45e');c.fillStyle=g;c.beginPath();const w=.012*f;for(let i=0;i<=14;i++){const u=i/14,Y=mix(top,y1,u);c.lineTo(mx+.028*Math.sqrt(u)*(1)+.003*Math.sin(t*9+u*9)*u+w*(1-.45*u),Y);}for(let i=14;i>=0;i--){const u=i/14,Y=mix(top,y1,u);c.lineTo(mx+.028*Math.sqrt(u)+.003*Math.sin(t*9+u*9)*u-w*(1-.45*u),Y);}c.fill();}
     attendant(c,-1.60,1,.42,[jx-.07,jy-.02],[jx+.02,jy-.10],.42);jug(c,jx,jy,a,1.0);}},lying(),
    {back:(c,t)=>{const f=ss(72.3,75.5,t);if(f<=0)return;milkOnFace(c,-.875,.40,f);}})})}},
{n:'4A',a:77.8,x:1.5,f:t=>{const k=ez(80.6,87.2,t),d=drift(t);return base(PAL.day,{cam:[mix(.7,-.1,k)+d[0],1.15+d[1],mix(5.9,4.4,ez(78,92,t)),1.2],hy:mix(-.93,.13,k),sun:[.10,.74],mist:.10,cloud:.30,ct:t,key:1.05,L:[.35,1.0,-.10],heat:1,fg:ss(.6,1,k),fgx:.9,wet:.6,ray:mix(.8,.3,k),exp:mix(.80,.92,k),fog:1.15,win:[-2.4,-.1,4.8,2.4],act:lying(),fx:(c,t,P)=>{motes(60,8,.5)(c,t,P);flies(260,[-.875,.405],t=>.20*ss(84,89,t))(c,t,P)}})}},
{n:'4B',a:89.3,x:1.0,f:t=>{const k=ez(88,99,t),d=drift(t,.6);return base(pal('dawn','day',.62),{cam:[mix(-.52,-.72,k)+d[0],.66+d[1],mix(2.15,1.65,k),1.2],hy:.13,sun:[-.42,.40],mist:.12,cloud:.38,ct:t,key:1.0,L:[-.55,.75,-.12],heat:.7,fg:.9,fgx:1.24,ray:.4,exp:.92,win:[-1.8,-.1,2.4,1.2],act:lying({still:1}),fx:(c,t,P)=>{motes(40,9,.5)(c,t,P);flies(1100,[-.875,.405],t=>mix(.22,1.0,ss(89.4,96.4,t)))(c,t,P)}})}},
{n:'4C',a:97.1,x:1.3,f:t=>{const k=ez(96,109,t),d=drift(t,.5),e=mix(.30,.0,ss(97,106,t));return base(byElev(e),{cam:[mix(-.45,-.30,k)+d[0],mix(.80,.47,k)+d[1],mix(3.1,.95,k),1.2],hy:mix(.13,.09,k),sun:[.62,e],mist:.35,cloud:.5,ct:t,key:mix(.9,.35,ss(98,106,t)),L:[.8,mix(.7,.3,k),-.12],fg:1-ss(98.5,102,t),fgx:1.16,ray:.4,win:[-1.8,-.1,3.6,1.8],act:lying({still:1}),dark:ss(103.6,107.2,t),fx:(c,t,P)=>{motes(50,10,.5)(c,t,P);flies(1100,[-.875,.405],t=>1)(c,t,P)}})}},
{n:'5',a:107.4,x:.6,f:t=>{const k=cl((t-107)/25),s=lapse(t);return Object.assign(s,{cam:[mix(.12,-.08,k),1.22,mix(6.6,5.3,k),1.2],hy:-.02,fgx:.78,win:[-2.4,-.1,4.8,2.4],act:lying({still:1}),dark:1-ss(107.5,109,t)})}},
{n:'6A',a:131.4,x:1.6,f:t=>{const y=.36+.40*ez(133.6,140.6,t),k=ez(130,142,t),d=drift(t,.5);return base(pal('pre','dawn',.75),{cam:[mix(.16,.10,k)+d[0],.50+d[1],mix(1.10,1.02,k),1.2],hy:.02,sun:[.05,.075],mist:.75,cloud:.5,ct:t,key:.8,L:[.05,.5,-.30],up:[0,y,.018*ss(134,137,t)+.004*Math.sin(t*2.3)*ss(133.6,135,t)],fg:0,ray:.9,win:[-1.8,-.1,3.6,1.8],fx:motes(120,11,.9)})}},
{n:'6B',a:140.5,x:1.6,f:t=>{const k=ez(139,150,t),d=drift(t);return base(pal('pre','dawn',.9),{cam:[mix(.35,-.15,k)+d[0],1.05+d[1],mix(4.6,5.3,k),1.2],hy:.05,sun:[-.30,.09],up0:[-.95,0,0],up:[.95,0,0],mist:.95,cloud:.55,ct:t,key:.7,L:[-.5,.42,-.4],fgx:.86,ray:.6,fx:motes(70,12,.6)})}},
{n:'6C',a:147.0,x:2.0,f:t=>{const k=ez(143,166,t),d=drift(t);return base(byElev(mix(.03,.16,ss(147,163,t))),{cam:[d[0],mix(.95,1.9,k)+d[1],mix(8.2,15.5,k),mix(2.1,1.75,k)],hy:mix(-.10,-.13,k),sun:[.0,mix(.035,.165,ss(146,164,t))],mist:.75,cloud:.55,ct:t*1.5,key:.75,L:[.0,.30,-.6],fgx:mix(.88,.74,k),ray:1.0,exp:.88,fx:(c,t,P,s)=>{motes(60,13,.5)(c,t,P);birds(c,t,P,{t0:149})}})}}];
const TOTAL=163.4;
const fadeAt=t=>ss(0,2.6,t)*(1-ss(158.6,162.4,t));
// ----- typography over picture
const ROM=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII'];
function titles(c,t){const w=(a,b,f=.9)=>ss(a,a+f,t)*(1-ss(b-f,b,t));const plate=(x,y,w,h,a)=>{if(a<=0)return;c.save();c.globalAlpha=a;c.filter='blur(26px)';c.fillStyle='rgba(18,13,9,.72)';c.fillRect(x,y,w,h);c.restore();};const tx=(s,x,y,sz,f,a,al='center',sp='0px')=>{if(a<=0)return;c.save();c.globalAlpha=a;c.font=`${sz}px ${f}`;c.letterSpacing=sp;c.textAlign=al;c.shadowColor='rgba(0,0,0,.65)';c.shadowBlur=22;c.fillStyle='#efe3cb';c.fillText(s,x,y);c.restore();};
 tx('The Boats',960,330,150,'FellSC',w(8.5,14.3,1.1),'center','6px');tx('Scaphism',960,415,54,'FellI',w(11.6,14.3),'center','4px');
 tx('After Plutarch, Life of Artaxerxes, 16',130,968,40,'FellI',w(17.6,26.6),'left','1px');
 plate(90,918,1090,74,w(85.4,90.6));tx('The setting is an artistic reconstruction. Plutarch names no location.',130,968,38,'FellI',w(85.4,90.6),'left','1px');
 const a=ss(109.4,110.2,t)*(1-ss(130.4,131.5,t));if(a>0){const d=Math.min(16,dayAt(t)[0]);tx('Day '+ROM[d],960,190,84,'FellSC',a*(1-ss(126.4,127.2,t)),'center','5px');tx('Seventeen days',960,190,84,'FellSC',a*ss(127.0,127.9,t),'center','5px');
  c.save();c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=10;c.strokeStyle='#efe3cb';c.lineCap='round';let x=960-(16*25+3*22)/2;for(let i=0;i<17;i++){const p=ss(DAYT[i]+.02,DAYT[i]+.26,t);if(p>0){const r=rnd(i*91+7);r();const s=(r()-.5)*7;c.globalAlpha=a*.92;c.lineWidth=4.2+r()*1.4;c.beginPath();c.moveTo(x+s,968-22);c.lineTo(mix(x+s,x-s,p),mix(946,990,p));c.stroke();}x+=25+((i+1)%5?0:22);}c.restore();
  tx('A claim of the ancient narrative, not an independently verified fact',960,1040,36,'FellI',a*ss(124.4,125.4,t),'center','1px');}}
