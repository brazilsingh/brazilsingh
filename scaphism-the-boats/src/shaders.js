const VS=`#version 300 es
in vec2 p;out vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 q;out vec4 o;
uniform sampler2D tN,tG,tH,tHn,tR,tC,tA,tF,tP,tB;
uniform int uMode;uniform float T,uHy,uDisc,uGlow,uCloud,uCloudT,uStars,uMist,uFog,uKey,uHeat,uFg,uFgX,uLower,uUpper,uBgB,uWet,uSwarmDark,uMoonI,uHoney;
uniform vec4 uCam,uWin;uniform vec3 uUp,uUp0,uL,uSunC,uZen,uMid,uHor,uAmb,uGrd,uDg;uniform vec2 uSun,uMoon;
#define A 1.7777778
float gD=1.;
vec3 N(vec2 p){return textureLod(tN,p,0.).rgb;}
vec3 NB(vec2 p){p=p*1024.-.5;vec2 i=floor(p),f=fract(p),f2=f*f,f3=f2*f;vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,a=w0+w1,b=w2+w3;
 vec2 A0=(i-.5+w1/a)/1024.,B0=(i+1.5+w3/b)/1024.;return a.y*(a.x*N(A0)+b.x*N(vec2(B0.x,A0.y)))+b.y*(a.x*N(vec2(A0.x,B0.y))+b.x*N(B0));}
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 sky(vec2 d){
 float h=max(d.y,0.)/sqrt(1.+.4*d.x*d.x);
 vec3 c=mix(uHor,uMid,smoothstep(0.,.26,h));c=mix(c,uZen,smoothstep(.16,.95,h));
 float r=length(d-uSun);if(gD<.5)return c+.35*uSunC*uGlow*(.55*exp(-r*8.)+.26*exp(-r*2.3)); // haze colour: no disc, no clouds
 float rm=length(d-uMoon);
 vec2 sc=d*220.;vec2 id=floor(sc);float s=hs(id);if(s>.985&&uStars>0.){vec2 f=fract(sc)-.5;c+=uStars*smoothstep(.0,.3,h)*vec3(.8,.85,1.)*exp(-dot(f,f)*28.)*(s-.985)*60.*(.75+.25*sin(T*2.+s*4e3));}
 vec2 cp=vec2(d.x,1.)/(h+.17)*.085;
 vec2 w=N(cp*.5+uCloudT*.002).rg-.5;
 float n=NB(cp*vec2(1.,1.3)+vec2(uCloudT*.006,0.)+w*.10).r*.68+NB(cp*3.1+vec2(uCloudT*.009,.3)).g*.32;
 vec2 td=normalize(uSun-d+1e-4)*.014;float n2=NB(cp*vec2(1.,1.3)+vec2(uCloudT*.006,0.)+w*.10+td).r*.68+.16;
 float cl=smoothstep(.62-uCloud*.32,.86-uCloud*.18,n);
 float lit=clamp(.5+(n-n2)*3.,0.,1.);
 vec3 cc=mix(mix(uZen,uMid,.45)*.72,mix(uHor,uSunC*.75,.35),lit*(.35+.65*exp(-r*1.4)));
 vec3 g=(.35+.65*gD)*uSunC*uGlow*(.55*exp(-r*8.)+.26*exp(-r*2.3));
 c=mix(c+g,cc+g*.6,cl*.85*smoothstep(0.,.1,h+.03));
 c+=gD*uSunC*uDisc*smoothstep(.040,.034,r)*(1.-cl*.6)*2.2;
 c+=uMoonI*vec3(.80,.86,.95)*(smoothstep(.027,.024,rm)*(.75+.5*N(d*2.).g)+.14*exp(-rm*9.));
 return c;}
float ridge(float x,float f,float row){return N(vec2(x*f+row*.37,row)).r*.7+N(vec2(x*f*4.1,row+.2)).g*.3;}
vec4 reedTex(vec2 u,float b){return textureLod(tR,u,b);}
vec3 back(vec2 d,float X30,float Y30){
 vec3 c=sky(d);gD=0.;vec3 fog=mix(uHor,sky(vec2(d.x,.015)),.5);gD=1.;
 float x=d.x+uCam.x*.0006;
 for(int i=0;i<3;i++){float fi=float(i);float hh=(.135-.040*fi)*(ridge(x+fi*.31,.23+.12*fi,.13+.21*fi)*1.7-.30);
  float m=smoothstep(.0015+.004*uBgB,-.0015-.004*uBgB,d.y-hh);vec3 hc=mix(mix(uAmb,uGrd,.5)*.5,fog,(.80-.21*fi)*clamp(uFog,0.,1.25));
  hc*=.94+.12*N(vec2(x*2.,d.y*6.+fi)).g;hc=mix(hc,fog,.55*smoothstep(.05,0.,d.y));c=mix(c,hc,m);}
 // far bank + reeds, 34 m away
 if(Y30>-.2&&Y30<3.4){float sw=.03*sin(T*.9+X30*.35)*max(Y30,0.);
  vec4 r=reedTex(vec2((X30+sw)/13.,.5-.5*clamp(Y30/3.3,0.,.99)),1.+uBgB);float bank=smoothstep(.45,.25,Y30+.4*N(vec2(X30*.02,.7)).r);
  vec3 rc=mix(uGrd*.11,fog,.36*uFog);c=mix(c,rc,max(r.a*.93,bank));}
 return c;}
vec2 atl(vec2 p,float half_){vec2 u=(p-uWin.xy)/uWin.zw;return vec2(u.x,(1.-u.y)*.5+half_);}
bool inw(vec2 p){vec2 u=(p-uWin.xy)/uWin.zw;return u.x>.004&&u.x<.996&&u.y>.004&&u.y<.996;}
vec2 loc(vec2 p,vec3 t){vec2 d=p-t.xy;float s=sin(-t.z),c=cos(-t.z);return vec2(c*d.x-s*d.y,s*d.x+c*d.y);}
float hullA(vec2 l,float b){vec2 u=vec2((l.x+.8)/1.6,(.40-l.y)/.40);if(u.x<0.||u.x>1.||u.y<0.||u.y>.999)return 0.;return textureLod(tH,u,b).a;}
float occ(vec2 p,float b){float a=0.;if(uLower>.5)a=max(a,hullA(loc(p,uUp0),b));if(uUpper>.5){vec2 l=loc(p,uUp);a=max(a,hullA(vec2(l.x,.36-l.y),b));}
 if(inw(p))a=max(a,textureLod(tA,atl(p,0.),b).a);return a;}
vec3 lightN(vec3 n,vec3 alb,float ao){float d=max(dot(n,normalize(uL)),0.);float hem=.5+.5*n.y;
 return alb*(uAmb*(.30+.85*hem)*ao+uGrd*.30*(1.-hem)+uSunC*uKey*d*1.9);}
void hull(inout vec3 c,vec2 p,vec3 t,bool up,float dist){
 vec2 l=loc(p,t);if(up)l.y=.36-l.y;vec2 u=vec2((l.x+.8)/1.6,(.40-l.y)/.40);
 if(!up){ // open mouth of the vessel: far rim and dark interior
  float L=.735;float e=1.-l.x*l.x/(L*L);if(e>0.){float ph=clamp((uCam.y-t.y-.36)/dist,0.,.5)*.62*pow(e,.35);float y=(l.y-.36);
   if(y>-.01&&y<ph+.012){float far=smoothstep(ph-.016,ph-.012,y);vec3 a=mix(vec3(.10,.07,.045)*(.35+.65*y/max(ph,.01)),vec3(.36,.26,.17),far);
    a*=.8+.4*N(vec2(l.x*.4,y*9.)).g;float al=smoothstep(ph+.012,ph+.009,y);c=mix(c,a*(uAmb*1.0+uSunC*uKey*far*.7),al);}}}
 if(u.x<.002||u.x>.998||u.y<.002||u.y>.998)return;
 vec4 h=texture(tH,u);if(h.a<.004)return;vec3 n=texture(tHn,u).rgb*2.-1.;if(up)n.y=-n.y;float s=sin(t.z),k=cos(t.z);n.xy=vec2(k*n.x-s*n.y,s*n.x+k*n.y);
 n=normalize(n);float ao=mix(.45,1.,smoothstep(-.02,.30,p.y));
 vec3 col=lightN(n,h.rgb,ao);
 vec2 ld=normalize(uL.xy+1e-4);float e=1.-textureLod(tH,u+vec2(ld.x/1.6,(up?ld.y:-ld.y)/.40)*.012,2.5).a;
 float edge=smoothstep(.15,.85,e);if(!up&&u.y<.25)edge*=.10;
 col+=uSunC*uKey*edge*(h.rgb*1.2+.10)*1.7;
 vec3 r=reflect(vec3(0,0,-1),n);col+=uSunC*uKey*.10*pow(max(dot(r,normalize(uL)),0.),18.);
 float w=N(vec2(p.x*.5+T*.01,p.y+T*.02)).g;
 c=mix(c,mix(col,uHor,.03*uFog),h.a);}
void actor(inout vec3 c,vec2 p,float hf){if(!inw(p))return;vec2 u=atl(p,hf);vec4 a=texture(tA,u);if(a.a<.004)return;vec3 al=a.rgb/max(a.a,.02);
 float px=uWin.z/2048.;vec2 g=vec2(0);for(int i=0;i<3;i++){float k=4.*exp2(float(i));float b=1.5+float(i);vec2 e=vec2(k/2048.,0),f=vec2(0,k/2048.);
  g+=vec2(textureLod(tA,u+e,b).a-textureLod(tA,u-e,b).a,textureLod(tA,u-f,b).a-textureLod(tA,u+f,b).a);}
 vec3 n=normalize(vec3(-g*.9,.75));float lum=dot(al,vec3(.33));
 vec3 col=lightN(n,al,mix(.55,1.,smoothstep(0.,.5,p.y)))*.62;
 vec2 ld=normalize(uL.xy+1e-4)*vec2(1.,-1.);float e=1.-textureLod(tA,u+ld*vec2(.018,.018)/uWin.zw*vec2(1.,.5),1.6).a;
 col+=uSunC*uKey*smoothstep(.15,.95,e)*(al*1.3+.05)*1.25;
 col+=smoothstep(.42,.7,lum)*al*(uSunC*(.25+uKey*.55)+uAmb*.3); // translucent milk & honey
 c=mix(c,col,a.a);}
vec3 world(vec2 s){
 float f=uCam.w,dist=uCam.z,hc=uCam.y,cx=uCam.x;
 if(uHeat>0.){float hz=exp(-abs(s.y-uHy)*7.);vec2 w=N(vec2(s.x*.9,s.y*2.2-T*.16)).rg-.5;s+=w*vec2(.007,.011)*uHeat*(.25+hz);}
 vec2 d=vec2(s.x,s.y-uHy)/f;vec3 c;
 float sd=max(uHy-s.y,1e-4);float z=f*hc/sd,X=cx+s.x*z/f,Zw=z-dist;
 float Zf=34.;vec2 far=vec2(cx+s.x*Zf/f,hc+(s.y-uHy)*Zf/f);
 vec2 gu=vec2(X,Zw)/4.;vec3 gt=texture(tG,gu).rgb;vec3 gt2=texture(tG,gu*.31+.4).rgb;
 if(s.y>=uHy)c=back(d,far.x,far.y);
 else{
  float sh=2.3+2.2*(N(vec2(X*.018,.31)).r-.5)*2.+.35*(N(vec2(X*.11,.62)).g-.5)+.06*sin(T*.7+X*.8);
  gD=0.;vec3 fog=mix(uHor,sky(vec2(d.x,.02)),.5);gD=1.;
  if(Zw>sh){
   float at=1./(1.+z*.055);
   vec2 w=(N(vec2(X*.09+T*.010,z*.16+T*.022)).rg-.5)+(N(vec2(X*.27-T*.016,z*.42-T*.030)).gr-.5)*.7;
   w*=vec2(.10,.17)*at*uWet;vec2 rd=vec2(d.x+w.x,-d.y+abs(w.y)*1.1+w.y*.3);
   float refY=-far.y+w.y*13.;vec3 rf=back(max(rd,vec2(-9.,.001)),far.x+w.x*20.,refY);
   float F=mix(.42,.93,pow(1.-clamp(-d.y*1.5,0.,1.),2.5));
   c=mix(uGrd*.10+uMid*.05,rf*.93,F);
   float gl=pow(max(0.,1.-abs(d.x-uSun.x+w.x*2.6)*(3.2)),3.)*smoothstep(.035,.11,w.y+.05*uGlow);c+=uSunC*gl*uGlow*uDisc*.55*step(0.,uSun.y+.03);
   float ed=Zw-sh;c=mix(c,uHor*.6+uAmb*.3,.35*smoothstep(.10,.0,abs(ed-.06-.05*sin(T*.7+X*2.)))*N(vec2(X*.3,.5)).b);
   if(far.y>-.5)c=mix(c,uGrd*.10,smoothstep(-.5,-.1,far.y)*.7);
  }else{
   float wet=smoothstep(1.1,0.,sh-Zw);float far_=smoothstep(3.,14.,z);
   vec3 n=normalize(vec3((gt.rg-.5)*2.2+(gt2.rg-.5)*.8,.75)).xzy; // x, up, z
   float big=N(gu*.13).r;vec3 alb=mix(vec3(.27,.205,.14),vec3(.40,.325,.235),clamp(big*1.7-.35,0.,1.))*(.30+.95*gt.b);
   alb*=mix(1.,.42,wet);vec3 L=normalize(uL*vec3(1,1,-1));
   float df=max(dot(n,L),0.);
   // cast shadow: march the ground point back towards the light on to the boat plane
   float t=max(-Zw+.10,0.);float tz=t/max(abs(uL.z),.25);vec2 sp=vec2(X+uL.x*tz,uL.y*tz);
   float sha=0.;if(uL.y>.01&&sp.y<2.3&&Zw<.3){float b=1.5+clamp(tz*1.0,0.,3.5);sha=(occ(sp,b)+occ(sp+vec2(.02,.012)*(1.+tz),b)+occ(sp-vec2(.02,-.012)*(1.+tz),b))/3.;}
   float ao=0.;if(uLower>.5)ao=max(ao,exp(-pow(abs(Zw-.0)/.34,2.))*smoothstep(.75,.45,abs(X-uUp0.x)));
   if(uUpper>.5)ao=max(ao,exp(-pow(abs(Zw)/.34,2.))*smoothstep(.75,.45,abs(X-uUp.x))*smoothstep(.5,.05,uUp.y-.36*step(1.,uLower)));
   c=alb*(uAmb*(.45+.55*n.y)+uSunC*uKey*df*2.0*(1.-sha*.92));
   c*=1.-.82*ao;vec3 rv=reflect(normalize(vec3(d.x,d.y,1.)),normalize(vec3(n.x*.35,1.,n.z*.35)));
   gD=0.;vec3 rs=sky(vec2(rv.x/max(rv.z,.1),max(rv.y/max(rv.z,.1),.02)));gD=1.;
   c+=rs*(.04+.52*wet*smoothstep(.75,.25,gt.b+.25*big))*pow(1.-clamp(-d.y,0.,1.),2.)*(1.-.7*ao)*(1.-.6*sha);
  }
  c=mix(c,fog,clamp(1.-exp(-z*.012*uFog),0.,.8));
 }
 // mist beyond the boats
 float mb=exp(-pow((s.y-uHy+.035)/.085,2.));float mf=NB(vec2(s.x*.16+T*.0045+cx*.01,s.y*.55)).r*.75+NB(vec2(s.x*.42-T*.007,s.y*1.3+.4)).b*.45;
 c=mix(c,mix(uHor,uSunC*.6,.22*exp(-length(d-uSun)*2.)*uGlow)*1.02,clamp(uMist*mb*smoothstep(.36,.95,mf)*1.05,0.,.85));
 // mid reeds at the water's edge
 for(int i=0;i<2;i++){float fi=float(i);float zz=dist+3.1-fi*.9;vec2 P=vec2(cx+s.x*zz/f,hc+(s.y-uHy)*zz/f);float side=fi*2.-1.;vec2 l=vec2(P.x-side*(3.6+fi*.5),P.y+.05);
  float ml=step(l.y,0.);l.y=abs(l.y)*(1.+ml*.5);if(l.y<2.1&&abs(l.x)<1.6&&(ml<.5||l.y<.55)){float hh=max(l.y,.004)/2.1;l.x+=(.05*sin(T*1.1+fi*2.+P.x*1.3)+.02*sin(T*2.7+P.x*4.))*hh*hh*2.;
   vec4 r=texture(tC,vec2(.5+l.x/3.2*(1.-2.*fi),1.-hh));float bl=1.-textureLod(tC,vec2(.5+l.x/3.2*(1.-2.*fi),1.-hh),4.).a;
   vec3 rc=r.rgb/max(r.a,.02)*(uAmb*.7+uSunC*uKey*(.35+.5*bl)*hh);float dn=textureLod(tC,vec2(.5+l.x/3.2*(1.-2.*fi),.90),5.).a;c=mix(c,uAmb*.16+uGrd*.05,smoothstep(.05,.6,dn)*.85*exp(-pow(l.y/.17,2.)));c=mix(c,mix(rc,uHor,.13*uFog),r.a*(1.-ml*(.35+.65*smoothstep(0.,.5,l.y))));}}
 vec2 P=vec2(cx+s.x*dist/f,hc+(s.y-uHy)*dist/f);
 actor(c,P,0.);
 if(uLower>.5)hull(c,P,uUp0,false,dist);if(uUpper>.5)hull(c,P,uUp,true,dist);
 actor(c,P,.5);
 // near mist
 float nm=exp(-pow((P.y-.05)/.38,2.))*smoothstep(.42,.95,N(vec2(s.x*.13-T*.006,s.y*.4+.7)).r*.7+N(vec2(s.x*.36+T*.009,s.y*.9)).b*.5);
 c=mix(c,uHor*.95,clamp(uMist*nm*.40,0.,.7));
 // flies & motes
 vec4 fx=texture(tF,vec2(q.x,1.-q.y));c=c*(1.-fx.a)+fx.rgb*(uAmb*.5+uSunC*(.2+uKey));
 c*=1.-uSwarmDark;
 // foreground reeds, out of focus
 if(uFg>0.){for(int i=0;i<2;i++){float side=float(i)*2.-1.;float zz=dist*.42;vec2 G=vec2(cx*1.0+s.x*zz/f,(s.y+.62)*zz/f);vec2 l=vec2(G.x-side*(uFgX*zz/f)-uCam.x*1.0,G.y);
  float hh=l.y/1.55;if(hh>0.&&hh<1.&&abs(l.x)<1.2){l.x+=(.05*sin(T*.9+side)+.015*sin(T*2.3+l.x*3.))*hh*hh;float a=textureLod(tB,vec2(.5+side*l.x/2.4,1.-hh),0.).a;a=smoothstep(.04,.80,a);
   c=mix(c,(uAmb*.05+uGrd*.03),a*uFg*.96);}}}
 return c;}
// --- diagram on papyrus
vec3 diagram(vec2 s){float z=uDg.z;vec2 p=(s/z+uDg.xy);vec2 w=(N(p*.9).rg-.5)*.0028+(N(p*4.).gr-.5)*.0016;
 vec2 u=vec2(p.x/A+.5,.5-p.y);vec3 c=texture(tP,clamp(u,0.,1.)).rgb;c=pow(c,vec3(2.0))*1.18;vec2 v=vec2((p.x+w.x)/A+.5,.5-p.y-w.y);
 vec4 k=texture(tF,v);float gr=.90+.22*N(p*.9).r;vec3 ink=k.rgb/max(k.a,.02);c=mix(c,c*ink*1.1,clamp(k.a*gr*1.25,0.,1.));
 vec2 lp=vec2(-.35+.02*sin(T*1.7),.25+.015*sin(T*2.3));float fl=1.+.025*sin(T*7.1)*sin(T*3.3);
 c*=mix(vec3(.30,.27,.27),vec3(1.18,1.0,.78),exp(-pow(length(s-lp)*1.02,2.)))*fl;
 // passing reed shadows
 vec2 r=vec2(s.x*.8+s.y*.25+.06*sin(T*.5),s.y*.5+.5);float a=textureLod(tC,vec2(.5+(r.x-.75)*.6,1.-r.y),4.5).a;c*=1.-.38*smoothstep(.1,.8,a);
 return c*.80;}
// --- milk & honey close-up: surfaces of revolution shaded analytically
vec3 clay(vec2 st,vec3 n){float g=NB(vec2(st.x*.09,st.y*.16)).g*.6+NB(vec2(st.x*.5,st.y*.8)+.3).g*.4,h=NB(st*vec2(.03,.35)).b;vec3 a=vec3(.42,.215,.115)*(.62+.55*g+.35*(h-.5));a*=1.-.16*smoothstep(.45,.5,abs(fract(st.y*17.)-.5));return a;}
vec3 honey(vec2 s){
 vec2 cm=vec2(.012*sin(T*.21),.02);s=s/ (1.+.05*uHoney)+cm;vec3 L=normalize(vec3(-.62,.55,.38));vec3 sc=vec3(1.45,.93,.50);
 // soft shore beyond, same palette
 vec2 d=vec2(s.x*.55,(s.y+.03)*.55);vec3 c=mix(uGrd*.16,mix(uHor*.42,uMid*.30,smoothstep(0.,.35,s.y)),smoothstep(-.10,.16,s.y+.04*(N(vec2(s.x*.2,.2)).r-.5)));
 c+=uSunC*.42*exp(-length(s-vec2(-.62,.20))*3.6);for(int i=0;i<16;i++){float fi=float(i);vec2 b=vec2(-.95+1.9*hs(vec2(fi,2.3)),-.08+.10*hs(vec2(fi,7.7)));float r=length(s-b);c+=uSunC*.085*smoothstep(.040,.034,r)*(.5+.5*sin(T*.8+fi*3.));}
 // plank it stands on
 if(s.y<-.30){vec2 w=vec2(s.x*.5/(1.+(-.30-s.y)*-.8),(-.30-s.y)*2.);float g=N(vec2(w.x*.18,w.y*2.4)).g;c=vec3(.21,.135,.08)*(.30+1.0*g)*(.30+.9*exp(-pow(s.x+.55,2.)*1.5));c*=1.-.85*exp(-pow((s.x-.05)/.33,2.)-pow((s.y+.335)/.055,2.));}
 // bowl
 float R=.46,yr=-.055,ry=.118,x=s.x-.02;float X=x/R;
 float yb=s.y; if(abs(X)<1.){float drop=ry*sqrt(1.-X*X);
  // solve body: y' measured on axis, radius(y')
  float t=0.;bool hit=false;float yy=0.;for(int i=0;i<26;i++){float k=float(i)/25.;float y0=yr-.36*k;float rr=R*pow(max(1.-pow(k,2.6),0.),.62)*(1.-.0*k);rr=max(rr,R*.34*step(k,1.));float e=1.-x*x/(rr*rr);if(e<0.)continue;float ys=y0-ry*(rr/R)*sqrt(e);if(ys<=s.y&&s.y<yr){float r2=x/rr;float ny=-.25-1.25*k*k;vec3 n=normalize(vec3(r2,ny*sqrt(1.-r2*r2)+.1,sqrt(1.-r2*r2)));
    vec3 al=clay(vec2(asin(clamp(r2,-1.,1.)),k),n);float df=max(dot(n,L),0.);c=al*(uAmb*.55+sc*df*1.05+vec3(.16,.08,.03)*max(-n.y,0.));c+=sc*.16*pow(max(dot(reflect(vec3(0,0,-1),n),L),0.),14.);c+=vec3(.9,.55,.3)*.20*pow(abs(r2),9.)*step(r2,0.);hit=true;break;}}
 }
 // rim + interior
 vec2 e=vec2(x/R,(s.y-yr)/ry);float re=length(e);float rim=smoothstep(1.0,.985,re);
 vec3 rc=clay(vec2(atan(e.y,e.x),.2),vec3(0))*(uAmb*.8+sc*(.55-.35*e.x));c=mix(c,rc,rim);
 vec2 m=vec2(x/(R*.93),(s.y-yr+.004)/(ry*.91));float rm=length(m);
 float inn=smoothstep(1.,.985,rm);vec3 ic=clay(vec2(atan(m.y,m.x),.6),vec3(0))*(uAmb*.5+sc*.30*(.6+.8*m.x));c=mix(c,ic,inn);
 vec2 k=vec2(x/(R*.885),(s.y-yr+.020)/(ry*.87));float rk=length(k);float ms=smoothstep(1.,.99,rk);
 vec2 hp=vec2(.05,-.08);float on=smoothstep(0.,.12,uHoney);vec2 kd=k-hp;float rr=length(kd);
 float rip=sin(rr*34.-T*7.)*exp(-rr*3.2)*on+.35*sin(rr*17.-T*4.1)*exp(-rr*2.)*on;float ang=atan(kd.y,kd.x);
 float sl=cos(rr*34.-T*7.)*exp(-rr*3.2)*on;vec3 mn=normalize(vec3(sl*cos(ang)*.32,1.,-sl*sin(ang)*.32+.05));
 vec3 mc=vec3(.60,.545,.455)*(uAmb*.75+sc*(.34+.62*max(dot(mn,normalize(vec3(-.6,.6,.2))),0.)-.22*m.x));mc*=1.-.40*smoothstep(.80,1.,rk);
 mc+=sc*.55*pow(max(dot(mn,normalize(vec3(-.22,.95,.05))),0.),160.)*on;
 // honey spreading in spirals
 float grow=.10+.78*pow(uHoney,.8);float sp=.5+.5*sin(ang*2.+rr*13.-T*.55+3.*(N(k*.12+.1).r-.5)*4.);float hz=smoothstep(grow,grow*.25,rr+.30*(N(k*.16+vec2(T*.004,0)).r-.5))*(.38+.62*smoothstep(.25,.8,sp))*on;
 vec3 hon=vec3(1.05,.50,.07);mc=mix(mc,mc*mix(vec3(1.),hon,.92)*.95,clamp(hz,0.,1.));
 c=mix(c,mc,ms);
 // mound + stream
 vec2 b=vec2(x-hp.x*R*.885,s.y-(yr-.020+hp.y*ry*.87));float md=length(b*vec2(1.,1.9))/(.050+.012*sin(T*2.));
 if(md<1.&&on>.3){vec3 n=normalize(vec3(b.x/.05,b.y/.028,sqrt(1.-md*md)));vec3 h=hon*(sc*(.42+.55*max(dot(n,L),0.)))+vec3(.35,.12,.0)*(1.-md);h*=.86+.14*sin(length(b*vec2(1.,2.))*420.-T*9.);h+=sc*1.0*pow(max(dot(reflect(vec3(0,0,-1),n),L),0.),30.);c=mix(c,h,smoothstep(1.,.85,md)*on);}
 float top=mix(.62,-1.,smoothstep(0.,.10,uHoney));float yy=b.y;if(yy>.004&&yy>top){float wob=.0045*sin(yy*7.+T*2.4)*smoothstep(.0,.25,yy)*(1.)+.006*sin(T*8.)*exp(-yy*22.);
  float wd=.0085+.017*smoothstep(-.05,.62,yy)+.004*sin(yy*19.+T*5.)*.3;float r=(b.x-wob)/wd;if(abs(r)<1.){float nz=sqrt(1.-r*r);vec3 h=mix(vec3(.34,.10,.006),vec3(.95,.33,.030),pow(nz,1.4));h*=.55+.55*smoothstep(1.,-1.,r);
   h+=sc*.8*exp(-pow((r+.45)/.13,2.))*(.7+.3*sin(yy*31.+T*9.))+sc*.35*exp(-pow((r-.60)/.08,2.));c=mix(c,h,smoothstep(1.,.86,abs(r)));}}
 float v=N(vec2(s.x*.14+T*.004,s.y*.3-T*.003)).r;c+=uSunC*.05*smoothstep(.4,.9,v);
 return c;}
void main(){vec2 s=vec2((q.x-.5)*A,q.y-.5);vec3 c;if(uMode==0)c=world(s);else if(uMode==1)c=diagram(s);else if(uMode==2)c=honey(s);else c=vec3(0);o=vec4(max(c,0.),1.);}`;
const PS=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D t,t2,tB,tY,tB2,tY2;uniform float uExp2;uniform float T,uFade,uX,uExp,uRay,uSoft;uniform vec2 uSunS;uniform vec3 uTint;
float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
vec3 bl(sampler2D s,vec2 u,float l){vec2 js=vec2(h(gl_FragCoord.xy+l*17.),h(gl_FragCoord.yx+l*31.+5.))-.5;u+=js*exp2(l)/vec2(1920.,1080.)*1.1;vec2 e=exp2(l)/vec2(1920.,1080.)*.75;return(textureLod(s,u+e*vec2(1,.4),l).rgb+textureLod(s,u+e*vec2(-.4,1),l).rgb+textureLod(s,u-e*vec2(1,.4),l).rgb+textureLod(s,u-e*vec2(-.4,1),l).rgb)*.25;}
vec3 get(vec2 u){vec2 d=(u-.5);float r=dot(d,d);vec2 ca=d*r*.0032;vec3 c=vec3(textureLod(t,u+ca,0.).r,textureLod(t,u,0.).g,textureLod(t,u-ca,0.).b);
 float so=uSoft*smoothstep(.10,.42,r);if(so>0.)c=mix(c,bl(t,u,2.2),so);return c;}
void main(){vec2 u=q;vec3 c=get(u);vec3 b=texture(tB,u).rgb;c=c*.92+b*.13+max(b-.75,0.)*.28;
 c+=texture(tY,u).rgb;
 c*=uExp;if(uX>0.){vec3 d=textureLod(t2,u,0.).rgb,e=texture(tB2,u).rgb;d=d*.92+e*.13+max(e-.75,0.)*.28+texture(tY2,u).rgb;c=mix(c,d*uExp2,uX);}
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.90);c+=mix(vec3(-.012,.006,.022),vec3(.020,.004,-.018),smoothstep(.1,.8,l))*1.2;c=mix(c,c*c*(3.-2.*c),.32);
 vec2 v=(q-.5)*vec2(1.15,1.);c*=1.-.92*pow(dot(v,v)*1.55,1.35);
 c+=(h(gl_FragCoord.xy+fract(T*24.)*311.)-.5)*.030*(1.-.55*l);
 o=vec4(c*uFade*uTint,1.);}`;

// bloom and light shafts, computed at quarter resolution (both are soft by nature)
const BS=`#version 300 es
precision highp float;in vec2 q;layout(location=0) out vec4 o;layout(location=1) out vec4 o1;uniform sampler2D t;uniform float uRay;uniform vec2 uSunS;
vec3 bl(vec2 u,float l){vec2 e=exp2(l)/vec2(1920.,1080.);vec3 c=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 k=vec2(x,y);c+=textureLod(t,u+e*k*.85,l).rgb*(x==0?2.:1.)*(y==0?2.:1.);}return c/16.;}
void main(){vec2 u=q;o=vec4(bl(u,3.)*.4+bl(u,4.)*.32+bl(u,5.)*.28+bl(u,6.)*.2,1.);vec3 g=vec3(0);
 if(uRay>0.){vec2 d=(uSunS-u)/44.;for(int i=0;i<36;i++){vec3 a=textureLod(t,clamp(u+d*(float(i)+.5),0.,1.),3.5).rgb;g+=max(a-.72,0.)*(1.-float(i)/40.);}g*=uRay/36.;}o1=vec4(g,1.);}`;
