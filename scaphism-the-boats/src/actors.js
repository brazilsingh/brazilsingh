// Silhouette figures. Every shot calls the same functions, so costume and proportion never change. Units: metres.
function cr(c,P,close=true,k=.5){const n=P.length;c.beginPath();c.moveTo(...P[0]);for(let i=0;i<(close?n:n-1);i++){const g=j=>close?P[(j+n)%n]:P[Math.max(0,Math.min(n-1,j))];
 const a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);c.bezierCurveTo(b[0]+(d[0]-a[0])*k/3,b[1]+(d[1]-a[1])*k/3,d[0]-(e[0]-b[0])*k/3,d[1]-(e[1]-b[1])*k/3,d[0],d[1]);}if(close)c.closePath();}
const ROBE='#3b2c22',ROBE2='#2a2220',SKIN='#4a3226',HAIR='#17110e',CAP='#4a3a2c';
const FACE=[[.02,.5],[.24,.44],[.365,.26],[.385,.12],[.355,.06],[.405,.0],[.475,-.085],[.395,-.135],[.415,-.18],[.385,-.212],[.405,-.25],[.36,-.295],[.375,-.38],[.32,-.46],[.17,-.44],[.09,-.56],[.10,-.85],[-.24,-.85],[-.26,-.45],[-.36,-.24],[-.42,0],[-.36,.30],[-.18,.46]];
function head(c,x,y,ang,face,cap,s=.245){c.save();c.translate(x,y);c.rotate(ang);c.scale(face*s,s);
 c.fillStyle=SKIN;cr(c,FACE,true,.62);c.fill();c.fillStyle=HAIR;
 cr(c,[[.36,-.20],[.385,-.30],[.40,-.45],[.33,-.62],[.18,-.64],[.05,-.48],[.02,-.22],[.04,-.02],[.12,-.10],[.24,-.17]]);c.fill();
 if(!cap){cr(c,[[.0,.54],[.24,.48],[.35,.30],[.20,.27],[.08,.12],[.03,-.08],[-.04,-.30],[-.18,-.46],[-.36,-.38],[-.47,-.05],[-.42,.32],[-.22,.50]]);c.fill();}
 else{c.fillStyle=CAP;cr(c,[[.41,.20],[.36,.38],[.22,.56],[.02,.66],[-.10,.62],[-.30,.50],[-.45,.24],[-.47,-.05],[-.44,-.42],[-.34,-.80],[-.10,-.84],[-.02,-.55],[.0,-.2],[.06,.12]]);c.fill();}
 c.restore();}
function limb(c,a,b,w1,w2,col){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;c.fillStyle=col;c.beginPath();c.moveTo(a[0]+nx*w1,a[1]+ny*w1);c.lineTo(b[0]+nx*w2,b[1]+ny*w2);c.arc(b[0],b[1],w2,Math.atan2(ny,nx),Math.atan2(-ny,-nx),true);c.lineTo(a[0]-nx*w1,a[1]-ny*w1);c.arc(a[0],a[1],w1,Math.atan2(-ny,-nx),Math.atan2(ny,nx),true);c.fill();}
function arm(c,sh,h,face,dark){const L1=.31,L2=.29;let dx=h[0]-sh[0],dy=h[1]-sh[1],d=Math.min(Math.hypot(dx,dy),L1+L2-.01);const an=Math.atan2(dy,dx),b=Math.acos((L1*L1+d*d-L2*L2)/(2*L1*d));const a=an-face*b;
 const el=[sh[0]+Math.cos(a)*L1,sh[1]+Math.sin(a)*L1],ha=[sh[0]+Math.cos(an)*d,sh[1]+Math.sin(an)*d],wr=[el[0]+(ha[0]-el[0])*.86,el[1]+(ha[1]-el[1])*.86];
 const col=dark?ROBE2:ROBE;limb(c,wr,ha,.026,.030,SKIN);limb(c,sh,el,.082,.070,col);limb(c,el,wr,.070,.052,col);
 c.fillStyle=col;cr(c,[[el[0],el[1]+.05],[wr[0],wr[1]+.045],[wr[0]-face*.01,wr[1]-.10],[(el[0]+wr[0])/2,(el[1]+wr[1])/2-.13],[el[0]-face*.02,el[1]-.08]]);c.fill();return ha;}
// f:+1 faces right. lean in radians. h1,h2 = hand targets (world)
function attendant(c,x,f,lean,h1,h2,nod=0,sway=0){
 const W=(px,py)=>{let X=px*f,Y=py;if(Y>.92){const a=-lean*f,dy=Y-.92,k=Math.min(1,dy/.25);const A=a*k;const nx=X*Math.cos(A)-dy*Math.sin(A),ny=X*Math.sin(A)+dy*Math.cos(A);X=nx;Y=.92+ny;}return[x+X,Y];};
 const sh=W(.0,1.40),sh2=W(.05,1.38);if(h2)arm(c,sh2,h2,f,true);
 c.fillStyle='#1c1512';for(const o of[-.08,.09]){cr(c,[W(o-.09,.0),W(o+.13,.0),W(o+.15,.03),W(o+.04,.10),W(o-.07,.13)]);c.fill();}
 c.fillStyle=ROBE;const s=sway;cr(c,[W(-.26+s,.07),W(-.05+s,.045),W(.16+s*.8,.06),W(.255+s*.7,.085),W(.215,.45),W(.165,.80),W(.145,1.0),W(.165,1.20),W(.155,1.36),W(.07,1.47),W(-.09,1.475),W(-.19,1.38),W(-.205,1.2),W(-.165,1.0),W(-.19,.78),W(-.235,.42)],true,.8);c.fill();
 c.lineCap='round';c.strokeStyle='rgba(10,7,6,.55)';for(const[k,w]of[[-.15,.016],[-.06,.022],[.04,.014],[.11,.02]]){c.lineWidth=w;c.beginPath();c.moveTo(...W(k*.55,.93));c.quadraticCurveTo(...W(k*.9,.5),...W(k*1.35+s*.8,.09));c.stroke();}
 c.strokeStyle='rgba(120,92,66,.35)';for(const k of[-.10,.0,.08]){c.lineWidth=.008;c.beginPath();c.moveTo(...W(k*.55,.92));c.quadraticCurveTo(...W(k*.9,.5),...W(k*1.4+s*.8,.10));c.stroke();}
 c.strokeStyle='#17100c';c.lineWidth=.045;c.beginPath();c.moveTo(...W(-.165,.985));c.quadraticCurveTo(...W(0,.955),...W(.15,.985));c.stroke();
 const hd=W(.045,1.645);head(c,hd[0],hd[1],-(lean+nod)*f,f,true);
 if(h1)arm(c,sh,h1,f,false);}
// The condemned man, lying on his back, feet to the right. Only what Plutarch leaves outside is ever shown once the vessels close.
const FACE2=[[.0,.5],[.20,.45],[.32,.31],[.365,.18],[.375,.11],[.32,.05],[.40,-.02],[.525,-.10],[.41,-.15],[.375,-.175],[.42,-.215],[.375,-.25],[.405,-.295],[.33,-.345],[.375,-.42],[.33,-.52],[.17,-.50],[.02,-.62],[.0,-.95],[-.27,-.95],[-.27,-.52],[-.36,-.28],[-.42,0],[-.36,.30],[-.18,.46]];
function headLying(c,x,y,a){c.save();c.translate(x,y);c.rotate(Math.PI/2+a);c.scale(.25,.25);c.fillStyle=SKIN;cr(c,FACE2,true,.7);c.fill();c.fillStyle=HAIR;
 cr(c,[[.31,-.35],[.385,-.42],[.36,-.55],[.20,-.60],[.04,-.48],[.0,-.22],[.05,-.06],[.13,-.26]]);c.fill();
 cr(c,[[.0,.53],[.21,.475],[.30,.34],[.17,.28],[.07,.12],[.02,-.08],[-.05,-.30],[-.20,-.44],[-.37,-.36],[-.47,-.05],[-.42,.32],[-.22,.50]]);c.fill();c.restore();}
function milkOnFace(c,x,y,f){c.save();c.translate(x,y);c.rotate(Math.PI/2);c.scale(.25,.25);cr(c,FACE2,true,.7);c.clip();const g=c.createLinearGradient(.54,0,.54-.46*f,0);g.addColorStop(0,'rgba(150,116,70,.95)');g.addColorStop(.6,'rgba(112,80,42,.6)');g.addColorStop(1,'rgba(100,70,34,0)');c.fillStyle=g;c.fillRect(-.5,-.42*f-.06,1.1,.80*f);c.restore();}
function condemnedBack(c,bx,by,tilt=0,breath=0){headLying(c,bx-.875,by+.04,tilt);
 for(const o of[.035,0]){c.fillStyle=o?'#3f2b20':SKIN;cr(c,[[bx+.66,by-.05],[bx+.80,by-.055],[bx+.865,by-.045],[bx+.885,by+.0],[bx+.875+o,by+.12],[bx+.862+o,by+.195],[bx+.832+o,by+.20],[bx+.815+o,by+.11],[bx+.77,by+.035],[bx+.66,by+.045]]);c.fill();}}
function bodyOpen(c,bx,by,br=0){c.fillStyle='#46342a';cr(c,[[bx-.74,by+.02],[bx-.60,by+.085],[bx-.40,by+.115+br],[bx-.15,by+.085+br*.6],[bx+.15,by+.065],[bx+.38,by+.10],[bx+.60,by+.05],[bx+.74,by+.03],[bx+.74,by-.05],[bx-.74,by-.05]]);c.fill();}
function handFront(c,bx,by){c.fillStyle='#4a3226';cr(c,[[bx-.035,by+.012],[bx+.035,by+.012],[bx+.036,by-.05],[bx+.043,by-.10],[bx+.03,by-.155],[bx+.02,by-.16],[bx+.016,by-.11],[bx+.01,by-.17],[bx-.002,by-.17],[bx-.004,by-.11],[bx-.014,by-.162],[bx-.026,by-.155],[bx-.026,by-.095],[bx-.043,by-.115],[bx-.052,by-.10],[bx-.038,by-.05]],true,.7);c.fill();}
function jug(c,x,y,a,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.fillStyle='#8a4a2b';cr(c,[[-.045,.13],[.045,.13],[.035,.095],[.032,.07],[.085,.02],[.09,-.05],[.045,-.13],[-.045,-.13],[-.09,-.05],[-.085,.02],[-.032,.07],[-.035,.095]],true,.8);c.fill();c.strokeStyle='#7a4126';c.lineWidth=.016;c.beginPath();c.moveTo(-.035,.11);c.bezierCurveTo(-.12,.13,-.14,.03,-.085,0);c.stroke();c.restore();}
function bowl(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#8a4a2b';c.beginPath();c.moveTo(-.105,.045);c.bezierCurveTo(-.10,-.03,-.05,-.05,-.035,-.055);c.lineTo(.035,-.055);c.bezierCurveTo(.05,-.05,.10,-.03,.105,.045);c.closePath();c.fill();c.restore();}
// reeds
function rnd(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function blade(c,x,h,lean,w,col,headed,r){c.strokeStyle=col;c.fillStyle=col;c.lineCap='round';const tx=x+lean*h,ty=h;const n=10;let px=x,py=0;for(let i=1;i<=n;i++){const t=i/n,X=x+lean*h*t*t,Y=h*(t-.08*Math.abs(lean)*t*t*2);c.lineWidth=w*(1-t*.8);c.beginPath();c.moveTo(px,py);c.lineTo(X,Y);c.stroke();px=X;py=Y;}
 if(headed){for(let i=0;i<26;i++){const t=r();c.globalAlpha=.75;c.lineWidth=w*.35;c.beginPath();const X=px+lean*.12*t+ (r()-.5)*w*.6,Y=py-h*.10+h*.13*t;c.moveTo(X,Y);c.lineTo(X+(r()-.3+lean)*w*3.4,Y+w*3.5*r());c.stroke();}c.globalAlpha=1;}
 else if(r()<.6){const t=.35+.4*r(),X=x+lean*h*t*t,Y=h*t,s=r()<.5?-1:1;c.lineWidth=w*.6;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+s*h*.07,Y+h*.13,X+s*h*.17,Y+h*(.10-.12*r()));c.stroke();}}
function reedStrip(){const k=document.createElement('canvas');k.width=4096;k.height=1024;const c=k.getContext('2d'),r=rnd(77);c.translate(0,1024);c.scale(1,-1);for(let i=0;i<1500;i++){const x=r()*4096,cl=.45+.55*Math.pow(.5+.5*Math.sin(x/4096*6.283*3+1.5*Math.sin(x/4096*6.283*7)),1.2);const h=(300+520*r())*cl;for(const o of[-4096,0,4096])if(x+o>-300&&x+o<4400){const s=rnd(i+9);blade(c,x+o,h,(s()-.45)*.28,7,'#1b1712',s()<.35,s);}}return k;}
function reedClump(){const k=document.createElement('canvas');k.width=k.height=2048;const c=k.getContext('2d'),r=rnd(31);c.translate(0,2048);c.scale(1,-1);const cols=['#6b5a3a','#57492f','#7a6845','#453a27','#5f5a3c'];for(let i=0;i<170;i++){const g=(r()+r()+r())/3;const x=1024+(g-.5)*1500;const h=(700+1150*r())*(1-1.1*Math.abs(g-.5));blade(c,x,h,(g-.5)*.9+(r()-.5)*.28,9+9*r(),cols[i%5],r()<.4,r);}return k;}

function reedFg(){const k=document.createElement('canvas');k.width=k.height=2048;const c=k.getContext('2d'),r=rnd(58);c.translate(0,2048);c.scale(1,-1);for(let i=0;i<64;i++){const g=(r()+r())/2,x=1024+(g-.42)*1250;blade(c,x,(620+1250*r())*(1-.9*Math.abs(g-.5)),(g-.5)*.55+(r()-.5)*.26,11+15*r(),'#000',r()<.10,r);}return k;}
