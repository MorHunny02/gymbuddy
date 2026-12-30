/* Pixel-Gym: Zeichnen, Katalog und Figur. Kennt weder Konto noch Münzen, das macht index.html.
   Raum: x läuft nach rechts unten, y nach links unten, z nach oben, 1 = ein Feld. Wände stehen bei x=0 und y=0.
   Jedes Teil ist {t:'b' Quader | 'e' Ei | 'c' Zylinder entlang Achse a, b:[x0,y0,z0,x1,y1,z1], c:Farbe oder (u,v)=>Farbe}.
   Zusätze: l leuchtet, m bewegt sich beim Training, s Spiegelglas. Drehen heißt x und y tauschen. */
window.PIXELGYM=(()=>{
const HW=16,HH=8,HZ=20,CZ=HW/HZ,WAND=3,RAND=6;
const rgb=(c,f)=>{const g=v=>Math.max(0,Math.min(255,Math.round(v*f)));return g(c>>16&255)<<16|g(c>>8&255)<<8|g(c&255)};
const mische=(a,b,f)=>{const g=s=>Math.round((a>>s&255)*(1-f)+(b>>s&255)*f);return g(16)<<16|g(8)<<8|g(0)};
/* ---------- Bausteine ---------- */
const b=(x,y,z,w,d,h,c,o)=>({t:'b',b:[x,y,z,x+w,y+d,z+h],c,...o});
const ei=(x,y,z,rx,ry,rz,c,o)=>({t:'e',b:[x-rx,y-ry,z-rz,x+rx,y+ry,z+rz],c,...o});
const ku=(x,y,z,r,c,o)=>ei(x,y,z,r,r,r,c,o);
const zx=(x,y,z,l,r,c,o)=>({t:'c',a:0,b:[x,y-r,z-r,x+l,y+r,z+r],c,...o});
const zy=(x,y,z,l,r,c,o)=>({t:'c',a:1,b:[x-r,y,z-r,x+r,y+l,z+r],c,...o});
const zz=(x,y,z,r,h,c,o)=>({t:'c',a:2,b:[x-r,y-r,z,x+r,y+r,z+h],c,...o});
/* Schräge Stange und schräges Polster (hx = halbe Breite) */
const st=(p,q,r,c,o)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),n=Math.max(1,Math.ceil(d/(r*.8)));return Array.from({length:n+1},(_,i)=>ku(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n,p[2]+(q[2]-p[2])*i/n,r,c,o))};
const pol=(x,hx,y0,z0,y1,z1,c,o)=>{const n=Math.max(2,Math.ceil(Math.hypot(y1-y0,z1-z0)/.07));return Array.from({length:n+1},(_,i)=>{const y=y0+(y1-y0)*i/n,z=z0+(z1-z0)*i/n;return b(x-hx,y-.06,z-.06,2*hx,.12,.12,c,o)})};
const RA=0x59616f,PO=0xc92f3b,SW=0x2c2f38,CH=0xc9d0dc,HO=0xb57f49,GE=0xf2b632,WE=0xf1f1ec,BL=0x2f62d9,GR=0x2e8b4f;
const scheibe=(x,y,z,r,c,o)=>zx(x,y,z,.1,r,c,o);
const lang=(x,y,z,l,o,c=SW,r=.31)=>[zx(x,y,z,l,.04,CH,o),scheibe(x+.1,y,z,r,c,o),scheibe(x+.23,y,z,r*.8,c===SW?PO:c,o),scheibe(x+l-.2,y,z,r,c,o),scheibe(x+l-.33,y,z,r*.8,c===SW?PO:c,o)];
const kurz=(x,y,z,o,c=SW)=>[zx(x-.13,y,z,.26,.035,CH,o),zx(x-.17,y,z,.09,.1,c,o),zx(x+.08,y,z,.09,.1,c,o)];
const turm=(x,y,h=1.9)=>[b(x,y,0,.62,.34,h,SW),b(x+.1,y+.32,.15,.42,.05,h*.55,(u,v)=>Math.floor(v*20)%3?0x8b93a3:0x4a505d),b(x+.04,y+.3,h-.2,.54,.06,.12,PO)];
const F=(...t)=>t.flat(9);
/* ---------- Figur ---------- */
const sy=(x,y,z)=>[[-x,y,z],[x,y,z]],welle=t=>.5-.5*Math.cos(t);
const steh=(ha,o)=>({h:[0,0,.95],n:[0,0,1.52],ha:ha||sy(.38,.06,.86),fu:sy(.15,0,.05),...o});
const sitz=(z,ha,fu,o)=>({h:[0,0,z+.15],n:[0,-.02,z+.72],ha,fu:fu||sy(.2,.55,.05),...o});
const POSE={
 steh:t=>steh(sy(.38,.06,.86+.015*Math.sin(t*2))),
 geh:t=>{const s=Math.sin(t*7);return{h:[0,0,.93+.03*Math.abs(s)],n:[0,.02,1.5+.03*Math.abs(s)],ha:[[-.36,-.25*s,.9],[.36,.25*s,.9]],fu:[[-.14,.3*s,.05+.12*Math.max(0,Math.cos(t*7))],[.14,-.3*s,.05+.12*Math.max(0,-Math.cos(t*7))]]}},
 lauf:t=>{const s=Math.sin(t*11),c=Math.cos(t*11);return{h:[0,-.02,.93+.06*Math.abs(c)],n:[0,.08,1.5+.06*Math.abs(c)],ha:[[-.34,.18-.3*s,1.12],[.34,.18+.3*s,1.12]],fu:[[-.13,.4*s,.05+.3*Math.max(0,c)],[.13,-.4*s,.05+.3*Math.max(0,-c)]]}},
 pose:t=>{const k=Math.floor(t/1.8)%3;return k===0?steh([[-.52,.1,1.86],[.52,.1,1.86]],{eb:[0,0,-.3],ex:1}):k===1?steh([[-.2,.26,1.02],[.2,.26,1.02]],{ex:1}):steh([[-.42,.05,.98],[.55,.1,1.9]],{ex:1})},
 jubel:t=>steh(sy(.42,.05,2.1+.08*Math.sin(t*10)),{h:[0,0,.95+.08*Math.abs(Math.sin(t*6))],n:[0,0,1.52+.08*Math.abs(Math.sin(t*6))]})};
const add3=(p,q,f=1)=>[p[0]+q[0]*f,p[1]+q[1]*f,p[2]+q[2]*f],norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
function knick(p,q,l,hin){ /* Gelenk zwischen p und q, beide Glieder l lang */
 const d=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),m=[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2];if(d>=2*l)return m;
 const u=norm([q[0]-p[0],q[1]-p[1],q[2]-p[2]]),k=hin[0]*u[0]+hin[1]*u[1]+hin[2]*u[2],n=norm(add3(hin,u,-k));return add3(m,n,Math.sqrt(l*l-d*d/4));
}
function figur(p,L){
 const o=[],h=p.h,n=p.n,g=p.g||[0,1,0],kr=norm([n[0]-h[0],n[1]-h[1],n[2]-h[2]]),k=p.k||add3(n,kr,.36),M=L.M||0,Fu=L.F||0,fem=L.fem?1:0,sw=.22+.07*M-.03*fem;
 const G=(a,z,r,c)=>o.push(...st(a,z,r,c)),lw=.105+.025*M+.02*Fu,aw=.07+.03*M+.015*Fu,arm=L.top?L.shirt:L.skin,unt=L.top===2?L.shirt:L.skin,bein=L.hose===1?L.pants:L.skin;
 for(const i of[0,1]){const q=i?1:-1,a=[h[0]+q*.12,h[1],h[2]],f=p.fu[i],kn=knick(a,f,.46,p.kn||[q*.25,1,.2]);
  G(a,kn,lw+.012,L.pants);G(kn,f,lw-.015,bein);const v=p.fr||[0,1,0];o.push(ei(f[0]+v[0]*.07,f[1]+v[1]*.07,f[2]+.02,.09,.16,.08,L.shoe));}
 const T=6;for(let i=0;i<=T;i++){const f=i/T,m=[h[0]+(n[0]-h[0])*f,h[1]+(n[1]-h[1])*f,h[2]+(n[2]-h[2])*f],br=(f<.5?.2+.05*Fu+.02*fem:.2+(sw-.17)*1.1)+.03*Fu*(1-Math.abs(f-.4)*2),ti=.135+.03*M+.09*Fu*(1-f*.6);
  o.push(ei(m[0],m[1],m[2],br,Math.max(ti,Math.abs(kr[1])*.1),ti,i<1?L.pants:L.shirt));}
 if(fem)o.push(ei(n[0]+g[0]*.1,add3(add3(n,kr,-.2),g,.1)[1],add3(add3(n,kr,-.2),g,.1)[2],.17,.1,.09,L.shirt));
 for(const i of[0,1]){const q=i?1:-1,a=add3([n[0]+q*(sw+.03),n[1],n[2]],kr,-.07),e=knick(a,p.ha[i],.35,p.eb||[q*.6,-.7,-.2]);G(a,e,aw+.015,arm);G(e,p.ha[i],aw,unt);o.push(ku(...p.ha[i],aw+.02,L.skin));}
 G(n,add3(n,kr,.12),.09,L.skin);o.push(ku(...k,.27,L.skin));
 const au=add3(add3(k,g,.235),kr,.02);for(const q of[-1,1])o.push(ei(au[0]+q*.1,au[1],au[2],.045,.045,.055,0x15171c));
 if(L.beard)o.push(ei(...add3(add3(k,g,.09),kr,-.13),.2,.2,.15,L.hair));
 if(L.hs!==3){const c=add3(add3(k,kr,.09),g,-.075),r=L.hs===4?.262:.29;o.push(ku(...c,r,L.hair));
  if(L.hs===1||L.hs===7)for(const f of L.hs===1?[.1,.25,.4]:[.1,.2])o.push(ei(...add3(add3(k,g,-.14),kr,-f),.25,.14,.14,L.hair));
  if(L.hs===2)for(let i=0;i<7;i++){const a=i/6*Math.PI;o.push(ku(...add3([c[0]+Math.cos(a)*.26,c[1],c[2]],kr,Math.sin(a)*.24),.11,L.hair))}
  if(L.hs===5)for(const q of[-.16,-.05,.06,.17])o.push(ku(...add3([c[0]+q,c[1],c[2]],kr,.29),.06,L.hair));
  if(L.hs===6)o.push(ku(...add3(k,kr,.4),.12,L.hair));
  if(L.hs===8)o.push(...st(add3(add3(k,g,-.28),kr,.12),add3(add3(k,g,-.36),kr,-.3),.08,L.hair));}
 if(L.sieg===3){for(let i=0;i<8;i++){const a=i/8*2*Math.PI;o.push(b(k[0]+Math.cos(a)*.22-.05,k[1]+Math.sin(a)*.22-.05,k[2]+.2,.1,.1,i%2?.14:.24,GE))}}
 else if(L.sieg===1)for(let i=0;i<9;i++){const a=i/9*2*Math.PI;o.push(ku(k[0]+Math.cos(a)*.27,k[1]+Math.sin(a)*.27,k[2]+.14,.065,i%2?GE:0xf7d774))}
 else if(L.kopf===1)o.push(zz(k[0],k[1],k[2]+.09,.3,.09,L.band));
 else if(L.kopf===2)o.push(ku(k[0],k[1],k[2]+.1,.3,L.band),ei(...add3(add3(k,g,.24),kr,.1),.2,.17,.04,L.band));
 if(L.sieg>1&&Math.abs(kr[2])>.7){const c=L.sieg===3?0x9c1230:0xf07a13;for(let i=0;i<6;i++)o.push(ei(n[0],n[1]-.2-i*.02,n[2]-.08-i*.17,.24+i*.02,.05,.13,c))}
 return o.concat(p.x||[]);
}
/* ---------- Pixelschrift und Bilder für Wände ---------- */
const SCHRIFT={D:'e99999e',G:'69b8b96',Y:'5552222',M:'0',H:'9999f99',O:'6999996',P:'e99e888',E:'f88e88f',N:'99ddbb9',A:'699f999',I:'7222227',R:'e99eaa9',S:'788611e',T:'7222222',U:'9999996',L:'888888f',K:'9accca9',B:'e99e99e',F:'f88e888',W:'0',1:'2622227',0:'6999996'};
const ZW={M:['10001','11011','10101','10101','10001','10001','10001'],W:['10001','10001','10001','10101','10101','11011','10001']};
const zeilen=z=>ZW[z]||[...SCHRIFT[z]].map(h=>parseInt(h,16).toString(2).padStart(4,'0'));
function schrift(text){const o=Array(7).fill('');for(const z of text){const l=z===' '?Array(7).fill('00'):zeilen(z);for(let i=0;i<7;i++)o[i]+=l[i]+'0'}return o}
/* Bild auf einer Fläche w x h: Schrift mittig, 1 Bildpunkt = 1/16 Feld breit */
const tafel=(w,h,text,vorn,hinten,rand)=>{const s=text.map(schrift),H=s.length*9-2;return(u,v)=>{const x=Math.floor(u*16),y=Math.floor((h-v)*16),W=Math.round(w*16),K=Math.round(h*16);
 if(rand!==undefined&&(x<1||y<1||x>=W-1||y>=K-1))return rand;const yy=y-Math.floor((K-H)/2),z=Math.floor(yy/9);if(yy<0||z>=s.length||yy%9>6)return hinten;const r=s[z][yy%9],xx=x-Math.floor((W-r.length+1)/2);return r[xx]==='1'?vorn:hinten}};
const himmel=()=>{const h=new Date().getHours();return h<6||h>=21?[0x16204a,0x232f66,0xf4efc6]:h<9||h>=18?[0xf08a5a,0xf7bd7c,0xfff0c0]:[0x6db6ee,0xa9d8f7,0xffffff]};
const fenster=(w,h)=>(u,v)=>{const x=Math.floor(u*16),y=Math.floor(v*16),W=Math.round(w*16),[a,c,s]=himmel();if(x<1||x>=W-1||y<1||y>=h*16-1||x%16===0||y===Math.round(h*8))return WE;const haus=[7,7,12,12,12,5,5,9,9,15,15,8,8,8][(x>>1)%14];if(y<haus)return mische(a,0x2b3350,.75)+((x%3===1&&y%4===2)?0x605010:0);if((x-W+9)**2+(y-h*16+7)**2<9)return s;return y>h*10?a:c};
/* ---------- Katalog ----------
   k Art, n Name, g Gruppe, w x d Felder, p Preis, f belegte Felder als Zeilen (sonst alle), wand hängt an der Wand, flach ist begehbar,
   t Teile, u {x,y,f Blick (0 nach vorn, 2 nach hinten), p:t=>Haltung}, mv Bewegung der m-Teile */
const V=3.2,T=[];
const D=(k,n,g,w,d,p,t,o={})=>T.push({k,n,g,w,d,p,t:F(t),...o});
const liege=(q,x)=>({h:[0,.62,.17],n:[0,.06,.17],k:[0,-.27,.2],g:[0,0,1],ha:sy(.46,.02,.42+.42*q),fu:sy(.3,1.02,-.5),kn:[0,.2,1],eb:[1,0,-1],x});
const bank=(c1,c2,sch)=>[b(1.18,.32,.42,.64,1.6,.16,c1),b(1.4,.45,0,.2,.14,.42,c2),b(1.4,1.62,0,.2,.14,.42,c2),b(1.1,1.62,0,.8,.14,.08,c2),b(.86,.3,0,.12,.16,1.3,c2),b(2.02,.3,0,.12,.16,1.3,c2),lang(0,.38,1.36,3,{m:1},sch)];
D('bank','Bankdrückbank','kraft',3,2,45,bank(PO,RA),{f:'111010',u:{x:1.5,y:.62,z:.58,p:t=>liege(welle(t*V))},mv:t=>[0,.26,-.36+.42*welle(t*V)]});
D('schraeg','Schrägbank','kraft',3,2,50,[pol(1.5,.32,.35,1.15,1,.5,PO),b(1.2,.95,.42,.6,.6,.14,PO),b(1.4,.5,0,.2,.8,.4,RA),b(.86,.16,0,.12,.14,1.62,RA),b(2.02,.16,0,.12,.14,1.62,RA),lang(0,.23,1.68,3,{m:1})],{f:'111010',u:{x:1.5,y:1.1,p:t=>{const q=welle(t*V);return{h:[0,0,.7],n:[0,-.5,1.12],k:[0,-.72,1.4],g:[0,.7,.7],ha:sy(.46,-.2+.0*q,1.35+.45*q),fu:sy(.28,.6,.05),eb:[1,0,-1]}}},mv:t=>[0,.67,-.33+.45*welle(t*V)]});
D('flach','Flachbank','kraft',1,2,12,[b(.18,.2,.4,.64,1.6,.16,BL),b(.4,.35,0,.2,.14,.4,RA),b(.4,1.5,0,.2,.14,.4,RA),b(.15,1.5,0,.7,.14,.08,RA)],{u:{x:.5,y:.6,z:.56,p:t=>{const q=welle(t*V),h=.42+.42*q;return liege(q,F(kurz(-.46,.02,h),kurz(.46,.02,h)))}}});
D('kh','Kurzhantelablage','kraft',3,1,25,[b(.05,.1,0,.1,.7,1.05,RA),b(2.85,.1,0,.1,.7,1.05,RA),b(.1,.1,.42,2.8,.35,.08,RA),b(.1,.1,.92,2.8,.3,.08,RA),b(.1,.35,.1,2.8,.4,.08,RA),[0,1,2,3,4,5].map(i=>[kurz(.38+i*.45,.25,1.1,0,[PO,BL,GE][i%3]),kurz(.38+i*.45,.3,.6),kurz(.38+i*.45,.55,.28)])],{u:{x:1.5,y:1.4,p:t=>{const q=welle(t*V),s=1-q,z=.82+.5*q,z2=.82+.5*s;return steh([[-.36,.12+.16*Math.sin(q*3),z],[.36,.12+.16*Math.sin(s*3),z2]],{eb:[0,-1,-.3],x:F(kurz(-.36,.14+.16*Math.sin(q*3),z),kurz(.36,.14+.16*Math.sin(s*3),z2))})}},vor:1});
D('kb','Kettlebells','kraft',2,1,15,[b(.05,.2,.0,1.9,.55,.12,RA),[0,1,2,3].map(i=>[ku(.33+i*.45,.47,.28,.13+.012*i,[GE,BL,PO,GR][i]),b(.26+i*.45,.44,.38,.14,.06,.12,CH)])],{vor:1,u:{x:1,y:1.45,p:t=>{const q=welle(t*3.6),y=.15+.55*q,z=.62+.75*q;return{h:[0,-.25*(1-q),.78+.17*q],n:[0,.18*(1-q),1.32+.2*q],ha:sy(.08,y,z),fu:sy(.28,0,.05),x:[ku(0,y+.06,z-.16,.14,PO)]}}}});
D('scheiben','Hantelscheiben','kraft',1,1,12,[b(.44,.1,0,.12,.8,1.2,RA),b(.15,.1,0,.7,.12,.08,RA),b(.15,.78,0,.7,.12,.08,RA),zx(.12,.32,.42,.3,.3,SW),zx(.6,.32,.42,.3,.3,SW),zx(.16,.7,.36,.26,.24,PO),zx(.6,.7,.36,.24,.24,PO),zx(.18,.5,.95,.24,.2,BL),zx(.6,.5,.95,.24,.2,BL)]);
D('curl','Curlpult','kraft',2,2,30,[pol(1,.42,1.2,.72,.85,1.12,PO),b(.9,.95,0,.2,.2,.8,RA),b(.75,.2,.42,.5,.4,.12,PO),b(.93,.35,0,.14,.14,.42,RA),b(.93,.35,0,.14,1.1,.08,RA)],{u:{x:1,y:.42,p:t=>{const q=welle(t*V),y=.85-.35*q,z=.95+.48*q;return sitz(.52,sy(.24,y,z),sy(.34,.55,.05),{n:[0,.12,1.26],eb:[0,.3,-1],x:F(zx(-.55,y,z,1.1,.04,CH),scheibe(-.5,y,z,.19,SW),scheibe(.4,y,z,.19,SW))})}}});
D('rack','Kniebeugenständer','kraft',3,2,75,[[.55,2.33].map(x=>[b(x,.12,0,.12,.12,2.5,RA),b(x,1.62,0,.12,.12,2.5,RA),b(x,.12,2.4,.12,1.6,.12,RA),b(x,.12,0,.12,1.6,.1,RA),b(x+.02,.2,.72,.08,1.5,.07,PO)]),b(.55,.12,2.4,1.9,.12,.12,RA),lang(0,.42,1.55,3,{m:1})],{u:{x:1.5,y:.95,p:t=>{const q=welle(t*2.6);return{h:[0,-.3*q,.95-.42*q],n:[0,.1*q,1.5-.36*q],ha:sy(.42,-.1+.1*q,1.52-.36*q),fu:sy(.24,0,.05),eb:[.3,-1,-1]}}},mv:t=>{const q=welle(t*2.6);return[0,.4+.08*q,.0-.36*q]}});
D('heben','Kreuzhebe-Plattform','kraft',3,2,45,[b(0,.05,0,3,1.9,.07,HO),b(0,.05,0,.75,1.9,.09,SW),b(2.25,.05,0,.75,1.9,.09,SW),lang(0,1.05,.4,3,{m:1},GR,.32)],{u:{x:1.5,y:.78,z:.07,p:t=>{const q=welle(t*2.6);return{h:[0,-.32*(1-q),.62+.33*q],n:[0,.2*(1-q),1.05+.47*q],ha:sy(.36,.27,.36+.48*q),fu:sy(.17,.08,.05)}}},mv:t=>[0,0,.03+.48*welle(t*2.6)]});
D('hip','Hip-Thrust-Bank','kraft',3,2,50,[b(1,.12,.0,1,.45,.42,RA),b(.95,.1,.42,1.1,.5,.14,PO),b(.8,1.5,0,1.4,.4,.06,RA),lang(0,1.05,.32,3,{m:1})],{u:{x:1.5,y:.5,p:t=>{const q=welle(t*V);return{h:[0,.52,.3+.3*q],n:[0,0,.7],k:[0,-.3,.88-.06*q],g:[0,.5,.8],ha:sy(.4,.52,.48+.3*q),fu:sy(.2,1.1,.05),kn:[0,.2,1]}}},mv:t=>[0,0,.2+.3*welle(t*V)]});
D('smith','Multipresse','kraft',3,2,125,[[.5,2.38].map(x=>[b(x,.3,0,.12,.12,2.6,PO),b(x,.1,0,.12,1.7,.1,RA),b(x-.03,.55,0,.06,.06,2.6,CH)]),b(.5,.3,2.5,2,.14,.14,PO),lang(0,.6,1.6,3,{m:1})],{u:{x:1.5,y:.78,p:t=>{const q=welle(t*2.8);return{h:[0,-.05*q,.95-.42*q],n:[0,-.02,1.5-.4*q],ha:sy(.42,-.14,1.52-.4*q),fu:sy(.24,.14,.05),eb:[.3,-1,-1]}}},mv:t=>[0,0,-.02-.4*welle(t*2.8)]});
D('klimm','Klimmzugstange','kraft',2,1,20,[b(.1,.42,0,.12,.14,2.75,RA),b(1.78,.42,0,.12,.14,2.75,RA),b(.05,.1,0,.22,.8,.08,RA),b(1.73,.1,0,.22,.8,.08,RA),zx(.1,.49,2.72,1.8,.045,CH)],{u:{x:1,y:.49,p:t=>{const q=welle(t*2.6);return{h:[0,.02,1.12+.42*q],n:[0,-.02,1.7+.42*q],ha:sy(.42,0,2.7),fu:sy(.1,-.2,.3+.42*q),kn:[0,1,0],eb:[1,-.2,-.5]}}}});
D('dips','Dip-Station','kraft',2,2,35,[[.5,1.4].map(x=>[b(x,.2,0,.1,1.5,.08,RA),b(x,.3,0,.1,.1,1.25,RA),zy(x+.05,.35,1.27,1.05,.05,CH)]),b(.5,.25,.6,1,.1,.1,RA),b(.72,.22,1.05,.56,.1,.55,PO)],{u:{x:1,y:.95,p:t=>{const q=welle(t*V);return{h:[0,-.05,.92+.3*q],n:[0,.1,1.48+.3*q],ha:sy(.45,.05,1.32),fu:sy(.1,-.35,.42+.3*q),eb:[.2,-1,0]}}}});
D('matte','Trainingsmatte','kraft',1,2,5,[b(.12,.08,0,.76,1.84,.05,BL)],{flach:1,u:{x:.5,y:.9,p:t=>{const q=welle(t*3.4);return{h:[0,-.2,.2+.24*q],n:[0,.36,.24+.34*q],k:[0,.66,.36+.36*q],g:[0,.5,-.85],ha:sy(.38,.38,.09),fu:sy(.12,-.98,.1),eb:[1,-.5,.4],kn:[0,0,-1]}}}});
D('bauch','Bauchbank','kraft',1,2,20,[pol(.5,.3,.25,.38,1.45,.72,PO),b(.42,.3,0,.16,.14,.35,RA),b(.42,1.35,0,.16,.14,.7,RA),zx(.12,1.6,.92,.76,.08,SW),zx(.12,1.72,.62,.76,.08,SW),b(.44,1.45,.5,.12,.1,.45,RA)],{u:{x:.5,y:1.1,p:t=>{const q=welle(t*V);return{h:[0,0,.74],n:[0,-.5+.36*q,.62+.6*q],g:[0,.2+.8*q,1-.9*q],ha:sy(.16,-.45+.6*q,.86+.42*q),fu:sy(.14,.62,.78),kn:[0,.1,1]}}}});
D('ruecken','Rückenstrecker','kraft',1,2,30,[pol(.5,.28,1,1,1.25,.8,PO),b(.42,1,0,.16,.16,.85,RA),b(.42,.25,0,.16,1.2,.08,RA),b(.42,.35,0,.16,.12,.42,RA),zx(.12,.42,.42,.76,.08,PO)],{u:{x:.5,y:1,p:t=>{const q=welle(t*2.8);return{h:[0,0,1.1],n:[0,.52,1.02+.42*q-.0],g:[0,.7,-.7+.8*q],ha:sy(.16,.62,1+.4*q),fu:sy(.14,-.55,.42),kn:[0,1,1]}}}});
/* Maschinen */
const stuhl=(x,y,c=PO,z=.45)=>[b(x-.3,y-.05,z-.06,.6,.55,.14,c),pol(x,.28,y-.14,z+.15,y-.26,z+.85,c),b(x-.07,y,0,.14,.3,z,RA),b(x-.07,y-.3,0,.14,.8,.08,RA)];
D('latzug','Latzug','geraet',2,2,70,[turm(.69,.05,2.5),b(.92,.3,2.45,.16,.9,.1,RA),b(.7,.95,.42,.6,.42,.14,PO),b(.93,1.1,0,.14,.14,.42,RA),b(.93,.3,0,.14,.95,.08,RA),b(.98,1.12,2.05,.04,.04,.42,CH),zx(.45,1.14,2.03,1.1,.045,CH,{m:1})],{u:{x:1,y:1.1,p:t=>{const q=welle(t*V);return sitz(.56,sy(.44,.1,2.08-.6*q),0,{eb:[1,-.4,-1]})}},mv:t=>[0,.06,.02-.6*welle(t*V)]});
D('kabel','Kabelzugturm','geraet',4,2,130,[turm(.05,.1,2.4),turm(3.33,.1,2.4),b(.3,.18,2.35,3.4,.14,.14,RA),b(1.2,.2,2.25,1.6,.1,.1,CH)],{f:'11110110',u:{x:2,y:1,p:t=>{const q=welle(t*V),x=.95-.8*q,y=.25+.25*q,z=1.55-.45*q;return steh(sy(x,y,z),{n:[0,.1,1.5],eb:[1,-.4,.2],fu:[[-.15,-.2,.05],[.15,.2,.05]],x:F(st([-x,y,z],[-1.55,-.75,2.1],.018,CH),st([x,y,z],[1.55,-.75,2.1],.018,CH))})}}});
D('butterfly','Butterfly','geraet',2,2,70,[turm(.69,.02,1.9),stuhl(1,.8),b(.3,.42,1.75,1.4,.1,.1,RA)],{u:{x:1,y:.95,p:t=>{const q=welle(t*V),x=.72-.58*q,y=.12+.38*q;return sitz(.5,sy(x,y,1.12),0,{eb:[1,.2,-.2],x:F([-1,1].map(s=>[b(s*x-.06,y+.06,.95,.12,.1,.5,PO),st([s*x,y+.1,1.5],[s*.6,-.45,1.78],.04,RA)]))})}}});
D('brustp','Brustpresse','geraet',2,2,70,[turm(.69,.02,1.9),stuhl(1,.8,BL),b(.3,.42,1.55,1.4,.1,.1,RA)],{u:{x:1,y:.95,p:t=>{const q=welle(t*V),y=.24+.36*q;return sitz(.5,sy(.36,y,1.08),0,{eb:[1,-.5,0],x:F([-1,1].map(s=>[zz(s*.36,y,.98,.05,.24,SW),st([s*.42,y,1.2],[s*.62,-.4,1.6],.045,RA)]))})}}});
D('schulterp','Schulterpresse','geraet',2,2,70,[turm(.69,.02,2.1),stuhl(1,.8,GR),b(.3,.42,1.95,1.4,.1,.1,RA)],{u:{x:1,y:.95,p:t=>{const q=welle(t*V),z=1.4+.42*q;return sitz(.5,sy(.42,.08,z),0,{eb:[1,0,-1],x:F([-1,1].map(s=>[zy(s*.42,0,z,.24,.05,SW),st([s*.5,0,z],[s*.6,-.45,1.98],.045,RA)]))})}}});
D('ruderz','Rudern am Kabel','geraet',1,3,60,[turm(.19,.02,1.7),b(.3,1.3,.36,.4,1.5,.12,PO),b(.42,1.45,0,.16,.14,.36,RA),b(.42,2.55,0,.16,.14,.36,RA),b(.42,.3,0,.16,2.3,.07,RA),b(.15,.85,.1,.7,.08,.45,SW)],{u:{x:.5,y:2,f:2,p:t=>{const q=welle(t*V),y=.62-.42*q;return{h:[0,0,.62],n:[0,.18-.24*q,1.18],ha:sy(.13,y,.95),fu:sy(.16,1.02,.34),kn:[0,0,1],eb:[.5,-1,-.3],x:F(zx(-.2,y,.95,.4,.045,SW),st([0,y,.95],[0,1.6,.72],.018,CH))}}}});
D('beinp','Beinpresse','geraet',2,3,100,[b(.35,.1,0,.1,2.7,.1,RA),b(1.55,.1,0,.1,2.7,.1,RA),pol(1,.36,.2,1.0,.62,.42,PO),b(.66,.6,.3,.68,.5,.14,PO),[.4,1.52].map(x=>st([x+.04,.9,.15],[x+.04,2.7,1.6],.055,CH)),b(.36,2.62,0,.12,.12,1.55,RA),b(1.52,2.62,0,.12,.12,1.55,RA),pol(1,.55,1.75,1.35,2.1,.92,SW,{m:1}),[[.12,.28],[1.62,.28]].map(([x,w])=>zx(x,2.02,1.22,w,.28,GR,{m:1}))],{u:{x:1,y:.85,p:t=>{const q=welle(t*V);return{h:[0,0,.56],n:[0,-.44,.94],k:[0,-.6,1.26],g:[0,.8,.5],ha:sy(.42,.05,.5),fu:sy(.22,.66+.24*q,.98+.2*q),kn:[0,-.2,1]}}},mv:t=>[0,-.3+.25*welle(t*V),-.24+.2*welle(t*V)]});
D('hack','Hackenschmidt','geraet',2,3,105,[b(.35,.1,0,.1,2.6,.1,RA),b(1.55,.1,0,.1,2.6,.1,RA),[.4,1.52].map(x=>st([x+.04,.3,2.1],[x+.04,2.2,.2],.055,CH)),b(.36,.2,0,.12,.12,2.1,RA),b(1.52,.2,0,.12,.12,2.1,RA),b(.55,1.95,.1,.9,.6,.12,SW),pol(1,.34,.62,1.85,1.32,1.12,PO,{m:1}),[.12,1.62].map(x=>zx(x,.75,1.7,.28,.27,SW,{m:1}))],{u:{x:1,y:1.55,p:t=>{const q=welle(t*2.8);return{h:[0,.0+.18*q-.08,1.06-.28*q],n:[0,-.42+.2*q-.02,1.5-.28*q],ha:sy(.34,-.25+.2*q,1.62-.28*q),fu:sy(.2,.62,.27),kn:[0,1,.6],eb:[1,0,-1]}}},mv:t=>{const q=welle(t*2.8);return[0,.22*q-.02,-.26*q]}});
D('beinstr','Beinstrecker','geraet',2,2,60,[turm(1.36,.05,1.5),stuhl(.75,.6),b(.72,1.05,.3,.06,.1,.3,RA)],{u:{x:.75,y:.75,p:t=>{const q=welle(t*V),y=.62+.3*q,z=.16+.42*q;return sitz(.5,sy(.32,.05,.55),sy(.16,y,z),{kn:[0,1,1],x:[zx(-.3,y+.1,z+.16,.6,.08,PO)]})}}});
D('beinb','Beinbeuger','geraet',2,2,60,[turm(1.36,.05,1.5),b(.42,.2,.5,.6,1.35,.15,BL),b(.65,.35,0,.14,.14,.5,RA),b(.65,1.3,0,.14,.14,.5,RA),b(.4,1.3,0,.64,.14,.08,RA)],{u:{x:.72,y:.95,p:t=>{const q=welle(t*V),y=-.9+.42*q,z=.78+.52*q;return{h:[0,-.02,.8],n:[0,.5,.8],k:[0,.8,.92],g:[0,.8,-.4],ha:sy(.3,.5,.52),fu:sy(.13,y,z),kn:[0,-.2,-1],fr:[0,-.4,0],x:[zx(-.26,y+.05,z+.13,.52,.08,PO)]}}}});
D('waden','Wadenmaschine','geraet',1,2,45,[turm(.19,.02,2),b(.15,.85,0,.7,.4,.18,SW),b(.2,.36,1.72,.1,.75,.1,RA),b(.7,.36,1.72,.1,.75,.1,RA)],{u:{x:.5,y:1,z:.16,p:t=>{const q=welle(t*3.6)*.14;return{h:[0,0,.97+q],n:[0,0,1.54+q],ha:sy(.34,.18,1.5+q),fu:sy(.13,0,.05+q),eb:[.3,-.3,-1],x:F([-1,1].map(s=>b(s*.27-.1,-.18,1.5+q,.2,.42,.12,PO)))}}}});
/* Ausdauer */
const schirm=(x,y,z,w=.5)=>b(x-w/2,y,z,w,.1,.34,(u,v)=>v<.05||v>.29||u<.05||u>w-.05?SW:v<.12+.12*Math.abs(Math.sin(u*14))?0x39d98a:0x17324a,{l:1});
D('laufband','Laufband','cardio',1,2,55,[b(.08,.05,0,.84,1.9,.18,SW),b(.2,.1,.17,.6,1.6,.04,(u,v)=>v*8%2<1?0x3d424e:0x484e5b),b(.06,1.62,.1,.08,.1,1.15,RA),b(.86,1.62,.1,.08,.1,1.15,RA),b(.06,1.0,.98,.08,.7,.07,RA),b(.86,1.0,.98,.08,.7,.07,RA),b(.12,1.6,1.12,.76,.16,.26,SW),b(.2,1.5,1.36,.6,.2,.05,0x39d98a,{l:1})],{u:{x:.5,y:.75,z:.2,p:POSE.lauf}});
const strample=(z,y,r,t)=>[0,Math.PI].map((o,i)=>[(i?1:-1)*.14,y+r*Math.cos(-t+o),z+r*Math.sin(-t+o)]);
D('rad','Fahrrad','cardio',1,2,35,[b(.3,.2,0,.4,.14,.1,SW),b(.3,1.6,0,.4,.14,.1,SW),b(.45,.3,.05,.1,1.4,.08,RA),zx(.4,1.35,.42,.2,.36,PO),zx(.38,1.35,.42,.24,.12,CH),b(.45,.55,.1,.1,.1,.85,RA),ei(.5,.6,.98,.17,.24,.07,SW),st([.5,.7,.35],[.5,1.35,.42],.06,RA),b(.45,1.25,.4,.1,.1,.85,RA),zx(.2,1.35,1.25,.6,.045,SW),b(.32,1.36,1.3,.36,.08,.2,0x39d98a,{l:1})],{u:{x:.5,y:.62,p:t=>({h:[0,0,1.12],n:[0,.22,1.62],ha:sy(.24,.72,1.28),fu:strample(.42,.26,.18,t*8),kn:[0,1,.6],eb:[.4,-.3,-1]})}});
D('ruder','Rudergerät','cardio',1,3,50,[zx(.3,2.55,.42,.4,.36,SW),zx(.27,2.55,.42,.46,.12,PO),b(.44,.15,.28,.12,2.2,.09,CH),b(.25,.15,0,.5,.12,.3,RA),b(.25,2.3,0,.5,.12,.3,RA),b(.18,1.85,.2,.64,.1,.36,SW),b(.36,2.2,.95,.28,.08,.24,0x39d98a,{l:1}),b(.47,2.3,.7,.06,.06,.3,RA)],{u:{x:.5,y:1.1,p:t=>{const q=welle(t*2.8),hy=.28-.72*q;return{h:[0,hy,.55],n:[0,hy+.28-.46*q,1.08],ha:sy(.16,q<.5?.78-.5*q:.53-(q-.5)*1.4,.84),fu:sy(.16,.72,.34),kn:[0,0,1],eb:[.5,-1,-.4],x:F(b(-.2,hy-.18,.37,.4,.36,.08,SW),zx(-.24,q<.5?.78-.5*q:.53-(q-.5)*1.4,.84,.48,.04,SW))}}}});
D('ski','Ski-Ergometer','cardio',1,1,45,[b(.2,.1,0,.6,.7,.08,SW),b(.42,.12,0,.16,.14,2.4,RA),{t:'c',a:1,b:[.2,.1,2.02,.8,.32,2.62],c:SW},b(.32,.28,1.5,.36,.06,.26,0x39d98a,{l:1})],{vor:1,u:{x:.5,y:1.25,f:2,p:t=>{const q=welle(t*3.6);return{h:[0,-.14*q,.95-.12*q],n:[0,.3*q,1.52-.22*q],ha:sy(.24,.4-.3*q,2-1.2*q),fu:sy(.16,0,.05),eb:[.5,-.4,-.4],x:F([-.24,.24].map(x=>st([x,.4-.3*q,2-1.2*q],[x*.6,.95,2.3],.015,CH)))}}}});
D('cross','Crosstrainer','cardio',1,2,60,[b(.12,.1,0,.76,1.8,.1,SW),zx(.32,1.6,.5,.36,.4,SW),zx(.29,1.6,.5,.42,.13,BL),b(.44,1.45,.4,.12,.12,1.15,RA),b(.3,1.45,1.5,.4,.08,.26,0x39d98a,{l:1})],{u:{x:.5,y:.75,p:t=>{const f=strample(.32,0,.2,t*6),a=.2*Math.cos(t*6);return{h:[0,0,1.12],n:[0,.06,1.68],ha:[[-.32,.34-a,1.4],[.32,.34+a,1.4]],fu:f,x:F([0,1].map(i=>{const s=i?1:-1;return[b(f[i][0]-.1,f[i][1]-.2,f[i][2]-.09,.2,.5,.06,RA),st([s*.32,.34+s*a,1.45],[s*.32,.6,.35],.035,CH)]}))}}}});
D('stufen','Treppensteiger','cardio',1,2,90,[[0,1,2,3].map(i=>b(.12,.95-i*.28+.1,0,.76,.3,.2+(3-i)*0+i*.2,i%2?0x3d424e:0x4a505d)),b(.04,.1,0,.08,1.5,.35,RA),b(.88,.1,0,.08,1.5,.35,RA),b(.04,.12,0,.08,.1,2,RA),b(.88,.12,0,.08,.1,2,RA),st([.08,.2,1.9],[.08,1.4,1.2],.04,CH),st([.92,.2,1.9],[.92,1.4,1.2],.04,CH),schirm(.5,.12,1.75,.7)],{u:{x:.5,y:.62,f:2,z:.4,p:t=>{const s=Math.sin(t*5);return{h:[0,0,.92],n:[0,.1,1.48],ha:sy(.4,.2,1.05),fu:[[-.14,.1+.12*s,.14+.14*s],[.14,.1-.12*s,.14-.14*s]]}}}});
D('airbike','Air Bike','cardio',1,2,50,[b(.2,.2,0,.6,.12,.1,SW),b(.2,1.65,0,.6,.12,.1,SW),b(.45,.3,.05,.1,1.4,.08,RA),zx(.36,1.4,.62,.28,.5,0x7d8696),zx(.33,1.4,.62,.34,.16,GE),b(.45,.45,.1,.1,.1,.85,RA),ei(.5,.5,.98,.18,.22,.07,SW)],{u:{x:.5,y:.52,p:t=>{const a=.18*Math.sin(t*8);return{h:[0,0,1.12],n:[0,.16,1.66],ha:[[-.32,.5+a,1.42],[.32,.5-a,1.42]],fu:strample(.45,.32,.16,t*8),kn:[0,1,.6],x:F([-1,1].map(s=>st([s*.32,.5-s*a,1.5],[s*.24,.8,.6],.035,CH)))}}}});
D('box','Boxsack','cardio',1,1,30,[b(.44,.04,0,.12,.12,2.7,RA),b(.15,.04,0,.7,.5,.08,RA),b(.44,.04,2.6,.12,.62,.1,RA),b(.48,.5,2.1,.04,.04,.5,CH),zz(.5,.52,.85,.24,1.25,PO,{m:1}),zz(.5,.52,1.7,.25,.12,WE,{m:1})],{vor:1,u:{x:.5,y:1.42,f:2,p:t=>{const s=Math.sin(t*8),r=Math.max(0,s),l=Math.max(0,-s),R=0xd3202f;const ha=[[-.16,.28+.4*l,1.42],[.16,.28+.4*r,1.42]];return{h:[0,0,.92],n:[0,.06,1.48],ha,fu:[[-.16,.18,.05],[.16,-.2,.05]],x:ha.map(p=>ku(...p,.13,R))}}},mv:t=>[.03*Math.sin(t*8),-.06*Math.abs(Math.sin(t*8)),0]});
D('seile','Battle Ropes','cardio',1,3,20,[b(.3,.05,0,.4,.3,.35,RA)],{u:{x:.5,y:2.5,f:2,p:t=>{const o=[],s=Math.sin(t*9),ha=[[-.26,.38,.95+.22*s],[.26,.38,.95-.22*s]];for(const q of[-1,1])for(let i=0;i<=26;i++){const f=i/26,h=.95+q*-.22*s;o.push(ku(q*(.26-.14*f),.38+1.75*f,Math.max(.06,(h-.1)*(1-f)**2+.1+.16*(1-f)*Math.sin(t*9-f*9+(q>0?Math.PI:0))),.05,SW))}return{h:[0,-.16,.76],n:[0,.06,1.3],ha,fu:sy(.26,0,.05),x:o}}},stand:[[-.12,0],[.12,0]].flatMap(([d])=>st([.5+d,.3,.08],[.5+d*2,2.2,.06],.05,SW))});
D('sprung','Sprungkiste','cardio',1,1,10,[b(.12,.12,0,.76,.76,.6,HO),b(.3,.3,.6,.4,.4,.02,mische(HO,SW,.3))],{u:{x:.5,y:.5,p:t=>{const p=(t*.9)%2,q=p<1?0:Math.sin((p-1)*Math.PI),k=p<1&&p>.75?(p-.75)*4:0;return{h:[0,0,1.56-.2*k+.35*q],n:[0,.1*k,2.12-.2*k+.35*q],ha:sy(.4,.1+.2*q,1.45+.7*q),fu:sy(.16,0,.66+.35*q)}}}});
D('ball','Gymnastikball','cardio',1,1,8,[ku(.5,.5,.4,.4,0x7a3fd0)],{u:{x:.5,y:.5,p:t=>{const q=Math.abs(Math.sin(t*3));return sitz(.74+.1*q,sy(.34,.2,1.02+.1*q),sy(.24,.5,.05))}}});
D('reifen','Traktorreifen','cardio',2,2,25,[{t:'c',a:2,b:[.1,.1,0,1.9,1.9,.42],c:SW},{t:'c',a:2,b:[.5,.5,.3,1.5,1.5,.43],c:0x4a505d},Array.from({length:12},(_,i)=>{const a=i/12*2*Math.PI;return b(.93+Math.cos(a)*.86,.93+Math.sin(a)*.86,.04,.14,.14,.34,0x444a57)})],{vor:1,u:{x:1,y:2.4,f:2,p:t=>{const q=welle(t*3),z=.55+1.35*q,y=.35+.0*q-.25*Math.sin(q*3);return{h:[0,-.12*(1-q),.78+.17*q],n:[0,.16*(1-q),1.3+.22*q],ha:sy(.07,y,z),fu:sy(.24,0,.05),x:F(st([0,y-.15,z-.1],[0,y+.35,z+.12],.03,HO),b(-.13,y+.3,z+.02,.26,.16,.2,CH))}}}});
D('ring','Boxring','cardio',4,4,355,[b(.05,.05,0,3.9,3.9,.4,(u,v)=>v>.32?WE:BL),b(.25,.25,.4,3.5,3.5,.02,0xdfe3ea),[[.15,.15,PO],[3.7,.15,WE],[.15,3.7,WE],[3.7,3.7,BL]].map(([x,y,c])=>b(x,y,.4,.15,.15,1.2,c)),[.75,1.1,1.45].map((z,i)=>{const c=[BL,WE,PO][i];return[zx(.2,.22,z,3.6,.03,c),zx(.2,3.78,z,3.6,.03,c),zy(.22,.2,z,3.6,.03,c),zy(3.78,.2,z,3.6,.03,c)]})],{u:{x:2,y:2,z:.42,p:t=>{const s=Math.sin(t*7),h=.04*Math.abs(Math.sin(t*5)),x=.5*Math.sin(t*.9),ha=[[-.16+x,.28+.38*Math.max(0,-s),1.42+h],[.16+x,.28+.38*Math.max(0,s),1.42+h]];return{h:[x,0,.92+h],n:[x,.06,1.48+h],ha,fu:[[-.18+x,.18,.05+h],[.18+x,-.2,.05+h]],x:ha.map(p=>ku(...p,.13,PO))}}}});
D('sprossen','Sprossenwand','kraft',2,1,30,[b(.05,.05,0,.12,.2,2.7,HO),b(1.83,.05,0,.12,.2,2.7,HO),Array.from({length:11},(_,i)=>zx(.1,.2,.25+i*.23,1.8,.04,0xd9a566))],{u:{x:1,y:.42,p:t=>{const q=welle(t*2.8);return{h:[0,.05,1.28],n:[0,.02,1.86],ha:sy(.36,-.1,2.5),fu:sy(.1,.12+.72*q,.42+.86*q),kn:[0,1,.2],eb:[1,0,0]}}}});
/* Einrichtung */
const shake=(x,y,z,c=0xf3a6c0)=>[zz(x,y,z,.075,.2,c),zz(x,y,z+.2,.08,.04,SW)];
D('bar','Proteinbar','deko',4,2,70,[b(.05,.75,0,3.9,.5,1.05,(u,v)=>Math.floor(u*4)%2?0x8a5a30:0x9a6738),b(0,.65,1.05,4,.7,.1,0x2f333d),b(.1,.05,0,3.8,.3,1.15,0x6d4526),b(.1,.02,1.15,.1,.3,1.3,0x6d4526),b(3.8,.02,1.15,.1,.3,1.3,0x6d4526),b(.1,.02,1.65,3.8,.3,.06,0x6d4526),b(.1,.02,2.38,3.8,.3,.07,0x6d4526),[0,1,2,3,4,5,6].map(i=>zz(.45+i*.5,.17,1.71,.14,.36,[PO,BL,GE,GR,WE,0x7a3fd0,0xf07a13][i])),[0,1,2,3,4,5].map(i=>shake(.6+i*.55,.17,1.15,[0xf3a6c0,0x8a5a3a,0xf4e3b2][i%3])),shake(1.35,1,1.15,0x8a5a3a),shake(2.9,.95,1.15),[.5,1.5,2.5,3.5].map(x=>[zz(x,1.65,0,.2,.05,CH),zz(x,1.65,.05,.04,.62,CH),zz(x,1.65,.67,.22,.1,PO)])],{u:{x:1.5,y:1.65,f:2,p:t=>{const q=Math.max(0,Math.sin(t*1.4));return sitz(.77,[[-.3,.4,1.25],[.2,.3-.05*q,1.32+.34*q]],sy(.14,.32,.42),{x:shake(.2,.38-.08*q,1.3+.36*q)})}},trink:1});
D('hocker','Hocker','deko',1,1,6,[zz(.5,.5,0,.22,.05,CH),zz(.5,.5,.05,.04,.5,CH),zz(.5,.5,.55,.25,.1,PO)],{u:{x:.5,y:.5,p:t=>sitz(.63,sy(.28,.3,.86))}});
D('pflanze','Pflanze','deko',1,1,6,[zz(.5,.5,0,.2,.35,0xb5603a),[[0,0,.75,.26],[.18,.1,.6,.2],[-.18,.05,.62,.2],[0,-.18,.62,.18],[.05,.05,1,.17]].map(([x,y,z,r],i)=>ku(.5+x,.5+y,z,r,i%2?GR:0x3fa862))]);
D('palme','Palme','deko',1,1,15,[zz(.5,.5,0,.24,.4,WE),st([.5,.5,.4],[.56,.5,1.7],.06,0x8a6238),[0,1,2,3,4,5,6].map(i=>{const a=i/7*2*Math.PI,x=.56+Math.cos(a)*.5,y=.5+Math.sin(a)*.5;return[st([.56,.5,1.72],[x*.6+.56*.4,y*.6+.5*.4,1.92],.07,0x3fa862),st([x*.6+.56*.4,y*.6+.5*.4,1.92],[x,y,1.6],.06,GR)]})]);
D('wasser','Wasserspender','deko',1,1,15,[b(.25,.2,0,.5,.45,1.0,WE),b(.32,.62,.55,.36,.05,.25,0x8b93a3),zz(.5,.42,1.0,.2,.5,0x7cc4f2),zz(.5,.42,1.5,.1,.05,0x7cc4f2)]);
D('umkleide','Holzbank','deko',2,1,10,[b(.1,.25,.4,1.8,.5,.09,HO),b(.25,.3,0,.12,.4,.4,SW),b(1.63,.3,0,.12,.4,.4,SW)],{u:{x:1,y:.5,p:t=>sitz(.49,sy(.28,.32,.72))}});
D('spind','Spinde','deko',2,1,20,[0,1,2,3].map(i=>b(.04+i*.48,.08,0,.47,.6,1.95,(u,v)=>u<.04||u>.43||v<.05||v>1.9?0x22252d:v>1.5&&v<1.75&&Math.floor(v*20)%2?0x22252d:u>.34&&u<.4&&v>.9&&v<1.05?WE:i%2?0xd3202f:0x3a4d86)));
D('sofa','Sofa','deko',2,1,25,[b(.05,.1,.12,1.9,.8,.32,0x3a4d86),b(.05,.05,.12,1.9,.25,.85,0x3a4d86),b(.02,.1,.12,.2,.82,.5,0x32436f),b(1.78,.1,.12,.2,.82,.5,0x32436f),b(1.3,.32,.44,.4,.12,.32,GE)],{u:{x:.85,y:.5,p:t=>sitz(.44,sy(.34,.25,.66))}});
D('kuehl','Getränkekühlschrank','deko',1,1,30,[b(.1,.08,0,.8,.7,1.95,PO),b(.17,.76,.25,.66,.04,1.4,(u,v)=>v%.35<.05?WE:Math.floor(u*10)%2?[0x39a9e0,GE,0x7fd36b,WE][Math.floor(v/.35)%4]:0x1c2a3a,{l:1})]);
D('automat','Snackautomat','deko',1,1,50,[b(.06,.08,0,.88,.75,2.05,0x2b3d78),b(.12,.81,.6,.55,.04,1.25,(u,v)=>v%.3<.04?WE:Math.floor(u*9)%2?[PO,GE,GR,0xf07a13][(Math.floor(v/.3)+Math.floor(u*5))%4]:0x1c2233,{l:1}),b(.72,.81,1.1,.16,.04,.4,0x39d98a,{l:1}),b(.14,.81,.15,.7,.04,.25,SW)]);
D('luft','Ventilator','deko',1,1,12,[zz(.5,.45,0,.26,.07,SW),zz(.5,.45,.07,.04,1.3,CH),{t:'c',a:1,b:[.16,.4,1.12,.84,.55,1.8],c:0x8b93a3},b(.22,.53,1.42,.56,.05,.09,WE),b(.455,.53,1.18,.09,.05,.56,WE)]);
D('musik','Musikanlage','deko',2,1,45,[[.05,1.45].map(x=>[b(x,.15,0,.5,.55,1.6,SW),{t:'c',a:1,b:[x+.07,.66,.95,x+.43,.72,1.31],c:0x8b93a3},{t:'c',a:1,b:[x+.04,.66,.2,x+.46,.72,.62],c:0x8b93a3}]),b(.6,.15,0,.8,.5,.75,HO),b(.65,.2,.75,.7,.35,.2,SW),b(.7,.54,.79,.6,.03,.1,(u)=>Math.floor(u*16)%2?0x39d98a:0x17324a,{l:1})]);
D('dj','DJ-Pult','deko',2,1,155,[b(.05,.25,0,1.9,.55,1,(u,v)=>(Math.floor(u*8)+Math.floor(v*8))%2?0x7a3fd0:0xcf2579,{l:1}),b(0,.2,1,2,.65,.08,SW),zz(.45,.5,1.08,.24,.04,0x8b93a3),zz(1.55,.5,1.08,.24,.04,0x8b93a3),b(.85,.4,1.08,.3,.25,.08,GE)],{u:{x:1,y:-.02,p:t=>{const s=Math.sin(t*6);return steh([[-.45,.42,1.18],[.5,.2,1.9+.15*s]],{h:[0,0,.95+.04*s],n:[0,.03,1.52+.04*s]})}}});
D('vitrine','Pokalvitrine','deko',2,1,90,[b(.05,.08,0,1.9,.6,.4,0x6d4526),b(.05,.08,.4,1.9,.1,1.5,0x4a2f1a),b(.05,.08,1.85,1.9,.6,.08,0x6d4526),b(.05,.08,1.1,1.9,.5,.05,CH),[.4,1,1.6].map((x,i)=>[[.42,1.17].map((z,j)=>{const c=[GE,0xc3cad6,0xc77b3f][(i+j)%3];return[zz(x,.38,z,.1,.05,SW),zz(x,.38,z+.05,.03,.12,c),zz(x,.38,z+.17,.12,.18,c)]})])]);
D('tepp','Teppich','deko',3,2,18,[b(.05,.05,0,2.9,1.9,.03,(u,v)=>{const x=Math.min(u,2.9-u),y=Math.min(v,1.9-v),m=Math.min(x,y);return m<.12?GE:m<.25?0x8d1620:(Math.floor(u*3)+Math.floor(v*3))%2?0xb5202c:0xa51b27})],{flach:1,teppich:1});
D('sauna','Sauna','deko',3,3,385,[b(.05,.05,0,2.9,.12,2.3,0xc48d54),b(.05,.05,0,.12,2.9,2.3,0xc48d54),b(.05,.05,2.3,2.9,1.5,.12,0xa87340),b(.17,.17,0,2.7,1.5,.1,0xa87340),b(.17,.17,.1,2.7,1,.5,HO),b(.17,.17,.6,2.7,.5,.45,HO),b(2.2,1.9,0,.6,.6,.7,SW),[0,1,2,3,4].map(i=>ku(2.34+i*.09,2.1+(i%2)*.2,.75,.1,0x8b6a60)),b(.05,2.5,0,.12,.45,2.3,0xa87340)],{u:{x:1.2,y:.75,p:t=>sitz(.6,sy(.28,.3,.84),sy(.2,.6,.15),{x:[0,1,2].map(i=>{const p=(t*.35+i/3)%1;return ku(1.2+.1*Math.sin(t+i),1.5,.9+p*1.2,.1*(1-p)+.03,WE)})})}});
D('pool','Whirlpool','deko',3,3,485,[b(.05,.05,0,2.9,2.9,.62,(u,v)=>Math.floor(u*4)%2?0x8a5a30:0x9a6738),{t:'c',a:2,b:[.22,.22,.3,2.78,2.78,.66],c:WE},{t:'c',a:2,b:[.4,.4,.3,2.6,2.6,.67],c:0x4bb6e8,l:1}],{u:{x:1.5,y:1.1,p:t=>({h:[0,0,.35],n:[0,-.1,.78],ha:sy(.85,-.15,.8),fu:sy(.2,.5,.2),eb:[0,-1,0],x:[0,1,2,3,4,5,6,7].map(i=>{const p=(t*1.2+i*.37)%1;return ku(Math.cos(i*2.4)*.75,.45+Math.sin(i*2.4)*.65,.66+.05*Math.sin(p*3.1),.09*Math.sin(p*3.1)+.01,WE)})})}});
D('hund','Gym-Hund','deko',1,1,165,[],{tier:1,t:[]});
D('goldbank','Goldene Bankdrückbank','deko',3,2,765,bank(0xfff1b8,0xf2b632,0xe0a020),{f:'111010',u:{x:1.5,y:.62,z:.58,p:t=>liege(welle(t*V))},mv:t=>[0,.26,-.36+.42*welle(t*V)]});
D('statue','Goldene Statue','deko',1,1,1275,[b(.1,.1,0,.8,.8,.35,WE),b(.18,.18,.35,.64,.64,.12,SW),figur(steh([[-.52,.1,1.86],[.52,.1,1.86]],{eb:[0,0,-.3]}),{skin:GE,hair:0xd99a1c,shirt:0xe8a820,pants:0xd99a1c,shoe:GE,M:1,F:0,top:0,hose:0,hs:0}).map(p=>({...p,c:p.c===0x15171c?0xa87010:p.c,b:p.b.map((v,i)=>v*.85+(i%3===2?.47:.5))}))]);
/* An der Wand */
D('fenster','Fenster','wand',3,0,15,[b(0,0,1,3,.06,1.5,fenster(3,1.5),{l:1})],{wand:1});
D('spiegel','Spiegel','wand',3,0,20,[b(0,0,.35,3,.05,2.1,CH),b(.06,.02,.41,2.88,.05,1.98,0xb9cbd8,{s:1})],{wand:1,sp:1,u:{p:POSE.pose}});
D('spiegel5','Spiegelwand','wand',5,0,50,[b(0,0,.15,5,.05,2.6,GE),b(.06,.02,.21,4.88,.05,2.48,0xb9cbd8,{s:1})],{wand:1,sp:1,u:{p:POSE.pose}});
D('uhr','Wanduhr','wand',1,0,8,[{t:'c',a:1,b:[.18,0,1.7,.82,.08,2.34],c:SW},{t:'c',a:1,b:[.24,0,1.76,.76,.1,2.28],c:WE},b(.48,.1,2,.05,.02,.2,SW),b(.48,.1,2,.17,.02,.05,PO)],{wand:1});
D('poster1','Poster Kein Schmerz','wand',2,0,6,[b(.1,0,1.2,1.8,.04,1.2,tafel(1.8,1.2,['NO','PAIN'],WE,0xb01522,WE),{l:1})],{wand:1});
D('poster2','Poster Pump','wand',2,0,6,[b(.1,0,1.2,1.8,.04,1.2,tafel(1.8,1.2,['PUMP','IT'],0x15171c,0xffc933,0x15171c),{l:1})],{wand:1});
D('neon','Neonschild Gym','wand',2,0,35,[b(.05,0,1.4,1.9,.05,.85,tafel(1.9,.85,['GYM'],0xff5fa2,0x2a1636,0x54d6ff),{l:1})],{wand:1});
D('neon2','Neonschild Beast Mode','wand',3,0,55,[b(.1,0,1.2,2.8,.05,1.35,tafel(2.8,1.35,['BEAST','MODE'],0x6dff9a,0x10261c,0x6dff9a),{l:1})],{wand:1});
D('tv','Fernseher','wand',2,0,30,[b(.1,0,1.45,1.8,.1,1.05,(u,v)=>u<.07||u>1.73||v<.07||v>.98?0x15171c:v<.35?0x2e8b4f:(u-.9)**2+(v-.55)**2<.03?WE:v<.42?WE:0x4aa3e0,{l:1})],{wand:1});
D('korb','Basketballkorb','wand',2,0,45,[b(.3,0,1.6,1.4,.08,1,(u,v)=>u<.07||u>1.33||v<.07||v>.93?PO:u>.45&&u<.95&&v>.15&&v<.55&&!(u>.52&&u<.88&&v>.22&&v<.48)?PO:WE),Array.from({length:12},(_,i)=>{const a=i/12*2*Math.PI;return ku(1+Math.cos(a)*.24,.36+Math.sin(a)*.24,1.78,.04,0xf07a13)}),Array.from({length:8},(_,i)=>{const a=i/8*2*Math.PI;return st([1+Math.cos(a)*.23,.36+Math.sin(a)*.23,1.74],[1+Math.cos(a)*.13,.36+Math.sin(a)*.13,1.42],.015,WE)})],{wand:1});
D('flagge','Vereinsfahne','wand',1,0,10,[b(.1,0,1.1,.8,.04,1.35,(u,v)=>v<.25-Math.abs(u-.4)*.6?-1:Math.abs(u-.4)<.1?WE:v>1.27?GE:BL)],{wand:1});
D('regal','Medaillen','wand',2,0,18,[b(.1,0,2.2,1.8,.12,.1,HO),[.35,.75,1.15,1.55].map((x,i)=>[b(x-.03,.05,1.75,.06,.03,.45,[BL,PO,GR,BL][i]),{t:'c',a:1,b:[x-.11,.04,1.55,x+.11,.09,1.77],c:[GE,CH,0xc77b3f,GE][i]}])],{wand:1});
const KAT=Object.fromEntries(T.map(x=>[x.k,x]));
/* Hund: läuft frei herum */
const hund=(t,geht)=>{const s=geht?Math.sin(t*12):0,c=0xc98f3c,d=0x8a5a30,w=.08*Math.sin(t*14);return[ei(0,0,.34,.13,.27,.13,c),ku(0,.3,.52,.15,c),ei(0,.44,.47,.07,.09,.06,d),ku(0,.52,.49,.03,SW),...[-1,1].flatMap(q=>[ei(q*.13,.27,.56,.04,.07,.1,d),ku(q*.06,.42,.56,.025,SW),...st([q*.08,.17,.26],[q*.08,.17+.1*s*q,.05],.04,c),...st([q*.08,-.17,.26],[q*.08,-.17-.1*s*q,.05],.04,c)]),...st([0,-.25,.4],[w,-.4,.58],.035,c),b(-.12,.17,.36,.24,.06,.06,PO)]};
/* Die Giraffe aus dem Logo steht hinter der Proteinbar: schütteln, eingießen, Muskeln zeigen */
const giraffe=(t,r=0)=>{const G=0xf7bf2e,D=0xa34c17,O=0x8f4d12,M=0x7a3413,H=0xffd04a,X=2.12,Y=.5,Z=.14,o=[];t%=13;
 const w=t<6?0:t<9.5?1:2,k=w===0?Math.sin(t*16):0,q=w===2?.03*Math.sin(t*6):0,nk=w===1?.07:0,P=(x,y,z)=>[X+x,Y+y,Z+z],e=(x,y,z,a,b,c,f)=>o.push(ei(X+x,Y+y,Z+z,a,b,c,f));
 e(0,0,1.02,.27,.15,.3,G);e(0,0,1.32,.29,.16,.3,G);e(0,-.02,1.62,.41,.17,.21,G);
 /* Sixpack und Brust Punkt für Punkt, 1 Punkt = 1/16 Feld breit und 1/20 hoch */
 o.push(b(X-.22,Y+.1,Z+.86,.4375,.1,.65,(u,v,s)=>{if(s!==1-r)return G;const x=Math.floor(u*16),y=Math.floor(v*20);return x===3||y%4===0?O:y%4===3?0xffe07a:H}));
 o.push(b(X-.28,Y+.08,Z+1.51,.5625,.13,.25,(u,v,s)=>{if(s!==1-r)return G;const x=Math.floor(u*16),y=Math.floor(v*20);return x===4||y===0?O:y>2?0xffe07a:H}));
 e(.31,.06,1.36,.06,.1,.09,D);e(-.3,.06,1.2,.05,.1,.09,D);
 const hv=o.length,kopf=P(0,.1+nk,2.4-nk);o.push(...st(P(0,-.02,1.72),kopf,.14,G),...st(P(0,-.14,1.75),[kopf[0],kopf[1]-.17,kopf[2]+.08],.07,M));
 e(.09,.08,1.95,.07,.08,.08,D);e(-.08,.1,2.12,.07,.07,.07,D);
 const K=(x,y,z,a,b,c,f)=>o.push(ei(kopf[0]+x,kopf[1]+y,kopf[2]+z,a,b,c,f));
 K(0,.02,.06,.2,.22,.2,G);K(0,.25,-.04,.15,.19,.13,0xffedb8);for(const s of[-1,1]){K(s*.07,.42,0,.025,.03,.03,M);K(s*.13,.17,.13,.055,.05,.06,WE);K(s*.13,.215,.12,.035,.035,.045,0x15171c);K(s*.27,-.04,.12,.12,.05,.07,G);K(s*.28,0,.12,.07,.03,.04,M);
  o.push(...st([kopf[0]+s*.09,kopf[1]-.04,kopf[2]+.2],[kopf[0]+s*.1,kopf[1]-.05,kopf[2]+.4],.04,G));K(s*.1,-.05,.43,.075,.075,.07,M)}
 K(0,.1,.23,.07,.08,.05,D);
 for(let i=hv;i<o.length;i++)o[i].g=1;
 const ha=w===0?[P(-.44,.16,1.2),P(.52,.2,2.02+.13*k)]:w===1?[P(-.44,.16,1.2),P(.62,.36,1.72)]:[P(-.56,.08,2.1+q),P(.56,.08,2.1+q)];
 for(const i of[0,1]){const s=i?1:-1,a=P(s*.42,-.01,1.66),b=w===2?P(s*.72,.03,1.68+q):knick(a,ha[i],.36,[s,.1,-.6]),g0=o.length,m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2+(w===2?.05:0)];
  o.push(ku(...a,.16,G),...st(a,b,.11,G),...st(b,ha[i],.095,G),ei(...m,.14,.13,w===2?.17:.13,H),ku(b[0],b[1]+.05,b[2],.09,D),ku(...ha[i],.115,M));for(let j=g0;j<o.length;j++)o[j].g=2+i}
 const be=(x,y,z)=>[zz(X+x,Y+y,z,.1,.27,0xdfe6f2),zz(X+x,Y+y,z+.25,.11,.07,PO)];
 if(w===0)o.push(...be(.52,.3,Z+1.93+.13*k));
 else if(w===1){const v=Math.min(1,Math.max(0,(t-6.6)/2.2));o.push(...st(P(.66,.44,1.74),P(.44,.48,1.84),.09,0xdfe6f2),...st(P(.44,.48,1.84),P(.38,.48,1.8),.1,PO));if(v>0&&v<1)o.push(...st(P(.34,.48,1.76),P(.34,.48,1.1),.03,0xf3a6c0));o.push(zz(X+.34,Y+.48,1.15,.1,.06+.24*v,0xf3a6c0))}
 else o.push(zz(X+.34,Y+.48,1.15,.1,.3,0xf3a6c0),zz(X+.34,Y+.48,1.45,.11,.03,WE));
 return o};
/* Böden und Wände: [Name, Preis, Farbe] */
const holz=(x,y)=>{const r=Math.floor(y*2.5),o=(r*37%10)/10,s=Math.floor((x+o)/2.2);return rgb(0xb98350,.92+((r*7+s*13)%5)*.035+((y*2.5)%1<.12?-.14:0)+(((x+o)/2.2)%1<.03?-.14:0))};
const BODEN={gummi:['Grauer Gummi',0,(x,y)=>(Math.floor(x)+Math.floor(y))%2?0x6a707d:0x626875],schwarz:['Schwarzer Gummi',15,(x,y)=>{const s=(Math.floor(x*16)*73^Math.floor(y*16)*151)%29;return s===3?0x4d7de0:s===11?0x8b93a3:(Math.floor(x)+Math.floor(y))%2?0x34383f:0x393d45}],holz:['Holzboden',30,holz],blau:['Blaue Matten',25,(x,y)=>(Math.floor(x)+Math.floor(y))%2?0x2f55b8:0x3760c6],rasen:['Kunstrasen',35,(x,y)=>rgb(Math.floor(x)%2?0x3f9a4f:0x47a758,.94+((Math.floor(x*16)*31^Math.floor(y*16)*57)%7)*.02)],schach:['Schachbrett',45,(x,y)=>(Math.floor(x)+Math.floor(y))%2?0xe7e7e2:0x2f3138],marmor:['Marmor',90,(x,y)=>{const m=Math.sin(x*3+Math.sin(y*2.3)*2+y*1.7);return x%1<.05||y%1<.05?0xc9ccd4:m>.93?0xb9bfca:m>.8?0xdfe2e8:0xeff0f3}],lava:['Neonraster',130,(x,y)=>x%1<.08||y%1<.08?0x54d6ff:0x1b1d33]};
const TAPETE={beige:['Helle Wand',0,0xd9d4c6],blau:['Blaue Wand',10,0x5b7fc0],rot:['Rote Wand',10,0xb5434b],gruen:['Grüne Wand',10,0x5f9a72],dunkel:['Dunkle Wand',15,0x474c59],ziegel:['Ziegelwand',30,(u,v)=>{const r=Math.floor(v*6),x=u*2.2+(r%2)*.5;return v*6%1<.17||x%1<.08?0xc9b3a0:rgb(0xb0573d,.92+((r*7+Math.floor(x)*5)%4)*.05)}],streifen:['Rennstreifen',25,(u,v)=>v>1.1&&v<1.45?0xd3202f:v>1.5&&v<1.6?0xf1f1ec:0x6d7482],beton:['Beton',20,(u,v)=>u%2<.05||v%1.5<.05?0x7d828c:(Math.abs(u%2-.25)<.05||Math.abs(u%2-1.8)<.05)&&Math.abs(v%1.5-.25)<.05?0x7d828c:0x9ba0a9]};
/* ---------- Rechnen und Zeichnen ---------- */
const dreh=(p,r)=>r?{...p,a:p.a===0?1:p.a===1?0:p.a,b:[p.b[1],p.b[0],p.b[2],p.b[4],p.b[3],p.b[5]]}:p;
const schieb=(p,x,y,z=0)=>({...p,b:[p.b[0]+x,p.b[1]+y,p.b[2]+z,p.b[3]+x,p.b[4]+y,p.b[5]+z]});
const kippY=p=>({...p,b:[p.b[0],-p.b[4],p.b[2],p.b[3],-p.b[1],p.b[5]]}),kippX=p=>({...p,b:[-p.b[3],p.b[1],p.b[2],-p.b[0],p.b[4],p.b[5]]});
const blick=(p,f)=>f===0?p:f===2?kippY(p):f===1?dreh(p,1):kippX(dreh(p,1));
const LI=norm([.35,.55,.9]);
class Flaeche{
 constructor(w,h,ox,oy){Object.assign(this,{w,h,ox,oy});const n=w*h;this.C=new Uint32Array(n);this.D=new Float32Array(n).fill(-1e9);this.I=new Uint16Array(n);this.S=new Uint8Array(n);this.D2=new Float32Array(n).fill(-1e9)}
 kopie(q){this.C.set(q.C);this.D.set(q.D);this.I.set(q.I);this.S.set(q.S);this.D2.set(q.D2)}
 /* sp: 0 normal, 1 oder 2 Spiegelbild in der Wand y=0 oder x=0. ton: färbt ein */
 mal(p,id,sp=0,ton){
  const [x0,y0,z0,x1,y1,z1]=p.b,{w,h,ox,oy,C,I,S}=this,D=sp?this.D2:this.D,f=typeof p.c==='function',typ=p.t,a=p.a;
  const l=Math.max(0,Math.floor(ox+(x0-y1)*HW)),r=Math.min(w-1,Math.ceil(ox+(x1-y0)*HW)),o=Math.max(0,Math.floor(oy+(x0+y0)*HH-z1*HZ)),u=Math.min(h-1,Math.ceil(oy+(x1+y1)*HH-z0*HZ));
  const mx=(x0+x1)/2,my=(y0+y1)/2,mz=(z0+z1)/2,rx=(x1-x0)/2||1e-6,ry=(y1-y0)/2||1e-6,rz=(z1-z0)/2||1e-6;
  for(let py=o;py<=u;py++){const B=(py+.5-oy)/HH;for(let px=l;px<=r;px++){const i=py*w+px;if(sp&&S[i]!==sp)continue;const A=(px+.5-ox)/HW,xr=(A+B)/2,yr=(B-A)/2;let t,s=1,c=p.c;
   if(typ==='b'){const t0=Math.max(x0-xr,y0-yr,z0/CZ),a1=x1-xr,b1=y1-yr,c1=z1/CZ;t=Math.min(a1,b1,c1);if(t<=t0||t<=D[i])continue;
    if(f){if(t===c1)c=p.c(xr+t-x0,yr+t-y0,2);else if(t===b1)c=p.c(xr+t-x0,t*CZ-z0,1);else c=p.c(y1-yr-t,t*CZ-z0,0);if(c<0)continue}
    s=t===c1?1.12:t===b1?.94:.74;
   }else if(typ==='e'){const X=(xr-mx)/rx,Y=(yr-my)/ry,Z=-mz/rz,dx=1/rx,dy=1/ry,dz=CZ/rz,q=dx*dx+dy*dy+dz*dz,k=X*dx+Y*dy+Z*dz,e=k*k-q*(X*X+Y*Y+Z*Z-1);if(e<0)continue;t=(-k+Math.sqrt(e))/q;if(t<=D[i])continue;
    let nx=(X+t*dx)*dx,ny=(Y+t*dy)*dy,nz=(Z+t*dz)*dz;const m=(nx*LI[0]+ny*LI[1]+nz*LI[2])/Math.hypot(nx,ny,nz);s=m>.8?1.12:m>.35?.97:m>-.05?.8:.66;
   }else{const e=a===0?[(yr-my)/ry,1/ry,-mz/rz,CZ/rz,x0-xr,x1-xr]:a===1?[(xr-mx)/rx,1/rx,-mz/rz,CZ/rz,y0-yr,y1-yr]:[(xr-mx)/rx,1/rx,(yr-my)/ry,1/ry,z0/CZ,z1/CZ];
    const q=e[1]*e[1]+e[3]*e[3],k=e[0]*e[1]+e[2]*e[3],g=k*k-q*(e[0]*e[0]+e[2]*e[2]-1);if(g<0)continue;const v=Math.sqrt(g),ta=(-k-v)/q,tb=(-k+v)/q;t=Math.min(tb,e[5]);if(t<=Math.max(ta,e[4])||t<=D[i])continue;
    if(t===e[5])s=a===2?1.12:a===1?.94:.74;else{const n0=e[0]+t*e[1],n1=e[2]+t*e[3],m=a===2?n0*.55+n1*.8:n0*(a?.35:.5)+n1*.9;s=m>.75?1.08:m>.3?.95:m>-.1?.8:.68}
   }
   if(f&&typ!=='b')c=p.c(0,0,0);if(!p.l)c=rgb(c,s);if(ton!==undefined)c=mische(c,ton,.45);
   D[i]=t;if(sp)C[i]=mische(c,0xb9cbd8,.22);else{C[i]=c;I[i]=id;S[i]=p.s?p.s:0}}}
 }
 /* Außenlinie auf den Punkten hinter einer Kante, dann ins Bild */
 fertig(img){const {w,h,C,D,I}=this,o=new Uint32Array(img.data.buffer);
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){let c=C[i],best=-1;const d=D[i]+.14,id=I[i];
   if(x&&I[i-1]!==id&&I[i-1]>2&&D[i-1]>d)best=i-1;if(x<w-1&&I[i+1]!==id&&I[i+1]>2&&D[i+1]>d)best=i+1;if(y&&I[i-w]!==id&&I[i-w]>2&&D[i-w]>d-.1)best=i-w;if(y<h-1&&I[i+w]!==id&&I[i+w]>2&&D[i+w]>d)best=i+w;
   if(best>=0)c=rgb(C[best],.3);else if(!id){o[i]=0;continue}
   o[i]=0xff000000|(c&255)<<16|c&0xff00|c>>16&255}}
}
/* Teile eines Stücks an seinem Platz. Wandstücke: x = Stelle entlang der Wand, r = welche Wand */
const teile=(it,l)=>l.map(p=>{let q=dreh(p,it.r);if(q.s)q={...q,s:it.r?2:1};return KAT[it.k].wand?schieb(q,it.r?0:it.x,it.r?it.x:0):schieb(q,it.x,it.y)});
const felder=it=>{const k=KAT[it.k],o=[];if(k.wand||k.tier)return o;for(let y=0;y<k.d;y++)for(let x=0;x<k.w;x++)if(!k.f||k.f[y*k.w+x]==='1')o.push(it.r?[it.x+y,it.y+x]:[it.x+x,it.y+y]);return o};
const mass=it=>{const k=KAT[it.k];return it.r?[k.d,k.w]:[k.w,k.d]};
/* Passt das Stück dorthin? Teppiche und Matten liegen auf einer eigenen Ebene */
function passt(it,alle,n){const k=KAT[it.k];if(k.tier)return true;
 if(k.wand)return it.x>=0&&it.x+k.w<=n&&!alle.some(a=>a.id!==it.id&&KAT[a.k].wand&&a.r===it.r&&a.x<it.x+k.w&&it.x<a.x+KAT[a.k].w);
 const m=new Set(alle.filter(a=>a.id!==it.id&&!!KAT[a.k].teppich===!!k.teppich).flatMap(felder).map(f=>f+''));return felder(it).every(([x,y])=>x>=0&&y>=0&&x<n&&y<n&&!m.has(x+','+y))}
function platz(k,alle,n){const r0=KAT[k].wand?[0,1]:[0,1];for(const r of r0)for(let s=0;s<=2*n;s++)for(let y=0;y<=s&&y<n;y++){const x=s-y;if(x>=n||KAT[k].wand&&y)continue;const it={id:'neu',k,x,y:KAT[k].wand?0:y,r};if(passt(it,alle,n))return it}
 return null}
const kl={};
/* Kleines Bild für den Shop */
function bild(k){if(kl[k])return kl[k];const d=KAT[k];let t=d.t;if(d.tier)t=hund(0,0).map(p=>schieb(p,.5,.5));if(d.stand)t=t.concat(d.stand);if(k==='bar')t=t.concat(giraffe(10));
 let l=1e9,r=-1e9,o=1e9,u=-1e9;for(const {b:[x0,y0,z0,x1,y1,z1]} of t){l=Math.min(l,(x0-y1)*HW);r=Math.max(r,(x1-y0)*HW);o=Math.min(o,(x0+y0)*HH-z1*HZ);u=Math.max(u,(x1+y1)*HH-z0*HZ)}
 const w=Math.ceil(r-l)+4,h=Math.ceil(u-o)+4,f=new Flaeche(w,h,Math.round(2-l),Math.round(2-o)),c=document.createElement('canvas');c.width=w;c.height=h;for(const p of t)f.mal(p,5);const g=c.getContext('2d'),im=g.createImageData(w,h);f.fertig(im);g.putImageData(im,0,0);return kl[k]={src:c.toDataURL(),w,h}}
/* ---------- Bühne: ein Raum, eine Figur, beliebig viele Bildflächen ---------- */
function buehne(){
 let n=10,items=[],boden='gummi',wand='beige',fest=null,lebend=null,img=null,neu=true,wahl=null,ruhig=false;
 const person=(x,y,o)=>({x,y,f:0,weg:[],was:'steh',t:0,dauer:1,ziel:null,nutzt:null,L:{},...o});
 /* P ist die eigene Figur, dahinter kommen höchstens fünf Gäste */
 const P=person(4,6),Hu={x:5,y:7,f:0,weg:[],t:0,dauer:1};let leute=[P],uhr=0;
 const benutzt=id=>leute.some(o=>o.nutzt?.id===id);
 const zu=()=>{const m=new Set(items.filter(i=>!KAT[i.k].flach).flatMap(felder).map(f=>f+''));return(x,y)=>x>=0&&y>=0&&x<n&&y<n&&!m.has(x+','+y)};
 function weg(von,ziele){const frei=zu(),z=new Set(ziele.filter(([x,y])=>frei(x,y)).map(f=>f+'')),s=[Math.round(von[0]),Math.round(von[1])],vor={[s]:null},q=[s];while(q.length){const c=q.shift();if(z.has(c+'')){const o=[];for(let k=c;k;k=vor[k])o.unshift(k);return o.slice(1)}for(const [dx,dy] of[[1,0],[0,1],[-1,0],[0,-1]]){const m=[c[0]+dx,c[1]+dy];if(!(m+''in vor)&&frei(...m)){vor[m]=c;q.push(m)}}}return null}
 const rand=it=>{const k=KAT[it.k],f=felder(it),o=[];if(k.wand){for(let i=0;i<k.w;i++)for(const d of[1,2,0])o.push(it.r?[d,it.x+i]:[it.x+i,d]);return o}for(const [x,y] of f)o.push([x+1,y],[x,y+1],[x-1,y],[x,y-1]);if(k.flach)o.push(...f);return o};
 const vorSpiegel=it=>{const m=it.x+Math.floor(KAT[it.k].w/2);return[0,1,2].map(d=>it.r?[d,m]:[m,d])};
 const frei=(o,it)=>KAT[it.k].sp||!leute.some(q=>q!==o&&(q.nutzt?.id===it.id||q.was==='geh'&&q.ziel?.id===it.id));
 const auf=o=>{if(o.nutzt){o.nutzt=null;neu=true}},steht=(o,d)=>{auf(o);o.weg=[];o.was='steh';o.t=0;o.dauer=d;o.ziel=null};
 function los(o,d,ziel){auf(o);o.weg=d;o.ziel=ziel;o.was='geh';o.t=0}
 function geh(it,o=P){const k=KAT[it.k];if(!k.u||o!==P&&!frei(o,it))return false;let d=null;if(k.sp)for(const z of vorSpiegel(it))d??=weg([o.x,o.y],[z]);d??=weg([o.x,o.y],rand(it));if(!d)return false;
  if(o===P&&!k.sp)for(const q of leute)if(q!==P&&(q.nutzt?.id===it.id||q.ziel?.id===it.id))steht(q,1.5);los(o,d,it);return true}
 function gehZu(x,y,o=P){const d=weg([o.x,o.y],[[x,y]]);if(!d)return false;los(o,d,null);return true}
 function an(o){const it=o.ziel;o.t=0;if(it&&items.some(i=>i.id===it.id)&&frei(o,it)){const k=KAT[it.k];o.was='nutz';o.dauer=(k.sp?6:k.trink?7:9)+(o===P?0:Math.random()*4);if(k.sp)o.f=it.r?3:2;else{o.nutzt=it;neu=true}}else{o.was='steh';o.ziel=null;o.dauer=1+Math.random()*2.5}}
 function idee(o){const g=items.filter(i=>KAT[i.k].u&&frei(o,i)),r=Math.random();if(g.length&&r<.72){for(let i=0;i<4;i++)if(geh(g[Math.floor(Math.random()*g.length)],o))return}for(let i=0;i<12;i++){if(gehZu(Math.floor(Math.random()*n),Math.floor(Math.random()*n),o))return}steht(o,2)}
 function lauf(o,dt,v){const z=o.weg[0];if(!z)return true;const dx=z[0]-o.x,dy=z[1]-o.y,d=Math.abs(dx)+Math.abs(dy);if(d>1e-6)o.f=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?0:2);if(d<=v*dt){o.x=z[0];o.y=z[1];o.weg.shift();return!o.weg.length}o.x+=Math.sign(dx)*Math.min(Math.abs(dx),v*dt);o.y+=Math.sign(dy)*Math.min(Math.abs(dy),v*dt);return false}
 function tick(dt){uhr+=dt;for(const o of leute){o.t+=dt;
  if(ruhig){if(o.was==='geh'){const z=o.weg.at(-1);if(z)[o.x,o.y]=z;o.weg=[];an(o)}}
  else if(o.was==='geh'){if(lauf(o,dt,2.4))an(o)}else if(o.t>o.dauer)idee(o)}
  if(!ruhig&&items.some(i=>i.k==='hund')){Hu.t+=dt;if(Hu.weg.length)lauf(Hu,dt,2);else if(Hu.t>Hu.dauer){const w=weg([Hu.x,Hu.y],Math.random()<.5?[[Math.round(P.x)+1,Math.round(P.y)],[Math.round(P.x),Math.round(P.y)+1]]:[[Math.floor(Math.random()*n),Math.floor(Math.random()*n)]]);if(w)Hu.weg=w;Hu.t=0;Hu.dauer=2+Math.random()*4}}
 }
 const gross=()=>({w:2*n*HW+2*RAND+8,h:2*n*HH+Math.round(WAND*HZ)+2*RAND+8});
 function baue(){neu=false;const {w,h}=gross(),ox=n*HW+RAND+4,oy=Math.round(WAND*HZ)+RAND+4;if(!fest||fest.w!==w||fest.h!==h){fest=new Flaeche(w,h,ox,oy);lebend=new Flaeche(w,h,ox,oy);img=new ImageData(w,h)}
  const f=fest,bo=BODEN[boden][2],wa=TAPETE[wand][2];f.C.fill(0);f.D.fill(-1e9);f.D2.fill(-1e9);f.I.fill(0);f.S.fill(0);
  const ph=wahl&&!KAT[wahl.k].tier?new Set(felder(wahl).map(x=>x+'')):null,gut=wahl&&passt(wahl,items,n),l=items.filter(i=>!wahl||i.id!==wahl.id).concat(wahl||[]);
  const sch=new Uint8Array(n*n*64);for(const it of l){if(KAT[it.k].wand||KAT[it.k].tier)continue;for(const p of teile(it,KAT[it.k].t)){if(p.b[2]>.5||p.b[5]<.1)continue;for(let y=Math.max(0,Math.floor(p.b[1]*8));y<Math.min(n*8,p.b[4]*8+1.5);y++)for(let x=Math.max(0,Math.floor(p.b[0]*8));x<Math.min(n*8,p.b[3]*8+1.5);x++)sch[y*n*8+x]=1}}
  const bt=(u,v,s)=>{if(s!==2)return 0x3a3d46;let c=bo(u,v);const x=Math.floor(u),y=Math.floor(v);if(sch[Math.min(n*8-1,Math.floor(v*8))*n*8+Math.min(n*8-1,Math.floor(u*8))])c=rgb(c,.74);if(wahl&&(u%1<.05||v%1<.05))c=mische(c,0xffffff,.35);if(ph?.has(x+','+y))c=mische(c,gut?0x39d98a:0xff3b4a,.6);return c};
  f.mal(b(0,0,-.2,n,n,.2,bt),1);const tw=typeof wa==='function'?wa:()=>wa,leiste=(u,v)=>v<.14?0x4a505d:tw(u,v);
  f.mal(b(0,-.2,0,n,.2,WAND,(u,v,s)=>s===2?0x6d7482:leiste(u,v)),2);f.mal(b(-.2,0,0,.2,n,WAND,(u,v,s)=>s===2?0x6d7482:leiste(u,v)),2);f.mal(b(-.2,-.2,0,.2,.2,WAND,0x6d7482),2);
  l.forEach((it,i)=>{const d=KAT[it.k];if(d.tier)return;const an=benutzt(it.id),ton=wahl&&it.id===wahl.id&&!gut?0xff3b4a:undefined;for(const p of teile(it,d.stand&&!an?d.t.concat(d.stand):d.t))if(!(an&&p.m))f.mal(p,i+10,0,ton)});
  /* Spiegelbild: Boden, dann alle Stücke umgeklappt */
  if(l.some(i=>KAT[i.k].sp)){for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const s=f.S[i];if(!s)continue;const A=(x+.5-ox)/HW,B=(y+.5-oy)/HH,xr=(A+B)/2,yr=(B-A)/2,u=s===1?xr:-xr,v=s===1?-yr:yr;if(u>=0&&v>=0&&u<n&&v<n){f.C[i]=mische(rgb(bo(u,v),1.05),0xb9cbd8,.3);f.D2[i]=0}else f.C[i]=mische(tw(0,2),0xb9cbd8,.45)}
   l.forEach((it,i)=>{const d=KAT[it.k];if(d.wand||d.tier)return;const an=benutzt(it.id);for(const p of teile(it,d.t))if(!(an&&p.m)){f.mal(kippY(p),0,1);f.mal(kippX(p),0,2)}})}
 }
 const spiegelt=()=>items.some(i=>KAT[i.k].sp);
 function zeichne(ctxs){if(neu)baue();lebend.kopie(fest);const l=[];
  leute.forEach((o,i)=>{const id=i?i+4:3,rein=q=>l.push(...q.map(x=>({...x,id})));let ko;
   if(o.was==='nutz'&&o.nutzt){const N=o.nutzt,k=KAT[N.k],t=ruhig?.9:o.t,p=k.u.p(t),v=q=>teile(N,q.map(q=>schieb(blick(q,k.u.f||0),k.u.x,k.u.y,k.u.z||0)));rein(v(figur(p,o.L)));if(k.mv){const m=k.mv(t);rein(teile(N,k.t.filter(q=>q.m).map(q=>schieb(q,...m))))}const h=v([ku(...(p.k||p.n),.01,0)])[0].b;ko=[h[0],h[1],h[2]+(p.k?.3:.6)]}
   else{const p=o.was==='geh'?POSE.geh(uhr+i):o.was==='nutz'?POSE.pose(o.t):o.was==='jubel'?POSE.jubel(o.t):POSE.steh(uhr+i);rein(figur(p,o.L).map(q=>schieb(blick(q,o.f),o.x+.5,o.y+.5)));ko=[o.x+.5,o.y+.5,2.2]}
   o.ko=[fest.ox+(ko[0]-ko[1])*HW,fest.oy+(ko[0]+ko[1])*HH-ko[2]*HZ]});
  if(items.some(i=>i.k==='hund'))l.push(...hund(uhr,Hu.weg.length).map(q=>({...schieb(blick(q,Hu.f),Hu.x+.5,Hu.y+.5),id:4})));
  const theke=wahl?.k==='bar'?wahl:items.find(i=>i.k==='bar');if(theke)l.push(...teile(theke,giraffe(ruhig?10:uhr,theke.r?1:0)).map(q=>({...q,id:96+(q.g||0)})));
  const s=spiegelt();for(const p of l){lebend.mal(p,p.id);if(s){lebend.mal(kippY(p),0,1);lebend.mal(kippX(p),0,2)}}
  lebend.fertig(img);for(const c of ctxs){if(c.canvas.width!==img.width||c.canvas.height!==img.height){c.canvas.width=img.width;c.canvas.height=img.height}c.putImageData(img,0,0)}}
 /* Punkt im Bild: getroffenes Stück und Feld */
 function treffer(px,py){px=Math.floor(px);py=Math.floor(py);if(!fest||px<0||py<0||px>=fest.w||py>=fest.h)return{};const A=(px+.5-fest.ox)/HW,B=(py+.5-fest.oy)/HH,l=items.filter(i=>!wahl||i.id!==wahl.id).concat(wahl||[]);const id=fest.I[py*fest.w+px];return{it:id>=10?l[id-10]:null,x:Math.floor((A+B)/2),y:Math.floor((B-A)/2),wand:A>=0?0:1,w:Math.floor(Math.abs(A))}}
 return{setze(o){const alt=JSON.stringify([n,items,boden,wand,wahl]);n=o.n;items=o.items;boden=BODEN[o.boden]?o.boden:'gummi';wand=TAPETE[o.wand]?o.wand:'beige';wahl=o.wahl||null;if(o.look)P.L=o.look;
   const g=(o.gaeste||[]).slice(0,5);for(const q of leute.slice(1))if(q.nutzt&&!g.some(x=>x.id===q.id))neu=true;
   const f=zu();leute=[P,...g.map((x,i)=>{const da=leute.find(q=>q.id===x.id);if(da){da.L=x.look;da.n=x.n;return da}let ort=[0,n-1];for(let v=0;v<40;v++){const y=[Math.floor(Math.random()*n),Math.floor(Math.random()*n)];if(f(...y)){ort=y;break}}return person(...ort,{id:x.id,n:x.n,L:x.look,dauer:.5+i*.7})})];
   if(JSON.stringify([n,items,boden,wand,wahl])===alt)return;neu=true;
   for(const o of leute){if(o.nutzt){const N=o.nutzt,j=items.find(i=>i.id===N.id);if(!j||wahl?.id===N.id||j.k!==N.k||j.x!==N.x||j.y!==N.y||j.r!==N.r)steht(o,1)}
    else if(o.weg.some(z=>!f(...z))||o.ziel&&!items.some(i=>i.id===o.ziel.id)){o.x=Math.round(o.x);o.y=Math.round(o.y);steht(o,1)}}
   for(const o of[...leute,Hu])if(!f(Math.round(o.x),Math.round(o.y))&&!o.nutzt){let best=null,w=1e9;for(let x=0;x<n;x++)for(let y=0;y<n;y++)if(f(x,y)){const d=Math.abs(x-o.x)+Math.abs(y-o.y);if(d<w){w=d;best=[x,y]}}if(best){[o.x,o.y]=best;o.weg=[];if(o!==Hu)steht(o,1)}}},
  tick,zeichne,treffer,geh:it=>geh(it),gehZu:(x,y)=>gehZu(x,y),gross,ruhe:v=>{ruhig=v},koepfe:()=>leute.slice(1).filter(o=>o.ko).map(o=>({id:o.id,n:o.n,x:o.ko[0],y:o.ko[1]})),jubel(){for(const o of leute){auf(o);o.weg=[];o.ziel=null;o.was='jubel';o.t=0;o.dauer=2.6}},zustand:()=>({...P,nutzt:P.nutzt?.k,leute:leute.map(o=>({id:o.id,was:o.was,nutzt:o.nutzt?.id,x:o.x,y:o.y}))})};
}
/* Preis je Vergrößerung: Seitenlänge -> Münzen */
const GROSS={11:25,12:40,13:55,14:80,15:115,16:160,17:220,18:300,19:400,20:520};
/* So sieht das Gym am Anfang aus */
const START={s1:{k:'fenster',x:1,y:0,r:0,p:0},s2:{k:'bar',x:5,y:0,r:0,p:0},s3:{k:'spiegel',x:3,y:0,r:1,p:0},s4:{k:'bank',x:3,y:5,r:0,p:0}};
return{KAT,LISTE:T,BODEN,TAPETE,GROSS,START,passt,platz,bild,buehne,felder,mass,rgb};
})();
